// Plaatjes bij vragen: verkleind (max 1200 px, jpeg) en bewaard in IndexedDB van deze browser.
// localStorage is daar te klein voor. Bij exporteren gaan ze als data-URL mee in het bestand.
(() => {
  const DB = 'cadeauspel-sint-plaatjes', STORE = 'p';
  let dbBelofte = null;
  const db = () => dbBelofte || (dbBelofte = new Promise((klaar, fout) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => klaar(r.result); r.onerror = () => fout(r.error);
  }));
  async function doe(modus, f) {
    const d = await db();
    return new Promise((klaar, fout) => {
      const t = d.transaction(STORE, modus), verzoek = f(t.objectStore(STORE));
      t.oncomplete = () => klaar(verzoek?.result); t.onerror = () => fout(t.error);
    });
  }
  async function verklein(bestand, max = 1200) {
    const img = await createImageBitmap(bestand);
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  }
  const cache = {};
  window.__plaatjes = {
    async bewaar(bestand) {
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const data = await verklein(bestand);
      await doe('readwrite', s => s.put(data, id)); cache[id] = data;
      return id;
    },
    async haal(id) { if (!id) return null; if (cache[id]) return cache[id]; const d = await doe('readonly', s => s.get(id)); if (d) cache[id] = d; return d || null; },
    weg(id) { delete cache[id]; return doe('readwrite', s => s.delete(id)); },
    async alle(ids) { const o = {}; for (const id of ids) { const d = await this.haal(id); if (d) o[id] = d; } return o; },
    async zetAlle(map) { for (const [id, d] of Object.entries(map || {})) { await doe('readwrite', s => s.put(d, id)); cache[id] = d; } },
  };
})();
