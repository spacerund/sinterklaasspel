// =====================================================================
//  AFSTANDSBEDIENING — een telefoon in de kamer wordt de knop van het spel.
//  Koppelen: Instellingen > Telefoon, de knop Telefoon in het menu bovenin, of de stap Afstandsbediening bij het begin.
//  Daar staat een QR-code met een link; elke telefoon die de link opent bedient dit spel (kamercode van vier letters).
//
//  Er zijn twee kanalen (KANAAL hieronder):
//   - 'lokaal': via tools/server.py op het eigen netwerk (telefoon en scherm op hetzelfde wifi).
//   - 'online': via het doorgeefluik op internet (luik.js, map doorgeefluik/); werkt op elk netwerk.
//  Draait het spel thuis vanaf de eigen computer, dan wordt 'lokaal' gebruikt; staat het spel online, dan 'online'.
//
//  Stabiel (Daniel, 29 nov):
//   - de kamercode blijft bewaard in deze browser (ook na herladen of een nieuw tabblad), zodat een gekoppelde telefoon
//     na een storing vanzelf weer in dezelfde kamer uitkomt. 'Nieuwe code' maakt een verse kamer.
//   - hartslag twee kanten op: de telefoon stuurt elke 4 s 'hart', het spel stuurt elke 6 s zijn stand opnieuw.
//     Zo weten beide of de ander er nog is (de doorgeefluiken hoeven daarvoor niet te veranderen).
// =====================================================================
(() => {
  const KANAAL = {
    lokaal: {
      async beschikbaar() { try { const r = await fetch('/adres'); return r.ok ? (await r.json()).adres : null; } catch { return null; } },
      // EventSource herstelt zelf een onderbroken verbinding; is hij echt dicht (server even weg), dan na 3 s opnieuw
      luister(code, bij) {
        let es = null, dicht = false;
        const open = () => {
          if (dicht) return;
          es = new EventSource(`/kamer/${code}/luister?rol=spel`);
          es.onmessage = e => { try { bij(JSON.parse(e.data)); } catch {} };
          es.onerror = () => { if (es.readyState === 2) setTimeout(open, 3000); };
        };
        open();
        return () => { dicht = true; es?.close(); };
      },
      stuur(code, bericht) { return fetch(`/kamer/${code}/stuur?naar=telefoon`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bericht) }).catch(() => {}); },
    },
    online: (() => { let lijn = null; return {
      async beschikbaar() { return window.__luik?.adres ? location.origin : null; },
      luister(code, bij) { lijn = window.__luik.verbind(code, 'spel', bij); const l = lijn; return () => l.sluit(); },
      stuur(code, bericht) { lijn?.stuur(bericht, bericht.t === 'staat'); },
    }; })(),
  };
  let kanaal = KANAAL.lokaal;

  const PREFIX = window.__thema === 'kerst' ? 'kerstspel' : 'cadeauspel';
  const opslag = { get: k => { try { return localStorage.getItem(`${PREFIX}-${k}`); } catch { return null; } },
                   zet: (k, v) => { try { v == null ? localStorage.removeItem(`${PREFIX}-${k}`) : localStorage.setItem(`${PREFIX}-${k}`, v); } catch {} } };

  // kamercode: vier letters, zonder klinkers (geen toevallige woorden); blijft bewaard in deze browser
  const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
  const verseCode = () => [...Array(4)].map(() => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
  // Bij de code hoort een geheim (samen bewaard als CODE.geheim). Het staat alleen in de link en de QR-code; de telefoon stuurt
  // het met elke knop mee en het spel zet het in elke stand. Zo luistert het spel niet naar een telefoon die alleen de vier
  // letters kent (geraden, of een ander huis met toevallig dezelfde code), en toont de telefoon niet de stand van een ander spel.
  const verseKamer = () => { const k = [verseCode(), [...crypto.getRandomValues(new Uint8Array(10))].map(x => (x % 36).toString(36)).join('')]; opslag.zet('kamer', k.join('.')); return k; };
  let [code, geheim] = /^[A-Z]{4}\.[a-z0-9]{10}$/.test(opslag.get('kamer') || '') ? opslag.get('kamer').split('.') : verseKamer();

  let adres = null, laatste = null, stopLuisteren = null, ooitGekoppeld = false;
  // Eén telefoon is de dobbelsteen (Daniel, 27 nov): alleen de 'actieve' telefoon bedient het spel. De eerste die aanhaakt is
  // actief; een andere telefoon ziet 'er is al een telefoon' en kan het bewust overnemen. Is de actieve telefoon al een tijd
  // stil (accu leeg, weggelegd), dan wordt een nieuwe telefoon vanzelf de dobbelsteen. Uitzondering: Pepernotenpong, daar
  // spelen twee telefoons. De telefoon stuurt zijn eigen kenmerk (id) mee met elke knop.
  let actief = opslag.get('telefoon') || null;
  const gezien = new Map();                 // telefoon-id -> laatste bericht (ms)
  const STIL = 12000;                       // zo lang niets gehoord = de telefoon is weg
  const leeft = id => id && Date.now() - (gezien.get(id) || 0) < STIL;
  // de stand naar de telefoons (laatste = wat het spel het laatst meldde; nog niets = wachten), met de actieve telefoon en het geheim erbij
  const stuurStaat = () => { if (adres) kanaal.stuur(code, { t: 'staat', modus: 'wacht', tekst: '', ...laatste, actief, s: geheim }); };
  const zetActief = id => { actief = id; opslag.zet('telefoon', id); if (laatste) stuurStaat(); meld(); };

  // status: 'nooit' (nog niet gekoppeld), 'aan' (de dobbelsteen-telefoon is er), 'weg' (was er, nu stil)
  let statusNu = 'nooit';
  const bereken = () => leeft(actief) ? 'aan' : ooitGekoppeld ? 'weg' : 'nooit';
  function meld() {
    const s = bereken();
    if (s === statusNu) return;
    statusNu = s;
    dispatchEvent(new CustomEvent('afstand-status', { detail: s }));
    if (s === 'aan') dispatchEvent(new CustomEvent('afstand-erbij'));   // o.a. de stap Afstandsbediening tekent zich opnieuw, de stand gaat opnieuw naar de telefoon
    tekenAlles();
  }
  setInterval(meld, 1000);

  // proefadres (?luik=...) dwingt het online kanaal af; anders eerst lokaal proberen (thuis op hetzelfde wifi), dan online
  const kies = async () => {
    const thuis = await KANAAL.lokaal.beschikbaar();   // netwerkadres van deze computer, als het spel lokaal draait
    if (thuis && !window.__luik?.proef) return thuis;
    kanaal = KANAAL.online;
    return (await kanaal.beschikbaar()) && (thuis || location.origin);
  };
  function ontvang(m) {
    if (m.t === 'erbij') { if (laatste) stuurStaat(); return; }
    if (m.t !== 'knop' || m.s !== geheim || typeof m.rol !== 'string' || !/^[a-z0-9-]{1,24}$/.test(m.rol)) return;
    const id = typeof m.id === 'string' && /^[a-z0-9]{6,16}$/.test(m.id) ? m.id : null;
    if (id) gezien.set(id, Date.now());
    // geen actieve telefoon, of de actieve is al even stil: deze telefoon wordt de dobbelsteen
    if (id && id !== actief && !leeft(actief)) zetActief(id);
    if (id && id === actief) ooitGekoppeld = true;
    meld();
    if (m.rol === 'hart') return;
    if (m.rol === 'hallo') { if (laatste) stuurStaat(); return; }
    if (m.rol === 'neem') { if (id) zetActief(id); return; }
    if (id !== actief && !m.rol.startsWith('pong-')) return;            // een tweede telefoon doet niets (behalve bij pong)
    window.__bediening?.stuur('afstand:' + m.rol, !!m.in, 'telefoon');
  }
  const luister = () => { stopLuisteren?.(); stopLuisteren = kanaal.luister(code, ontvang); };
  // staat het spel nog op slot (index.html), dan wordt er niet verbonden: een bezoeker die alleen 'opent binnenkort' ziet kost het luik niets
  const klaar = (window.__opSlot ? Promise.resolve(null) : kies()).then(a => {
    adres = a; if (!a) return;
    // staat het spel op localhost open, dan kan een telefoon daar niet bij: de link gebruikt het netwerkadres van deze computer
    if (!/^(localhost|127\.|\[::1\])/.test(location.hostname)) adres = location.origin;
    luister();
  });
  // hartslag van het spel: de stand opnieuw sturen, zodat de telefoon weet dat het spel er nog is. Pas als er een telefoon
  // gezien is: zonder telefoon luistert er niemand, en elke stand kost het luik werk.
  setInterval(() => { if (gezien.size) stuurStaat(); }, 6000);

  function nieuweCode() {
    [code, geheim] = verseKamer();
    actief = null; opslag.zet('telefoon', null); gezien.clear(); ooitGekoppeld = false;
    if (adres) luister();
    meld(); tekenAlles();
  }

  const link = () => `${adres}${location.pathname.replace(/[^/]*$/, '')}afstand.html?k=${code}&s=${geheim}` + (kanaal === KANAAL.online ? '&l=1' + (window.__luik.proef ? '&luik=' + encodeURIComponent(window.__luik.adres.replace('localhost', new URL(adres).hostname)) : '') : '');
  const statusTekst = () => statusNu === 'aan' ? 'De telefoon is verbonden. Eén telefoon is genoeg: geef hem door, net als een dobbelsteen.'
    : statusNu === 'weg' ? 'De telefoon is niet meer verbonden. Tik op de telefoon op Opnieuw verbinden, of scan de code opnieuw.'
    : 'Nog geen telefoon verbonden.';

  // de inhoud van het koppelvak: in het losse paneel en in Instellingen > Telefoon
  function inhoud(metKop, compact) {
    const kop = metKop ? '<h2>Telefoon als afstandsbediening</h2>' : '';
    // compact (stap Afstandsbediening op het beginscherm, Daniel: was rommelig): QR links, rechts een paar korte regels
    if (compact && adres) return `<div class="afstand-qr">${window.qrSvg ? window.qrSvg(link()) : ''}</div>
      <div class="afstand-zij"><p class="afstand-groot">Scan de code met de camera van je telefoon.</p>
        <p>De telefoon wordt de dobbelsteen: vasthouden om te schudden, loslaten om te gooien.</p>
        <p class="afstand-status ${statusNu}"><span class="afstand-lamp"></span>${statusNu === 'aan' ? 'Verbonden' : statusNu === 'weg' ? 'Niet meer verbonden' : 'Nog niet verbonden'}</p>
        <p class="afstand-klein">${kanaal === KANAAL.lokaal ? 'De telefoon moet op hetzelfde wifi zitten. ' : ''}Geen telefoon? Gooi met de spatiebalk.</p></div>`;
    if (!adres) return `${kop}<p>De verbinding voor telefoons is op dit moment niet beschikbaar. Speel verder met het toetsenbord: spatie om te gooien, Enter voor verder.</p>`;
    return `${kop}
      <div class="afstand-qr">${window.qrSvg ? window.qrSvg(link()) : ''}</div>
      <p>Scan de code met de camera van je telefoon.${kanaal === KANAAL.lokaal ? ' De telefoon moet op hetzelfde wifi-netwerk zitten als dit scherm.' : ''}</p>
      <p class="afstand-link">${link().replace(/&/g, '&amp;')}</p>
      <p class="afstand-status ${statusNu}"><span class="afstand-lamp"></span>${statusTekst()}</p>`;
  }
  const vakken = new Set();   // elementen die het koppelvak tonen (paneel, instellingen)
  function tekenAlles() { for (const v of vakken) { if (!v.isConnected) { vakken.delete(v); continue; } v.innerHTML = inhoud(v.dataset.kop === '1', v.dataset.compact === '1'); } }
  function vulIn(el, metKop = false, compact = false) {
    el.dataset.kop = metKop ? '1' : ''; el.dataset.compact = compact ? '1' : ''; vakken.add(el);
    el.innerHTML = adres ? inhoud(metKop, compact) : '<p>Verbinding zoeken&hellip;</p>';
    klaar.then(() => { if (el.isConnected) el.innerHTML = inhoud(metKop, compact); });
  }

  let paneel = null;
  async function toon() {
    if (paneel) return;
    paneel = document.createElement('div'); paneel.className = 'afstand-paneel';
    paneel.innerHTML = '<div class="afstand-doos"><div class="afstand-vak"><p>Verbinding zoeken&hellip;</p></div><div class="knoprij"><button data-sluit>Sluiten</button></div></div>';
    document.body.append(paneel);
    paneel.addEventListener('click', e => { if (e.target === paneel || e.target.closest('[data-sluit]')) { paneel.remove(); paneel = null; } });
    vulIn(paneel.querySelector('.afstand-vak'), true);
  }

  // melding op het grote scherm als de telefoon wegvalt tijdens het spel (verdwijnt vanzelf als hij terug is)
  let melding = null;
  addEventListener('afstand-status', e => {
    if (e.detail === 'weg' && !melding) {
      melding = document.createElement('div'); melding.className = 'afstand-melding';
      melding.innerHTML = 'De telefoon is niet meer verbonden. <button type="button">Opnieuw koppelen</button>';
      melding.querySelector('button').addEventListener('click', toon);
      document.body.append(melding);
    } else if (e.detail !== 'weg' && melding) { melding.remove(); melding = null; }
  });

  const stijl = document.createElement('style');
  stijl.textContent = `
    .afstand-paneel { position: fixed; inset: 0; z-index: 1300; display: flex; align-items: center; justify-content: center; background: rgba(10,3,2,.82); }
    .afstand-doos { width: min(30rem, 92vw); padding: 1.6rem 1.8rem 1.4rem; background: #1a0605; border: 1px solid #c9a24a; box-shadow: 0 0 0 4px #1a0605, 0 0 0 5px rgba(201,162,74,.5), 0 1.5rem 4rem #000; color: #f3e6c8; font: 1rem/1.5 Georgia, serif; text-align: center; }
    .afstand-doos h2 { margin: 0 0 1rem; font: 400 1.5rem "IM Fell English SC", Georgia, serif; letter-spacing: .08em; color: #e2bf62; }
    .afstand-qr { width: min(15rem, 60vw); margin: 0 auto 1rem; line-height: 0; border: 6px solid #f3e6c8; }
    .afstand-vak p { margin: 0 0 .7rem; }
    .inst-afstand { text-align: center; font: 1rem/1.5 Georgia, serif; }
    .afstand-link { font: .85rem ui-monospace, Menlo, monospace; word-break: break-all; color: #e2bf62; user-select: all; }
    .afstand-status { font-style: italic; }
    .afstand-lamp { display: inline-block; width: .6em; height: .6em; margin-right: .5em; border-radius: 50%; background: #6b5a40; vertical-align: .05em; }
    .afstand-status.aan .afstand-lamp { background: #7fd36a; box-shadow: 0 0 .5em #7fd36a; }
    .afstand-status.weg .afstand-lamp { background: #e0503a; box-shadow: 0 0 .5em #e0503a; }
    .afstand-doos button, .afstand-melding button { font: 400 1rem "IM Fell English SC", Georgia, serif; letter-spacing: .12em; color: #1a0605; background: linear-gradient(180deg, #f3d98f, #c2933a); border: 1px solid #5d3a10; border-radius: 3px; padding: .55em 1.6em; cursor: pointer; }
    .afstand-melding { position: fixed; left: 1rem; bottom: 1rem; z-index: 1200; max-width: 26rem; padding: .8rem 1rem; background: #1a0605; border: 1px solid #c9a24a; border-left: 4px solid #e0503a; color: #f3e6c8; font: .95rem/1.45 Georgia, serif; box-shadow: 0 .6rem 2rem #000; }
    .afstand-melding button { display: block; margin-top: .55rem; font-size: .85rem; padding: .4em 1.1em; }`;
  document.head.append(stijl);

  window.__afstand = {
    toon, vulIn, nieuweCode,
    get verbonden() { return statusNu === 'aan'; }, get status() { return statusNu; }, get code() { return code; },
    staat(st) { laatste = st; stuurStaat(); },
  };
})();
