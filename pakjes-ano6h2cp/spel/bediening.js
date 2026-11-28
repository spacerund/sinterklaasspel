// =====================================================================
//  BEDIENING — MIDI-pads (zoals de SMC Pad Pocket) en losse toetsen.
//  Elke knop wordt een "handtekening" zoals 'midi:noot:36' of 'toets:KeyA'.
//  Wie luistert krijgt { sig, in: true/false, naam }.  In Chrome werkt Web MIDI;
//  een Bluetooth-pad eerst koppelen in Audio-MIDI-configuratie (Mac).
// =====================================================================
(() => {
  const luisteraars = new Set();
  const stuur = (sig, ingedrukt, naam) => luisteraars.forEach(f => f({ sig, in: ingedrukt, naam }));
  const status = { midi: 'onbekend', apparaten: [], brug: false };

  // ---------- MIDI ----------
  function verwerk(e, bron) {
    const [st, d1, d2] = e.data, soort = st & 0xf0;
    if (soort === 0x90 && d2 > 0) stuur(`midi:noot:${d1}`, true, `${bron}, pad ${d1}`);
    else if (soort === 0x80 || (soort === 0x90 && d2 === 0)) stuur(`midi:noot:${d1}`, false, `${bron}, pad ${d1}`);
    else if (soort === 0xb0) stuur(`midi:cc:${d1}`, d2 >= 64, `${bron}, knop ${d1}`);
    else if (soort === 0xc0) { stuur(`midi:pc:${d1}`, true, `${bron}, programma ${d1}`); stuur(`midi:pc:${d1}`, false, ''); }
  }
  function koppel(access) {
    status.apparaten = [];
    access.inputs.forEach(inp => {
      inp.onmidimessage = e => verwerk(e, inp.name || 'MIDI');
      status.apparaten.push(inp.name || 'MIDI-apparaat');
    });
    window.dispatchEvent(new CustomEvent('bediening-status'));
  }
  function start() {
    if (!navigator.requestMIDIAccess) { status.midi = 'niet ondersteund'; return; }
    if (status.midi === 'aan') return;
    navigator.requestMIDIAccess().then(a => {
      status.midi = 'aan'; koppel(a);
      a.onstatechange = () => koppel(a);
    }).catch(() => { status.midi = 'geweigerd'; window.dispatchEvent(new CustomEvent('bediening-status')); });
  }
  start();

  // Chrome toont de toestemmingsvraag soms pas na een klik: bij de eerste klik nog eens vragen
  addEventListener('pointerdown', () => { if (status.midi !== 'aan') start(); }, { once: true });

  // ---------- toetsen (behalve spatie en Enter: die doet het spel zelf al) ----------
  const eigen = new Set(['Space', 'Enter', 'NumpadEnter', 'Escape', 'Tab']);
  const bezig = e => e.target.closest?.('input, textarea, select');
  addEventListener('keydown', e => { if (!e.repeat && !eigen.has(e.code) && !bezig(e)) stuur(`toets:${e.code}`, true, `toets ${e.key.length === 1 ? e.key.toUpperCase() : e.key}`); });
  addEventListener('keyup', e => { if (!eigen.has(e.code) && !bezig(e)) stuur(`toets:${e.code}`, false, ''); });

  window.__bediening = {
    luister(f) { luisteraars.add(f); return () => luisteraars.delete(f); },
    status, start, stuur,   // stuur: ook de afstandsbediening (afstand.js) levert hier knoppen aan
    // eenmalig de eerstvolgende knop opvangen (voor het leren in het menu)
    leer() { return new Promise(r => { const stop = this.luister(x => { if (x.in) { stop(); r(x); } }); }); },
  };
})();
