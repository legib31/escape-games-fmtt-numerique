/* Test automatique (à coller dans la console du navigateur sur un jeu ouvert) :
   résout chaque verrou à partir de son corrigé, sauf les verrous « custom » qui sont passés
   en mode prof. Renvoie la liste des verrous et le résultat. Ne sert qu'aux tests. */
window.__autotest = async function () {
  const W = ms => new Promise(r => setTimeout(r, ms));
  const { G, S } = window.__ESC;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const log = [];
  const clickSvgAt = (svg, x, y) => {
    const m = svg.getScreenCTM(); const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const p = pt.matrixTransform(m);
    svg.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: p.x, clientY: p.y }));
  };
  S.name = 'Autotest';
  window.__ESC.renderStep && null;
  // démarrer la partie
  $('#pseudo').value = 'Autotest'; $('.name-form button').click(); await W(200);
  while ($('.intro .next')) { $('.intro .next').click(); await W(60); if (!$('.intro')) break; }
  await W(300);
  for (let i = 0; i < G.steps.length; i++) {
    const st = G.steps[i]; let how = st.type;
    await W(300);
    if (!$('.step')) { log.push(`V${i + 1}: écran inattendu`); break; }
    try {
      if (st.type === 'qcm') {
        for (const q of st.qs) {
          if (Array.isArray(q.ok)) { for (const o of q.ok) $$('.choice').find(b => +b.dataset.j === o).click(); $('.validate').click(); }
          else $$('.choice').find(b => +b.dataset.j === q.ok).click();
          await W(1300);
        }
      } else if (st.type === 'input') {
        $$('.inputs input').forEach((inp, j) => { inp.value = String(st.fields[j].ans[0]).replace('.', ','); });
        $('.validate').click();
      } else if (st.type === 'sort' || st.type === 'match') {
        const items = st.type === 'match' ? st.pairs.map((p, j) => ({ b: 'p' + j })) : st.items;
        items.forEach((it, k) => { const c = $(`.card[data-k="${k}"]`); c.click(); $(`.bin[data-bin="${[].concat(it.b)[0]}"]`).click(); });
        $('.validate').click();
      } else if (st.type === 'order') {
        for (let p = 0; p < st.items.length; p++) {
          const txt = () => $$('.o-txt'); const want = new DOMParser().parseFromString(st.items[p], 'text/html').body.textContent.trim();
          const q = txt().findIndex((b, k) => k >= p && b.textContent.trim() === want);
          if (q !== p) { txt()[p].click(); txt()[q].click(); }
        }
        $('.validate').click();
      } else if (st.type === 'hotspot') {
        for (const [k, s] of Object.entries(st.spots)) if (s.ok) { $(`.hotspot [data-h="${k}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })); await W(150); }
      } else if (st.type === 'line') {
        const g = window.EG.lineGeom(st), svg = $('.board-svg svg');
        for (let j = 0; j < st.points.length; j++) { $$('.picker')[j].click(); clickSvgAt(svg, g.X(st.points[j].x), g.y); }
        $('.validate').click();
      } else if (st.type === 'grid') {
        const g = window.EG.gridGeom(st), svg = $('.board-svg svg');
        for (let j = 0; j < st.points.length; j++) { $$('.picker')[j].click(); clickSvgAt(svg, g.X(st.points[j].x), g.Y(st.points[j].y)); }
        $('.validate').click();
      } else {
        how = 'custom (passé)'; S.prof = true; window.__ESC.unlock ? window.__ESC.unlock(i) : $('#prof-bar [data-a="skip"]')?.click();
      }
    } catch (e) { log.push(`V${i + 1} ${st.title}: ERREUR ${e.message}`); }
    await W(1300);
    const ok = $('.modal h3')?.textContent || '';
    log.push(`V${i + 1} ${st.title} [${how}] → ${ok.includes('ouvert') ? 'OK' : 'ÉCHEC : ' + ($('.fb')?.textContent || '?')}`);
    if (!ok.includes('ouvert')) break;
    $('.modal .btn').click(); await W(400);
  }
  if ($('.final')) {
    const code = String((G.final && G.final.code) || G.steps.map(s => s.code).join(''));
    for (const k of code) $(`.key[data-k="${k}"]`).click();
    $('.key[data-k="OK"]').click(); await W(500);
    log.push('Coffre final → ' + ($('.end') ? 'OK' : 'ÉCHEC'));
  }
  return log.join('\n');
};
