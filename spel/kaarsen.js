// Flikkerende kaarsen: een warme gloed over de wazige vlammen in de Kling-video, plus een zacht schijnsel rond
// elke kandelaar dat met zijn vlammen mee ademt. Posities gemeten in rust-loop.mp4 (procenten van het beeld).
(() => {
  const KAARS = {
    vlammen: [[2.7, 37.8], [6.0, 34.5], [9.2, 38.2], [87.0, 50.7], [89.7, 47.0], [92.4, 51.0]],
    schijnsels: [[6.0, 37.0, [0, 1, 2]], [89.7, 49.5, [3, 4, 5]]],   // midden van de kandelaar + welke vlammen
    basis: 0.28, flakker: 0.42, schijnBasis: 0.55, schijnFlakker: 0.45,
  };
  // Kerstman (29 nov): kandelaar links naast de boom en de kaars rechts bij de boekenkast, gemeten in video/kerst/rust-loop.mp4
  if (window.__thema === 'kerst') Object.assign(KAARS, {
    vlammen: [[19.2, 37.1], [21.5, 41.8], [86.0, 43.8]],
    schijnsels: [[20.3, 40.5, [0, 1]], [86.0, 45.5, [2]]],
  });
  const laag = document.getElementById('kaarsen'); if (!laag) return;
  const maak = (cls, [x, y]) => { const i = document.createElement('i'); i.className = cls; i.style.left = x + '%'; i.style.top = y + '%'; laag.append(i); return i; };
  const schijn = KAARS.schijnsels.map(s => ({ el: maak('schijn', s), vlammen: s[2] }));
  const vlam = KAARS.vlammen.map(p => ({ el: maak('vlam', p), nu: 0.5, doel: 0.5, snel: 0.15, volgende: 0 }));
  function stap(t) {
    for (const v of vlam) {
      if (t > v.volgende) {   // nieuw doel: meestal rustig, af en toe een flakkering
        const ruk = Math.random() < 0.12;
        v.doel = ruk ? Math.random() * 0.4 : 0.55 + Math.random() * 0.45;
        v.snel = ruk ? 0.35 : 0.06 + Math.random() * 0.1;
        v.volgende = t + (ruk ? 60 : 90 + Math.random() * 260);
      }
      v.nu += (v.doel - v.nu) * v.snel;
      v.el.style.opacity = (KAARS.basis + KAARS.flakker * v.nu).toFixed(3);
      v.el.style.transform = `translate(-50%, -50%) scale(${(0.92 + 0.14 * v.nu).toFixed(3)}, ${(0.9 + 0.2 * v.nu).toFixed(3)})`;
    }
    for (const s of schijn) {
      const gem = s.vlammen.reduce((a, i) => a + vlam[i].nu, 0) / s.vlammen.length;
      s.el.style.opacity = (KAARS.schijnBasis + KAARS.schijnFlakker * gem).toFixed(3);
    }
    requestAnimationFrame(stap);
  }
  requestAnimationFrame(stap);
})();
