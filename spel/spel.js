// =====================================================================
//  HET SPEL — namen, rondes, beurten, dobbelsteen, lootjes.
//  De teksten staan in inhoud.js; dit bestand regelt alleen het verloop.
// =====================================================================
(() => {
  const S = window.SPEL, sint = window.__sint;
  // Lokale stem om thuis te proberen (Daniel, 28 nov): alleen op een lokaal adres en alleen met ?stem=1 achter het adres.
  // tools/server.py levert dan /spreek (tools/stem_lokaal.py). De schakelaar is een eigenschap die niet mee wordt bewaard met
  // de instellingen, zodat hij niet blijft hangen: zonder ?stem=1 is de stem weer uit. Vooraf inspreken staat hierbij uit
  // (STEM_ZUINIG): alleen een zin die echt klinkt wordt gemaakt en kost geld.
  const STEM_LOKAAL = /^(localhost|127\.|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname) && new URLSearchParams(location.search).get('stem') === '1';
  const STEM_ZUINIG = STEM_LOKAAL;
  window.__stemLokaal = STEM_LOKAAL;   // index.html: alleen dan mag een zin die niet vooraf is ingesproken live gemaakt worden
  if (STEM_LOKAAL) { delete S.stem; Object.defineProperty(S, 'stem', { get: () => true, set() {}, enumerable: false, configurable: true }); }
  const spelEl = document.getElementById('spel');
  const dobbelEl = document.getElementById('dobbel');
  const wacht = ms => new Promise(r => setTimeout(r, ms));
  const wachtOpRust = async () => { for (let n = 0; sint.toestand !== 'rust' && n < 150; n++) await wacht(100); };   // hooguit 15 s: een video die niet laadt mag het spel niet vastzetten
  const OPSLAG = 'cadeauspel-sint-v1', CONCEPT = 'cadeauspel-sint-namen';

  // ---------- spelstand (blijft bewaard als je de pagina herlaadt) ----------
  let stand = null;
  // { spelers: [], ronde: 0, beurt: 0, stapel: [indices], klokEind: ms|null, timerMinuten }
  const bewaar = () => { try { localStorage.setItem(OPSLAG, JSON.stringify(stand)); } catch {} };
  const laad = () => { try { return JSON.parse(localStorage.getItem(OPSLAG)); } catch { return null; } };

  const ronde = () => S.rondes[stand.ronde];
  const speler = (d = 0) => { const n = stand.spelers.length; return stand.spelers[((stand.beurt + d) % n + n) % n]; };
  // {iemand}: per beurt één willekeurige andere speler, door de Sint aangewezen
  let iemand = null;
  function kiesIemand() { const n = stand.spelers.length; iemand = n < 2 ? speler() : speler(1 + Math.floor(Math.random() * (n - 1))); }
  const vul = t => t.replace(/\{naam\}/g, () => speler()).replace(/\{links\}/g, () => speler(1)).replace(/\{rechts\}/g, () => speler(-1))   // als functie: een naam met $& of $' erin blijft letterlijk
                    .replace(/\{iemand\}/g, () => iemand || (kiesIemand(), iemand));
  // ---------- de Sint zegt iets (zie COMMENTAAR in instellingen); elke zin één keer per avond ----------
  // tekst uit de balk hardop (geen lip-sync nodig, Daniel 26 nov); wacht tot het getal is uitgesproken
  let spraakBeurt = 0;   // telt op bij elke volgende beurt: een zin die te lang moest wachten vervalt
  async function zegHardop(tekst) {
    if (S.stem === false || !window.__sint?.zeg || !tekst?.trim()) return;
    const mijn = spraakBeurt;
    for (let n = 0; window.__sint.praat && n < 400; n++) await wacht(100);   // ook het voorlezen eerst laten afmaken
    if (mijn !== spraakBeurt) return;
    return window.__sint.zeg(tekst.replace(/\s+/g, ' ').trim());
  }
  // zinnen met namen alvast inspreken zodra de spelers bekend zijn (één keer per groep spelers)
  let gewarmd = '';
  async function warmNamen() {
    if (S.stem !== false && navigator.onLine) (stand?.spelers || []).forEach(n => window.__vooraf?.warmNaam(n));   // de losse namen alvast ophalen (1 dec)
    if (!STEM_LOKAAL || STEM_ZUINIG || S.stem === false || !stand?.spelers?.length || !navigator.onLine) return;
    const sleutel = stand.spelers.join('|'); if (gewarmd === sleutel) return; gewarmd = sleutel;
    const lijst = ((S.commentaar || window.COMMENTAAR_STANDAARD || {}).beurt || []).filter(z => z.includes('{naam}'));
    for (const naam of stand.spelers) for (const z of lijst) {
      if (gewarmd !== sleutel) return;
      try { await fetch('/spreek?t=' + encodeURIComponent(z.replace(/\{naam\}/g, naam).trim())); } catch { return; }
    }
  }
  const GETALWOORD = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'];
  function sintZeg(soort, extra = {}, opties = {}) {
    const lijst = ((S.commentaar || window.COMMENTAAR_STANDAARD || {})[soort] || []).filter(z => z && z.trim());
    if (!lijst.length || S.stem === false || !window.__sint?.zeg) return Promise.resolve();
    if (opties.alsVrij && window.__sint.praat) return Promise.resolve();   // praat al: overslaan, zin blijft over
    const g = stand ? (stand.gezegd = stand.gezegd || {}) : (window.__gezegd = window.__gezegd || {});
    let vrij = lijst.filter(z => !(g[soort] || []).includes(z));
    if (!vrij.length) { g[soort] = []; vrij = lijst; }   // alles geweest: pas dan opnieuw
    const z = vrij[Math.floor(Math.random() * vrij.length)];
    g[soort] = [...(g[soort] || []), z]; if (stand) bewaar();
    const getal = extra.getal != null ? GETALWOORD[extra.getal] || String(extra.getal) : '';
    return window.__sint.zeg(vul(z).replace(/\{winnaar\}/g, () => extra.winnaar || '').replace(/\{getal\}/g, getal)
      .replace(/\{Getal\}/g, getal.charAt(0).toUpperCase() + getal.slice(1))
      .replace(/(één|Één|een|Een) ogen/g, '$1 oog'), opties);   // bij 1: 'één oog', nooit 'één ogen' (Daniel, 29 nov)
  }
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function schud(n) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // de stapel bewaart teksten; wat intussen is uitgezet of verwijderd, wordt overgeslagen
  // Lievelingsopdrachten (Daniel, 28 nov; vervangt het script): hooguit tien kaarten met een ster. Die krijgen voorrang in
  // de trekking, maar gespreid: na een lievelingsopdracht eerst minstens twee andere beurten. Zo komen ze vrijwel zeker
  // allemaal langs zonder dat de avond ermee begint of ermee volgepropt wordt.
  // voorrang (met ruimte ertussen): kaarten met een ster, en sinds 1 dec ook elke eigen kaart en gastenkaart (Daniel: die moeten
  // altijd voorbijkomen; tussen ~245 kaarten van de Sint was de kans per eigen kaart maar ~10%)
  const isLief = l => typeof l !== 'string' && !!l && (!!l.lief || (window.__isStandaard ? !window.__isStandaard(l) : false));
  const tekstVan = l => typeof l === 'string' ? l : l.tekst;
  const meedoet = l => typeof l === 'string' || l.aan !== false;   // volwassenenpakket voorlopig geschrapt (Daniel, 28 nov): elke kaart die aanstaat doet mee
  const actief = () => S.lootjes.filter(l => meedoet(l) && tekstVan(l).trim()).map(tekstVan);
  // ---------- slimme volgorde (26 nov): eigenschapscodes per opdracht (window.lootjeCodes) sturen wat er nu past ----------
  // Regels: past bij de ronde; niet twee keer dezelfde soort (quiz, minispel, doorloper) achter elkaar; energie in golven;
  // hooguit twee 'tot je volgende beurt'-opdrachten tegelijk; af en toe de hele groep; grote nummers gespreid en niet meteen.
  const bronVan = t => S.lootjes.find(l => (typeof l === 'string' ? l : l.tekst) === t);
  function onthoud(bron) {
    const c = window.lootjeCodes(bron || '');
    stand.reeks = [...(stand.reeks || []), { s: c.soort, e: c.energie, w: c.wie, l: c.loopt, g: c.groot ? 1 : 0, f: isLief(bron) ? 1 : 0, n: stand.worpen || 0,
      v: c.vorm, d: c.durf, b: c.bezet, t: c.nodig.includes('telefoon') ? 1 : 0 }].slice(-12);
    if (isLief(bron)) stand.liefLaatst = stand.worpen || 0;
  }
  function scoor(tekst, reeks = stand.reeks || [], worp = stand.worpen || 0, spelers = stand.spelers.length) {
    const c = window.lootjeCodes(bronVan(tekst) || tekst), v = reeks[reeks.length - 1], v2 = reeks[reeks.length - 2];
    let p = Math.random() * 30;
    if (v) {
      if (c.soort !== 'doe' && c.soort === v.s) p -= 100;
      if (c.soort !== 'doe' && reeks.slice(-4, -1).some(r => r.s === c.soort)) p -= 35;   // en ook niet om de beurt: spreiden
      if (c.energie === 'wild' && v.e === 'wild') p -= 45;
      if (v.e === 'wild' && c.energie !== 'wild') p += 6;
      if (v2 && v.e === 'rustig' && v2.e === 'rustig') p += c.energie === 'wild' ? 25 : c.energie === 'rustig' ? -45 : 5;
      if (c.wie === 'groep') p += v.w === 'groep' ? -25 : reeks.slice(-4).every(r => r.w !== 'groep') && reeks.length >= 4 ? 25 : 0;
      if (c.loopt && v.l) p -= 60;
      if (c.groot && reeks.slice(-3).some(r => r.g)) p -= 55;
      // typering (30 nov): niet twee keer dezelfde vorm achter elkaar, en gespreid; telefoon niet twee keer achter elkaar
      if (c.vorm && c.vorm === v.v) p -= 40;
      else if (c.vorm && reeks.slice(-3, -1).some(r => r.v === c.vorm)) p -= 15;
      if (c.nodig.includes('telefoon') && v.t) p -= 50;
      if (c.durf === 'hoog' && v.d === 'hoog') p -= 30;
    }
    // durf loopt op: de eerste rondje(s) vooral laag, hoge durf pas als de tafel warm is
    if (worp < spelers) p += c.durf === 'hoog' ? -50 : c.durf === 'middel' ? -10 : 10;
    else if (worp < spelers * 2 && c.durf === 'hoog') p -= 20;
    if (c.loopt === 'beurt' && reeks.filter(r => r.l === 'beurt' && worp - r.n < spelers).length >= 2) p -= 100;
    if (c.groot && reeks.length < 3) p -= 60;   // niet met een groot nummer beginnen
    if (isLief(bronVan(tekst))) p += worp - (stand.liefLaatst ?? -99) >= 3 ? 45 : -20;   // voorrang, maar met minstens twee beurten ertussen
    return p;
  }
  function kiesSlim(nu) {
    const code = t => window.lootjeCodes(bronVan(t) || t), spelers = stand.spelers.length;
    // bezet (30 nov): twee kaarten die hetzelfde bezetten (geheim, praten, ...) lopen nooit tegelijk; 'geheim' is bezet zolang
    // er een Even niet kijken-raadsel openstaat. Ook: niet bij te weinig spelers.
    const bezet = new Set((stand.reeks || []).filter(r => r.b && (r.l === 'lang' || (r.l === 'beurt' && (stand.worpen || 0) - r.n < spelers))).map(r => r.b));
    if (stand.raadsel) bezet.add('geheim');
    const vrij = nu.filter(t => { const c = code(t); return !(c.bezet && bezet.has(c.bezet)) && c.min <= spelers; });
    if (vrij.length) nu = vrij;
    const past = nu.filter(t => code(t).vanaf <= (stand.ronde || 0) + 1);
    const kort = ronde()?.eenKeer ? (past.length ? past : nu).filter(t => !code(t).loopt) : [];   // iedereen gooit nog één keer: geen opdracht 'tot je volgende beurt', die beurt komt niet meer
    const kies = kort.length ? kort : past.length ? past : nu;
    let beste = null, hoogste = -Infinity;
    kies.forEach(t => { const p = scoor(t); if (p > hoogste) { hoogste = p; beste = t; } });
    return beste;
  }
  function trekLootje(soort) {
    if (soort) {   // finale: een quizvraag of Pepernotenpong uit het boek (liefst een die nog niet geweest is)
      const kies = S.lootjes.filter(l => typeof l !== 'string' && meedoet(l) && l.tekst?.trim() && (soort === 'vraag' ? vraagVan(l) : soort === 'pong' ? l.minispel === 'pong' : true));
      if (kies.length) {
        const vers = kies.filter(l => !(stand.gehad || []).includes(l.tekst)), uit = vers.length ? vers : kies, l = uit[Math.floor(Math.random() * uit.length)];
        stand.gehad = [...(stand.gehad || []), l.tekst]; onthoud(l); bewaar();
        laatsteVideo = (l.video && window.youtubeUit(l.video)) || null; laatsteBron = l;
        return vul(l.tekst);
      }
    }
    let nu = actief().filter(t => !(stand.gehad || []).includes(t));   // al voorgelezen: niet nog eens
    if (!nu.length && actief().length) { stand.gehad = []; stand.stapel = null; nu = actief(); }   // boek uit: opnieuw beginnen
    if (!nu.length) laatsteVideo = laatsteBron = null;   // anders komen de antwoorden of het spelletje van de vorige kaart erbij
    if (!nu.length) return 'Er staan geen opdrachten in het Grote Boek. Vertel iets wat niemand van je weet.';
    const t = kiesSlim(nu);   // volgorde volgens de eigenschapscodes (zie kiesSlim)
    stand.gehad = [...(stand.gehad || []), t];
    const bron = S.lootjes.find(l => (typeof l === 'string' ? l : l.tekst) === t);
    onthoud(bron);
    bewaar();
    laatsteVideo = (bron && bron.video && window.youtubeUit(bron.video)) || null;
    laatsteBron = typeof bron === 'string' ? null : bron;
    return vul(t);
  }
  let laatsteVideo = null, laatsteBron = null;
  // meerkeuzevraag van een opdracht (minstens twee antwoorden ingevuld), met het plaatje uit IndexedDB
  const hoofdletter = t => t.charAt(0).toUpperCase() + t.slice(1);
  const vraagVan = l => l?.vraag && l.vraag.opties.filter(a => a.trim()).length >= 2 ? l.vraag : null;
  async function boekExtra(l) {
    const vraag = vraagVan(l);
    const plaatje = l?.plaatje ? await window.__plaatjes?.haal(l.plaatje).catch(() => null) : null;
    return { vraag, plaatje, kop: vraag ? 'Sint vraagt' : undefined };
  }

  // ---------- schermlagen ----------
  let huidig = null, hoofdKnop = null, hoofdSinds = 0;
  const NET_ERBIJ = 450;   // ms dat een nieuwe laag nog niet reageert: de tweede klik van een dubbelklik raakt anders de knop die op dezelfde plek verschijnt
  let quiz = null;   // lopende meerkeuzevraag, voor de telefoon: { opties, duur, loopt }
  async function toon(html, klasse) {
    const oud = huidig;
    if (oud) { oud.classList.remove('in'); oud.style.pointerEvents = 'none'; setTimeout(() => oud.remove(), 700); }   // een laag die weggaat is niet meer klikbaar
    const el = document.createElement('div');
    el.className = 'laag-ui ' + klasse; el.innerHTML = html;
    el.style.pointerEvents = 'none'; setTimeout(() => { el.style.pointerEvents = ''; }, NET_ERBIJ);
    if (klasse === 'sluier') regie.classList.remove('zicht');   // menubalk weg op beginscherm en ronde-intro
    spelEl.append(el); huidig = el;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    hoofdKnop = el.querySelector('.knop.hoofd'); hoofdSinds = performance.now();
    return el;
  }
  function weg() { if (huidig) { const o = huidig; o.classList.remove('in'); o.style.pointerEvents = 'none'; setTimeout(() => o.remove(), 700); huidig = null; hoofdKnop = null; } }

  // ---------- regie (spelleider) + klok ----------
  const regie = document.createElement('div');
  regie.className = 'laag-ui regie in';
  spelEl.append(regie);
  const klokEl = document.createElement('div'); klokEl.className = 'klok'; spelEl.append(klokEl);
  let regieTimer;
  // het spelleidersmenu verschijnt alleen als je de muis naar de bovenrand beweegt (of op M drukt)
  const toonRegie = () => { if (huidig?.classList.contains('sluier')) return;   // niet op het beginscherm of een ronde-intro
    regie.classList.add('zicht'); clearTimeout(regieTimer); regieTimer = setTimeout(() => regie.classList.remove('zicht'), 2500); };
  addEventListener('mousemove', e => {
    const r = document.getElementById('podium').getBoundingClientRect();
    if (e.clientY - r.top < r.height * 0.1) toonRegie();
  });
  addEventListener('keydown', e => { if ((e.key === 'm' || e.key === 'M') && !e.target.closest?.('input, textarea, select') && !window.__instellingen?.isOpen) { if (document.documentElement.classList.contains('boekmenu') && stand?.ronde != null) regieDoe('boek'); else toonRegie(); } });
  const volumeHtml = () => `<label class="vol" title="Volume muziek">Muziek <input type="range" min="0" max="100" data-vol="muziek" value="${window.__muziek?.niveau ?? 50}"></label>
        ${S.stem === false ? '' : `<label class="vol" title="Volume van de Sint">Sint <input type="range" min="0" max="100" data-vol="sint" value="${Math.round((window.__sint?.stemVolume ?? .7) * 100)}"></label>`}`;
  function tekenRegie() {
    if (!stand || stand.ronde == null) { regie.innerHTML = ''; return; }
    const r = ronde(), laatste = stand.ronde === S.rondes.length - 1;
    regie.innerHTML = `<div>${esc(r.titel)} &middot; ${esc(r.naam)}</div>
      <div class="rechts">
        <button class="boekje" data-doe="boek" title="Het Grote Boek openen" aria-label="Het Grote Boek openen"></button>
        <button class="knop stil" data-doe="volgendeRonde">${laatste ? 'Einde spel' : (stand.ronde === 0 && !ronde()?.timerMinuten ? 'Cadeaus op: naar ' : 'Naar ') + esc(S.rondes[stand.ronde + 1].titel.toLowerCase())}</button>
        ${volumeHtml()}
        <button class="knop stil" data-doe="muziek">${window.__muziek?.aan === false ? 'Muziek aan' : 'Muziek uit'}</button>
        <button class="knop stil${window.__afstand?.status === 'weg' ? ' telefoon-weg' : ''}" data-doe="telefoon">${{ aan: 'Telefoon verbonden', weg: 'Telefoon weg' }[window.__afstand?.status] || 'Telefoon koppelen'}</button>
        <button class="knop stil" data-doe="instellingen">Instellingen</button>
        <button class="knop stil" data-doe="handleiding">Hoe werkt het?</button>
      </div>`;
  }
  addEventListener('afstand-status', () => tekenRegie());   // de knop Telefoon laat zien of de telefoon er is
  regie.addEventListener('input', e => {   // volumeregelaars
    const v = +e.target.value;
    if (e.target.dataset.vol === 'muziek' && window.__muziek) { window.__muziek.niveau = v; if (window.__eindLied) window.__eindLied.volume = eindVolume(); }
    if (e.target.dataset.vol === 'sint' && window.__sint) window.__sint.stemVolume = v / 100;
  });
  regie.addEventListener('click', e => { const k = e.target.closest('[data-doe]'); if (k) regieDoe(k.dataset.doe, k); });
  // boekmenu (Daniel, 29 nov: niets digitaals meer): het menu bovenin is een klein boekje; wat erin stond staat in het
  // hoofdstuk 'Het spel' van het Grote Boek (instellingen.js htmlSpel), dat via deze twee haken werkt
  window.__regieInfo = () => {
    if (!stand || stand.ronde == null) return null;
    const r = ronde(), laatste = stand.ronde === S.rondes.length - 1;
    return { titel: `${r.titel} · ${r.naam}`, laatste, muziekAan: window.__muziek?.aan !== false, niveau: window.__muziek?.niveau ?? 50,
      volgende: laatste ? 'Het spel afsluiten' : (stand.ronde === 0 && !r?.timerMinuten ? 'Cadeaus op: naar ' : 'Naar ') + S.rondes[stand.ronde + 1].titel.toLowerCase() };
  };
  window.__regieDoe = doe => regieDoe(doe);
  async function regieDoe(doe, knop) {
    if (doe === 'boek') return window.__instellingen.open(naInstellingen, 'spel');
    if (doe === 'volgendeRonde') {
      const doel = stand.ronde + 1;   // nu vastleggen: loopt de klok af terwijl het venster openstaat, dan sloeg 'ja' een ronde over
      if (document.querySelector('.waarschuw') || !(await zekerRonde()) || stand.ronde !== doel - 1) return;
      naarRonde(doel);
    }
    if (doe === 'instellingen') window.__instellingen.open(naInstellingen);
    if (doe === 'telefoon') window.__afstand?.toon();
    if (doe === 'handleiding') window.__handleiding?.();
    if (doe === 'muziek' && window.__muziek) { window.__muziek.zet(!window.__muziek.aan); if (knop) knop.textContent = window.__muziek.aan ? 'Muziek uit' : 'Muziek aan'; }
  }

  // Waarschuwing voor de knop 'naar de volgende ronde' (Daniel, 29 nov): een venster met een vraag die bij de ronde past.
  // Knop 'Nog niet', Escape of naast het venster klikken = blijven waar je bent.
  function zekerRonde() {
    const nu = stand.ronde, volgende = S.rondes[nu + 1], laatste = !volgende;
    const naam = volgende ? volgende.titel.toLowerCase() : '';
    const [vraag, uitleg, ja] = laatste
      ? ['Het spel afsluiten?', 'Het Grote Boek gaat dicht en de eindfilm begint. Wat je nu hebt, mag je houden.', 'Ja, afsluiten']
      : nu === 0 && !ronde()?.timerMinuten
        ? ['Zijn alle cadeaus op?', `Ga pas naar ${esc(naam)} als de stapel helemaal leeg is. Daarna wordt er geruild en afgepakt.`, `Ja, naar ${esc(naam)}`]
        : [`Naar ${esc(naam)}?`, `${esc(ronde()?.titel || 'Deze ronde')} stopt dan meteen${stand.klokEind ? ', ook als de klok nog loopt' : ''}.${volgende.naam ? ` Daarna: ${esc(volgende.naam.toLowerCase())}.` : ''}`, `Ja, naar ${esc(naam)}`];
    return new Promise(klaar => {
      const el = document.createElement('div');
      el.className = 'waarschuw';
      el.innerHTML = `<div class="doos" role="dialog" aria-modal="true"><h2>${vraag}</h2><p>${uitleg}</p>
        <div class="knoppen"><button class="knop stil" data-antwoord="nee">Nog niet</button><button class="knop" data-antwoord="ja">${ja}</button></div></div>`;
      const sluit = ok => { removeEventListener('keydown', toets, true); el.remove(); klaar(ok); };
      const toets = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sluit(false); } };
      el.addEventListener('click', e => { const a = e.target.closest('[data-antwoord]')?.dataset.antwoord; if (a) sluit(a === 'ja'); else if (e.target === el) sluit(false); });
      addEventListener('keydown', toets, true);
      document.getElementById('podium').append(el);
      el.querySelector('[data-antwoord="nee"]').focus();
    });
  }

  function naInstellingen() {   // rondes kunnen veranderd of verwijderd zijn
    if (!stand) return;
    if (stand.ronde >= S.rondes.length) { stand.ronde = S.rondes.length - 1; bewaar(); }
    tekenRegie();
  }
  let tijdOm = false, wachtOpGooi = false;
  let afbreek = 0;   // telt op bij ruimOp(): een worp of opdracht die nog onderweg was, vervalt dan
  let proefKlok = null;
  setInterval(() => {
    const eind = stand?.klokEind || proefKlok;      // proefKlok: alleen om de klok te bekijken (__spel.klokProef)
    if (!eind) { klokEl.classList.remove('aan'); return; }
    const rest = Math.max(0, eind - Date.now());
    if (stand?.klokEind && ronde()?.geheimeKlok) {      // geheime klok: loopt wel, staat niet in beeld
      klokEl.classList.remove('aan');
      if (!rest && !tijdOm) { tijdOm = true; if (wachtOpGooi) einde(); }
      return;
    }
    const sec = Math.ceil(rest / 1000), m = Math.floor(sec / 60), s = sec % 60;
    klokEl.classList.add('aan');
    klokEl.textContent = rest ? `${m}:${String(s).padStart(2, '0')}` : 'De tijd is om';
    klokEl.classList.toggle('bijna', rest > 0 && rest < 60000);
    klokEl.classList.toggle('om', !rest);
    if (!rest && !tijdOm && stand?.klokEind) { tijdOm = true; if (wachtOpGooi) einde(); }
  }, 200);

  // ---------- uitspraak van namen (Daniel, 28 nov) ----------
  // De stem zegt een naam niet altijd goed. Bij de namen kan je daarom invullen hoe hij klinkt ('spreek je uit als'). Op het
  // scherm blijft de echte naam staan; alleen de tekst die naar de stem gaat krijgt de klankspelling. Het vakje is er alleen
  // als de stem aanstaat (S.stem; in de publieke versie = als de betaalde stem actief is). index.html roept __uitspraak aan
  // vlak voordat een zin naar de stem gaat.
  const UITSPRAAK = 'cadeauspel-sint-uitspraak';   // onthouden per naam, ook voor een volgend spel
  let uitspraakLijst = {}; try { uitspraakLijst = JSON.parse(localStorage.getItem(UITSPRAAK)) || {}; } catch {}
  const uitspraakBewaar = () => { try { localStorage.setItem(UITSPRAAK, JSON.stringify(uitspraakLijst)); } catch {} };
  window.__uitspraak = tekst => {
    let t = String(tekst ?? '');
    for (const [naam, klank] of Object.entries(uitspraakLijst).sort((a, b) => b[0].length - a[0].length)) {   // langste naam eerst (Anne-Marie vóór Anne)
      if (!naam || !klank || klank === naam) continue;
      t = t.replace(new RegExp('(^|[^\\p{L}\\p{N}])' + naam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'gu'), '$1' + klank);
    }
    return t;
  };

  // ---------- 1. namen ----------
  function namenScherm() {
    const eerder = laad();
    // wat er op dit scherm is ingevuld wordt meteen onthouden (ook zonder op Begin te drukken), zodat herladen niets wist
    let concept = null; try { concept = JSON.parse(localStorage.getItem(CONCEPT)); } catch {}
    const namen = concept?.namen?.some(Boolean) ? concept.namen : eerder?.spelers?.length ? eerder.spelers : ['', ''];
    const metJoker = new Set(concept?.namen?.some(Boolean) ? concept.jokers : eerder?.jokerRecht || []);
    // Opzetten als wizard (Daniel, 28 nov): namen invullen en meteen beginnen kan altijd; wie wil, loopt de stappen door.
    // De stappenbalk bovenaan springt naar elke stap. Alles staat al goed ingesteld, de stappen nodigen uit om te kiezen.
    const kanVerder = eerder?.ronde != null && !eerder.af;   // een spel dat af is, bied je niet meer aan
    const STAPPEN = [['namen', 'Spelers'],
      ['cadeaus', 'Cadeautjes'], ...(window.__afstand ? [['telefoon', 'Afstandsbediening']] : []), ['klaar', 'Klaar']];
    const KOP = {
      namen: ['Wie spelen er mee?', 'Vul de namen in zoals jullie aan tafel zitten, met de klok mee, de jongste eerst. Sleep aan het nummer om te verschuiven.'],
      cadeaus: ['Hoeveel cadeautjes?', 'Iedereen neemt ingepakte cadeautjes mee. Hoeveel hangt af van met hoeveel jullie zijn.'], telefoon: ['Telefoon als afstandsbediening', ''], klaar: ['Alles klaar', ''],
    };
    const el = toon(`<div class="kaart namen-kaart opzet" data-stap="namen">
        <div class="boventitel">Sinterklaasspel</div>
        <nav class="stappen">${STAPPEN.map(([k, t], i) => `<button type="button" data-naar="${k}"><span>${i + 1}</span>${t}</button>`).join('')}</nav>
        <div class="titel" id="stap-titel"></div>
        <div class="uitleg" id="stap-uitleg"></div>
        <div class="namen" id="namen"></div>
        <div class="stap-blok" id="stap-blok"></div>
        <div class="melding" id="melding"></div>
        <div class="knoppen">
          <button class="knop stil" id="vorige">Vorige</button>
          <button class="knop stil" id="volgende">Volgende</button>
          ${kanVerder ? '<button class="knop hoofd" id="verder">Verder met het vorige spel</button>' : ''}
          <button class="knop ${kanVerder ? 'stil' : 'hoofd'}" id="begin">Begin het spel</button>
        </div>
        <div class="opzet-links"><button type="button" class="hand-link" id="hand">Hoe werkt het?</button><button type="button" class="hand-link" id="inst">Instellingen</button></div>
      </div>`, 'sluier');
    el.then(el => {
      const lijst = el.querySelector('#namen');
      const rij = (waarde = '') => {
        const r = document.createElement('div'); r.className = 'naam-rij';
        r.innerHTML = `<span class="nr" title="Sleep om de volgorde te veranderen"></span><input class="naam" maxlength="24" placeholder="naam" autocomplete="off" spellcheck="false"><input class="uitspraak" maxlength="32" placeholder="spreek je uit als" title="Zegt de Sint je naam verkeerd? Schrijf hier hoe hij klinkt, bijvoorbeeld Sjoert voor Sjoerd." autocomplete="off" spellcheck="false"><button type="button" class="luister" title="Laat de Sint de naam zeggen">Luister</button><button type="button" class="luister anders" title="Laat de Sint de naam op een andere manier zeggen (drie opnames)">Anders</button><button type="button" class="joker" title="Heeft opdrachten ingeleverd: mag één opdracht weigeren">joker</button>`;
        r.querySelector('input').value = waarde;
        const u = r.querySelector('.uitspraak'), naamVeld = r.querySelector('.naam');
        u.value = uitspraakLijst[waarde] || '';
        const zetUitspraak = () => { const n = naamVeld.value.trim(), k = u.value.trim(); if (!n) return; if (k && k !== n) uitspraakLijst[n] = k; else delete uitspraakLijst[n]; uitspraakBewaar(); };
        u.addEventListener('input', zetUitspraak);
        naamVeld.addEventListener('change', () => { const n = naamVeld.value.trim(); if (!u.value.trim() && uitspraakLijst[n]) u.value = uitspraakLijst[n]; else zetUitspraak(); });   // bekende naam: uitspraak van de vorige keer
        if (u.value) r.classList.add('uitspraak-open');
        r.querySelector('.luister').addEventListener('click', () => { r.classList.add('uitspraak-open'); zetUitspraak(); const n = naamVeld.value.trim(); if (n) window.__sint?.zeg?.(`${n} is aan de beurt.`); });
        r.querySelector('.anders').addEventListener('click', async e => {   // volgende opname van deze naam (Daniel, 4 dec)
          const knop = e.currentTarget, n = naamVeld.value.trim(); if (!n || knop.disabled) return;
          zetUitspraak(); knop.disabled = true;
          try { await window.__vooraf?.andereOpname(n); } finally { knop.disabled = false; }
          if (naamVeld.value.trim() === n) window.__sint?.zeg?.(`${n} is aan de beurt.`);
        });
        const j = r.querySelector('.joker');
        j.classList.toggle('aan', !!waarde && metJoker.has(waarde)); j.setAttribute('aria-pressed', j.classList.contains('aan'));
        j.addEventListener('click', () => { j.classList.toggle('aan'); j.setAttribute('aria-pressed', j.classList.contains('aan')); });
        lijst.append(r); nummer(); return naamVeld;
      };
      const nummer = () => {
        lijst.querySelectorAll('.nr').forEach((n, i) => n.textContent = i + 1);
        // veel spelers: in kolommen naast elkaar (eerst 1 t/m 5 onder elkaar, dan verder), zodat alles in beeld past
        const n = lijst.children.length, kol = n <= 5 ? 1 : n <= 12 ? 2 : 3;
        lijst.style.setProperty('--kol', kol); lijst.style.setProperty('--rijen', Math.ceil(n / kol));
        onthoud();
      };
      const onthoud = () => { try { localStorage.setItem(CONCEPT, JSON.stringify({
        namen: [...lijst.querySelectorAll('input.naam')].map(i => i.value.trim()),
        jokers: [...lijst.querySelectorAll('.naam-rij')].filter(r => r.querySelector('.joker.aan')).map(r => r.querySelector('input').value.trim()).filter(Boolean) })); } catch {} };
      // altijd één lege rij onderaan, en minstens twee rijen: zo is zichtbaar waar de volgende speler komt (Enter was de enige manier)
      const zorgLeeg = () => { while (lijst.children.length < 2 || lijst.lastElementChild.querySelector('.naam').value.trim()) rij(); };
      lijst.addEventListener('input', () => { zorgLeeg(); onthoud(); });
      lijst.addEventListener('click', e => { if (e.target.closest('.joker')) setTimeout(onthoud, 0); });
      namen.filter(Boolean).forEach(n => rij(n)); zorgLeeg();
      // volgorde veranderen: rij slepen aan het nummer, of Alt + pijl omhoog/omlaag in een naam
      lijst.addEventListener('pointerdown', e => {
        const greep = e.target.closest('.nr'); if (!greep) return;
        e.preventDefault();
        const r = greep.closest('.naam-rij'); r.classList.add('sleept'); lijst.classList.add('slepen');
        const beweeg = ev => {   // werkt ook met kolommen: de rij onder de muis neemt de plek
          const doel = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.naam-rij');
          if (!doel || doel === r || doel.parentNode !== lijst) return;
          const rijen = [...lijst.children];
          rijen.indexOf(r) < rijen.indexOf(doel) ? doel.after(r) : lijst.insertBefore(r, doel);
          nummer();
        };
        const los = () => { zorgLeeg(); r.classList.remove('sleept'); lijst.classList.remove('slepen'); removeEventListener('pointermove', beweeg); removeEventListener('pointerup', los); removeEventListener('pointercancel', los); };
        addEventListener('pointermove', beweeg); addEventListener('pointerup', los); addEventListener('pointercancel', los);
      });
      lijst.addEventListener('keydown', e => {
        if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.matches('input')) {
          e.preventDefault(); e.stopPropagation();
          const r = e.target.closest('.naam-rij');
          if (e.key === 'ArrowUp' && r.previousElementSibling) lijst.insertBefore(r, r.previousElementSibling);
          if (e.key === 'ArrowDown' && r.nextElementSibling) lijst.insertBefore(r.nextElementSibling, r);
          nummer(); zorgLeeg(); e.target.focus(); return;
        }
        if (e.key !== 'Enter' || !e.target.matches('input')) return;
        e.preventDefault(); e.stopPropagation();
        const rijen = [...lijst.querySelectorAll('input.naam')];
        const i = rijen.indexOf(e.target.closest('.naam-rij').querySelector('.naam'));
        if (!e.target.value.trim()) { el.querySelector('#begin').click(); return; }
        (rijen[i + 1] || rij()).focus();
      });
      lijst.addEventListener('focusout', () => setTimeout(() => {   // lege rijen opruimen (min. 2 houden)
        const rijen = [...lijst.querySelectorAll('.naam-rij')];
        rijen.slice(0, -1).forEach(r => { const inp = r.querySelector('input');   // de lege rij onderaan blijft
          if (!inp.value.trim() && document.activeElement !== inp && lijst.children.length > 2) r.remove(); });
        zorgLeeg(); nummer();
      }, 0));
      setTimeout(() => lijst.querySelector('input').focus(), 300);
      el.querySelector('#begin').addEventListener('click', e => {
        const spelers = spelersNu(), knop = e.currentTarget, meld = t => { naarStap('namen'); el.querySelector('#melding').textContent = t; };
        if (spelers.length < 2) return meld('Er zijn minstens twee spelers nodig.');
        if (new Set(spelers.map(s => s.toLocaleLowerCase())).size < spelers.length) return meld('Twee spelers heten hetzelfde. Zet er een letter achter.');
        // er ligt nog een spel: eerst 'Zeker?', en bevestigen kan alleen met een echte klik (e.detail > 0), zodat Enter het vorige spel nooit per ongeluk wist
        if (kanVerder && ((knop.dataset.zeker && e.detail === 0) || !zeker(knop, 'Zeker? Het vorige spel vervalt'))) return;
        stand = { spelers, jokerRecht: jokerNamen(), ronde: null, beurt: 0, stapel: null, klokEind: null, begon: Date.now() };   // begon: o.a. voor het lieveheersbeestje
        bewaar();
        const sec = aftelSeconden();
        if (sec > 0) aftellen(sec, () => naarRonde(0)); else naarRonde(0);
      });
      el.querySelector('#inst').addEventListener('click', () => window.__instellingen.open());
      el.querySelector('#hand').addEventListener('click', () => window.__handleiding?.());
      el.querySelector('#afstand')?.addEventListener('click', () => window.__afstand.toon());
      // welke spelers een joker hebben (wie opdrachten heeft ingeleverd); geldt ook bij verder spelen
      const jokerNamen = () => [...lijst.querySelectorAll('.naam-rij')].filter(r => r.querySelector('.joker.aan')).map(r => r.querySelector('input').value.trim()).filter(Boolean);
      el.querySelector('#verder')?.addEventListener('click', () => {
        // nieuwe volgorde (of namen) overnemen; wie aan de beurt was blijft aan de beurt
        const nu = eerder.spelers[eerder.beurt % eerder.spelers.length];
        const spelers = [...lijst.querySelectorAll('input.naam')].map(i => i.value.trim()).filter(Boolean);
        stand = eerder; tijdOm = !!stand.om; stand.ronde = Math.min(stand.ronde, S.rondes.length - 1);   // de klok was al om; of de ronde is intussen uit de instellingen gehaald
        if (spelers.length >= 2) { stand.spelers = spelers; stand.beurt = Math.max(0, spelers.indexOf(nu)); }
        stand.jokerRecht = jokerNamen(); bewaar(); tekenRegie(); beurt();
      });
      // ---------- de stappen ----------
      let stapNu = 'namen';
      const spelersNu = () => [...lijst.querySelectorAll('input.naam')].map(i => i.value.trim()).filter(Boolean);
      const perPersoon = n => n <= 4 ? 5 : n <= 7 ? 4 : 3;   // Daniel: met 10 man was 4 per persoon te lang, 3 beter; met weinig mensen juist meer
      function blok(k) {
        const n = spelersNu().length;
        if (k === 'cadeaus') return `<table class="stap-tabel">   <!-- Daniel, 28 nov: geen uitkomst op basis van half ingevulde namen, gewoon de vuistregel -->
            ${[['2 tot 4 spelers', 5], ['5 tot 7 spelers', 4], ['8 spelers of meer', 3]].map(([wie, n]) => `<tr><th>${wie}</th><td>${n} cadeautjes per persoon</td></tr>`).join('')}</table>`;
        if (k === 'telefoon') return `<div class="afstand-vak stap-telefoon"></div>`;   // QR meteen in beeld (Daniel, 29 nov: de tekst met losse knop was rommelig)
        if (k === 'klaar') return `<dl class="stap-overzicht">
            <dt>Spelers</dt><dd>${n >= 2 ? spelersNu().map(esc).join(', ') : '<i>nog geen twee namen</i>'}</dd>
            ${n >= 2 ? `<dt>Cadeautjes</dt><dd>${perPersoon(n)} per persoon, samen ${n * perPersoon(n)}</dd>` : ''}
            ${window.__afstand?.verbonden ? '<dt>Afstandsbediening</dt><dd>telefoon verbonden</dd>' : ''}</dl>
          <div class="klok-invoer aftel-invoer" data-soort="${aftelInstelling().soort}">Het spel begint
            <select id="aftel-soort">${[['meteen', 'meteen'], ['na', 'na'], ['om', 'om']].map(([w, t]) => `<option value="${w}"${aftelInstelling().soort === w ? ' selected' : ''}>${t}</option>`).join('')}</select>
            <span class="alleen-na"><input type="number" id="aftel" min="1" max="180" value="${aftelInstelling().min}"> minuten</span>
            <span class="alleen-om"><input type="time" id="aftel-om" value="${aftelInstelling().om}"> uur</span></div>
          <p class="stap-klein">Bij aftellen komt er een grote klok in beeld.</p>
          <p class="stap-klein">Eigen opdrachten maak je bij <button type="button" class="tekst-link" data-open="inst">Instellingen</button>.</p>`;
        return '';
      }
      const aftelBewaar = e => {
        if (!['aftel', 'aftel-om', 'aftel-soort'].includes(e.target.id)) return;
        const v = el.querySelector('.aftel-invoer');
        const i = { soort: v.querySelector('#aftel-soort').value, min: Math.max(1, Math.min(180, Math.round(+v.querySelector('#aftel').value || 1))), om: v.querySelector('#aftel-om').value || '' };
        v.dataset.soort = i.soort; try { localStorage.setItem(AFTEL, JSON.stringify(i)); } catch {}
      };
      el.addEventListener('input', aftelBewaar); el.addEventListener('change', aftelBewaar);
      function naarStap(k) {
        stapNu = k; const i = STAPPEN.findIndex(s => s[0] === k), volgende = STAPPEN[i + 1];
        el.dataset.stap = k; el.querySelector('#melding').textContent = '';
        el.querySelector('#stap-titel').textContent = KOP[k][0];
        el.querySelector('#stap-uitleg').textContent = KOP[k][1]; el.querySelector('#stap-uitleg').hidden = !KOP[k][1];
        lijst.hidden = !['namen', 'jokers'].includes(k);
        lijst.classList.toggle('met-stem', S.stem !== false && k === 'namen');   // uitspraak subtiel bij de namen (Daniel, 28 nov), geen eigen stap
        lijst.classList.toggle('geen-jokers', k !== 'jokers');
        el.querySelector('#stap-blok').innerHTML = blok(k);
        const tv = el.querySelector('.stap-telefoon'); if (tv) window.__afstand?.vulIn(tv, false, true);
        el.querySelectorAll('.stappen [data-naar]').forEach((b, j) => { b.classList.toggle('nu', j === i); b.classList.toggle('gedaan', j < i); });
        // weinig knoppen tegelijk (Daniel, 28 nov): eerste stap Volgende + Begin; daartussen Vorige + Volgende; laatste Vorige + Begin.
        // Verder spelen, Handleiding en Instellingen staan alleen op de eerste stap.
        const eerste = i === 0, laatste = !volgende;
        el.querySelector('#vorige').hidden = eerste;
        const v = el.querySelector('#volgende'); v.hidden = laatste; v.classList.toggle('hoofd', !eerste); v.classList.toggle('stil', eerste);
        const b = el.querySelector('#begin'), vk = el.querySelector('#verder'); b.hidden = !eerste && !laatste; if (vk) vk.hidden = !eerste;
        b.classList.toggle('hoofd', !vk || laatste); b.classList.toggle('stil', !!vk && !laatste);
        if (huidig === el) hoofdKnop = eerste ? vk || b : laatste ? b : v;   // Enter volgt de hoofdknop van deze stap (was altijd 'Begin het spel', ook waar die verborgen is)
        el.querySelector('.opzet-links').hidden = !eerste;
        if (k === 'namen') setTimeout(() => lijst.querySelector('input')?.focus(), 50);
      }
      const stap = d => { const i = STAPPEN.findIndex(s => s[0] === stapNu); naarStap(STAPPEN[Math.max(0, Math.min(STAPPEN.length - 1, i + d))][0]); };
      el.querySelector('#vorige').addEventListener('click', () => stap(-1));
      el.querySelector('#volgende').addEventListener('click', () => stap(1));
      el.querySelector('.stappen').addEventListener('click', e => { const b = e.target.closest('[data-naar]'); if (b) naarStap(b.dataset.naar); });
      el.querySelector('#stap-blok').addEventListener('click', e => {
        const o = e.target.closest('[data-open]')?.dataset.open;
        if (o === 'inst') window.__instellingen.open();
        if (o === 'afstand') window.__afstand?.toon();
      });
      addEventListener('afstand-erbij', () => { if (el.isConnected && (stapNu === 'telefoon' || stapNu === 'klaar')) naarStap(stapNu); });
      naarStap('namen');
    });
  }

  // ---------- 2. ronde-intro ----------
  function ruimOp() {   // lopende worp of open boek netjes afbreken (bij ronde wisselen)
    dobbelt = false; wachtOpGooi = false; afbreek++; clearTimeout(schudMax); clearTimeout(noodTimer);   // wachtOpGooi uit: anders haalde spatie of de telefoon het ronde-intro weg en begon de ronde zonder klok
    dobbelEl.classList.remove('aan'); sintOpzij(false); sint.kijkTerug(); dobbelEl.blur(); window.focus();
    stopKaraoke(); stopMinispel(); tikLus.stop(); stoelStop();
    if (sint.toestand === 'lezen') sint.sluiten();
  }
  async function naarRonde(i) {
    ruimOp();
    if (i >= S.rondes.length) return einde();
    stand.ronde = i; stand.beurt = 0; stand.richting = 1; stand.slaOver = false; stand.klokEind = null; stand.om = false; stand.timerMinuten = null; stand.gedaan = 0; tijdOm = false; bewaar(); tekenRegie();
    const r = ronde();
    window.__geluid?.speel('ronde');
    const el = await toon(`<div class="kaart">
        <div class="boventitel">${esc(r.titel)}</div>
        <div class="titel">${esc(r.naam)}</div>
        <div class="uitleg">${esc(r.uitleg)}</div>
        ${r.timerMinuten ? (r.geheimeKlok
          ? `<div class="klok-invoer">De klok loopt in het geheim. Niemand weet hoe lang nog.<input id="minuten" type="hidden" value="${r.timerMinuten}"></div>`
          : `<div class="klok-invoer">Speeltijd <input id="minuten" type="number" min="1" max="180" value="${r.timerMinuten}"> minuten</div>`) : ''}
        <div class="knoppen"><button class="knop hoofd" id="start">${esc(speler())} begint</button></div>
      </div>`, 'sluier');
    el.querySelector('#start').addEventListener('click', () => {
      if (r.timerMinuten) {
        const m = Math.max(1, Number(el.querySelector('#minuten').value) || r.timerMinuten);
        stand.timerMinuten = m; stand.klokEind = Date.now() + m * 60000;
      }
      bewaar(); beurt();
    });
  }

  // ---------- 3. een beurt ----------
  function stenenWeg() { if (dobbelt) return; dobbelEl.classList.remove('aan'); sintOpzij(false); }
  async function beurt() {
    stenenWeg();   // de stenen van de vorige worp gaan pas nu weg
    if (tijdOm) return einde();
    const r = ronde();
    if (stand.ronde === S.rondes.length - 1) eindKlaar();
    // vangnet: een ronde met klok waar de klok niet loopt (bv. 'Verder' na herladen op het introscherm) krijgt hem alsnog
    if (r.timerMinuten && !stand.klokEind) { stand.klokEind = Date.now() + (stand.timerMinuten || r.timerMinuten) * 60000; bewaar(); }
    if (!r.dobbel) {
      const el = await toon(`<div class="wie">${esc(speler())}</div>
        <div class="actie">${esc(vul(r.beurt))}</div>
        <div class="knoppen"><button class="knop hoofd">Volgende</button></div>`, 'balk');
      zegHardop(`${speler()}. ${vul(r.beurt)}`);
      el.querySelector('.hoofd').addEventListener('click', volgende);
      return;
    }
    wachtOpGooi = true;
    window.__beestje?.rustig?.(stand.worpen || 0);   // rustig moment (wachten op een worp): hier mag het beestje komen
    warmNamen();
    const raden = stand.raadsel && stand.raadsel.speler === speler() && (stand.worpen || 0) - stand.raadsel.worp >= stand.spelers.length - 1;   // niet bij een extra beurt na dubbel
    if (raden) { stand.raadsel = null; bewaar(); zegHardop(`${speler()}, eerst raden: wat speelde er aan tafel sinds je vorige beurt?`); }
    else sintZeg('beurt');   // de Sint noemt wie er aan de beurt is, elke keer anders
    const el = await toon(`<div class="wie">${esc(speler())} is aan de beurt</div>${raden ? `<div class="actie">Eerst raden: wat speelde er aan tafel sinds je vorige beurt?</div>` : ''}
      <div class="knoppen"><button class="knop hoofd gooi">Gooi de dobbelsteen</button></div>`, 'balk');
    // vasthouden op de knop = meteen schudden; kort klikken = alleen de stenen tonen
    const knop = el.querySelector('.hoofd');
    knop.addEventListener('pointerdown', e => { e.preventDefault(); try { knop.setPointerCapture(e.pointerId); } catch {} dobbelen(true); });
    knop.addEventListener('click', e => { if (e.detail === 0) dobbelen(); });   // Enter / toetsenbord
  }

  // ---------- dobbelsteen ----------
  const D = () => dobbelEl.contentWindow?.__dobbel;
  let dobbelt = false, laatsteOgen = [];
  // Sint schuift opzij voor de stenen; het masker blijft tot hij helemaal terug is
  let maskerTimer;
  function sintOpzij(aan) {
    const p = document.getElementById('podium');
    clearTimeout(maskerTimer);
    if (aan) { p.classList.add('gooit', 'masker'); return; }
    if (!p.classList.contains('gooit')) return;
    p.classList.remove('gooit');
    maskerTimer = setTimeout(() => p.classList.remove('masker'), (sint.BOEK?.zoomDuur || 1400) + 100);
  }
  let schudTimer = null, schudt = false, kijkTimer = null, naOpElkaar = false, schudMax = null, noodTimer = null;
  let ingeschoven = true, wilSchudden = false, inschuifTimer = null;   // gooien kan pas als de stenen helemaal in beeld staan
  function begin() { if (!dobbelt || schudt) return;
    if (!ingeschoven) { wilSchudden = true; return; }               // nog vastgehouden als ze binnen zijn: dan begint het schudden
    schudt = true; clearTimeout(schudMax); schudMax = setTimeout(laatLos, 8000);   // komt het loslaten (van de telefoon) nooit aan, dan gooit hij na 8 s zelf
    if (naOpElkaar) { naOpElkaar = false; sint.kijkLinks(); }   // na de schrik weer naar de stenen kijken
    D()?.startGeluid(); D()?.startSchud(); }
  function laatLos() { clearTimeout(schudTimer); clearTimeout(schudMax); wilSchudden = false; if (schudt) { schudt = false; D()?.loslaten(); clearTimeout(noodTimer); noodTimer = setTimeout(noodworp, 15000); } }
  // noodworp: start de dobbelsteenpagina niet, of komt er 15 s na het loslaten geen uitslag, dan trekt het spel zelf de ogen
  // en gaat het verder langs dezelfde weg als een echte worp (een echte uitslag die daarna nog komt, telt niet meer: dobbelt is uit)
  function noodworp() {
    if (!dobbelt) return;
    const ogen = Array.from({ length: ronde().stenen === 2 ? 2 : 1 }, () => 1 + Math.floor(Math.random() * 6));
    worp({ totaal: ogen.reduce((a, b) => a + b), ogen });
  }
  // de gooi-uitleg alleen in de eerste ronde van een nieuw spel, tot iedereen één keer gegooid heeft
  const gooiUitleg = () => '';   // uitleg over schudden en gooien staat niet meer in beeld (Daniel, 24 nov)
  // worplijst op de boekenkast: wat je in deze ronde allemaal kunt gooien (alleen in beeld als de Sint opzij schuift)
  const worplijst = document.getElementById('worplijst');
  // Pakjesstorm en dergelijke vallen maar één keer per spel (Daniel, 4 dec); daarna geldt wat er in het thema bij 'daarna' staat
  const actieVan = ogen => { const a = ronde().acties[ogen], e = window.__eenmalig?.[a]; return e && (stand.eenmalig || []).includes(a) ? e.tekst : a; };
  const worpNaam = (r, o) => { const a = r.acties?.[o], e = window.__eenmalig?.[a]; return e?.kort && (stand?.eenmalig || []).includes(a) ? e.kort : window.korteActie(r, o); };
  function vulWorplijst() {
    const r = ronde(); if (!worplijst || !r?.dobbel) return;
    const ogen = r.stenen === 2 ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [1, 2, 3, 4, 5, 6];
    worplijst.classList.remove('uitslag');
    worplijst.innerHTML = `<div class="kop">Wat kun je gooien</div>` + ogen.map(o => `<div class="r" data-oog="${o}"><b>${o}</b><span>${esc(worpNaam(r, o))}</span></div>`).join('');
  }
  function markeerWorp(ogen) {
    worplijst?.querySelector(`[data-oog="${ogen}"]`)?.classList.add('gegooid');
    worplijst?.classList.add('uitslag');
  }
  async function dobbelen(vasthouden = false) {
    if (dobbelt) return;
    if (tijdOm) return einde();
    sint.haast(dobbelEl, document.querySelector('.kamer'));
    vulWorplijst();
    dobbelt = true; wachtOpGooi = false; naOpElkaar = false;
    ingeschoven = false; wilSchudden = false;
    if (D()) D().slot = true;
    if (vasthouden) schudTimer = setTimeout(begin, 180);      // vóór het wachten: wie loslaat terwijl de Sint wakker wordt, schudt niet
    if (sint.toestand === 'slapen') await sint.wordWakker();   // eerst rustig wakker worden, dan pas schuift het beeld opzij
    dobbelEl.classList.add('aan'); sintOpzij(true);
    clearTimeout(kijkTimer); kijkTimer = setTimeout(() => { if (dobbelt) sint.kijkLinks(); }, 600);   // pas kijken als het beeld al schuift
    const n = ronde().stenen === 2 ? 2 : 1, d = D();
    if (d) d.slot = true;                        // ook klikken in de dobbelsteen zelf wacht tot het inschuiven klaar is
    clearTimeout(inschuifTimer);
    inschuifTimer = setTimeout(() => {
      ingeschoven = true; if (D()) D().slot = false;
      if (wilSchudden && dobbelt) { wilSchudden = false; begin(); }
    }, (sint.BOEK?.zoomDuur || 1400) + 50);
    if (d && d.stenen.length !== n) { d.maakStenen(n); d.fase = 'rust'; }
    // wie er gooit verschijnt een tikkie later, als het beeld al aan het schuiven is
    weg(); await wacht(750); if (!dobbelt) return;
    await toon(`<span class="padje gooi"></span>${esc(speler())} gooit${gooiUitleg()}`, 'label-boven');
    dobbelEl.classList.add('aan');
    if (!D()) { clearTimeout(noodTimer); noodTimer = setTimeout(() => { if (!D()) noodworp(); }, 4000); }   // 4 s: een dobbelsteen die nog laadt krijgt eerst de kans
  }
  // een worp: van de dobbelsteenpagina, of de noodworp
  async function worp(detail) {
    if (!dobbelt) return;
    dobbelt = false; schudt = false; clearTimeout(noodTimer);
    const mijn = afbreek, ogen = detail.totaal; laatsteOgen = detail.ogen;
    markeerWorp(ogen);                         // het gegooide getal licht op in de worplijst
    window.__geluid?.speel('getal');
    sintZeg('worp', { getal: ogen });          // de Sint zegt het getal, elke keer anders
    stand.worpen = (stand.worpen || 0) + 1;    // beurten tellen (spreiding van lievelingsopdrachten en grote nummers)
    if (!(stand.gegooid || []).includes(speler())) stand.gegooid = [...(stand.gegooid || []), speler()];   // wie al eens gooide (uitleg op de telefoon alleen de eerste keer)
    if (D()) D().slot = true;                  // één worp per beurt: niet meteen nog eens gooien
    const boekt = ['lootje', 'lootje-samen', 'vraag', 'pong'].includes(actieVan(ogen));   // deze worp leidt naar het boek
    if (boekt) sint.boekStraks?.();   // zo meteen het boek: niet gaan rondkijken, klaarzitten
    sint.kijkTerug();                          // de Sint kijkt al terug naar de spelers terwijl iedereen de uitslag ziet
    // Daniel (29 nov): de stenen verdwenen te vroeg. Gewone uitslag: ze blijven liggen tot de volgende beurt (stenenWeg in beurt());
    // naar het boek: iets langer laten liggen, dan schuift de Sint terug naar het midden.
    await wacht(boekt ? 2800 : 1900);
    if (mijn !== afbreek) return;   // intussen is de ronde gewisseld: deze uitslag vervalt
    if (boekt) stenenWeg();
    if (boekt) {   // het deuntje van het boek klinkt zodra de camera weer bij de Sint in het midden is; de muziek is dan net uitgefade (Daniel, 28 nov)
      const terug = sint.BOEK?.zoomDuur || 1400;                       // zo lang doet de camera erover
      // De muziek gaat nu al uit en blijft uit tot het boek weer dicht is: eerst het deuntje, dan de lus onder het boek
      // (geluid.js). Eerder kwam ze na het deuntje even terug, vlak voordat het boek open lag (Daniel hoorde dat).
      window.__muziek?.boek?.(true);
      setTimeout(() => window.__geluid?.speel('boek'), terug);
      setTimeout(() => { if (!window.__geluid?.lus?.aan && sint.toestand === 'rust') window.__muziek?.boek?.(false); }, 25000);   // vangnet: ging het boek toch niet open, dan komt de muziek terug
    }
    dobbelEl.blur(); window.focus();           // toetsen weer naar het spel
    await wacht(500);
    if (mijn === afbreek) uitkomst(ogen);
  }
  dobbelEl.addEventListener('load', () => {
    // Enter in de dobbelsteen (als die focus heeft) telt ook voor het spel
    dobbelEl.contentWindow.addEventListener('keydown', e => { if (e.key === 'Enter') toets(e); });
    // stenen bleven op elkaar liggen: worp telt niet, zelfde speler gooit opnieuw
    dobbelEl.contentWindow.addEventListener('opnieuw', () => {
      if (!dobbelt) return;
      schudt = false; clearTimeout(noodTimer);
      sint.kijkTerug(); sint.reageer('tuit'); naOpElkaar = true;   // schrikgezichtje: de stenen blijven op elkaar liggen
      const l = huidig?.classList.contains('label-boven') ? huidig : null;
      if (l) l.innerHTML = `<span class="padje gooi"></span>Op elkaar! ${esc(speler())}, gooi opnieuw${gooiUitleg()}`;
    });
    dobbelEl.contentWindow.addEventListener('worp', e => worp(e.detail));
  });
  // spatie in het hoofdvenster doorgeven aan de dobbelsteen
  // drukeffect: het padvierkantje op het scherm reageert als je de pad (of toets) indrukt
  const flits = el => { if (!el) return; el.classList.remove('druk'); void el.offsetWidth; el.classList.add('druk'); setTimeout(() => el.classList.remove('druk'), 500); };
  const gooiIn = v => document.body.classList.toggle('gooi-in', v);   // roze vierkantje blijft ingedrukt zolang je vasthoudt
  addEventListener('keydown', toets);
  const klikHoofd = () => { if (!hoofdKnop || performance.now() - hoofdSinds < NET_ERBIJ) return; flits(hoofdKnop); hoofdKnop.click(); };   // Enter, pad en telefoon: zelfde wachttijd als de muis
  function toets(e) {
    if (window.__instellingen?.isOpen || document.querySelector('.waarschuw') || e.target.closest?.('input, textarea, select')) return;   // .waarschuw: Enter hoort bij dat venster, niet bij het spel eronder
    if (e.key === 'Escape' && minispelEl) return minispelEl.querySelector('.knop')?.click();   // Sla over (vraagt zelf 'Zeker?')
    const pijl = { ArrowUp: 'op', ArrowDown: 'neer', ArrowLeft: 'links', ArrowRight: 'rechts' }[e.code];
    if (minispelEl && !hoofdKnop && minispelSoort === 'pong') { const k = PONG_TOETS[e.code]; if (k) { e.preventDefault(); if (!e.repeat) naarPong(k, true); return; } }
    else if (minispelEl && !hoofdKnop && pijl) { e.preventDefault(); return naarMinispel(pijl); }
    if (e.code === 'Space' && !e.repeat && (dobbelt || wachtOpGooi)) { e.preventDefault(); gooiIn(true); flits(hoofdKnop); if (!dobbelt) dobbelen(); begin(); }
    else if (e.key === 'Enter' && hoofdKnop && !dobbelt) { e.preventDefault(); if (!e.repeat) klikHoofd(); }
  }
  addEventListener('keyup', e => { if (minispelSoort === 'pong' && PONG_TOETS[e.code]) return naarPong(PONG_TOETS[e.code], false); if (e.code === 'Space') { gooiIn(false); laatLos(); } });
  // ---------- pad / afstandsbediening (ingesteld onder Instellingen > Bediening) ----------
  window.__bediening?.luister(x => {
    if (window.__instellingen?.isOpen || document.querySelector('.waarschuw')) return;
    const b = S.bediening || {};
    const A = x.sig.startsWith('afstand:') ? x.sig.slice(8) : null;   // knop op de telefoon
    const is = n => (b[n] && x.sig === b[n].sig) || A === n;
    if (minispelEl && !hoofdKnop && minispelSoort === 'pong') {   // pong: roze/rood = links, geel/groen = rechts (vasthouden = bewegen)
      const k = A?.startsWith('pong-') ? { 'pong-links-op': 'roze', 'pong-links-neer': 'rood', 'pong-rechts-op': 'geel', 'pong-rechts-neer': 'groen' }[A]
        : is('gooi') ? 'roze' : is('antwoord-0') ? 'rood' : is('volgende') ? 'geel' : is('antwoord-3') ? 'groen' : null;
      if (k) naarPong(k, x.in);
      return;
    }
    if (minispelEl && !hoofdKnop) {   // tijdens Pepernotenjacht zijn de pads de pijltjes
      if (!x.in) return;
      // eigen spelknoppen (Bediening > Spel omhoog/rechts/links/omlaag), anders gooien/volgende/A/D
      const KNOP = { op: b['spel-op'] || b.gooi, rechts: b['spel-rechts'] || b.volgende, links: b['spel-links'] || b['antwoord-0'], neer: b['spel-neer'] || b['antwoord-3'] };
      const d = A?.startsWith('spel-') ? A.slice(5) : Object.keys(KNOP).find(k => KNOP[k] && x.sig === KNOP[k].sig) || null;
      if (d) naarMinispel(d);
      return;
    }
    if (A === 'muziek') { if (x.in && stoel.actief) stoelKnop(); return; }   // stoelendans: muziek aan/pauze (alleen op de telefoon)
    if (is('gooi')) {
      if (!x.in) { gooiIn(false); return laatLos(); }
      if (dobbelt || wachtOpGooi) { gooiIn(true); flits(hoofdKnop); if (!dobbelt) dobbelen(); begin(); }
      else klikHoofd();   // tikken = Volgende / verder
    } else if (is('volgende') && x.in && !dobbelt) klikHoofd();
    else if (x.in) {   // meerkeuze: pads voor antwoord A t/m D
      const i = [0, 1, 2, 3].find(n => is('antwoord-' + n));
      const k = i !== undefined && huidig?.querySelector(`[data-a="${i}"]`);
      if (k) { flits(k); k.click(); }
    }
  });
  addEventListener('pointerup', () => { gooiIn(false); laatLos(); });
  addEventListener('pointercancel', () => { gooiIn(false); laatLos(); });

  // ---------- uitkomst ----------
  // dubbel: twee gelijke stenen in een ronde met dubbel aan = na de actie nog een keer
  let geenDubbel = false;   // overslaan: dan ook geen extra worp
  const isDubbel = () => false;   // Daniel, 1 dec: dubbel gooien = nog een keer is helemaal uit het spel
  const somHtml = () => laatsteOgen.length > 1
    ? `<div class="som">${isDubbel() ? 'Dubbel! &nbsp;' : ''}${laatsteOgen.join(' + ')}</div>` : '';
  const verderTekst = () => isDubbel() ? `${esc(speler())} gooit nog een keer` : 'Volgende';

  // ---------- stoelendans: muziekknop (Daniel, 29 nov) ----------
  // Bij de stoelendans-worp krijgt de afstandsbediening (niet het grote scherm, Daniel 29 nov) een muziekknop: eerste druk = het nummer begint (strakke lus), nog eens = pauze,
  // nog eens = verder waar het was. Bij Volgende stopt het. Web Audio, zodat de lus zonder gaatje doorloopt (een <audio loop>
  // hapert op de naad). De achtergrondmuziek duikt zolang de stoelendans speelt.
  const STOEL_MUZIEK = window.__thema === 'kerst' ? null : 'geluid/stoelendans.mp3';   // kerst: eigen nummer volgt (Daniel maakt het)
  const isStoelendans = t => /^(Stoelendans|Arrenslee)!/.test(t || '');
  const stoel = { ctx: null, buf: null, bron: null, gain: null, start: 0, pos: 0, lusIn: 0, lusUit: 0, speelt: false, actief: false, bezig: false };
  async function stoelLaad() {
    if (stoel.buf || !STOEL_MUZIEK) return stoel.buf;
    stoel.ctx = stoel.ctx || new AudioContext();
    const b = await stoel.ctx.decodeAudioData(await (await fetch(STOEL_MUZIEK)).arrayBuffer());
    // stilte die de mp3-codering aan begin en eind toevoegt, valt buiten de lus
    const d = b.getChannelData(0), drempel = 1e-3;
    let i = 0; while (i < d.length && Math.abs(d[i]) < drempel) i++;
    let j = d.length - 1; while (j > i && Math.abs(d[j]) < drempel) j--;
    stoel.lusIn = i / b.sampleRate; stoel.lusUit = (j + 1) / b.sampleRate;
    return (stoel.buf = b);
  }
  const stoelVolume = () => Math.min(1.2, .7 * (window.__muziek?.niveau ?? 50) / 50);
  const stoelLabel = () => stoel.speelt ? 'Pauze' : stoel.pos > 0 ? 'Verder dansen' : 'Muziek';
  async function stoelSpeel() {
    if (!(await stoelLaad())) return;
    if (stoel.ctx.state === 'suspended') await stoel.ctx.resume();
    if (!stoel.actief) return;   // tijdens het laden al op Volgende gedrukt
    const lengte = stoel.lusUit - stoel.lusIn;
    stoel.gain = stoel.ctx.createGain(); stoel.gain.gain.value = stoelVolume(); stoel.gain.connect(stoel.ctx.destination);
    const s = stoel.ctx.createBufferSource(); s.buffer = stoel.buf; s.loop = true; s.loopStart = stoel.lusIn; s.loopEnd = stoel.lusUit;
    s.connect(stoel.gain); s.start(0, stoel.lusIn + (stoel.pos % lengte));
    stoel.bron = s; stoel.start = stoel.ctx.currentTime - stoel.pos; stoel.speelt = true;
    window.__muziek?.duik(true);
  }
  function stoelPauze() {
    if (!stoel.speelt) return;
    stoel.pos = stoel.ctx.currentTime - stoel.start;
    // heel kort uitfaden, anders klikt het
    const g = stoel.gain, s = stoel.bron, nu = stoel.ctx.currentTime;
    g.gain.setValueAtTime(g.gain.value, nu); g.gain.linearRampToValueAtTime(0, nu + .06); s.stop(nu + .07);
    stoel.bron = null; stoel.speelt = false;
  }
  function stoelStop() {   // bij Volgende: helemaal klaar, de volgende stoelendans begint weer vooraan
    const was = stoel.speelt || stoel.pos > 0;
    stoelPauze(); stoel.pos = 0; stoel.actief = false;
    if (was) window.__muziek?.duik(false);
  }
  async function stoelKnop() {   // één tegelijk: twee keer drukken terwijl het nummer nog laadt gaf twee lussen, waarvan er één niet meer te stoppen was
    if (stoel.bezig) return; stoel.bezig = true;
    try { if (stoel.speelt) stoelPauze(); else await stoelSpeel(); } catch {} finally { stoel.bezig = false; }
  }

  async function uitkomst(ogen) {
    kiesIemand();
    const actie = actieVan(ogen);
    if (window.__eenmalig?.[actie]) { stand.eenmalig = [...(stand.eenmalig || []), actie]; bewaar(); }
    if (actie === 'lootje' || actie === 'lootje-samen') return lootje(ogen, actie === 'lootje-samen');
    if (actie === 'vraag' || actie === 'pong') return lootje(ogen, false, actie);   // finale: quizvraag of Pepernotenpong
    let vast = null;
    if (actie === 'omkeren') {
      stand.richting = -(stand.richting || 1); bewaar();
      vast = `Andersom! De beurt gaat nu de andere kant op. Na ${speler()} is ${speler(stand.richting)} aan de beurt.`;
    } else if (actie === 'overslaan') {   // de gooier zelf slaat deze beurt over (ook geen extra worp bij dubbel)
      geenDubbel = true;
      vast = `${speler()} slaat deze beurt over!`;
    }
    // de Sint reageert klein: altijd een knikje bij dubbel, zeldzame worpen, omkeren en overslaan; anders af en toe
    // (tuit = schrikgezicht, alleen als de stenen op elkaar blijven liggen; rol = joker)
    const zeldzaam = laatsteOgen.length > 1 && [2, 3, 11, 12].includes(ogen);
    if (isDubbel() || zeldzaam || actie === 'omkeren' || actie === 'overslaan') sint.reageer('knik');
    else if (Math.random() < 0.35) sint.reageer('knik');   // niet bij elke tekst, anders wordt het een tic
    const som = somHtml(), actieTekst = vast || vul(actie || 'Niets aan de hand. Op naar de volgende!');
    zegHardop(actieTekst);   // de Sint zegt wat er in de balk staat
    const el = await toon(`${som}<div class="getal">${ogen}</div>
      <div class="actie">${esc(actieTekst)}</div>
      <div class="knoppen"><button class="knop hoofd">${verderTekst()}</button></div>`, 'balk');
    el.querySelector('.hoofd').addEventListener('click', volgende);
    if (isStoelendans(actieTekst) && STOEL_MUZIEK) { stoel.actief = true; stoelLaad().catch(() => {}); }   // de muziekknop zit op de afstandsbediening
  }

  const LEESTIJD = 0;   // vervallen (27 nov): het boek gaat meteen open; was   // ms dat de balk "Eens kijken wat hier staat voor..." minstens in beeld is voordat het boek opengaat
  async function lootje(ogen, samen = false, soort = null) {
    const naam = speler();
    // de tekst staat bovenin, zodat het boek onderin vrij blijft: de Sint slaat het meteen open, er is geen wachttijd meer om te lezen
    await toon(`${ogen} &middot; Het Grote Boek<small>Eens kijken wat hier staat voor ${samen ? `${esc(naam)} en ${esc(iemand)}` : esc(naam)}&hellip;</small>`, 'label-boven label-boek');
    zegHardop(`Eens kijken wat hier staat voor ${samen ? `${naam} en ${iemand}` : naam}…`);
    const mijn = afbreek;
    await wachtOpRust();
    if (mijn !== afbreek) return;   // intussen is de ronde gewisseld
    const tekst = trekLootje(soort), extra = await boekExtra(laatsteBron);
    // een eigen kaart staat niet vooraf ingesproken: dan vraagt de Sint of de speler hem zelf voorleest (Daniel, 1 dec)
    if (S.stem !== false && window.__vooraf && !(await window.__vooraf.heeft(tekst, extra.vraag))) sintZeg('zelfLezen');
    // de regel bovenin blijft staan tot de camera het boek in duikt
    const kijk = setInterval(() => { if (sint.toestand === 'lezen' || document.getElementById('podium').classList.contains('ingezoomd')) { if (mijn === afbreek) weg(); clearInterval(kijk); } }, 60);
    const gelezen = await sint.lees(tekst, { wie: samen ? `voor ${naam} en ${iemand}, samen` : 'voor ' + naam, ...extra });
    clearInterval(kijk);
    if (mijn !== afbreek) return sint.sluiten();   // ronde gewisseld terwijl het boek openging: weer dicht, het introscherm blijft staan
    if (laatsteBron?.geheim?.trim()) await geheimScherm(naam, laatsteBron.geheim);   // Even niet kijken: de tafel leest stil
    // beloning: opdracht zonder cadeau erin levert (per ronde instelbaar) toch iets op; niet bij vragen, die hebben winst/verlies
    const bel = ronde()?.beloning?.trim();
    const minispel = laatsteBron?.minispel || null;
    // geen rondebeloning als de kaart zelf cadeaus verschuift. Met typering (30 nov) beslist de vorm 'cadeau'; een kaart die alleen
    // als straf een cadeau noemt (doorlopers) levert dan wel gewoon iets op. Zonder typering: de oude schatting uit de tekst.
    const cb = window.lootjeCodes(laatsteBron || tekst), eigenCadeau = cb.vorm ? cb.vorm === 'cadeau' : cb.vanaf >= 2 && /cadeau|kado|pakje/i.test(tekst);
    // ontvanger (30 nov): wie de rondebeloning krijgt. 'winnaar' bij duels en tafelwedstrijden, 'beiden' bij {naam} met {iemand}, 'niemand' = geen beloning
    const ontv = laatsteBron?.ontvanger, rondeBel = !bel || extra.vraag || minispel || eigenCadeau || ontv === 'niemand' ? ''
      : ontv === 'winnaar' ? 'Wie wint: ' + rondeLoon().replace(/^\S/, c => c.toLowerCase()) : samenLoon(hoofdletter(vul(bel)), samen || ontv === 'beiden');
    // een kaart die doorloopt (tot je volgende beurt, Even niet kijken) begint pas: dan 'Doe je mee?' in plaats van 'Heb je de opdracht gedaan?'
    const loopt = cb.loopt ? rondeBel.replace(/^Heb je de opdracht gedaan\? /, 'Doe je mee? ').replace(/^Hebben jullie de opdracht gedaan\? /, 'Doen jullie mee? ') : rondeBel;
    const beloning = gevolgen(laatsteBron, loopt, extra.vraag || minispel);
    if (gelezen === false) return inBalk(extra.kop || sint.BOEK.kop, tekst + (extra.vraag ? ' ' + extra.vraag.opties.filter(a => a.trim()).join(' / ') : '') + (beloning ? ' ' + beloning.replace(/\n/g, ' ') : ''), verderTekst(), volgende);
    await naLezen(laatsteVideo, async () => { await wacht(1800); volgende(); }, naam, extra.vraag, beloning, minispel, laatsteBron?.timer || 0);
  }
  // ---------- Even niet kijken (Daniel, 30 nov) ----------
  // De Sint leest alleen voor wie niet mag kijken. Het geheim staat dan groot in beeld, zonder stem, tot iemand op Gelezen
  // drukt. Bij de volgende beurt van die speler herinnert het spel eraan dat er eerst geraden wordt (stand.raadsel).
  async function geheimScherm(naam, geheim) {
    const el = await toon(`<div class="geheim-paneel"><div class="geheim-kop">Niet voor ${esc(naam)}</div>
      <div class="geheim-tekst">${esc(vul(geheim))}</div>
      <div class="knoppen"><button class="knop hoofd">Gelezen</button></div></div>`, 'geheim-laag');
    await new Promise(r => el.querySelector('.hoofd').addEventListener('click', r, { once: true }));
    weg();
    stand.raadsel = { speler: naam, worp: stand.worpen || 0 }; bewaar();
    zegHardop(`${naam}, je mag weer kijken.`);
    await wacht(900);
  }
  // nooduitgang: het boek kon niet open (de figuur zit vast in een video die niet laadt). Dan de tekst in de balk, zodat het spel doorloopt.
  async function inBalk(kop, tekst, knop, daarna) {
    const el = await toon(`<div class="wie">${esc(kop)}</div><div class="actie">${esc(tekst)}</div><div class="knoppen"><button class="knop hoofd">${knop}</button></div>`, 'balk');
    el.querySelector('.hoofd').addEventListener('click', daarna, { once: true });
  }
  // Wat een opdracht oplevert (Daniel, 28 nov): bij elke opdracht kan in Instellingen staan wat je wint als je hem doet en
  // wat er gebeurt als je hem niet doet of verliest. Staat er niets, dan geldt de beloning van de ronde (rondeTekst), zoals het
  // was. Vragen en spelletjes hebben hun eigen winst en verlies en vallen hier buiten. Twee regels = twee regels in beeld.
  // 29 nov (Daniel): 'Gedaan?' klonk schreeuwerig; de zin is nu 'Heb je de opdracht gedaan? Pak dan ...'
  const rondeLoon = () => (ronde()?.beloning || '').trim().replace(/^(heb je de opdracht gedaan|gedaan|gelukt)\?\s*/i, '').replace(/^(\S+) dan /i, '$1 ');
  const samenLoon = (t, samen) => !samen ? t : /^Heb je de opdracht gedaan\? \S+ dan /.test(t)
    ? t.replace(/^Heb je de opdracht gedaan\? (\S+) dan /, 'Hebben jullie de opdracht gedaan? $1 dan allebei ') : 'Allebei: ' + t;
  const strafTelt = bron => !(bron?.verliesTot && stand?.ronde >= bron.verliesTot);
  function gevolgen(bron, rondeTekst, eigenRegels) {
    if (eigenRegels || !bron || typeof bron === 'string') return rondeTekst;
    const met = (kop, t) => /^(gedaan|niet gedaan|gelukt|verloren|heb je)/i.test(t) ? hoofdletter(vul(t)) : kop + ' ' + hoofdletter(vul(t));
    // winst leeg = wat bij de ronde hoort (ronde 1 van de stapel, ronde 2 afpakken); '-' = uitdrukkelijk niets.
    // verliesTot: 1 = de straf geldt alleen in ronde 1 (terugleggen op de stapel kan daarna niet meer).
    const w = bron.winst?.trim(), v = strafTelt(bron) ? bron.verlies?.trim() : '';
    return [w === '-' ? '' : w ? met('Heb je de opdracht gedaan?', w) : rondeTekst, v ? met('Heb je de opdracht niet gedaan?', v) : ''].filter(Boolean).join('\n');
  }
  // knoppen na het voorlezen: (karaoke starten of overslaan,) daarna verder
  async function naLezen(videoBron, daarna, jokerVan, vraag, beloning = '', minispel = null, timer = 0) {
    const bel = beloning ? `<span class="vraag-uitslag">${esc(beloning).replace(/\n/g, '<br>')}</span>` : '';
    let af = false;   // één keer: een dubbelklik op Volgende sloeg een speler over
    const klaar = async () => { if (af) return; af = true; stopKaraoke(); weg(); sint.sluiten(); daarna(); };
    // joker: iedereen mag één keer per avond een opdracht weigeren
    const magJoker = false && jokerVan &&   // joker geschrapt (Daniel, 28 nov: in het spel een beetje flauw); code blijft voor als hij terugkomt
       (stand.jokerRecht || []).includes(jokerVan) && !(stand.jokers || {})[jokerVan];
    const jokerKnop = magJoker ? `<button class="knop stil" data-k="joker">Joker inzetten</button>` : '';
    const koppelJoker = el => el.querySelector('[data-k=joker]')?.addEventListener('click', async () => {
      if (!zeker(el.querySelector('[data-k=joker]'), 'Zeker? Joker op')) return;
      stand.jokers = { ...(stand.jokers || {}), [jokerVan]: true }; bewaar();
      stopKaraoke(); weg(); sint.reageer('rol'); sint.sluiten(); await wacht(1500);   // ogen ten hemel zodra het boek dicht is
      const j = await toon(`<div class="wie">Joker!</div><div class="actie">${esc(jokerVan)} hoeft deze opdracht niet te doen. De joker is nu op.</div>
        <div class="knoppen"><button class="knop hoofd">${verderTekst()}</button></div>`, 'balk');
      j.querySelector('.hoofd').addEventListener('click', () => { weg(); daarna(); });
    });
    if (minispel) {   // minispel (Pepernotenjacht of Pong): na het voorlezen het spelletje, daarna winst of verlies
      const pong = minispel === 'pong';
      const el = await toon(`${jokerKnop}<button class="knop hoofd">Start ${pong ? 'Pepernotenpong' : 'Pepernotenjacht'}</button>`, 'verder-boek');
      koppelJoker(el);
      el.querySelector('.hoofd').addEventListener('click', async () => {
        weg();
        const tegen = iemand || (kiesIemand(), iemand), ik = speler();
        const uit = await speelMinispel(minispel, pong ? { links: ik, rechts: tegen } : {});
        let kop, gevolg;
        if (pong) {
          const w = uit.winnaar === 'links' ? ik : tegen, v = uit.winnaar === 'links' ? tegen : ik;
          kop = uit.overgeslagen ? 'Overgeslagen.' : `${w} wint, ${Math.max(...uit.stand)} tegen ${Math.min(...uit.stand)}!`;
          gevolg = PONG_GEVOLG.replace(/\{winnaar\}/g, () => w).replace(/\{verliezer\}/g, () => v);
          if (!uit.overgeslagen) { sintZeg('pongEinde', { winnaar: w }); sint.reageer('knik'); }
        } else {
          gevolg = uit.gewonnen ? MINISPEL_WINST : MINISPEL_VERLIES;
          if (!uit.overgeslagen) sintZeg(uit.gewonnen ? 'jachtWin' : 'jachtVerlies');
          kop = uit.overgeslagen ? 'Overgeslagen.' : uit.gewonnen ? `Gewonnen! ${uit.gegeten} pepernoten.` : `Helaas, ${uit.gegeten} van de ${uit.doel}.`;
          if (uit.gewonnen) sint.reageer('knik');
        }
        const e2 = await toon(`<span class="vraag-uitslag"><b>${esc(kop)}</b> ${esc(hoofdletter(vul(gevolg)))}</span><button class="knop hoofd">${verderTekst()}</button>`, 'verder-boek');
        e2.querySelector('.hoofd').addEventListener('click', () => { stopMinispel(); klaar(); });
      });
      return;
    }
    if (vraag) {   // meerkeuze: jij klikt wat de speler antwoordt, dan licht het goede antwoord op in het boek
      const L = 'ABCD';
      const bedenk = timer || (S.quizTijd ?? 15);   // bedenktijd in seconden (per vraag via 'tijd', anders Algemeen; 0 = geen klok)
      const el = await toon(`${jokerKnop}${bedenk ? `<span class="vraag-uitslag timer quizklok">${bedenk}</span>` : ''}<span class="vraag-label">Welk antwoord?</span>${vraag.opties.map((a, i) => a.trim() ? `<button class="knop antwoord pad-${'abcd'[i]}" data-a="${i}">${L[i]}</button>` : '').join('')}`, 'verder-boek');
      koppelJoker(el);
      quiz = { opties: vraag.opties, duur: bedenk, loopt: false };
      let gekozenAl = false;   // één antwoord per vraag (ook bij dubbel tikken op een pad)
      // klok: begint als de Sint de vraag heeft voorgelezen; langzame tik, snelle tik de laatste 5 s, buzzer = te laat (telt als fout)
      let quizKlok = null;
      const stopKlok = () => { clearInterval(quizKlok); quizKlok = null; tikLus.stop(); };
      const uitslag = async gekozen => {
        if (gekozenAl) return; gekozenAl = true; stopKlok(); quiz = null;
        const teLaat = gekozen == null, goed = gekozen === vraag.goed;
        sint.onthul(vraag.goed, teLaat ? undefined : gekozen);
        sintZeg(goed ? 'quizGoed' : 'quizFout');
        if (goed) sint.reageer('knik');
        const gevolg = goed ? (vraag.winst?.trim() === '-' ? '' : vraag.winst?.trim() || rondeLoon()) : (strafTelt(vraag) ? vraag.verlies : '');
        const kop = goed ? 'Goed!' : teLaat ? `Te laat! Het was ${L[vraag.goed]}.` : `Helaas, het was ${L[vraag.goed]}.`;
        const uitleg = vraag.toelichting?.trim() ? ` ${esc(vraag.toelichting.trim())}` : '';   // weetje bij het antwoord (quiz uit de 1000, 30 nov)
        const e2 = await toon(`<span class="vraag-uitslag"><b>${kop}</b>${uitleg}${gevolg?.trim() ? ' ' + esc(hoofdletter(vul(gevolg.trim()))) : ''}</span><button class="knop hoofd">${verderTekst()}</button>`, 'verder-boek');
        e2.querySelector('.hoofd').addEventListener('click', klaar);
      };
      el.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => uitslag(+b.dataset.a)));
      if (bedenk) (async () => {
        const vak = el.querySelector('.quizklok');
        for (let n = 0; window.__sint?.praat && n < 400 && !gekozenAl; n++) await wacht(100);   // eerst de vraag laten voorlezen
        if (gekozenAl || huidig !== el) return;   // huidig !== el: joker ingezet of doorgeklikt
        const eind = performance.now() + bedenk * 1000; let vorige = bedenk;
        vak.classList.add('loopt'); tikLus.start(); if (quiz) quiz.loopt = true;
        quizKlok = setInterval(() => {
          if (gekozenAl || huidig !== el) return stopKlok();
          const rest = Math.max(0, Math.ceil((eind - performance.now()) / 1000));
          if (rest !== vorige) { vorige = rest; vak.textContent = rest; if (rest > 0 && rest <= 5) tikLus.snel(); }
          if (rest <= 0) { tikLus.buzzer(); uitslag(null); }
        }, 100);
      })();
      return;
    }
    const video = navigator.onLine ? videoBron : null;       // zonder internet: alleen de opdracht
    if (video) {
      const el = await toon(`${jokerKnop}<button class="knop hoofd">Start karaoke</button>`, 'verder-boek');
      koppelJoker(el);
      el.querySelector('.hoofd').addEventListener('click', async () => {
        startKaraoke(video);
        const e2 = await toon(`${bel}<button class="knop hoofd">${verderTekst()}</button>`, 'verder-boek');
        e2.querySelector('.hoofd').addEventListener('click', klaar);
      });
      return;
    }
    if (timer && !video) {   // mini-timer: starten met de roze pad (of klikken), daarna aftellen tot 0
      const tijdTekst = n => n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : `${n}`;
      const el = await toon(`${jokerKnop}<span class="vraag-uitslag timer">${tijdTekst(timer)}</span><button class="knop hoofd">Start de tijd</button>`, 'verder-boek');
      koppelJoker(el);
      el.querySelector('.hoofd').addEventListener('click', async () => {
        sintZeg('timerStart');
        const e2 = await toon(`<span class="vraag-uitslag timer loopt">${tijdTekst(timer)}</span><button class="knop hoofd">${verderTekst()}</button>`, 'verder-boek');
        const vak = e2.querySelector('.timer'), eind = performance.now() + timer * 1000;
        const dringt = Math.max(5, Math.min(10, Math.round(timer / 3)));   // vanaf hier komt de snelle tik erbij
        tikLus.start();
        let gestopt = false, vorige = timer;
        const klok = setInterval(() => tik(), 100);
        const tik = () => {
          if (gestopt || huidig !== e2) return clearInterval(klok);   // ook als de ronde intussen gewisseld is
          const rest = Math.max(0, Math.ceil((eind - performance.now()) / 1000));
          if (rest !== vorige) { vorige = rest; vak.textContent = tijdTekst(rest); if (rest > 0 && rest <= dringt) tikLus.snel(); if (rest === 10 && timer >= 20) sintZeg('timerTien'); }
          if (rest <= 0) { clearInterval(klok); tikLus.stop(); vak.textContent = 'Tijd!'; sintZeg('timerOm'); vak.classList.add('om'); tikLus.buzzer(); if (bel) vak.insertAdjacentHTML('afterend', bel); }
        };
        e2.querySelector('.hoofd').addEventListener('click', () => { gestopt = true; tikLus.stop(); klaar(); });
      });
      return;
    }
    const el = await toon(`${jokerKnop}${bel}<button class="knop hoofd">${verderTekst()}</button>`, 'verder-boek');
    if (beloning) zegHardop(beloning.replace(/\n/g, ' '));
    koppelJoker(el);
    el.querySelector('.hoofd').addEventListener('click', klaar);
  }
  // ---------- aftellen voordat het spel begint (Daniel, 29 nov) ----------
  // In de stap Klaar stel je minuten in (0 = meteen). Grote klok in beeld, tikken aan/uit (onthouden), in de laatste minuut
  // komt de snelle tik erbij, bij nul de buzzer en dan begint ronde 1. 'Nu beginnen' slaat de rest over.
  const AFTEL = 'cadeauspel-sint-aftel', AFTEL_GELUID = AFTEL + '-geluid';
  // instelling: { soort: 'meteen' | 'na' | 'om', min: minuten, om: 'UU:MM' } (29 nov: Daniel wilde ook een vaste begintijd)
  function aftelInstelling() {
    let i = null; try { i = JSON.parse(localStorage.getItem(AFTEL)); } catch {}
    if (typeof i === 'number') i = { soort: i > 0 ? 'na' : 'meteen', min: i };   // eerste versie bewaarde alleen minuten
    const om = /^\d\d:\d\d$/.test(i?.om || '') ? i.om : '';   // 'om' zonder ingevulde tijd telt als meteen
    return { soort: i?.soort === 'na' || (i?.soort === 'om' && om) ? i.soort : 'meteen', min: Math.max(1, Math.min(180, Math.round(+i?.min || 10))), om };
  }
  function aftelSeconden() {   // 0 = meteen beginnen; een tijd die vandaag al voorbij is ook
    const i = aftelInstelling();
    if (i.soort === 'na') return i.min * 60;
    if (i.soort === 'om' && i.om) { const [u, m] = i.om.split(':').map(Number), d = new Date(); d.setHours(u, m, 0, 0); return Math.max(0, Math.round((d - Date.now()) / 1000)); }
    return 0;
  }
  const aftelTekst = n => { const u = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, s2 = String(n % 60).padStart(2, '0'); return u ? `${u}:${String(m).padStart(2, '0')}:${s2}` : `${m}:${s2}`; };
  async function aftellen(sec, daarna) {
    let geluid = true; try { geluid = localStorage.getItem(AFTEL_GELUID) !== 'uit'; } catch {}
    const eind = Date.now() + sec * 1000;
    const om = aftelInstelling().soort === 'om' ? aftelInstelling().om : '';
    const el = await toon(`<div class="kaart aftel-kaart"><div class="boventitel">${om ? `Het spel begint om ${om}` : 'Het spel begint over'}</div>
        <div class="aftel-klok" id="aftel-klok">${aftelTekst(sec)}</div>
        <div class="knoppen"><button class="knop stil" id="aftel-geluid">${geluid ? 'Geluid uit' : 'Geluid aan'}</button><button class="knop hoofd" id="aftel-nu">Nu beginnen</button></div></div>`, 'sluier');
    const klokEl = el.querySelector('#aftel-klok');
    let klaar = false, vorige = -1, laatsteMinuut = false;
    const rest = () => Math.max(0, Math.ceil((eind - Date.now()) / 1000));
    const tikAan = () => { tikLus.start().then(() => { if (laatsteMinuut) tikLus.snel(); }); };
    if (geluid) tikAan();
    const stop = () => { if (klaar) return; klaar = true; clearInterval(t); tikLus.stop(); weg(); daarna(); };
    const t = setInterval(() => {
      const r = rest(); if (r === vorige) return; vorige = r;
      klokEl.textContent = aftelTekst(r);
      if (r <= 60 && !laatsteMinuut) { laatsteMinuut = true; klokEl.classList.add('dringt'); if (geluid) tikLus.snel(); }
      if (r <= 0) { if (geluid) tikLus.buzzer(); stop(); }
    }, 200);
    el.querySelector('#aftel-geluid').addEventListener('click', e => {
      geluid = !geluid; try { localStorage.setItem(AFTEL_GELUID, geluid ? 'aan' : 'uit'); } catch {}
      e.target.textContent = geluid ? 'Geluid uit' : 'Geluid aan';
      if (geluid) tikAan(); else tikLus.stop();
    });
    el.querySelector('#aftel-nu').addEventListener('click', () => { if (!zeker(el.querySelector('#aftel-nu'), 'Zeker? Nu beginnen')) return; stop(); });
  }

  // tikken bij de mini-timer (Daniels geluiden): de langzame tik loopt mee met de seconden; als de tijd dringt komt de
  // snelle tik er bovenop. Allebei lussen van 2 s via Web Audio (naadloos, en precies tegelijk gestart).
  const tikLus = (() => {
    let ctx = null, bufs = null, nu = null;
    const laad = async () => {
      ctx = ctx || new AudioContext();
      if (!bufs) bufs = await Promise.all(['geluid/langzame-tik.mp3', 'geluid/snelle-tik.mp3', 'geluid/buzzer.mp3'].map(f => fetch(f).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b))));
      if (ctx.state === 'suspended') await ctx.resume();
    };
    sint.straks(() => { laad().catch(() => {}); });   // alvast laden, achteraan in de rij (index.html)
    const bron = (buf, gain) => { const b = ctx.createBufferSource(), g = ctx.createGain(); b.buffer = buf; b.loop = true; b.loopStart = 0; b.loopEnd = 2; g.gain.value = gain; b.connect(g); g.connect(ctx.destination); return { b, g }; };
    return {
      async start() {
        this.stop();
        try { await laad(); } catch { return; }
        const t = ctx.currentTime + .05, l = bron(bufs[0], .7), s = bron(bufs[1], 0);
        l.b.start(t); s.b.start(t); nu = { l, s, snel: false };
      },
      snel() {
        if (!nu || nu.snel) return; nu.snel = true;
        const t = ctx.currentTime; nu.s.g.gain.setValueAtTime(0, t); nu.s.g.gain.linearRampToValueAtTime(1, t + 1);
      },
      buzzer() {   // Daniels buzzer bij 'Tijd!', niet te hard (opname is fors)
        if (!ctx || !bufs?.[2]) return; const b = ctx.createBufferSource(), g = ctx.createGain();
        b.buffer = bufs[2]; g.gain.value = .35; b.connect(g); g.connect(ctx.destination); b.start();
      },
      stop() {
        if (!nu) return; const x = nu; nu = null; const t = ctx.currentTime;
        [x.l, x.s].forEach(v => { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + .12); v.b.stop(t + .15); });
      },
    };
  })();


  // ---------- proef: één lootje direct laten voorlezen (knop 'Toon in spel' in de instellingen) ----------
  async function toonLootje(i) {
    const l = S.lootjes[i]; if (!l) return;
    ruimOp(); weg();
    const proefStand = !stand;
    if (proefStand) stand = { spelers: ['Pietje', 'Bram', 'Noor'], ronde: null, beurt: 0, stapel: null, klokEind: null };
    kiesIemand();
    const tekst = vul(l.tekst), naam = speler();
    // meteen laten zien dat er iets gebeurt; verdwijnt zodra de Sint het boek opent
    window.__muziek?.boek?.(true); window.__geluid?.speel('boek');   // proefweergave: geen camerabeweging, dus meteen (muziek blijft uit tot het boek dicht is)
    await toon(`<div class="wie">Het Grote Boek</div><div class="actie">Eens kijken wat hier staat voor ${esc(naam)}&hellip;</div>`, 'balk');
    const weghalen = setInterval(() => { if (sint.toestand === 'openen') { weg(); clearInterval(weghalen); } }, 100);
    await wachtOpRust();
    const extra = await boekExtra(l);
    await sint.lees(tekst, { wie: 'voor ' + naam, ...extra });
    clearInterval(weghalen);   // anders haalt hij straks het geheim weg
    if (l.geheim?.trim()) await geheimScherm(naam, l.geheim);   // Even niet kijken ook in de proef
    await naLezen(l.video ? window.youtubeUit(l.video) : null, async () => {
      await wacht(1800);
      if (proefStand) { stand = null; namenScherm(); } else if (stand.ronde == null) namenScherm(); else beurt();
    }, null, extra.vraag, gevolgen(l, '', extra.vraag || l.minispel), l.minispel || null, l.timer || 0);
  }

  // ---------- karaoke: YouTube-video groot in beeld ----------
  let karaokeEl = null;
  function startKaraoke(y) {
    stopKaraoke();
    karaokeEl = document.createElement('div'); karaokeEl.className = 'karaoke';
    karaokeEl.innerHTML = `<div class="buis start"><iframe src="${window.youtubeEmbed(y, true)}" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><div class="glas"></div></div>`;
    document.getElementById('podium').append(karaokeEl);
    requestAnimationFrame(() => karaokeEl?.classList.add('in'));
    window.__muziek?.duik(true);                 // achtergrondmuziek even stil tijdens karaoke
    // YouTube-geluid infaden: eerst op 0 houden tot de speler draait, dan in 2,5 s naar vol
    const f = karaokeEl.querySelector('iframe'), el = karaokeEl;
    const spraak = sintZeg('karaoke');   // de Sint kondigt aan; het videogeluid komt pas daarna op
    f.addEventListener('load', async () => {
      ytVolume(f, 0);
      await Promise.race([spraak, wacht(8000)]);
      if (!el.isConnected || el.dataset.uit) return;
      const t0 = performance.now(), houd = 400, duur = 2500; let open = false;
      const stap = () => { if (!el.isConnected || el.dataset.uit) return;
        const t = performance.now() - t0;
        ytVolume(f, t < houd ? 0 : Math.min(100, (t - houd) / duur * 100));
        if (!open && t >= houd * .6) { open = true; ytCommando(f, 'unMute'); }   // gedempt gestart; nu (op volume 0) het dempen eraf
        if (t < houd + duur) setTimeout(stap, 80); };
      stap();
    });
  }
  // volume van een YouTube-iframe zetten (iframe-API via postMessage; werkt dankzij enablejsapi=1)
  function ytCommando(f, func, args = []) {
    try {
      f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*');
      f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
    } catch {}
  }
  const ytVolume = (f, v) => ytCommando(f, 'setVolume', [Math.round(v)]);
  // ---------- minispel (Pepernotenjacht) groot in beeld; besturing met de pads ----------
  const MINISPEL_WINST = S.minispel?.winst || 'pak een cadeau van de stapel en maak het open.';
  const MINISPEL_VERLIES = S.minispel?.verlies || 'geef een cadeau aan {iemand}.';
  const PONG_GEVOLG = S.minispel?.pong || '{winnaar}, pak een cadeau af van {verliezer}.';
  const PONG_TOETS = { KeyW: 'roze', KeyS: 'rood', ArrowUp: 'geel', ArrowDown: 'groen' };
  let minispelEl = null, minispelSoort = null, minispelWie = {};
  const naarMinispel = d => minispelEl?.querySelector('iframe')?.contentWindow?.postMessage({ type: 'richting', dir: d }, '*');
  const naarPong = (kleur, aan) => minispelEl?.querySelector('iframe')?.contentWindow?.postMessage({ type: 'pad', kleur, in: aan }, '*');
  function speelMinispel(soort, extra = {}) {
    stopMinispel(); minispelSoort = soort; minispelWie = extra;
    minispelEl = document.createElement('div'); minispelEl.className = 'minispel';
    minispelEl.innerHTML = `<iframe src="minispel/${soort}.html?${new URLSearchParams(extra)}" allow="autoplay"></iframe><button class="knop stil" style="position:absolute; right:1.5cqw; bottom:1.5cqw; font-size:1.1cqw; padding:.4cqw 1.2cqw; opacity:.6">Sla over</button>`;
    window.__muziek?.duik(true);                 // achtergrondmuziek stil: het spelletje heeft zijn eigen liedje
    document.getElementById('podium').append(minispelEl);
    requestAnimationFrame(() => minispelEl?.classList.add('in'));
    const f = minispelEl.querySelector('iframe'), over = minispelEl.querySelector('.knop');
    return new Promise(klaar => {
      f.addEventListener('load', () => {
        f.contentWindow.postMessage({ type: 'start' }, '*'); f.focus();
        f.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape') over.click(); });   // de toetsen gaan naar het spelletje: Escape daar ook opvangen
        sintZeg(soort === 'pong' ? 'pongStart' : 'jachtStart');
      });
      const punt = e => { if (e.source !== f.contentWindow || e.data?.type !== 'pong-punt') return;
        if (!minispelEl) return removeEventListener('message', punt);
        if (Math.random() < .45) sintZeg('pongPunt', {}, { alsVrij: true }); };   // niet bij elk punt
      if (soort === 'pong') addEventListener('message', punt);
      const bij = e => { if (e.source === f.contentWindow && e.data?.type === soort + '-klaar') { removeEventListener('message', bij); over.remove(); setTimeout(() => klaar(e.data), 2200); } };
      addEventListener('message', bij);
      // uitweg als het spelletje niet laadt of nooit klaar meldt: telt als verloren. Bewust geen hoofdknop, zodat Enter, spatie en de telefoon er niet bij komen.
      over.addEventListener('click', () => { if (!zeker(over, 'Zeker? Sla over')) return; removeEventListener('message', bij); stopMinispel(); klaar({ overgeslagen: true }); });
    });
  }
  function stopMinispel() { minispelSoort = null; if (minispelEl) window.__muziek?.duik(false); if (minispelEl) { const m = minispelEl; minispelEl = null; m.classList.remove('in'); setTimeout(() => m.remove(), 700); } }
  // stoppen = YouTube in 1,5 s uitfaden terwijl het beeld vervaagt, dan pas weghalen
  function stopKaraoke() {
    if (karaokeEl) {
      const el = karaokeEl, f = el.querySelector('iframe'); karaokeEl = null; el.dataset.uit = '1';
      const t0 = performance.now(), duur = 1500;
      const stap = () => { const t = performance.now() - t0; ytVolume(f, 100 * Math.max(0, 1 - t / duur)); if (t < duur) setTimeout(stap, 60); else el.remove(); };
      el.classList.remove('in'); stap();
    }
    window.__muziek?.duik(false);
  }

  function volgende() {
    stoelStop();
    spraakBeurt++;
    const nogEens = isDubbel();
    if (!nogEens && ronde()?.eenKeer) {   // finale: iedereen gooit één keer, daarna het einde
      stand.gedaan = (stand.gedaan || 0) + 1; bewaar();
      if (stand.gedaan >= stand.spelers.length) return einde();
    }
    laatsteOgen = []; iemand = null; geenDubbel = false;
    if (!nogEens) {
      const n = stand.spelers.length, stap = (stand.richting || 1) * (stand.slaOver ? 2 : 1);
      stand.slaOver = false;
      stand.beurt = ((stand.beurt + stap) % n + n) % n;
    }
    bewaar();
    beurt();
  }

  // ---------- einde ----------
  async function einde() {
    ruimOp(); stand.klokEind = null; stand.om = true; bewaar(); weg();   // om: onthouden dat de tijd om is, voor 'Verder' na herladen
    if (stand.ronde != null && stand.ronde < S.rondes.length - 1) {   // klok om, maar de laatste ronde komt nog
      const om = ronde()?.tijdOm?.trim();
      if (om) {   // de tafel krijgt de tijd om het uit te voeren; daarna verder met de knop
        const el = await toon(`<div class="wie">De tijd is om</div><div class="actie">${esc(vul(om))}</div>
          <div class="knoppen"><button class="knop hoofd">Naar ${esc(S.rondes[stand.ronde + 1].titel.toLowerCase())}</button></div>`, 'balk');
        zegHardop(vul(om));
        return el.querySelector('.hoofd').addEventListener('click', () => naarRonde(stand.ronde + 1));
      }
      await toon(`<div class="wie">De tijd is om</div><div class="actie">Maar het Grote Boek is nog niet dicht&hellip;</div>`, 'balk');
      await zegHardop('De tijd is om. Maar het Grote Boek is nog niet dicht…');
      await wacht(S.stem === false ? 3500 : 1200);   // zonder stem moet de tekst gelezen kunnen worden
      return naarRonde(stand.ronde + 1);
    }
    regie.innerHTML = `<div></div><div class="rechts">${volumeHtml()}</div>`;   // alleen de volumeregelaars blijven
    await wachtOpRust();
    const naarFilm = async () => { weg(); sint.sluiten(); await wacht(2600); eindfilm(); };
    if (await sint.lees(S.slot, { kop: 'Einde', wie: 'voor iedereen' }) === false) return inBalk('Einde', S.slot, 'Sluit het Grote Boek', naarFilm);
    while (window.__sint?.praat) await wacht(200);   // slotwoord laten uitspreken
    const el = await toon(`<button class="knop hoofd">Sluit het Grote Boek</button>`, 'verder-boek');
    el.querySelector('.hoofd').addEventListener('click', naarFilm, { once: true });
  }
  // de Sint op de berg kapotte cadeaus, camera trekt terug; muziek: S.eindMuziek (voorlopig het eigen muziekje van de uitnodiging); laatste beeld blijft staan
  let eindNiveau0 = null;   // stand van de muziekregelaar toen de film begon: het eindlied start op 0,85 en schuift daarna naar verhouding mee
  // ---------- schokgolf (Daniel: zelf in code): stofgolf over de vlakte, klap, cadeaurommel die op de camera afvliegt ----------
  const SCHOK = { start: 12, x: .49, y: .43, golfKlap: .8 };   // golfKlap: seconden voor het eind van eind-golf.mp4 dat de klap valt   // seconde in eind-boem.mp4; plek van de wolk aan de horizon (fractie van het beeld)
  function schokgolf(f, kaal = false) {   // kaal: de golf en de rommel zitten al in de Kling-clip; alleen klap, glitch, ruis, zwart
    const c = document.createElement('canvas'); c.className = 'schok'; f.append(c);
    const flits = document.createElement('div'); flits.className = 'schok-flits'; f.append(flits);
    const ctx = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    const maat = () => { c.width = f.clientWidth * dpr; c.height = f.clientHeight * dpr; }; maat();
    // ruis: een klein doekje met willekeurige pixels, groot en blokkerig over het beeld getrokken
    const ruis = document.createElement('canvas'); ruis.width = 192; ruis.height = 108; const rctx = ruis.getContext('2d'), rbeeld = rctx.createImageData(192, 108);
    const KLEUR = ['#a3161b', '#c42a2a', '#d8a23a', '#e8c25a', '#f1e3c4', '#2f5f3f', '#7a1020', '#3a2418', '#1c120c', '#8a6a4a'];
    const delen = [], t0 = performance.now() - (kaal ? 1250 : 0), video = [...f.querySelectorAll('video')], bron = f.querySelector(kaal ? 'video.golf' : 'video.boem');
    const R = (a, b) => a + Math.random() * (b - a);
    const vorm = () => { const n = 3 + (Math.random() * 4 | 0), p = []; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + R(-.4, .4), r = R(.4, 1); p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; };
    const nieuw = soort => ({ px: R(-.55, .55), py: R(-.3, .12), z: R(2.4, 3.4), vz: R(.6, 1.3), draai: R(0, 6.3), vd: R(-12, 12), flip: R(0, 6.3), vf: R(2, 9),
      kleur: KLEUR[Math.random() * KLEUR.length | 0], soort, b: R(5, 16), h: R(4, 12), vorm: vorm(), lengte: R(.6, 2.2) });
    const kies = () => { const r = Math.random(); return r < .3 ? 'stof' : r < .5 ? 'scherf' : r < .62 ? 'streep' : r < .74 ? 'lint' : r < .8 ? 'strik' : 'papier'; };
    let klapGehad = false, vorige = t0;
    const lus = nu => {
      if (!c.isConnected) return;
      const t = (nu - t0) / 1000, dt = Math.min(.05, (nu - vorige) / 1000); vorige = nu;
      const W = c.width, H = c.height, ox = SCHOK.x * W, oy = SCHOK.y * H;
      ctx.clearRect(0, 0, W, H);
      // 1. stofgolf: een gloeiende, rafelige boog die van de horizon over de vlakte naar de camera rolt (1,6 s)
      const g = Math.min(1, t / 1.6);
      if (!kaal && t < 2.4) {
        const front = oy + (H * 1.15 - oy) * Math.pow(g, 1.6), rx = W * (.08 + 1.1 * g), a = t < 1.6 ? .6 : .6 * (1 - (t - 1.6) / .8);
        const grad = ctx.createLinearGradient(0, front - H * .14, 0, front + H * .05);
        grad.addColorStop(0, 'rgba(255,170,90,0)'); grad.addColorStop(.7, `rgba(240,150,80,${a})`); grad.addColorStop(1, 'rgba(90,45,25,0)');
        ctx.save(); ctx.fillStyle = grad; ctx.filter = `blur(${5 * dpr}px)`; ctx.beginPath();
        for (let k = 0; k <= 40; k++) { const hoek = Math.PI + k / 40 * Math.PI, rafel = 1 + R(-.06, .06);
          ctx.lineTo(ox + Math.cos(hoek) * rx * rafel, front + Math.sin(hoek) * ((front - oy) * .9 + 4) * rafel); }
        ctx.lineTo(ox + rx, front + H * .05); ctx.lineTo(ox - rx, front + H * .05); ctx.fill(); ctx.restore();
      }
      // 2. de klap: flits, trillen, en daarna wordt alles vaag en donker (CSS .weg)
      if (t >= 1.3 && !klapGehad) { klapGehad = true; flits.classList.add('aan'); setTimeout(() => flits.classList.remove('aan'), 120);
        setTimeout(() => f.classList.add('weg'), 250); setTimeout(() => f.classList.add('klaar'), 3600); }   // tekst pas op het zwart
      const tril = t > 1.3 && t < 3.8 ? (1 - (t - 1.3) / 2.5) * 1.8 : 0;
      video.forEach(v => v.style.transform = tril ? `translate(${R(-.5, .5) * tril}%, ${R(-.5, .5) * tril}%) scale(1.04)` : '');
      // 3. rommel, stof, scherven en strepen die op je afkomen: eerst een stoot, dan nawaaien
      const erbij = kaal ? 0 : t > .9 && t < 3.8 ? 260 : t < 9 ? 18 : 0;
      for (let k = 0; k < erbij * dt * R(.5, 1.5); k++) delen.push(nieuw(kies()));
      for (let i = delen.length - 1; i >= 0; i--) {
        const d = delen[i], zo = d.z; d.z -= d.vz * dt * (1 + (3 - d.z) * .8); d.draai += d.vd * dt; d.flip += d.vf * dt;
        if (d.z < .1) { delen.splice(i, 1); continue; }
        const sx = ox + d.px * W / d.z, sy = oy + d.py * H / d.z + (3 - d.z) * H * .02, sc = dpr / d.z;
        if (sx < -300 || sx > W + 300 || sy < -300 || sy > H + 300) { delen.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = Math.min(1, (3.2 - d.z) * 1.3);
        if (d.soort === 'streep') {   // lange streep in de vliegrichting (bewegingsonscherpte)
          const px0 = ox + d.px * W / zo, py0 = oy + d.py * H / zo, dx = sx - px0, dy = sy - py0, l = d.lengte * 6;
          ctx.strokeStyle = Math.random() < .5 ? 'rgba(255,220,170,.55)' : 'rgba(60,35,25,.6)'; ctx.lineWidth = Math.max(1, sc * .8);
          ctx.beginPath(); ctx.moveTo(sx - dx * l, sy - dy * l); ctx.lineTo(sx, sy); ctx.stroke(); ctx.restore(); continue;
        }
        ctx.translate(sx, sy); ctx.rotate(d.draai); ctx.scale(Math.cos(d.flip), 1); ctx.fillStyle = d.kleur;
        if (d.soort === 'stof') { ctx.globalAlpha *= .7; ctx.fillRect(-1.5 * sc, -1.5 * sc, R(1.5, 4) * sc, R(1.5, 4) * sc); }
        else if (d.soort === 'scherf') { ctx.beginPath(); d.vorm.forEach(([vx, vy], k) => (k ? ctx.lineTo : ctx.moveTo).call(ctx, vx * d.b * sc, vy * d.h * sc)); ctx.closePath(); ctx.fill(); }
        else if (d.soort === 'lint') ctx.fillRect(-d.b * 1.8 * sc, -1.2 * sc, d.b * 3.6 * sc, 2.4 * sc);
        else if (d.soort === 'strik') { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-d.b * sc, -d.h * .7 * sc); ctx.lineTo(-d.b * sc, d.h * .7 * sc); ctx.closePath();
          ctx.moveTo(0, 0); ctx.lineTo(d.b * sc, -d.h * .7 * sc); ctx.lineTo(d.b * sc, d.h * .7 * sc); ctx.closePath(); ctx.fill(); }
        else { ctx.fillRect(-d.b / 2 * sc, -d.h / 2 * sc, d.b * sc, d.h * sc); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-d.b / 2 * sc, d.h / 4 * sc, d.b * sc, d.h / 4 * sc); }
        ctx.restore();
      }
      // 4. glitch bij de klap: verschoven beeldbanden met kleurscheiding, storingsstrepen
      if (t > 1.2 && t < 3.4 && bron && bron.readyState >= 2) {
        const sterk = 1 - (t - 1.2) / 2.2, vw = bron.videoWidth, vh = bron.videoHeight;
        for (let k = 0; k < 3 + sterk * 9; k++) {
          if (Math.random() > .55 + sterk * .4) continue;
          const bh = R(.01, .08) * H, by = R(0, H - bh), schuif = R(-1, 1) * W * .06 * sterk;
          ctx.save(); ctx.globalAlpha = .85; ctx.drawImage(bron, 0, by / H * vh, vw, bh / H * vh, schuif, by, W, bh);
          ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .5 * sterk;
          ctx.fillStyle = Math.random() < .5 ? 'rgba(255,40,40,.6)' : 'rgba(40,200,255,.5)'; ctx.fillRect(schuif + R(-12, 12) * dpr, by, W, bh); ctx.restore();
        }
        for (let k = 0; k < 10 * sterk; k++) { ctx.fillStyle = Math.random() < .5 ? `rgba(255,255,255,${.25 * sterk})` : `rgba(0,0,0,${.4 * sterk})`; ctx.fillRect(0, R(0, H), W, R(1, 3) * dpr); }
      }
      // 5. korrelige ruis die meegaat het donker in
      const ruisSterk = t < 1.2 ? 0 : t < 1.6 ? (t - 1.2) / .4 * .45 : Math.max(.12, .45 - (t - 1.6) * .05);
      if (ruisSterk > 0 && t < 14) {
        const px = rbeeld.data; for (let k = 0; k < px.length; k += 4) { const v = Math.random() * 255 | 0; px[k] = v; px[k + 1] = v * .85; px[k + 2] = v * .7; px[k + 3] = 255; }
        rctx.putImageData(rbeeld, 0, 0);
        ctx.save(); ctx.globalAlpha = ruisSterk; ctx.globalCompositeOperation = 'overlay'; ctx.imageSmoothingEnabled = false; ctx.drawImage(ruis, 0, 0, W, H); ctx.restore();
      }
      if (t < 14 || delen.length) requestAnimationFrame(lus); else { c.remove(); flits.remove(); }
    };
    requestAnimationFrame(lus);
    addEventListener('resize', maat);
  }
  window.__schokProef = () => { const f = document.querySelector('.eindfilm'); if (f) schokgolf(f); };   // testen
  const eindVolume = () => { const n = window.__muziek?.niveau ?? 50; if (eindNiveau0 == null) eindNiveau0 = Math.max(1, n); return Math.min(1, .85 * Math.max(0, n) / eindNiveau0); };
  // Eindscène (29 nov, Daniels idee): het beeld glitcht, de kamer blijkt een goedkoop groen doek, dat doek valt en de figuur zit
  // aan het strand; een hand schuift een cocktail aan, hij slurpt. Daarna een rustige lus met de eindtekst.
  // Bestanden: img/eind-doek.jpg (eerste beeld van de film), video/eind-strand.mp4 (doek valt + cocktail), video/eind-strand-lus.mp4
  // (laatste 3 s heen en terug, begint op het laatste beeld van de film). Bron: assets/sint-eind/.
  const EIND = { glitch: 1500, doekStil: 900 };   // ms glitch, ms stilstaand doek voordat het valt
  function glitchGeluid(duur) {   // korte kraak- en zoembursts (Web Audio, niets te laden)
    try {
      const ctx = new AudioContext(), uit = ctx.createGain(); uit.gain.value = .18 * (window.__muziek?.niveau ?? 50) / 50; uit.connect(ctx.destination);
      const ruis = ctx.createBuffer(1, ctx.sampleRate * duur / 1000, ctx.sampleRate), d = ruis.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() < .5 ? (Math.random() * 2 - 1) : 0;
      const n = ctx.createBufferSource(); n.buffer = ruis;
      const g = ctx.createGain(); n.connect(g); g.connect(uit);
      const zoem = ctx.createOscillator(), zg = ctx.createGain(); zoem.type = 'square'; zoem.frequency.value = 60; zoem.connect(zg); zg.connect(uit);
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0, t); zg.gain.setValueAtTime(0, t);
      for (let x = 0; x < duur / 1000; x += .06 + Math.random() * .1) {   // aan-uit, steeds vaker
        const aan = Math.random() < .35 + .5 * x / (duur / 1000);
        g.gain.setValueAtTime(aan ? .6 : 0, t + x); zg.gain.setValueAtTime(aan && Math.random() < .5 ? .25 : 0, t + x);
        zoem.frequency.setValueAtTime(40 + Math.random() * 120, t + x);
      }
      g.gain.setValueAtTime(0, t + duur / 1000); zg.gain.setValueAtTime(0, t + duur / 1000);
      n.start(t); zoem.start(t); zoem.stop(t + duur / 1000 + .05);
      setTimeout(() => ctx.close(), duur + 500);
    } catch {}
  }
  // Alleen de achtergrond glitcht (Daniel, 29 nov: de Sint zelf mag niet mee storen). img/eind-kamer-achter.png en
  // img/eind-doek-achter.png zijn de kamer en het groene doek zonder de Sint (masker uit het groene doek, iets ruimer rond hem).
  // Die schuiven en flitsen in stroken over de levende video; de Sint eronder blijft staan. Op het eind het hele doekbeeld.
  function glitch(f, duur) {
    return new Promise(klaar => {
      const kamer = f.querySelector('img.kamer-achter'), doekA = f.querySelector('img.doek-achter');
      const t0 = performance.now();
      glitchGeluid(duur);
      const stroken = x => {   // 1 tot 4 horizontale stroken; hoe later, hoe breder
        const b = []; for (let i = 0, n = 1 + Math.floor(Math.random() * 4); i < n; i++) { const y = Math.random() * 100, h = 3 + Math.random() * (15 + 55 * x); b.push(`0% ${y}%, 100% ${y}%, 100% ${y + h}%, 0% ${y + h}%`); }
        return `polygon(${b.join(', ')})`;
      };
      const stap = () => {
        const x = (performance.now() - t0) / duur;
        if (x >= 1) {
          [kamer, doekA].forEach(el => { el.style.cssText = ''; });
          doekA.style.opacity = 1; f.classList.add('doek-staat'); return klaar();
        }
        // de kamer achter hem verspringt
        const kamerAan = Math.random() < .7 - .4 * x;
        kamer.style.opacity = kamerAan ? 1 : 0;
        kamer.style.transform = `translateX(${(Math.random() - .5) * 5}%)`;
        kamer.style.clipPath = Math.random() < .5 ? stroken(x) : 'none';
        kamer.style.filter = Math.random() < .5 ? `hue-rotate(${Math.random() * 120 - 60}deg) saturate(1.8) contrast(1.3)` : '';
        // het groene doek komt steeds vaker en breder door
        const doekAan = Math.random() < .2 + .75 * x;
        doekA.style.opacity = doekAan ? 1 : 0;
        doekA.style.transform = `translateX(${(Math.random() - .5) * 3 * (1 - x)}%)`;
        doekA.style.clipPath = Math.random() < x * .7 ? 'none' : stroken(x);
        setTimeout(stap, 40 + Math.random() * 70);
      };
      stap();
    });
  }
  // Alvast klaarzetten zodra de laatste ronde begint: bij de start pas ophalen (19 MB in één keer) liet de glitch zonder zijn beelden lopen
  // en de film haperen. De twee achtergronden zijn verliesloos WebP (zelfde pixels als de PNG's ernaast, ruim 40% kleiner).
  let eindDoos = null;
  function eindKlaar() {
    if (eindDoos) return eindDoos;
    const f = eindDoos = document.createElement('div'); f.className = 'eindfilm strand';
    f.innerHTML = `<img class="doek" data-src="img/eind-doek.jpg" alt=""><img class="kamer-achter" data-src="img/eind-kamer-achter.webp" alt=""><img class="doek-achter" data-src="img/eind-doek-achter.webp" alt="">
      <video class="film" data-src="video/eind-strand.mp4" playsinline muted preload="auto"></video>
      <video class="lus" data-src="video/eind-strand-lus.mp4" playsinline muted loop preload="auto"></video>
      <div class="eind-tekst">${esc(S.eindTekst || 'Fijne pakjesavond')}<span class="jaar">${new Date().getFullYear()}</span></div>`;
    sint.straks(...f.querySelectorAll('[data-src]'));   // achteraan in de rij: na alles wat het spel zelf nodig heeft
    return f;
  }
  async function eindfilm() {
    if (eindDoos?.isConnected) return;   // nooit twee films (en twee eindliederen) over elkaar
    if (stand) { stand.af = true; bewaar(); }   // het spel is af: 'Verder met het vorige spel' wordt niet meer aangeboden
    const f = eindKlaar(); sint.haast(...f.querySelectorAll('[data-src]'));
    document.getElementById('podium').append(f);
    const film = f.querySelector('video.film'), lus = f.querySelector('video.lus');
    window.__muziek?.duik(true);
    await glitch(f, EIND.glitch);
    await wacht(EIND.doekStil);
    f.querySelector('img.doek-achter').style.opacity = 0;   // de Sint van het doekbeeld neemt het over (zelfde houding)
    eindNiveau0 = null; eindVolume();
    const lied = new Audio(S.eindMuziek || '../audio/grote-boek.mp3');
    lied.volume = 0; lied.play().catch(() => {});
    const t0 = performance.now(); const op = () => { const x = Math.min(1, (performance.now() - t0) / 1500); lied.volume = eindVolume() * x; if (x < 1) requestAnimationFrame(op); }; op();
    window.__eindLied = lied;
    film.play().then(() => film.classList.add('aan')).catch(() => film.classList.add('aan'));
    film.addEventListener('ended', () => {
      lus.currentTime = 0;
      lus.play().then(() => { lus.classList.add('aan'); f.classList.add('klaar'); }).catch(() => f.classList.add('klaar'));
    });
  }

  // ---------- afstandsbediening: het spel meldt in welke stand het staat, de telefoon toont de knoppen die nu iets doen ----------
  function afstandStaat() {
    if (minispelEl && !hoofdKnop) return minispelSoort === 'pong' ? { modus: 'pong', links: minispelWie.links || '', rechts: minispelWie.rechts || '' } : { modus: 'jacht' };
    const antwoorden = huidig ? [...huidig.querySelectorAll('[data-a]')].map(k => +k.dataset.a) : [];
    if (antwoorden.length) return { modus: 'vraag', antwoorden, teksten: antwoorden.map(i => String(quiz?.opties?.[i] ?? '').trim().slice(0, 140)), wie: stand ? speler() : '', duur: quiz?.duur || 0, loopt: !!quiz?.loopt };
    if (document.getElementById('opening')) return { modus: 'wacht', tekst: 'Open eerst het boek op het grote scherm' };
    if (huidig?.classList.contains('namen-scherm') || huidig?.querySelector('#namen')) return { modus: 'wacht', tekst: 'Vul de namen in op het grote scherm' };
    if (stand && (dobbelt || wachtOpGooi)) return { modus: 'gooi', wie: speler(), uitleg: !(stand.gegooid || []).includes(speler()) };
    if (hoofdKnop) return { modus: 'knop', tekst: hoofdKnop.textContent.trim(), ...(stoel.actief ? { muziek: stoelLabel(), speelt: stoel.speelt } : {}) };
    return { modus: 'wacht', tekst: '' };
  }
  let vorigeStaat = '';
  setInterval(() => { if (!window.__afstand?.verbonden) { vorigeStaat = ''; return; } const st = afstandStaat(), j = JSON.stringify(st); if (j !== vorigeStaat) { vorigeStaat = j; window.__afstand.staat(st); } }, 200);
  addEventListener('afstand-erbij', () => { vorigeStaat = ''; });   // nieuwe telefoon: stand opnieuw sturen

  // ---------- start ----------
  if (location.hash === '#eindscene') {   // los bekijken: index.html#eindscene (geluid mag pas na een klik)
    toon(`<button class="knop hoofd">Speel de eindscène</button>`, 'balk').then(el => el.querySelector('.hoofd').addEventListener('click', () => { weg(); eindfilm(); }));
  } else if (location.hash !== '#boek') namenScherm();
  // los bekijken (koperen menu, 29 nov): #inst-lootjes, #inst-rondes, #inst-bediening, #inst-algemeen opent Instellingen op dat tabblad; #inst-wizard ook het kaartvenster
  { const m = location.hash.match(/^#inst-(\w+)/); if (m) setTimeout(() => { window.__instellingen.open(null); setTimeout(() => document.querySelector(`[data-tab="${m[1] === 'wizard' ? 'lootjes' : m[1]}"]`)?.click(), 150); if (m[1] === 'wizard') setTimeout(() => document.querySelector('[data-doe="kaart-bewerk"]')?.click(), 400); }, 300); }
  // zinnen zonder naam alvast laten inspreken (op de achtergrond, één voor één; de server bewaart ze)
  setTimeout(async () => {
    if (!STEM_LOKAAL || STEM_ZUINIG || S.stem === false || !navigator.onLine) return;
    const C = S.commentaar || window.COMMENTAAR_STANDAARD || {}, hoofd = w => w.charAt(0).toUpperCase() + w.slice(1);
    const worpen = (C.worp || []).flatMap(z => GETALWOORD.slice(1).map(w => z.replace(/\{getal\}/g, w).replace(/\{Getal\}/g, hoofd(w)))).filter(z => !z.includes('{'));
    const alle = [...worpen, ...Object.values(C).flat().filter(z => z && !z.includes('{'))];
    for (const z of alle) { try { await fetch('/spreek?t=' + encodeURIComponent(z.trim())); } catch { return; } }
  }, 8000);
  // proef (30 nov): speel n trekkingen na met een tijdelijke stand en geef de typering terug, om de volgorde-regels te controleren.
  // In de console: __spel.proefAvond(40, 6, 1). De echte stand blijft zoals hij was.
  function proefAvond(n = 40, aantal = 6, r = 0) {
    const echt = stand, uit = [];
    stand = { spelers: Array.from({ length: aantal }, (_, i) => 'Speler ' + (i + 1)), ronde: r, beurt: 0, worpen: 0, reeks: [], gehad: [] };
    try {
      for (let i = 0; i < n; i++) {
        stand.worpen++;
        if (stand.raadsel && stand.worpen - stand.raadsel.worp >= aantal - 1 && speler() === stand.raadsel.speler) stand.raadsel = null;
        kiesIemand();
        const t = trekLootje(), b = laatsteBron, c = window.lootjeCodes(b || t);
        if (b?.geheim) stand.raadsel = { speler: speler(), worp: stand.worpen };
        uit.push({ worp: stand.worpen, vorm: c.vorm, durf: c.durf, energie: c.energie, bezet: c.bezet, loopt: c.loopt, tel: c.nodig.includes('telefoon'), tekst: t.slice(0, 50) });
        stand.beurt++;
      }
    } finally { stand = echt; if (echt) bewaar(); else try { localStorage.removeItem(OPSLAG); } catch {} }
    return uit;
  }
  window.__spel = { scoor, trekLootje, toonLootje, proefAvond, klokProef(sec) { proefKlok = sec ? Date.now() + sec * 1000 : null; }, get stand() { return stand; }, uitkomst, naarRonde };
})();
