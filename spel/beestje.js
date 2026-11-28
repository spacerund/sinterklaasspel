// Easter egg: op willekeurige momenten zit er een lieveheersbeestje op het dichte boek (alleen als de Sint rustig zit of slaapt).
// Het doet zijn eigen ding: kruipt of landt, treuzelt, zit stil, poetst zijn voelsprieten, klapt zijn schildjes open,
// draait rondjes en kruipt weer weg of vliegt op. Plek: het vrije voorstuk van de kaft (procenten van het 16:9-podium,
// gemeten op video/rust-loop.mp4), waar de handen niet liggen.
(() => {
  const VAK = { x0: 38, x1: 66, y0: 88.6, y1: 92.4 };          // waar hij mag lopen
  const WACHT = [60000, 150000];                                // ms tot de volgende kans (1-2,5 min); les 2026: niemand zag hem, dus vaker
  const PAS_NA = 3 * 60 * 1000;                                  // pas 3 minuten na het begin van het spel doet hij mee
  const SNEL = 2.2;                                             // procent van de breedte per seconde (gemiddeld)
  const podium = document.getElementById('podium');
  const el = document.createElement('div');
  el.className = 'beestje'; el.setAttribute('aria-hidden', 'true');
  // lijf = foto (img/lieveheersbeestje.png, ChatGPT, van bovenaf zonder pootjes); pootjes, sprieten en vleugels in code.
  // De foto is in drie stukken geknipt: kop met halsschild, linker- en rechterschild (die kunnen openklappen).
  const S = .0181, IX = -624 * S, IY = -14.74, IW = 1254 * S, NAAD = -8.8;       // foto -> svg-eenheden; NAAD = scharnier schildjes
  const foto = clip => `<image href="img/lieveheersbeestje.png" x="${IX}" y="${IY}" width="${IW}" height="${IW}" clip-path="url(#${clip})"/>`;
  el.innerHTML = `<svg viewBox="-14 -18 28 32">
      <defs>
        <clipPath id="lhb-kop"><rect x="-10" y="-16" width="20" height="${NAAD + 16.4}"/></clipPath>
        <clipPath id="lhb-l"><rect x="-10" y="${NAAD - .6}" width="10.05" height="20"/></clipPath>
        <clipPath id="lhb-r"><rect x="-.05" y="${NAAD - .6}" width="10" height="20"/></clipPath>
      </defs>
      <g class="poten" stroke="#120806" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path class="p1" d="M-5 -5 L-9 -7 L-11 -10"/><path class="p2" d="M-6 -1 L-10 0 L-12 1"/><path class="p1" d="M-5 3 L-9 5 L-10 8"/>
        <path class="p2" d="M5 -5 L9 -7 L11 -10"/><path class="p1" d="M6 -1 L10 0 L12 1"/><path class="p2" d="M5 3 L9 5 L10 8"/>
      </g>
      <g class="sprieten" stroke="#120806" stroke-width=".75" fill="none" stroke-linecap="round"><path class="s1" d="M-1.6 -12.6 Q-3.4 -15.6 -5.4 -16.2"/><path class="s2" d="M1.6 -12.6 Q3.4 -15.6 5.4 -16.2"/></g>
      <g class="vleugels" fill="rgba(240,225,200,.5)" stroke="rgba(60,30,20,.45)" stroke-width=".35">
        <ellipse class="v1" cx="-6.5" cy="0" rx="5.5" ry="9" transform="rotate(25 -6.5 0)"/><ellipse class="v2" cx="6.5" cy="0" rx="5.5" ry="9" transform="rotate(-25 6.5 0)"/></g>
      <ellipse cx="0" cy="-1" rx="6.4" ry="7.4" fill="#1a0806"/>
      <g class="schild-l">${foto('lhb-l')}</g><g class="schild-r">${foto('lhb-r')}</g>
      ${foto('lhb-kop')}
    </svg>`;
  const schildL = el.querySelector('.schild-l'), schildR = el.querySelector('.schild-r');
  let schildHoek = 0;
  function schildjes(dt) {   // openklappen rond het scharnier bij de naad
    const doel = el.classList.contains('open') ? 38 : 0;
    schildHoek += Math.max(-150 * dt, Math.min(150 * dt, doel - schildHoek));
    schildL.setAttribute('transform', `rotate(${schildHoek} 0 ${NAAD})`); schildR.setAttribute('transform', `rotate(${-schildHoek} 0 ${NAAD})`);
  }
  podium.appendChild(el);

  // zichtbaar als het boek dicht op tafel ligt: in rust, slapend, en ook tijdens het dobbelen (dan schuift hij met het beeld mee)
  // klok vanaf het begin van het spel (stand.begon; bij 'verder spelen' zonder begintijd: vanaf nu)
  let sessieStart = Date.now(), testen = false;
  const wakker = () => { if (testen) return true; const st = window.__spel?.stand; if (!st || st.ronde == null) return false;
    return Date.now() - (st.begon || sessieStart) > PAS_NA; };
  const mag = () => {
    if (!wakker()) return false;
    const t = window.__sint?.toestand;
    return (t === 'rust' || t === 'slapen' || t === 'kijken' || t === 'reactie') && !podium.classList.contains('ingezoomd') && !document.hidden
      && !document.querySelector('.spel > .sluier, .karaoke, .minispel, .inst');   // niet op donkere tussenschermen of over een spelletjes/muziek/instellingen
  };
  const kans = p => Math.random() < p, tussen = (a, b) => a + Math.random() * (b - a);
  const mid = (VAK.x0 + VAK.x1) / 2;
  let x = 0, y = 0, hoek = 0, doelHoek = 0, hoog = 0, actief = false, vorige = 0, volgende = 0;
  let doe = 'lopen', klaarOp = 0, snel = 1, vertrek = 0;
  // de staf in het beeld (rust-loop): schacht op x 67,7%, zichtbaar van onder de knop (37%) tot boven de mouw (72%)
  const STAF = { x: 67.7, onder: 72, boven: 37.5, diepte: .82 };
  let naarStaf = false, opStaf = false, stafPauze = 0;
  const zet = (wat, duur) => { doe = wat; klaarOp = performance.now() + duur * 1000;
    el.classList.toggle('poetst', wat === 'poetsen'); el.classList.toggle('open', wat === 'vleugels' || wat === 'vliegen'); };
  function plan() { volgende = performance.now() + tussen(WACHT[0], WACHT[1]); }
  let zinInTest = false;
  const zinIn = () => { if (zinInTest) { zinInTest = false; return true; } return Math.random() < .85; };   // de helft van de keren komt hij niet
  // waar hij logisch kan opduiken en verdwijnen (procenten van het podium; looproute van buiten naar de kaft):
  // rechts achter de zijkant van het boek (daar kun je niet achter kijken), over de achterrand tussen de handen door,
  // of over de tafel vanaf/tot helemaal links of rechts uit beeld. Links langs het boek kan niet: daar zie je de zijkant.
  const ROUTES = {
    rechts: () => [[69, tussen(89.6, 92.2)]],
    achter: () => [[tussen(49.5, 52), 86.6]],
    // over de tafel tot recht onder de rand, dan kaarsrecht omhoog tegen de staande voorkant van het boek (Daniel: perspectief)
    tafelL: () => { const kx = tussen(38.6, 41); return [[-3, tussen(96, 98.5)], [kx, 95.4], [kx, 92.9]]; },
    tafelR: () => { const kx = tussen(62.5, 65.4); return [[103, tussen(96, 98.5)], [kx, 95.2], [kx, 92.7]]; },
  };
  const kiesRoute = () => { const r = Math.random(); return r < .35 ? 'rechts' : r < .6 ? 'achter' : r < .8 ? 'tafelL' : 'tafelR'; };
  let klimt = false;   // tegen de voorkant van het boek op of af
  let route = null, routeEind = '';
  function loopRoute(punten, dan) { route = punten; routeEind = dan; zet('route', 60); }
  function verschijn() {
    actief = true; el.style.opacity = ''; hoog = 0; opStaf = naarStaf = false; vertrek = performance.now() + tussen(12000, 60000);   // zo lang heeft hij zin om te blijven
    const pts = ROUTES[kiesRoute()]();
    [x, y] = pts[0];
    const binnen = [tussen(VAK.x0 + 3, VAK.x1 - 3), tussen(VAK.y0 + .5, VAK.y1 - .5)];
    hoek = doelHoek = Math.atan2((pts[1] || binnen)[0] - x, -((pts[1] || binnen)[1] - y) / .62) * 180 / Math.PI;
    snel = pts.length > 1 ? tussen(1.2, 1.6) : tussen(.7, 1);   // over de tafel wat vlotter
    loopRoute([...pts.slice(1), binnen], 'kies');
    el.classList.add('zicht');
  }
  // een punt net buiten het beeld (links, rechts of boven)
  function buitenBeeld() { const k = Math.random(); return k < .25 ? [-4, tussen(45, 80)] : k < .5 ? [104, tussen(45, 80)] : [tussen(15, 85), -6]; }
  let vlucht = null;
  function vlieg(tx, ty, landt, vanBoek = false) {
    const afstand = Math.hypot(tx - x, (ty - y) * .56), snel = podium.classList.contains('gooit') ? 55 : 38;   // procent per seconde
    opStaf = false;
    vlucht = { fx: x, fy: y, tx, ty, landt, van: vanBoek, t0: performance.now(), duur: Math.max(.5, Math.min(2.2, afstand / snel)) };
    hoek = doelHoek = Math.atan2(tx - x, -(ty - y) * .56) * 180 / Math.PI;   // met de kop de vliegrichting in
    zet('vliegen', vlucht.duur + 5);
  }
  function weg(snelweg) { actief = false; el.classList.remove('zicht', 'loopt', 'poetst', 'open'); if (snelweg) el.classList.add('snelweg');
    setTimeout(() => el.classList.remove('snelweg'), 400); plan(); }
  // wat gaat hij hierna doen? (zijn eigen ding)
  function kies(nu) {
    if (nu > vertrek) {
      if (kans(.2)) { zet('vleugels', .7); doelHoek = hoek; el.dataset.dan = 'wegvliegen'; return; }   // af en toe vliegt hij weg
      const pts = ROUTES[kiesRoute()]().reverse(); snel = pts.length > 1 ? tussen(1.2, 1.6) : tussen(.8, 1.2); loopRoute(pts, 'weg'); return;   // anders lopend weg
    }
    if (x > 56 && kans(.12)) { zet('vleugels', .6); el.dataset.dan = 'staf'; return; }   // hupje naar de staf
    const r = Math.random();
    if (r < .42) { snel = tussen(.45, 1.4); doelHoek = hoek + tussen(-70, 70); zet('lopen', tussen(1, 4.5)); }
    else if (r < .62) zet('stil', kans(.35) ? tussen(8, 25) : tussen(.8, 3));   // soms gewoon lang ergens zitten
    else if (r < .76) zet('poetsen', tussen(1.4, 3));
    else if (r < .88) { doelHoek = hoek + (kans(.5) ? 1 : -1) * tussen(90, 200); zet('draaien', 1.4); }
    else { zet('vleugels', tussen(.8, 1.6)); el.dataset.dan = ''; }
  }
  let vorigeSint = '';
  function letOpDeSint() {
    const t = window.__sint?.toestand;
    if (actief && t !== vorigeSint && t === 'reactie' && doe !== 'vliegen' && doe !== 'route') { doelHoek = 0; zet('draaien', 1.2); setTimeout(() => { if (actief && doe === 'draaien') zet('stil', tussen(2, 5)); }, 1200); }
    vorigeSint = t;
  }
  function lus(nu) {
    letOpDeSint();
    const dt = Math.min(.05, (nu - vorige) / 1000 || 0); vorige = nu;
    if (!actief) { if (mag() && nu > volgende) { if (zinIn()) verschijn(); else plan(); } }
    else if (!mag()) {
      // het boek gaat open: schrikken en wegvliegen (een karaktertje verdwijnt niet zomaar); anders (tussenscherm e.d.) zacht weg
      const t = window.__sint?.toestand;
      if ((t === 'openen' || t === 'lezen') && doe !== 'vliegen' && !document.hidden) { const [bx, by] = buitenBeeld(); el.classList.add('open'); vlieg(bx, by, false); }
      else if (doe !== 'vliegen') weg(true);
    }
    if (actief && (mag() || doe === 'vliegen')) {
      const draai = (max) => { hoek += Math.max(-max * dt, Math.min(max * dt, ((doelHoek - hoek + 540) % 360) - 180)); };
      let loopt = false;
      if (doe === 'vliegen') {
        // rechte vlucht met een beetje gewiebel; zelfde grootte (geen nep-zoom), alleen los van de kaft (schaduw)
        const f = Math.min(1, (nu - vlucht.t0) / (vlucht.duur * 1000)), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        x = vlucht.fx + (vlucht.tx - vlucht.fx) * e + Math.sin(nu / 90) * .25;
        y = vlucht.fy + (vlucht.ty - vlucht.fy) * e + Math.cos(nu / 110) * .3;
        hoog = vlucht.landt ? Math.sin(Math.PI * Math.min(1, f * 1.1)) * .8 + (1 - e) * (vlucht.van ? 0 : .8) : Math.min(1, f * 3);
        if (f >= 1) { if (vlucht.landt) { hoog = 0;
            if (naarStaf) { naarStaf = false; opStaf = true; hoek = doelHoek = 0; zet('staf', 60); }
            else { zet('stil', tussen(.6, 1.8)); vertrek = Math.max(vertrek, nu + tussen(5000, 12000)); } } else weg(false); }
      }
      else if (doe === 'vleugels') { if (nu > klaarOp) {
        const dan = el.dataset.dan; el.dataset.dan = '';
        if (dan === 'wegvliegen') { const [bx, by] = buitenBeeld(); vlieg(bx, by, false); }
        else if (dan === 'staf') { vlieg(STAF.x, STAF.onder, true); naarStaf = true; }
        else if (dan === 'verhuizen') { let tx, ty; do { tx = tussen(VAK.x0 + 2, VAK.x1 - 2); ty = tussen(VAK.y0, VAK.y1); } while (Math.abs(tx - x) < 9); vlieg(tx, ty, true, true); }
        else kies(nu); } }
      else if (doe === 'staf') {   // de staf op klimmen, met af en toe een pauze; bovenin (onder de knop) blijft hij zitten
        if (stafPauze > 0) stafPauze -= dt;
        else { y -= 1.1 * dt; x = STAF.x + Math.sin(nu / 400) * .08; loopt = true; if (kans(dt * .35)) stafPauze = tussen(.8, 3); }
        hoek += (((Math.sin(nu / 700) * 8) - hoek) * dt * 3);   // kopje een beetje heen en weer
        if (y <= STAF.boven) { zet('stafTop', tussen(6, 18)); }
      }
      else if (doe === 'stafTop') { if (kans(dt * .3)) { el.classList.add('poetst'); setTimeout(() => el.classList.remove('poetst'), 700); }
        if (nu > klaarOp) { zet('vleugels', .7); el.dataset.dan = 'wegvliegen'; } }
      else if (doe === 'route') {   // naar het volgende punt van de route lopen
        const [tx, ty] = route[0];
        // tegen de staande voorkant van het boek (tussen tafel en kaft): recht omhoog of omlaag, kop in de looprichting
        klimt = Math.abs(tx - x) < .05 && y > 92.4 && y < 95.8 && ty > 92.4 && ty < 95.8;
        if (klimt) {
          doelHoek = ty < y ? 0 : 180; draai(320);
          const stap = SNEL * snel * dt * .7; y += Math.sign(ty - y) * Math.min(stap, Math.abs(ty - y)); x = tx;
        } else {
          doelHoek = Math.atan2(tx - x, -(ty - y) / .62) * 180 / Math.PI;
          draai(260);
          const r = hoek * Math.PI / 180;
          x += Math.sin(r) * SNEL * snel * dt; y -= Math.cos(r) * SNEL * snel * dt * .62;
        }
        loopt = true;
        if (Math.hypot(tx - x, (ty - y) / .62) < .7) { x = tx; y = ty; route.shift();   // precies op het punt, zodat de klim kaarsrecht begint
          if (!route.length) { if (routeEind === 'weg') weg(false); else kies(nu); } }
      }
      else if (doe === 'lopen') {
        if (kans(dt * 1.5)) doelHoek = hoek + tussen(-50, 50);         // slingeren
        {   // binnen het vak blijven
          if (y < VAK.y0) doelHoek = x < mid ? 135 : 225; if (y > VAK.y1) doelHoek = x < mid ? 45 : -45;
          if (x < VAK.x0) doelHoek = 90; if (x > VAK.x1) doelHoek = -90;
        }
        draai(200);
        const r = hoek * Math.PI / 180;
        x += Math.sin(r) * SNEL * snel * dt; y -= Math.cos(r) * SNEL * snel * dt * .62;    // perspectief: diepte loopt trager
        loopt = true;

        if (nu > klaarOp) kies(nu);
      }
      else if (doe === 'draaien') { draai(140); loopt = true; if (nu > klaarOp) kies(nu); }
      else { if (doe === 'stil' && kans(dt * .25)) { el.classList.add('poetst'); setTimeout(() => { if (doe !== 'poetsen') el.classList.remove('poetst'); }, 500); }
        if (nu > klaarOp) kies(nu); }                          // stil, poetsen
      el.classList.toggle('loopt', loopt); schildjes(dt);
      // in de lucht: even groot, iets minder plat, en los van de kaft (hoger in beeld, schaduw verder weg)
      // perspectief: hoe hoger in beeld (verder de kamer in), hoe kleiner; op het boek gewoon 1
      if (doe !== 'route') klimt = false;
      const plat = opStaf || klimt ? 1 : .62 + .12 * Math.min(1, hoog), diepte = opStaf ? STAF.diepte : .35 + .65 * Math.max(0, Math.min(1, (y - 15) / (VAK.y0 - 15)));
      el.style.left = x + '%'; el.style.top = (y - hoog * 1.6 * diepte) + '%';
      el.style.setProperty('--schaduw', (hoog * 1.4 * diepte).toFixed(2) + 'cqw');
      el.style.transform = `translate(-50%, -50%) scale(${diepte.toFixed(3)}) scaleY(${plat}) rotate(${hoek}deg)`;
    }
    requestAnimationFrame(lus);
  }
  plan(); requestAnimationFrame(lus);
  window.__beestje = {
    // vast rustig moment (het spel wacht op een worp): bij de derde worp en daarna om de acht worpen komt hij zeker
    rustig(worpen) { if (actief || !wakker()) return; if (worpen === 3 || (worpen > 3 && (worpen - 3) % 8 === 0)) { volgende = 0; zinInTest = true; } },
    nu() { testen = true; volgende = 0; zinInTest = true; }, staf() { if (actief) { zet('vleugels', .6); el.dataset.dan = 'staf'; } }, get actief() { return actief; }, get doet() { return doe; },
    vertrek(hoe) { if (actief) { zet('vleugels', .7); el.dataset.dan = hoe || 'wegvliegen'; } }, get plek() { return [x, y, hoog]; } };
})();
