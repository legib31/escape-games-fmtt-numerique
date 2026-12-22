"""Bruitages et musique des cinématiques, fabriqués par calcul (aucun fichier son extérieur, donc aucun droit à demander).

Piste(durée).pose(son, seconde, volume, panoramique) puis .ecrire(fichier.wav)
"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=.005, d=.2, forme=4.):
    """Attaque puis décroissance exponentielle."""
    t = np.arange(n) / SR
    e = np.exp(-forme * t / d)
    k = max(1, int(a * SR))
    e[:k] *= np.linspace(0, 1, k)
    return e


def fondu(x, a=.01, b=.05):
    x = x.copy()
    k, j = max(1, int(a * SR)), max(1, int(b * SR))
    x[:k] *= np.linspace(0, 1, k)
    x[-j:] *= np.linspace(1, 0, j)
    return x


def filtre(x, bas=None, haut=None, ordre=2):
    if bas and haut:
        return sosfilt(butter(ordre, [bas, haut], 'bandpass', fs=SR, output='sos'), x)
    if haut:
        return sosfilt(butter(ordre, haut, 'lowpass', fs=SR, output='sos'), x)
    return sosfilt(butter(ordre, bas, 'highpass', fs=SR, output='sos'), x)


def osc(f, d, forme='sin', det=0.):
    """f : fréquence fixe ou courbe."""
    t = t_(d)
    f = np.full(len(t), float(f)) if np.isscalar(f) else np.interp(t, np.linspace(0, d, len(f)), f)
    ph = 2 * np.pi * np.cumsum(f * (1 + det)) / SR
    if forme == 'sin':
        return np.sin(ph)
    out = np.zeros(len(t))                       # somme d'harmoniques : pas de repliement désagréable
    fm = f.max()
    for k in range(1, 40):
        if k * fm > 16000:
            break
        if forme == 'scie':
            out += np.sin(k * ph) / k * (1 if k % 2 else -1)
        elif forme == 'carre' and k % 2:
            out += np.sin(k * ph) / k
        elif forme == 'tri' and k % 2:
            out += np.sin(k * ph) / k ** 2 * (1 if (k // 2) % 2 == 0 else -1)
    return out * (.6 if forme != 'tri' else .8)


def bruit(d):
    return rng.standard_normal(int(d * SR)) * .3


# ---------------------------------------------------------------- bruitages
def moteur(d, f0=90, f1=170):
    """Servo-moteur de bras robot : monte puis redescend."""
    c = [f0, f1, f1 * .97, f1, f0 * .9]
    x = osc(c, d, 'scie') * .5 + osc(np.array(c) * 2.51, d, 'carre') * .16 + osc(np.array(c) * 5.02, d, 'sin') * .14
    x += filtre(bruit(d), 900, 3200) * .3
    x = filtre(x, 120, 3400)
    return fondu(x * (1 + .16 * np.sin(2 * np.pi * 31 * t_(d))), .03, .08) * .5


def souffle(d=.45, f0=300, f1=2400):
    """Objet qui passe dans l'air."""
    n = int(d * SR)
    b = bruit(d)
    out = np.zeros(n)
    pas = 512
    for i in range(0, n, pas):
        k = i / n
        fc = f0 + (f1 - f0) * np.sin(np.pi * k) ** 1.5
        seg = b[max(0, i - 2048):i + pas]
        out[i:i + pas] = filtre(seg, max(60, fc * .55), fc * 1.6)[-min(pas, n - i):][:n - i]
    return fondu(out * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * 2.2, .01, .05)


def metal(f=620, d=.9, durete=1.):
    """Choc métallique : partiels inharmoniques."""
    n = int(d * SR)
    x = np.zeros(n)
    for r, a, dd in ((1, 1, 1), (1.51, .7, .7), (2.32, .6, .55), (2.94, .45, .42), (4.17, .4, .3), (5.43, .3, .2), (6.8, .2, .14)):
        x += a * np.sin(2 * np.pi * f * r * t_(d) + r) * env(n, .0008, d * dd, 5)
    x += filtre(bruit(d), 1800, 9000) * env(n, .0005, .05) * 2 * durete
    return x * .32


