// =====================================================================
//  AFSTANDSBEDIENING — een telefoon in de kamer wordt de knop van het spel.
//  De spelleider opent 'Telefoon als afstandsbediening': daar staat een QR-code met een link.
//  Elke telefoon die de link opent bedient dit spel (kamercode van vier letters).
//
//  Er zijn twee kanalen (KANAAL hieronder):
//   - 'lokaal': via tools/server.py op het eigen netwerk (telefoon en scherm op hetzelfde wifi).
//   - 'online': via het doorgeefluik op internet (luik.js, map doorgeefluik/); werkt op elk netwerk.
//  Draait het spel thuis vanaf de eigen computer, dan wordt 'lokaal' gebruikt; staat het spel online, dan 'online'.
//  Een kanaal heeft: beschikbaar() -> belofte<adres|null>, luister(code, bij), stuur(code, bericht).
// =====================================================================
(() => {
  const KANAAL = {
    lokaal: {
      async beschikbaar() { try { const r = await fetch('/adres'); return r.ok ? (await r.json()).adres : null; } catch { return null; } },
      luister(code, bij) { const es = new EventSource(`/kamer/${code}/luister?rol=spel`); es.onmessage = e => { try { bij(JSON.parse(e.data)); } catch {} }; return es; },
      stuur(code, bericht) { return fetch(`/kamer/${code}/stuur?naar=telefoon`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bericht) }).catch(() => {}); },
    },
    online: (() => { let lijn = null; return {
      async beschikbaar() { return window.__luik?.adres ? location.origin : null; },
      luister(code, bij) { lijn = window.__luik.verbind(code, 'spel', bij); },
      stuur(code, bericht) { lijn?.stuur(bericht, bericht.t === 'staat'); },
    }; })(),
  };
  let kanaal = KANAAL.lokaal;

  // kamercode: vier letters, zonder klinkers (geen toevallige woorden); blijft gelijk zolang dit tabblad open is
  const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
  let code = null; try { code = sessionStorage.getItem('cadeauspel-kamer'); } catch {}
  if (!/^[A-Z]{4}$/.test(code || '')) { code = [...Array(4)].map(() => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); try { sessionStorage.setItem('cadeauspel-kamer', code); } catch {} }

  let adres = null, verbonden = false, laatste = null, paneel = null;
  // Eén telefoon is de dobbelsteen (Daniel, 27 nov): alleen de 'actieve' telefoon bedient het spel. De eerste die aanhaakt is
  // actief; een andere telefoon ziet 'er is al een telefoon' en kan het bewust overnemen. Uitzondering: Pepernotenpong, daar
  // spelen twee telefoons. De telefoon stuurt zijn eigen kenmerk (id) mee met elke knop.
  let actief = null; try { actief = sessionStorage.getItem('cadeauspel-telefoon') || null; } catch {}
  const zetActief = id => { actief = id; try { sessionStorage.setItem('cadeauspel-telefoon', id); } catch {} if (laatste) { laatste.actief = actief; kanaal.stuur(code, laatste); } };
  // proefadres (?luik=...) dwingt het online kanaal af; anders eerst lokaal proberen (thuis op hetzelfde wifi), dan online
  const kies = async () => {
    const thuis = await KANAAL.lokaal.beschikbaar();   // netwerkadres van deze computer, als het spel lokaal draait
    if (thuis && !window.__luik?.proef) return thuis;
    kanaal = KANAAL.online;
    return (await kanaal.beschikbaar()) && (thuis || location.origin);
  };
  const klaar = kies().then(a => {
    adres = a; if (!a) return;
    // staat het spel op localhost open, dan kan een telefoon daar niet bij: de link gebruikt het netwerkadres van deze computer
    if (!/^(localhost|127\.|\[::1\])/.test(location.hostname)) adres = location.origin;
    kanaal.luister(code, m => {
      if (m.t === 'erbij') { verbonden = true; dispatchEvent(new CustomEvent('afstand-erbij')); if (laatste) kanaal.stuur(code, laatste); if (paneel) teken(); }
      else if (m.t === 'knop' && typeof m.rol === 'string' && /^[a-z0-9-]{1,24}$/.test(m.rol)) {
        const id = typeof m.id === 'string' && /^[a-z0-9]{6,16}$/.test(m.id) ? m.id : null;
        if (m.rol === 'hallo') { if (id && !actief) zetActief(id); else if (laatste) kanaal.stuur(code, laatste); return; }
        if (m.rol === 'neem') { if (id) zetActief(id); return; }
        if (id && !actief) zetActief(id);                                   // spel herladen: wie het eerst drukt is de dobbelsteen
        if (id !== actief && !m.rol.startsWith('pong-')) return;            // een tweede telefoon doet niets (behalve bij pong)
        window.__bediening?.stuur('afstand:' + m.rol, !!m.in, 'telefoon');
      }
    });
  });

  const link = () => `${adres}${location.pathname.replace(/[^/]*$/, '')}afstand.html?k=${code}` + (kanaal === KANAAL.online ? '&l=1' + (window.__luik.proef ? '&luik=' + encodeURIComponent(window.__luik.adres.replace('localhost', new URL(adres).hostname)) : '') : '');
  function teken() {
    const vak = paneel.querySelector('.afstand-vak');
    if (!adres) {
      vak.innerHTML = `<h2>Telefoon als afstandsbediening</h2>
        <p>De verbinding voor telefoons is op dit moment niet beschikbaar. Speel verder met het toetsenbord: spatie om te gooien, Enter voor verder.</p>
        <div class="knoprij"><button data-sluit>Sluiten</button></div>`;
      return;
    }
    vak.innerHTML = `<h2>Telefoon als afstandsbediening</h2>
      <div class="afstand-qr">${window.qrSvg ? window.qrSvg(link()) : ''}</div>
      <p>Scan de code met de camera van je telefoon.${kanaal === KANAAL.lokaal ? ' De telefoon moet op hetzelfde wifi-netwerk zitten als dit scherm.' : ''}</p>
      <p class="afstand-link">${link().replace(/&/g, '&amp;')}</p>
      <p class="afstand-status">${verbonden ? 'Er is een telefoon verbonden. Eén telefoon is genoeg: geef hem door, net als een dobbelsteen.' : 'Nog geen telefoon verbonden.'}</p>
      <div class="knoprij"><button data-sluit>Sluiten</button></div>`;
  }
  async function toon() {
    if (paneel) return;
    await klaar;
    paneel = document.createElement('div'); paneel.className = 'afstand-paneel';
    paneel.innerHTML = '<div class="afstand-vak"></div>';
    document.body.append(paneel); teken();
    paneel.addEventListener('click', e => { if (e.target === paneel || e.target.closest('[data-sluit]')) { paneel.remove(); paneel = null; } });
  }

  const stijl = document.createElement('style');
  stijl.textContent = `
    .afstand-paneel { position: fixed; inset: 0; z-index: 300; display: flex; align-items: center; justify-content: center; background: rgba(10,3,2,.82); }
    .afstand-vak { width: min(30rem, 92vw); padding: 1.6rem 1.8rem 1.4rem; background: #1a0605; border: 1px solid #c9a24a; box-shadow: 0 0 0 4px #1a0605, 0 0 0 5px rgba(201,162,74,.5), 0 1.5rem 4rem #000; color: #f3e6c8; font: 1rem/1.5 Georgia, serif; text-align: center; }
    .afstand-vak h2 { margin: 0 0 1rem; font: 400 1.5rem "IM Fell English SC", Georgia, serif; letter-spacing: .08em; color: #e2bf62; }
    .afstand-qr { width: min(15rem, 60vw); margin: 0 auto 1rem; line-height: 0; border: 6px solid #f3e6c8; }
    .afstand-vak p { margin: 0 0 .7rem; }
    .afstand-link { font: .85rem ui-monospace, Menlo, monospace; word-break: break-all; color: #e2bf62; user-select: all; }
    .afstand-status { font-style: italic; opacity: .85; }
    .afstand-vak button { font: 400 1rem "IM Fell English SC", Georgia, serif; letter-spacing: .12em; color: #1a0605; background: linear-gradient(180deg, #f3d98f, #c2933a); border: 1px solid #5d3a10; border-radius: 3px; padding: .55em 1.6em; cursor: pointer; }`;
  document.head.append(stijl);

  window.__afstand = {
    toon, get verbonden() { return verbonden; }, get code() { return code; },
    staat(st) { laatste = { t: 'staat', ...st, actief }; if (adres) kanaal.stuur(code, laatste); },
  };
})();
