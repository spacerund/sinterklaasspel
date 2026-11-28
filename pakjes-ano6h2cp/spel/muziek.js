// Achtergrondmuziek: een flinterdun sfeertje (Daniels eigen nummer, bron assets/muziek/achtergrond-galm.mp3).
// Nummer speelt helemaal af, dan een ministilte, dan opnieuw van voren (Daniel: geen overvloeier, stilte is niet erg). Start bij de eerste klik of toets (browsers spelen pas
// geluid na een gebaar). Uitzetten of een minispel = uitfaden en pauzeren; daarna gaat hij verder vanaf hetzelfde
// punt en fadet langzaam in. Aan/uit en de plek in het nummer worden onthouden (ook na herladen).
(() => {
  const MUZIEK = { bestand: 'geluid/achtergrond.mp3', volume: 0.14, uit: 1.2, in: 5, stilte: 1.5 };
  // volumeregelaar op het scherm (0-100): 50 = 0,14 (de oude stand)
  const NIVEAU = 'cadeauspel-sint-muziekniveau';
  try { const n = +localStorage.getItem(NIVEAU); if (n >= 0 && localStorage.getItem(NIVEAU) !== null) MUZIEK.volume = 0.28 * n / 100; } catch {}
  const OPSLAG = 'cadeauspel-sint-muziek', PLEK = 'cadeauspel-sint-muziek-plek';
  let aan = true, plek0 = 0;
  try { aan = localStorage.getItem(OPSLAG) !== 'uit'; plek0 = parseFloat(localStorage.getItem(PLEK)) || 0; } catch {}
  let ctx = null, master = null, buf = null, gedoken = false, bezig = false, pauzeTimer = null;
  let zakTimer = null;
  let segStart = 0, segOffset = 0, lusBegin = 0, lusEind = 0;   // plek in het nummer en de lusgrenzen

  let boekOpen = false;   // het boek is open: dan speelt de lus uit geluid.js en zwijgt deze muziek
  const hoorbaar = () => aan && !gedoken && !boekOpen;
  // het nummer loopt van lusBegin tot lusEind (mp3-opvulling eraf), daarna MUZIEK.stilte seconden niets
  function grenzen() {
    const d = buf.getChannelData(0), drempel = 0.0005;
    let a = 0, b = d.length - 1;
    while (a < d.length && Math.abs(d[a]) < drempel) a++;
    while (b > a && Math.abs(d[b]) < drempel) b--;
    lusBegin = a / buf.sampleRate; lusEind = (b + 1) / buf.sampleRate;
  }
  const ronde = () => (lusEind - lusBegin) + MUZIEK.stilte;        // nummer + stilte
  // plan(start, plek): speel vanaf plek (0 = begin van het nummer, tot ronde(): in de stilte) en blijf herhalen
  function plan(start, p) {
    const lengte = lusEind - lusBegin;
    segStart = start; segOffset = p;
    let volgende = start + (ronde() - p);
    if (p < lengte) {
      const bron = ctx.createBufferSource(); bron.buffer = buf; bron.connect(master);
      bron.start(start, lusBegin + p, lengte - p);
    }
    // de volgende ronde inplannen; AudioContext-tijd staat stil tijdens een pauze, dus dat klopt vanzelf
    const wacht = () => { if (ctx.currentTime >= volgende - 2) plan(volgende, 0); else setTimeout(wacht, 500); };
    setTimeout(wacht, 500);
  }
  const plek = () => {
    if (!ctx || !buf) return plek0;
    return ((ctx.currentTime - segStart + segOffset) % ronde() + ronde()) % ronde();
  };

  function faden(naar, duur) {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(naar, t + duur);
  }

  async function bijwerken() {
    if (!ctx || !buf) return;
    clearTimeout(pauzeTimer);
    if (hoorbaar()) {
      if (ctx.state === 'suspended') await ctx.resume();               // verder vanaf hetzelfde punt
      faden(MUZIEK.volume, MUZIEK.in);                                  // langzaam infaden
    } else {
      faden(0, MUZIEK.uit);
      pauzeTimer = setTimeout(() => { if (!hoorbaar()) ctx.suspend(); }, MUZIEK.uit * 1000 + 100);   // echt pauzeren
    }
  }
  async function start() {
    if (window.__opening) return;   // openingsscherm speelt eerst het uitnodigingsmuziekje
    if (bezig) return;
    if (ctx) { if (hoorbaar() && ctx.state === 'suspended') bijwerken(); return; }
    bezig = true;
    try {
      ctx = new AudioContext();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      buf = await ctx.decodeAudioData(await fetch(MUZIEK.bestand).then(r => r.arrayBuffer()));
      grenzen();
      plan(ctx.currentTime + 0.1, Math.min(Math.max(plek0, 0), ronde() - 0.01));
      bijwerken();
    } catch { ctx = null; }
    bezig = false;
  }
  addEventListener('pointerdown', start, true);
  addEventListener('keydown', start, true);
  setInterval(() => { if (ctx && buf && ctx.state === 'running') try { localStorage.setItem(PLEK, plek().toFixed(1)); } catch {} }, 2000);

  window.__muziek = {
    get aan() { return aan; },
    zet(v) { aan = v; try { localStorage.setItem(OPSLAG, v ? 'aan' : 'uit'); } catch {} if (ctx) bijwerken(); else start(); },
    // zak(s, rest, uit): de muziek gaat s seconden naar een deel van haar volume (rest: 0 = helemaal stil, .25 = een kwart) en
    // komt dan rustig terug; uit = in hoeveel seconden ze wegzakt. Voor een deuntje uit geluid.js: een muzikaal deuntje krijgt
    // stilte, een los geluidje alleen wat ruimte.
    zak(s, rest = .25, uit = .18) { if (!ctx || !hoorbaar()) return; faden(MUZIEK.volume * rest, uit); clearTimeout(zakTimer);
      zakTimer = setTimeout(() => { if (ctx && hoorbaar()) faden(MUZIEK.volume, 1.6); }, s * 1000); },
    boek(v) { boekOpen = !!v; clearTimeout(zakTimer); bijwerken(); },   // boek open of dicht (geluid.js)
    duik(v) { gedoken = v; bijwerken(); },   // minispel of eindfilm: pauzeren en daarna verder
    get plek() { return plek(); },
    get lus() { return [lusBegin, lusEind]; },
    vernieuw() { bijwerken(); if (!ctx) start(); },
    get niveau() { return Math.round(MUZIEK.volume / 0.28 * 100); },
    set niveau(n) {
      n = Math.max(0, Math.min(100, Math.round(n)));
      MUZIEK.volume = 0.28 * n / 100; try { localStorage.setItem(NIVEAU, n); } catch {}
      if (ctx && hoorbaar()) faden(MUZIEK.volume, 0.2);
    },
  };
})();