def choc_sourd(f=95, d=.35):
    n = int(d * SR)
    x = osc([f * 2.2, f, f * .8, f * .7], d) * env(n, .002, d, 5)
    x += filtre(bruit(d), 200, 1400) * env(n, .001, .07) * 1.2
    return x * .8


def plastique(d=.3):
    n = int(d * SR)
    x = sum(a * np.sin(2 * np.pi * f * t_(d)) * env(n, .001, dd, 5) for f, a, dd in ((410, 1, .12), (690, .6, .08), (1240, .4, .05)))
    return (x * .4 + filtre(bruit(d), 700, 5000) * env(n, .001, .05) * .9) * .8


def pince_():
    x = metal(1500, .16, .8) * .5
    return x


def alarme(d, cycle=.92):
    """Sirène à deux tons, adoucie."""
    t = t_(d)
    k = .5 + .5 * np.tanh(4 * np.sin(2 * np.pi * t / cycle))
    f = 520 + 170 * k
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + .4 * np.sin(2 * ph) + .28 * np.sin(3 * ph) + .1 * np.sin(5 * ph)
    return fondu(filtre(x, 300, 3000), .04, .5) * .3


def gresille(d=.12, seed=0):
    r = np.random.default_rng(seed)
    n = int(d * SR)
    x = filtre(r.standard_normal(n), 1400, 9000) * (r.random(n // 480 + 1).repeat(480)[:n] > .45)
    x += .5 * np.sign(np.sin(2 * np.pi * (90 + 60 * r.random()) * t_(d))) * (r.random(n // 960 + 1).repeat(960)[:n] > .4)
    return fondu(x * .28, .001, .02)


def extinction(d=.8):
    return fondu(filtre(osc([340, 120, 55, 34], d, 'scie'), 40, 900) * np.linspace(1, .2, int(d * SR)), .005, .1) * .7


def reveil_mechant(d=1.1):
    n = int(d * SR)
    x = osc([48, 52, 74, 78], d, 'scie') + osc([48.6, 52.7, 74.9, 79], d, 'scie') + .7 * osc([96, 104, 148, 156], d, 'carre')
    e = np.clip(np.linspace(0, 1.6, n), 0, 1) * np.linspace(1, .55, n)
    return fondu(filtre(x, 40, 1300) * e, .01, .3) * .5


def bip(f=880, d=.09, forme='tri'):
    n = int(d * SR)
    return fondu(osc(f, d, forme) * env(n, .003, d * 1.5, 2), .003, .02) * .4


def voix_tritou(notes, d=.1, trou=.025):
    """Petite voix de robot : suite de notes glissées."""
    out = []
    for a, b in notes:
        x = osc([a, b], d, 'tri') + .25 * osc([a * 2, b * 2], d, 'sin')
        out += [fondu(x, .008, .03) * .42, np.zeros(int(trou * SR))]
    return np.concatenate(out)


def roulement(d):
    x = filtre(bruit(d), 90, 520) * (1 + .5 * np.sin(2 * np.pi * 17 * t_(d)))
    return fondu(x + osc([150, 210, 200, 120], d, 'tri') * .1, .08, .15) * .9


def crissement(d=.28):
    x = osc([1500, 1900, 1650], d, 'scie') * .12 + filtre(bruit(d), 1200, 4200) * .5
    return fondu(x * np.linspace(1, .3, int(d * SR)), .01, .08) * .5


# ---------------------------------------------------------------- instruments
def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def marimba(m, d=.5):
    f, n = note(m), int(d * SR)
    return (np.sin(2 * np.pi * f * t_(d)) * env(n, .002, .3, 4) + .35 * np.sin(2 * np.pi * f * 3.93 * t_(d)) * env(n, .001, .07, 4) + .12 * np.sin(2 * np.pi * f * 9.2 * t_(d)) * env(n, .001, .03, 4)) * .5


def cordes(ms, d, att=.5, haut=1500):
    x = np.zeros(int(d * SR))
    for m in ms:
        for det in (-.004, 0, .0045):
            x += osc(note(m), d, 'scie', det)
    return fondu(filtre(x / (len(ms) * 3), 120, haut), att, min(.6, d * .4)) * .8


def pizz(m, d=.35):
    f, n = note(m), int(d * SR)
    return filtre(osc(f, d, 'scie') * env(n, .002, .16, 4), None, 2200) * .6


def basse(m, d=.4):
    f, n = note(m), int(d * SR)
    return filtre(osc(f, d, 'scie') + .8 * osc(f, d), None, 420) * env(n, .004, d, 2.4) * .8


def cuivre(ms, d=.9):
    n = int(d * SR)
    x = sum(osc(note(m), d, 'scie', dt) for m in ms for dt in (-.003, .003)) / (2 * len(ms))
    b, h = filtre(x, 80, 600), filtre(x, 80, 2600)
    k = np.clip(np.linspace(0, 3, n), 0, 1)
    return fondu((b * (1 - k) + h * k) * env(n, .03, d, 1.8), .02, .2) * 1.1


def caisse(d=.6, f=58):
    n = int(d * SR)
    return (osc([f * 2.4, f, f * .9], d) * env(n, .002, .4, 4) + filtre(bruit(d), 60, 700) * env(n, .001, .06) * 1.4)


def tic(d=.05, f=6000):
    return filtre(bruit(d), f, 14000) * env(int(d * SR), .001, .025) * 1.1


def cloche(m, d=1.6):
    f, n = note(m), int(d * SR)
    return sum(a * np.sin(2 * np.pi * f * r * t_(d)) * env(n, .002, d * dd, 4) for r, a, dd in ((1, 1, 1), (2.01, .5, .7), (2.99, .25, .4), (4.2, .12, .25))) * .3


# ---------------------------------------------------------------- mixage
class Piste:
    def __init__(s, duree):
        s.n = int(duree * SR)
        s.sec = np.zeros((s.n, 2))
        s.rev = np.zeros((s.n, 2))

    def pose(s, x, t, v=1., pan=0., salle=.25):
        i = int(t * SR)
        if i >= s.n:
            return
        x = x[:s.n - i]
        g, d = np.cos((pan + 1) * np.pi / 4) * 1.41, np.sin((pan + 1) * np.pi / 4) * 1.41
        st = np.stack([x * g, x * d], 1) * v
        s.sec[i:i + len(x)] += st
        s.rev[i:i + len(x)] += st * salle

    def ecrire(s, fichier, fin=.6, niveau=.89):
        d = 1.5                                    # réverbération d'un grand hall
        n = int(d * SR)
        ir = np.stack([filtre(np.random.default_rng(k).standard_normal(n), 180, 5200) * np.exp(-4.6 * np.arange(n) / n) for k in (1, 2)], 1)
        ir[:int(.012 * SR)] = 0
        ir /= np.sqrt((ir ** 2).sum(0))
        r = np.stack([fftconvolve(s.rev[:, c], ir[:, c])[:s.n] for c in (0, 1)], 1)
        x = s.sec + r
        x = np.stack([filtre(x[:, c], 32) for c in (0, 1)], 1)
        x = x / (np.percentile(np.abs(x), 99.7) + 1e-9) * .75
        x = np.tanh(x)                             # limite douce
        k = int(fin * SR)
        x[-k:] *= np.linspace(1, 0, k)[:, None]
        x *= niveau / np.abs(x).max()
        wavfile.write(fichier, SR, (x * 32767).astype(np.int16))
        return x
