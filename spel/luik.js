// =====================================================================
//  LUIK — verbinding met het online doorgeefluik (map doorgeefluik/, Cloudflare Worker).
//  Gedeeld door het spel (afstand.js) en de telefoonpagina (afstand.html).
//  Staat hier geen adres, dan werkt de afstandsbediening alleen thuis op hetzelfde wifi (tools/server.py).
// =====================================================================
(() => {
  // Vul hier het adres in nadat het luik is uitgerold, bijvoorbeeld 'wss://cadeauspel-luik.<account>.workers.dev'
  const ADRES = 'wss://cadeauspel-luik.cadeauspel-luik.workers.dev';

  // Proefadres via ?luik=ws://... mag alleen op een lokale pagina (ontwikkelen); nooit op de echte site.
  const lokaal = /^(localhost|127\.0\.0\.1|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
  const proef = lokaal ? new URLSearchParams(location.search).get('luik') : null;
  const adres = (proef && /^wss?:\/\/[^\s"'<>]+$/.test(proef) ? proef : ADRES).replace(/\/+$/, '');

  // verbind(code, rol, bij, opStatus) -> { stuur(bericht), sluit() }
  // Valt de verbinding weg (telefoon in de zak, wifi naar 4G), dan komt hij vanzelf terug.
  function verbind(code, rol, bij, opStatus = () => {}) {
    let ws = null, dicht = false, wacht = 500, hart = null, laatst = null, timer = null;
    // Altijd precies één verbinding: open() doet niets zolang er een open is of opengaat, er loopt hooguit één wachttimer, en een
    // oude verbinding die nog iets meldt telt niet meer mee. Eerder opende 'weer in beeld' er een én de wachttimer er een: na elke
    // slaapstand van telefoon of laptop kwam er zo een verbinding bij, knoppen kwamen dubbel aan en de kamer liep vol.
    const open = () => {
      clearTimeout(timer);
      if (dicht || (ws && ws.readyState < 2)) return;
      let s; try { s = ws = new WebSocket(`${adres}/kamer/${code}/ws?rol=${rol}`); } catch { return straks(); }
      s.onopen = () => { wacht = 500; opStatus(true); if (laatst) s.send(laatst); clearInterval(hart); hart = setInterval(() => { try { s.send('ping'); } catch {} }, 25000); };
      s.onmessage = e => { if (s !== ws || e.data === 'pong') return; try { bij(JSON.parse(e.data)); } catch {} };
      s.onclose = () => { if (s !== ws) return; clearInterval(hart); opStatus(false); straks(); };
      s.onerror = () => { try { s.close(); } catch {} };
    };
    const straks = () => { if (dicht) return; clearTimeout(timer); timer = setTimeout(open, wacht); wacht = Math.min(wacht * 2, 8000); };
    document.addEventListener('visibilitychange', () => { if (!document.hidden && (!ws || ws.readyState > 1)) { wacht = 500; open(); } });
    open();
    return {
      // onthoud = true: dit bericht opnieuw sturen na een herverbinding (de stand van het spel)
      stuur(bericht, onthoud = false) { const t = JSON.stringify(bericht); if (onthoud) laatst = t; if (ws && ws.readyState === 1) { try { ws.send(t); } catch {} } },
      sluit() { dicht = true; clearInterval(hart); clearTimeout(timer); try { ws.close(); } catch {} },
    };
  }
  window.__luik = { adres, proef: !!(proef && adres === proef.replace(/\/+$/, '')), verbind };
})();
