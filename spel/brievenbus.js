// =====================================================================
//  BRIEVENBUS — gasten sturen vooraf opdrachten in (zie doorgeefluik/src/bus.js en tools/server.py).
//  Gedeeld door het spel (instellingen.js) en de gastenpagina (site/opdracht/).
//  Op een lokale pagina (ontwikkelen, thuis) is de bus de lokale server; online is het de worker van het doorgeefluik.
// =====================================================================
(() => {
  const lokaal = /^(localhost|127\.0\.0\.1|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
  const ONLINE = 'https://cadeauspel-luik.cadeauspel-luik.workers.dev';
  const adres = lokaal ? location.origin : ONLINE;
  // De site kan in een submap staan (live: een geheime map tot de lancering). Dit script staat in spel/, dus de site begint één map hoger.
  const basis = new URL('../', document.currentScript?.src || location.href).pathname;

  async function vraag(pad, lijf) {
    let r;
    try {
      r = await fetch(adres + pad, lijf === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lijf) });
    } catch { throw new Error('geen verbinding'); }
    let d = {}; try { d = await r.json(); } catch {}
    if (!r.ok) throw new Error(d.fout || 'er ging iets mis');
    return d;
  }
  // Welke brievenbus hoort bij deze browser: { code, sleutel, titel }. Eigen sleutel in de opslag, los van de instellingen
  // van het spel, zodat de landingspagina (uitnodigingskaart) en het spel dezelfde gebruiken.
  const OPSLAG = 'cadeauspel-bus';
  const mijn = () => { try { const b = JSON.parse(localStorage.getItem(OPSLAG)); return b?.code && b?.sleutel ? b : null; } catch { return null; } };
  const bewaarMijn = b => { try { b ? localStorage.setItem(OPSLAG, JSON.stringify(b)) : localStorage.removeItem(OPSLAG); } catch {} };
  // Uitnodiging op de telefoon gemaakt, spel op de laptop: de telefoon stuurt de link met #bus=code.sleutel mee. Die brievenbus
  // wordt dan de brievenbus van deze browser, zodat de opdrachten van gasten hier binnenkomen. Daarna gaat het stukje uit het adres.
  const mee = /(?:^#|&)bus=([A-Za-z0-9]+)\.([A-Za-z0-9_-]+)/.exec(location.hash);
  if (mee) {
    bewaarMijn({ code: mee[1], sleutel: mee[2], titel: '' });
    try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  }
  let bezig = null;
  window.__bus = {
    adres, mijn, bewaarMijn,
    // de brievenbus van deze browser, en anders een nieuwe (één tegelijk, ook als er twee keer om gevraagd wordt)
    // de brievenbus van deze browser, en anders (of als hij online niet meer bestaat) een nieuwe; één tegelijk
    zorgVoor: (titel = '') => bezig || (bezig = (async () => {
      const oud = mijn();
      if (oud) {
        try { await vraag('/bus/' + oud.code); return oud; }
        catch (e) { if (!/bestaat niet/.test(e.message)) return oud; bewaarMijn(null); }   // geen verbinding: de oude houden
      }
      const d = await vraag('/bus/nieuw', { titel }), b = { code: d.code, sleutel: d.sleutel, titel };
      bewaarMijn(b); return b;
    })().finally(() => { bezig = null; })),
    nieuw: titel => vraag('/bus/nieuw', { titel }),                 // -> { code, sleutel }
    stand: code => vraag('/bus/' + code),                           // -> { open, titel }
    stuur: (code, inzending) => vraag('/bus/' + code, inzending),   // -> { ok }
    lees: (code, sleutel) => vraag('/bus/' + code + '/lees', { sleutel }),
    weg: (code, sleutel, ids) => vraag('/bus/' + code + '/weg', { sleutel, ids }),
    link: code => location.origin + basis + 'opdracht/#' + code,           // de gastenpagina staat op dezelfde site als het spel
    // Thuis op 'localhost' kan een telefoon die link niet openen: dan het adres van deze laptop op het wifi (tools/server.py /adres).
    linkVoorGasten: async code => {
      if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return location.origin + basis + 'opdracht/#' + code;
      try { const a = (await (await fetch('/adres')).json()).adres; if (a) return a + basis + 'opdracht/#' + code; } catch {}
      return location.origin + basis + 'opdracht/#' + code;
    },
  };
})();
