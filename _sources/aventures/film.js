/* Page « cinématiques » d'un jeu aventure : un menu pour regarder les cinématiques du jeu, une par une ou à la suite.
   Ajoutée après engine.js par build.js dans ../cinematiques/<nom>.html. Elle utilise le lecteur du jeu (window.__ESC.cinematic) :
   mêmes animations, mêmes sons. Un clic sur la cinématique passe à la suivante ; Échap revient au menu. */
(function () {
  const E = window.__ESC, G = window.GAME;
  if (!E || !G) return;
  const list = G.steps.map((s, i) => ({ sc: s.scene, where: s.place || 'Verrou ' + (i + 1), title: s.title, label: 'Verrou ' + (i + 1) }))
    .concat(G.final && G.final.scene ? [{ sc: G.final.scene, where: 'Dernière porte', title: G.final.title || 'Le coffre final', label: 'Final' }] : [])
    .filter(x => x.sc);
  document.title = 'Cinématiques — ' + G.title;
  const css = document.createElement('style');
  css.textContent = `#film{position:fixed;inset:0;z-index:80;overflow:auto;display:grid;place-items:center;padding:24px 16px;
      background:var(--bg1) radial-gradient(ellipse at 50% 0%,var(--bg2),var(--bg1) 70%) fixed}
    #film .fm{width:min(860px,100%);display:grid;gap:18px;text-align:center}
    #film .fm-kick{margin:0;font-weight:900;letter-spacing:.16em;text-transform:uppercase;font-size:13px;color:var(--acc)}
    #film h1{margin:0;font-family:var(--display);font-weight:400;font-size:clamp(28px,5vw,54px);line-height:1.05;color:#fff}
    #film .fm-sub{margin:0;color:var(--muted);font-size:16px}
    #film .fm-all{justify-self:center;display:inline-flex;align-items:center;gap:10px;padding:14px 26px;border:0;border-radius:99px;cursor:pointer;
      background:var(--acc);color:var(--acc-ink);font:800 19px/1 inherit;box-shadow:0 10px 30px -10px var(--acc)}
    #film .fm-all:hover{filter:brightness(1.08);transform:translateY(-1px)}
    #film .fm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
    #film .fm-card{display:grid;gap:8px;padding:10px 10px 12px;border-radius:16px;border:1.5px solid var(--line);background:var(--panel);color:var(--ink);
      cursor:pointer;text-align:left;font:inherit;transition:transform .15s,border-color .15s}
    #film .fm-card:hover,#film .fm-card:focus-visible{border-color:var(--acc);transform:translateY(-2px);outline:none}
    #film .fm-thumb{position:relative;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#000}
    #film .fm-thumb svg{position:absolute;inset:0;width:100%;height:100%}
    #film .fm-thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    #film .fm-thumb *{animation-play-state:paused!important}
    #film .fm-play{position:absolute;inset:0;display:grid;place-items:center}
    #film .fm-play span{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.55);color:#fff;font-size:20px;padding-left:4px}
    #film .fm-card small{font-weight:900;letter-spacing:.12em;text-transform:uppercase;font-size:11px;color:var(--acc)}
    #film .fm-card b{font-size:16px;line-height:1.2}
    #film .fm-note{margin:0;color:var(--muted);font-size:13px}`;
  document.head.append(css);
  const menu = document.createElement('div');
  menu.id = 'film';
  menu.innerHTML = `<div class="fm">
    <p class="fm-kick">${G.chapterLabel || 'Escape game'} · Les cinématiques</p>
    <h1>${G.title}</h1>
    <p class="fm-sub">${list.length} cinématiques, dans l'ordre du jeu. Monte le son !</p>
    <button type="button" class="fm-all">▶ Tout regarder à la suite</button>
    <div class="fm-grid">${list.map((x, i) => `<button type="button" class="fm-card" data-i="${i}">
      <div class="fm-thumb cine">${x.sc.svg}${x.sc.video && x.sc.video.poster ? `<img src="${x.sc.video.poster}" alt="" onerror="this.remove()">` : ''}<div class="fm-play"><span>▶</span></div></div>
      <small>${x.label} · ${x.where}</small><b>${x.title}</b></button>`).join('')}</div>
    <p class="fm-note">Un clic sur la cinématique passe à la suivante. Touche Échap : retour à ce menu.</p></div>`;
  document.body.append(menu);
  /* Vignettes : chaque animation est figée à l'instant où la scène est complète (juste avant le titre). */
  requestAnimationFrame(() => menu.querySelectorAll('.fm-thumb').forEach((th, i) => {
    const t = list[i].sc.title || (list[i].sc.dur || 5000) - 1500;
    th.getAnimations({ subtree: true }).forEach(a => { try { a.pause(); a.currentTime = t; } catch (e) { } });
  }));
  let stop = false, playing = false;
  async function play(from, all) {
    if (playing) return; playing = true; stop = false; menu.style.visibility = 'hidden';
    for (let i = from; i < list.length && !stop; i++) {
      await E.cinematic(list[i].sc, list[i].where, list[i].title);
      if (!all) break;
      await new Promise(r => setTimeout(r, 350));
    }
    menu.style.visibility = ''; playing = false;
  }
  menu.querySelector('.fm-all').onclick = () => play(0, true);
  menu.querySelectorAll('.fm-card').forEach(b => b.onclick = () => play(+b.dataset.i, false));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !playing) return;
    stop = true; const ov = document.getElementById('travel'); if (ov) ov.click();
  });
})();
