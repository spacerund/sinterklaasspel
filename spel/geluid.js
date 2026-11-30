// =====================================================================
//  GELUID — korte deuntjes en spelgeluiden op vaste momenten (Daniel, 28 nov: liever veel korte geluiden en een zachte lus
//  dan lange nummers, dan is het nooit stil).
//  Het spel roept alleen een moment aan:  window.__geluid.speel('boek')
//  Welke geluid daarbij hoort staat in MOMENT hieronder. Staat er bij een moment niets, dan blijft het stil; een bestand
//  toevoegen is dus: het in site/spel/geluid/ zetten en hier één regel invullen.
//  Tijdens een muzikaal deuntje (muziek: true) valt de achtergrondmuziek helemaal stil; bij een los geluidje zakt ze alleen wat (muziek.js, zak()).
// =====================================================================
(() => {
  const MOMENT = {
    ronde:      null,   // GEPARKEERD (Daniel, 28 nov): 'Zie ginds' (geluid/jingle-zie-ginds.mp3, volume .28, muziek: true) voelde bij elke ronde niet goed.
                        // Zijn voorkeur als hij terugkomt: alleen bij de start van het spel (ronde 1), niet bij ronde 2 en 3.
    boek:       { bestand: 'geluid/jingle-hoor-wie-klopt-daar.mp3', volume: .18, muziek: true }, // de camera is na de worp terug bij de Sint (aangeroepen in spel.js, na de worp)
    getal:      { bestand: 'geluid/jingle-dobbelgetal.mp3', volume: .07, muziek: 'blijft' },          // de stenen liggen stil en het gegooide getal licht op (zachte opname, daarom harder)
    dicht:      { bestand: 'geluid/boek-dicht.mp3', volume: .14 },                   // de kaft valt dicht (aangeroepen in index.html, op BOEK.dichtKlap)
    blad:       { bestand: 'geluid/blad.mp3', volume: .075, muziek: 'blijft' },        // een bladzijde omslaan in het Grote Boek (Daniel, 29 nov; boek.js)
    hoofdstuk:  { bestand: 'geluid/hoofdstuk.mp3', volume: .075, muziek: 'blijft' },   // naar een ander hoofdstuk bladeren (meer bladzijden tegelijk)
    // nog zonder geluid (namen staan klaar, het spel roept ze al aan of gaat dat doen):
    dubbel: null, pak: null, geef: null, steel: null, goed: null, fout: null, winst: null, verlies: null, slot: null,
  };
  const klaar = {};   // geladen geluiden
  let aan = true; try { aan = localStorage.getItem('cadeauspel-sint-geluid') !== 'uit'; } catch {}
  let laatste = null;

  function speel(naam) {
    const m = MOMENT[naam]; if (!aan || !m) return;
    try {
      const a = klaar[naam] || (klaar[naam] = new Audio(m.bestand));
      if (laatste && laatste !== a) { laatste.pause(); }       // nooit twee deuntjes door elkaar
      a.currentTime = 0; a.volume = m.volume ?? .5; laatste = a;
      // muziek: true = een muzikaal deuntje: de achtergrondmuziek gaat er helemaal voor opzij (twee melodieën door elkaar klinkt vals)
      // muziek: 'blijft' = de achtergrondmuziek loopt gewoon door (een zacht pingetje heeft geen ruimte nodig)
      if (m.muziek !== 'blijft') window.__muziek?.zak?.((isFinite(a.duration) && a.duration ? a.duration : m.muziek ? 6 : 2) + .1, m.muziek === true ? 0 : .25);
      a.play().catch(() => {});   // vóór de eerste klik mag de browser nog geen geluid maken
    } catch {}
  }
  // alvast ophalen, zodat het eerste deuntje niet te laat komt
  addEventListener('pointerdown', () => { for (const n in MOMENT) if (MOMENT[n] && !klaar[n]) { klaar[n] = new Audio(MOMENT[n].bestand); klaar[n].preload = 'auto'; } }, { once: true, capture: true });

  // ---------- lus onder het open boek ----------
  // Volgorde (Daniel, 28 nov): eerst het deuntje 'boek' (Hoor wie klopt daar) terwijl het boek opengaat, daarna komt deze lus
  // erin, heel zacht, zolang de Sint voorleest. De gewone achtergrondmuziek zwijgt dan (muziek.js, boek()).
  // De knop Muziek en de volumeschuif in het menu gelden voor de achtergrondmuziek en deze lus samen; de korte
  // spelgeluiden (deuntje, ping, boek dicht) blijven altijd.
  // Naadloos: het bestand wordt in het geheugen bijgesneden (een mp3 heeft altijd een fractie stilte aan begin en eind) en
  // dan als één doorlopende lus afgespeeld. Niet tijdens karaoke of een minispel.
  const LUS = { bestand: 'geluid/lus-boek.mp3', volume: .03, in: 1.8, uit: 1.0 };
  let lctx = null, lgain = null, lbuf = null, lbron = null, lusAan = false, laden = null;
  async function lusKlaar() {
    if (lbuf) return true;
    if (!laden) laden = (async () => {
      lctx = new AudioContext(); lgain = lctx.createGain(); lgain.gain.value = 0; lgain.connect(lctx.destination);
      lbuf = await lctx.decodeAudioData(await fetch(LUS.bestand).then(r => r.arrayBuffer()));
    })().catch(() => { laden = null; });
    await laden; return !!lbuf;
  }
  function lusGrenzen() {   // eerste en laatste hoorbare monster
    const d = lbuf.getChannelData(0), dr = 0.0005; let a = 0, b = d.length - 1;
    while (a < d.length && Math.abs(d[a]) < dr) a++; while (b > a && Math.abs(d[b]) < dr) b--;
    return [a / lbuf.sampleRate, (b + 1) / lbuf.sampleRate];
  }
  // de volumeschuif Muziek (0-100, 50 = gewoon) regelt ook de lus, in dezelfde verhouding
  let doel = 0;
  const lusDoel = () => LUS.volume * Math.max(0, Math.min(2, (window.__muziek?.niveau ?? 50) / 50));
  function lusVolume() { const n = lusDoel(); if (!lgain || Math.abs(n - doel) < .0005) return; doel = n;
    const t = lctx.currentTime; lgain.gain.cancelScheduledValues(t); lgain.gain.setValueAtTime(lgain.gain.value, t); lgain.gain.linearRampToValueAtTime(n, t + .2); }
  let boekOpen = false;
  async function lus(v) {
    // de gewone muziek zwijgt zolang het boek open is. Dat hangt aan het boek, niet aan deze lus: stond de muziek uit, dan liep
    // de lus nooit, hoorde de gewone muziek nooit dat het boek weer dicht was en bleef ze stil nadat je haar weer aanzette.
    v = !!v; if (v !== boekOpen) { boekOpen = v; window.__muziek?.boek?.(v); }
    v = v && aan && window.__muziek?.aan !== false;   // de knop Muziek in het menu geldt ook voor deze lus
    if (v === lusAan) { if (v) lusVolume(); return; } lusAan = v;
    if (v) {
      if (!(await lusKlaar()) || !lusAan) return;
      if (lctx.state === 'suspended') await lctx.resume();
      if (!lbron) { const [van, tot] = lusGrenzen(); lbron = lctx.createBufferSource(); lbron.buffer = lbuf; lbron.loop = true; lbron.loopStart = van; lbron.loopEnd = tot; lbron.connect(lgain); lbron.start(0, van); }
      doel = lusDoel(); const t = lctx.currentTime; lgain.gain.cancelScheduledValues(t); lgain.gain.setValueAtTime(lgain.gain.value, t); lgain.gain.linearRampToValueAtTime(doel, t + LUS.in);
    } else if (lctx && lgain) {
      const t = lctx.currentTime; lgain.gain.cancelScheduledValues(t); lgain.gain.setValueAtTime(lgain.gain.value, t); lgain.gain.linearRampToValueAtTime(0, t + LUS.uit);
      setTimeout(() => { if (!lusAan && lctx.state === 'running') lctx.suspend(); }, LUS.uit * 1000 + 150);   // pauzeren: de volgende keer verder waar hij was
    }
  }
  // het boek is open = de Sint is aan het lezen, en er staat geen karaoke of minispel overheen
  setInterval(() => { lus(window.__sint?.toestand === 'lezen' && !document.querySelector('.karaoke, .minispel')); }, 150);

  window.__geluid = {
    get lus() { return { aan: lusAan, volume: lgain ? +lgain.gain.value.toFixed(4) : 0 }; },
    speel, momenten: () => Object.keys(MOMENT),
    get aan() { return aan; },
    zet(v) { aan = !!v; try { localStorage.setItem('cadeauspel-sint-geluid', aan ? 'aan' : 'uit'); } catch {} if (!aan && laatste) laatste.pause(); },
  };
})();
