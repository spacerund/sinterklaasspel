// =====================================================================
//  BOEKMENU — Instellingen als het Grote Boek (Daniel, 29 nov; sfeer Pentiment). Aan met ?boekmenu.
//  Zet de vorm om het bestaande paneel van instellingen.js: het boek (img/boek/open-boek.webp), de inhoud in twee kolommen
//  (= twee bladzijden) en omslaan in plaats van scrollen. Het bewerken zelf blijft van instellingen.js.
//  Haakt in op de events 'inst-open' en 'inst-getekend' van instellingen.js.
// =====================================================================
(() => {
  if (!document.documentElement.classList.contains('boekmenu')) return;
  const HOOFDSTUK = { spel: 'Het spel', uitleg: 'Hoe werkt het?', rondes: 'Dobbelen', lootjes: window.__thema === 'kerst' ? 'Kerstman zegt' : 'Sint zegt', bediening: 'Telefoon', muziek: 'Muziek', algemeen: 'Algemeen' };
  let vak, body, voet, vel, blad = 0, tabNu = null, bezig = false, wissel = null;
  const VOLGORDE = ['spel', 'uitleg', 'rondes', 'lootjes', 'bediening', 'muziek', 'algemeen'];

  const spreadPx = () => body.clientWidth + parseFloat(getComputedStyle(body).columnGap);
  const aantal = () => Math.max(1, Math.round(body.scrollWidth / spreadPx() + 0.49));
  function zet() {   // laat het juiste paar bladzijden zien en werk de voet bij
    blad = Math.max(0, Math.min(aantal() - 1, blad));
    body.scrollLeft = blad * spreadPx();
    const n = aantal();
    voet.innerHTML = `<div><a data-boek="-1" ${blad === 0 ? 'hidden' : ''}>&larr; vorige bladzijde</a>${tabNu === 'lootjes' ? '<a class="boek-nieuw" data-doe="lootje-plus">Een nieuwe opdracht schrijven</a>' : '<span></span>'}<span>${blad * 2 + 1}</span></div>
      <div><span>${blad * 2 + 2}</span><a data-boek="1" ${blad >= n - 1 ? 'hidden' : ''}>volgende bladzijde &rarr;</a></div>`;
  }
  // een kopie van de inhoud op het omslaande blad, zodat de tekst meedraait
  function kloon() {   // de huidige inhoud, met wat er in de velden is getypt
    const c = kopie(body.querySelector('.smal'));
    body.querySelectorAll('textarea, input').forEach((o, i) => { const d = c.querySelectorAll('textarea, input')[i]; if (d) { if (d.type === 'checkbox') d.checked = o.checked; else d.value = o.value; } });
    return c;
  }
  function kopie(kant, spread, links, bron) {
    const k = document.createElement('div'); k.className = 'inst-body kopie'; k.style.top = '3.8cqw';   // zelfde opmaak als de echte bladzijden
    const c = bron ? kopie(bron) : kloon();
    k.append(c); k.style.left = links ? '3cqw' : '-41.8cqw';
    kant.replaceChildren(k);
    requestAnimationFrame(() => { k.scrollLeft = spread * spreadPx(); });
    k.scrollLeft = spread * spreadPx();
  }
  function sla(r) {
    const nieuw = blad + r; if (bezig || nieuw < 0 || nieuw >= aantal()) return;
    const oud = blad, bron = kloon(); blad = nieuw; zet();
    draai(r, bron, oud, nieuw);
  }
  // het blad omslaan: oud = wat er lag (bron + spread), nieuw = wat er nu in body staat (spread)
  function draai(r, bron, oud, nieuw, w) {
    window.__handen?.();   // de handen van de Sint tillen even op bij het omslaan
    window.__geluid?.speel(w ? 'hoofdstuk' : 'blad');   // bladergeluid: één bladzijde, of naar een ander hoofdstuk (Daniel)
    bezig = true; const [voor, achter] = vel.children;
    if (r > 0) { voor.className = 'kant voor pr'; achter.className = 'kant achter pl'; kopie(voor, oud, false, bron); kopie(achter, nieuw, true); }
    else { voor.className = 'kant voor pl'; achter.className = 'kant achter pr'; kopie(voor, oud, true, bron); kopie(achter, nieuw, false); }
    // eronder ligt de nieuwe bladzijde al: de kant die niet omslaat houdt de oude tot het blad ligt
    const dek = document.createElement('div'); dek.className = 'boek-vel'; dek.style.cssText = 'display:block;transform:none;animation:none;z-index:4;' + (r > 0 ? 'left:5.44%;width:44.2%' : 'left:50.24%;width:44.26%');
    const dk = document.createElement('div'); dk.className = 'kant ' + (r > 0 ? 'pl' : 'pr'); dek.append(dk); vak.append(dek); kopie(dk, oud, r > 0, bron);
    const mee = w ? wijzersMee(r, w) : null;
    vel.className = 'boek-vel ' + (r > 0 ? 'vooruit' : 'terug');
    vel.addEventListener('animationend', function klaar(e) { if (e.target !== vel) return; vel.removeEventListener('animationend', klaar);
      dek.remove(); mee?.(); requestAnimationFrame(() => { vel.className = 'boek-vel'; bezig = false; }); });
  }

  // bladwijzers die bij een hoofdstukwissel van kant wisselen, gaan mee op het omslaande blad (Daniel)
  function wijzers() {   // plek en uiterlijk van elke bladwijzer nu
    const m = {}; vak.querySelectorAll('.inst-tabs [data-tab]').forEach(b => { m[b.dataset.tab] = { r: b.getBoundingClientRect(), html: b.outerHTML }; }); return m;
  }
  function wijzersMee(r, w) {
    const iv = VOLGORDE.indexOf(w.van), in_ = VOLGORDE.indexOf(w.naar), nu = wijzers();
    const lo = Math.min(iv, in_), hi = Math.max(iv, in_);
    const gaan = VOLGORDE.filter((t, i) => i > lo && i <= hi && nu[t] && nu[t].r.width);
    if (!gaan.length) return null;
    const v = vak.getBoundingClientRect(), top = v.top + v.height * .0319;
    const L = v.left + v.width * (r > 0 ? .5024 : .0544), W = v.width * (r > 0 ? .4426 : .442);
    const [voor, achter] = vel.children;
    const laag = (kant, stand, x0) => { const d = document.createElement('div'); d.className = 'inst-tabs vel-tabs';
      gaan.forEach(t => { const q = stand[t]; d.insertAdjacentHTML('beforeend', q.html); const b = d.lastElementChild;
        Object.assign(b.style, { left: (q.r.left - x0) + 'px', top: (q.r.top - top) + 'px', width: q.r.width + 'px', height: q.r.height + 'px' }); });
      d.dataset.kant = kant; vel.append(d); return d; };
    // de achterkant landt gespiegeld om de draaias (transform-origin -0,68% / 100,68% van het blad): daar rekening mee houden
    const as = W * .0068 * 2;
    const a = laag('voor', w.oud, L), b = laag('achter', nu, r > 0 ? L - W - as : L + W + as);
    const echt = gaan.map(t => vak.querySelector(`.inst-tabs:not(.vel-tabs) [data-tab="${t}"]`));
    echt.forEach(e => e && (e.style.visibility = 'hidden'));
    return () => { a.remove(); b.remove(); echt.forEach(e => e && (e.style.visibility = '')); };
  }

  // 'Hoe werkt het?' (beginscherm, menu, opening) opent het boek op het hoofdstuk Uitleg in plaats van een los venster
  const losseHandleiding = window.__handleiding;
  window.__handleiding = () => {
    if (!window.__instellingen || document.getElementById('opening')) return losseHandleiding?.();   // openingsscherm: het losse venster, want het boek ligt onder dat scherm
    if (window.__instellingen.isOpen) document.querySelector('.inst-tabs [data-tab="uitleg"]')?.click();
    else window.__instellingen.open(null, 'uitleg');
  };
  // ---------- de handen van de Sint (Daniel, 29 nov): ze liggen stil en tillen even op als je een bladzijde omslaat ----------
  // Rustbeeld img/boek/bureau-sint-rust.webp = beeld 190 van de Kling-clip; de clipjes video/handen/hand-<kant>-<klein|groot>.mp4
  // beginnen en eindigen op precies dat beeld (assets/koper-menu/handen-optil.py). Meestal samen, soms de een iets na de ander,
  // soms maar een hand; klein of groot; nooit sneller dan het origineel.
  const KANTEN = ['links', 'rechts'], MATEN = ['klein', 'groot'];
  function handen(doos) {   // zet de vier clipjes in een bureau-vlak
    const h = document.createElement('div'); h.className = 'bureau-handen';
    h.innerHTML = KANTEN.map(k => MATEN.map(m => `<video class="hand ${k}" data-kant="${k}" data-maat="${m}" data-src="video/handen/hand-${k}-${m}.mp4" muted playsinline preload="auto"></video>`).join('')).join('');
    doos.prepend(h); window.__sint?.straks(...h.querySelectorAll('video'));   // ophalen via de rij van index.html, niet alles tegelijk
  }
  function til(kant, maat, wacht, tempo) {
    document.querySelectorAll('.bureau-handen').forEach(h => {
      if (!h.isConnected || h.querySelector(`video[data-kant="${kant}"].bezig`)) return;   // die hand is al in beweging
      const v = h.querySelector(`video[data-kant="${kant}"][data-maat="${maat}"]`); if (!v) return;
      if (v.readyState < 2) return window.__sint?.haast(v);   // clip nog niet binnen: deze keer blijft de hand liggen
      setTimeout(() => {
        h.querySelectorAll(`video[data-kant="${kant}"]`).forEach(x => x.classList.toggle('zicht', x === v));
        v.classList.add('bezig'); v.currentTime = 0; v.playbackRate = tempo; v.play().catch(() => v.classList.remove('bezig'));
        v.onended = () => { v.classList.remove('bezig'); v.currentTime = 0; };
      }, wacht);
    });
  }
  window.__handen = () => {
    const r = Math.random(), maat = () => Math.random() < .65 ? 'klein' : 'groot', m = maat(), tempo = .85 + Math.random() * .15;
    const zelfde = Math.random() < .8, eerst = Math.random() < .5 ? 'links' : 'rechts', ander = eerst === 'links' ? 'rechts' : 'links';
    if (r < .2) return til(eerst, m, 0, tempo);                                            // maar een hand
    const na = r < .6 ? Math.random() * 120 : 180 + Math.random() * 320;                  // samen, of de een net na de ander
    til(eerst, m, 0, tempo); til(ander, zelfde ? m : maat(), na, tempo * (.95 + Math.random() * .05));
  };
  if (window.__thema !== 'kerst') {
    // beginscherm: handen erbij zodra het er staat, en ze reageren op een stap of knop
    new MutationObserver(() => {
      const z = document.querySelector('.laag-ui.sluier:not(.scherm-hul):not(:has(> .bureau-handen)) > .opzet')?.parentElement; if (z) handen(z);
    }).observe(document.body, { childList: true, subtree: true });
  }

  // het leesboek (de Sint leest voor): ook de handen erbij, en ze tillen even op als het boek opengaat
  if (window.__thema !== 'kerst') addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('boek'), d = b?.querySelector('.duw'); if (!d) return;
    handen(d);
    new MutationObserver(() => { if (b.classList.contains('zichtbaar') && !b.dataset.handen) { b.dataset.handen = 1; setTimeout(() => window.__handen?.(), 1600); }
      if (!b.classList.contains('zichtbaar')) delete b.dataset.handen; }).observe(b, { attributes: true, attributeFilter: ['class'] });
  });

  // ---------- omslaan tussen schermen (Daniel, 29 nov: de logica van het omslaan moet door alles heen lopen) ----------
  // Van twee schermen (beginscherm .opzet of het boek-vak van Instellingen) wordt een kopie op een blad gelegd dat om de rug
  // draait: onder = nieuw (kant waar het blad begint), dek = oud (andere kant, tot het blad ligt), voor = oud, achter = nieuw.
  // Beide schermen leggen de bladzijden op precies dezelfde plek (boek-bureau = zelfde maat als het podium).
  const PAPIER = window.__thema === 'kerst' ? ['img/boek/papier-links.webp', 'img/boek/papier-rechts.webp'] : ['img/boek/papier-links-onder.webp', 'img/boek/papier-rechts-onder.webp'];
  let schermBezig = false, bureauEl = null, openVan = null, echtDicht = false;
  function bladVlak(doos) {   // waar de bladzijden liggen, in px binnen doos
    const d = doos.getBoundingClientRect(), b = (doos.querySelector(':scope > .boek-vak') || doos.querySelector(':scope > .opzet')).getBoundingClientRect();
    const w = b.width, h = w * 941 / 1672, x0 = b.left - d.left, y0 = b.top - d.top;
    return { W: d.width, H: d.height, top: y0 + h * .0319, hoog: h * (window.__thema !== 'kerst' ? 1.0555 : .929),
      l: [x0 + w * .0544, w * .442], r: [x0 + w * .5024, w * .4426], rug: x0 + w * .4994 };
  }
  function kopie(el) {   // cloneNode onthoudt wel getypte tekst, maar niet welke optie in een keuzelijst gekozen is
    const k = el.cloneNode(true), o = el.querySelectorAll('select'), n = k.querySelectorAll('select');
    o.forEach((x, i) => { if (n[i]) n[i].selectedIndex = x.selectedIndex; }); return k;
  }
  function bladKant(bron, v, zijde, achter) {
    const [x, w] = v[zijde], f = document.createElement('div'), k = kopie(bron.el); f.className = 'scherm-blad-kant'; k.style.visibility = '';
    f.style.cssText = `left:${x}px;top:${v.top}px;width:${w}px;height:${v.hoog}px;background-image:url(${PAPIER[zijde === 'l' ? 0 : 1]});`
      + (achter ? `transform:rotateY(180deg);transform-origin:${v.rug - x}px 50%;` : '');
    const h = document.createElement('div'); h.className = k.classList.contains('opzet') ? 'laag-ui sluier in scherm-hul' : 'scherm-hul';
    h.style.cssText = `left:${-x}px;top:${-v.top}px;width:${v.W}px;height:${v.H}px;`;
    h.append(k); f.append(h);
    const s = k.querySelector('.inst-body'); if (s && bron.scroll != null) requestAnimationFrame(() => { s.scrollLeft = bron.scroll; });
    if (s && bron.scroll != null) s.scrollLeft = bron.scroll;
    return f;
  }
  function omslaanScherm(doos, oud, nieuw, r, klaar, geluid = 'blad') {
    if (schermBezig || !doos) return klaar?.();
    schermBezig = true;
    const v = bladVlak(doos), laag = document.createElement('div'), blad = document.createElement('div');
    const van = r > 0 ? 'r' : 'l', naar = r > 0 ? 'l' : 'r';
    laag.className = 'scherm-blad'; laag.style.perspective = v.W * 1.6 + 'px';
    blad.className = 'scherm-blad-vel'; blad.style.transformOrigin = `${v.rug}px 50%`;
    blad.append(bladKant(oud, v, van), bladKant(nieuw, v, naar, true));
    laag.append(bladKant(nieuw, v, van), bladKant(oud, v, naar), blad); doos.append(laag);
    window.__handen?.(); window.__geluid?.speel(geluid);
    blad.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${r > 0 ? -180 : 180}deg)` }], { duration: 800, easing: 'cubic-bezier(.45,.05,.3,1)' })
      .finished.then(() => { klaar?.(); requestAnimationFrame(() => { laag.remove(); schermBezig = false; }); });
  }
  const beginscherm = () => document.querySelector('.laag-ui.sluier.in:not(.scherm-hul) > .opzet');
  const stapNr = op => [...op.querySelectorAll('.stappen [data-naar]')].findIndex(x => x.classList.contains('nu'));
  // beginscherm: een andere stap = een bladzijde omslaan
  document.addEventListener('click', e => {
    const b = e.target.closest('.opzet :is(.stappen [data-naar], #vorige, #volgende)'); if (!b || schermBezig) return;
    const op = b.closest('.opzet'), i0 = stapNr(op), oud = { el: kopie(op) };
    setTimeout(() => { const i1 = stapNr(op); if (i1 !== i0 && op.isConnected) omslaanScherm(op.parentElement, oud, { el: kopie(op) }, i1 > i0 ? 1 : -1); }, 0);
  }, true);
  // Terug naar het spel terwijl het beginscherm eronder ligt: eerst terugbladeren naar het beginscherm, dan pas dicht
  document.addEventListener('click', e => {
    const t = e.target.closest('.boek-vak .inst-terug'); if (!t || echtDicht) return;
    const op = beginscherm(); if (!op || !bureauEl || schermBezig) return;
    e.stopImmediatePropagation(); e.preventDefault();
    const oud = { el: kopie(vak), scroll: body?.scrollLeft };
    vak.classList.add('sluit');
    omslaanScherm(bureauEl, oud, { el: kopie(op) }, -1, () => { echtDicht = true; t.click(); echtDicht = false; }, 'hoofdstuk');
  }, true);

  addEventListener('inst-open', e => {
    const p = e.detail.paneel;
    vak = document.createElement('div'); vak.className = 'boek-vak';
    if (window.__thema === 'kerst') vak.classList.add('groen');   // het Grote Boek van de Kerstman is groen
    vak.append(p.querySelector('.inst-kop'), p.querySelector('.inst-body'));
    voet = document.createElement('div'); voet.className = 'boek-voet';
    vel = document.createElement('div'); vel.className = 'boek-vel'; vel.innerHTML = '<div class="kant voor"></div><div class="kant achter"></div>';
    vak.append(voet, vel);
    // het boek ligt op het bureau van de Sint, met zijn handen ernaast (Daniel, 29 nov). Kerst volgt met eigen beeld en clip.
    const bureau = document.createElement('div'); bureau.className = 'boek-bureau'; bureauEl = bureau;
    if (window.__thema !== 'kerst') { handen(bureau); vak.classList.add('op-bureau'); }
    else { bureau.classList.add('zonder'); vak.classList.add('vol'); }   // Kerst: zelfde maat als het beginscherm, nog zonder bureau
    bureau.append(vak); p.append(bureau);
    // geopend vanaf het beginscherm: dat scherm slaat om naar het boek (in inst-getekend, als de inhoud er staat)
    const op = beginscherm(); openVan = op ? { el: kopie(op) } : null;
    if (openVan) vak.style.visibility = 'hidden';
    body = vak.querySelector('.inst-body');
    body.addEventListener('wheel', ev => { if (Math.abs(ev.deltaY) > 20 || Math.abs(ev.deltaX) > 20) { ev.preventDefault(); sla(ev.deltaY + ev.deltaX > 0 ? 1 : -1); } }, { passive: false });
    vak.addEventListener('click', ev => { const k = ev.target.closest('[data-boek]'); if (k) sla(+k.dataset.boek); });
    // ander hoofdstuk = een bladzijde omslaan (Daniel): vooruit als het hoofdstuk verderop staat, anders terug
    vak.addEventListener('click', ev => { const b = ev.target.closest('[data-tab]');
      if (b && b.dataset.tab !== tabNu && !bezig) wissel = { bron: kloon(), blad, r: VOLGORDE.indexOf(b.dataset.tab) > VOLGORDE.indexOf(tabNu) ? 1 : -1, van: tabNu, naar: b.dataset.tab, oud: wijzers() }; }, true);
    addEventListener('keydown', function toets(ev) {
      if (!p.isConnected) return removeEventListener('keydown', toets);
      if (ev.target.closest?.('input, textarea, select') || p.querySelector('.wiz')) return;
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown') sla(1); if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') sla(-1);
    });
    // als een tekstvak focus krijgt op een bladzijde die niet in beeld is: naar die bladzijde
    body.addEventListener('focusin', ev => { requestAnimationFrame(() => { const b = Math.floor((ev.target.getBoundingClientRect().left - body.getBoundingClientRect().left + body.scrollLeft) / spreadPx()); if (b !== blad) { blad = b; zet(); } }); });
    new ResizeObserver(() => body && zet()).observe(vak);
  });
  addEventListener('inst-getekend', e => {
    if (!body) return;
    const t = e.detail.tab; if (t !== tabNu) { tabNu = t; blad = 0; }
    body.querySelector('.smal').dataset.hoofdstuk = HOOFDSTUK[t] || '';
    // bladwijzers: tot en met dit hoofdstuk links, latere rechts (zoals in een echt boek)
    let eerste = true;
    vak.querySelectorAll('.inst-tabs [data-tab]').forEach(b => { const na = VOLGORDE.indexOf(b.dataset.tab) > VOLGORDE.indexOf(t) && b.offsetParent !== null;
      b.classList.toggle('na', na); b.classList.toggle('eerste-na', na && eerste); if (na) eerste = false; });
    const w = wissel; wissel = null;
    requestAnimationFrame(() => { zet(); if (w) draai(w.r, w.bron, w.blad, 0, w);
      if (openVan && !(t === 'uitleg' && body.querySelector('.uitleg-boek > .inst-uitleg'))) {   // 'Hoe werkt het?' eerst laten laden
        const o = openVan; openVan = null;
        omslaanScherm(bureauEl, o, { el: kopie(vak), scroll: body.scrollLeft }, 1, null, 'hoofdstuk');
        vak.style.visibility = '';
      } });
  });
})();
