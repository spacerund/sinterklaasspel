// =====================================================================
//  BEDIENING — knoppen van de telefoon (afstand.js) en losse toetsen komen hier samen.
//  Elke knop wordt een "handtekening" zoals 'afstand:gooi' of 'toets:KeyA'.
//  Wie luistert krijgt { sig, in: true/false, naam }.
// =====================================================================
(() => {
  const luisteraars = new Set();
  const stuur = (sig, ingedrukt, naam) => luisteraars.forEach(f => f({ sig, in: ingedrukt, naam }));
  const status = { midi: 'uit', apparaten: [], brug: false };

  // MIDI-pads zijn eruit (Daniel, 29 nov): dat was alleen voor Daniels eigen pad, en vroeg spelers om MIDI-toestemming.
  // De telefoon (afstand.js) is nu de afstandsbediening; hij levert zijn knoppen hier aan via stuur().

  // ---------- toetsen (behalve spatie en Enter: die doet het spel zelf al) ----------
  const eigen = new Set(['Space', 'Enter', 'NumpadEnter', 'Escape', 'Tab']);
  const bezig = e => e.target.closest?.('input, textarea, select');
  addEventListener('keydown', e => { if (!e.repeat && !eigen.has(e.code) && !bezig(e)) stuur(`toets:${e.code}`, true, `toets ${e.key.length === 1 ? e.key.toUpperCase() : e.key}`); });
  addEventListener('keyup', e => { if (!eigen.has(e.code) && !bezig(e)) stuur(`toets:${e.code}`, false, ''); });

  window.__bediening = {
    luister(f) { luisteraars.add(f); return () => luisteraars.delete(f); },
    status, start() {}, stuur,   // stuur: ook de afstandsbediening (afstand.js) levert hier knoppen aan
    // eenmalig de eerstvolgende knop opvangen (voor het leren in het menu)
    leer() { return new Promise(r => { const stop = this.luister(x => { if (x.in) { stop(); r(x); } }); }); },
  };
})();
