// =====================================================================
//  INSTELLINGEN — menu om rondes, acties en lootjes in de app aan te passen.
//  Wijzigingen worden in deze browser bewaard (localStorage) en gaan boven
//  inhoud.js. "Exporteren" geeft een bestand om te bewaren of over te zetten.
// =====================================================================
// Bevestigen zonder browser-dialoog (die wordt in volledig scherm en in sommige vensters geblokkeerd):
// eerste klik maakt van de knop "Zeker?", tweede klik binnen 3 s voert uit.
// korte naam van een worp voor de worplijst bij de stenen: eigen korte naam, anders afgeleid uit de actie
window.korteActie = function (r, oog) {
  const eigen = r.kort?.[oog]?.trim(); if (eigen) return eigen;
  const a = (r.acties?.[oog] || '').trim();
  const vast = { lootje: 'Sint zegt', 'lootje-samen': 'Sint zegt, samen', omkeren: 'Andersom', overslaan: 'Overslaan' };
  if (vast[a]) return vast[a];
  if (!a) return 'Niets';
  const uitroep = a.match(/^([^!.?]{2,22})!/); if (uitroep) return uitroep[1];   // 'Stoelendans!', 'Robin Hood!'
  let t = a.replace(/^\{naam\},?\s*/i, '').replace(/[{}]/g, '');
  t = t.charAt(0).toUpperCase() + t.slice(1);
  if (t.length <= 22) return t.replace(/[.!]$/, '');
  return t.slice(0, 21).replace(/\s+\S*$/, '') + '…';
};
window.zeker = function (knop, vraag = 'Zeker?') {
  if (knop.dataset.zeker) { clearTimeout(knop._zekerTimer); delete knop.dataset.zeker; knop.innerHTML = knop._zekerOud; knop.classList.remove('zeker'); return true; }
  knop._zekerOud = knop.innerHTML; knop.dataset.zeker = '1'; knop.textContent = vraag; knop.classList.add('zeker');
  knop._zekerTimer = setTimeout(() => { delete knop.dataset.zeker; knop.innerHTML = knop._zekerOud; knop.classList.remove('zeker'); }, 3000);
  return false;
};
(() => {
  const SLEUTEL = 'cadeauspel-sint-inhoud';
  const STANDAARD = JSON.parse(JSON.stringify(window.SPEL));
  window.COMMENTAAR_STANDAARD = {"karaoke": ["Microfoon erbij, {naam}. De Sint luistert mee.", "Daar gaan we. Zing maar, {naam}, en niet te zacht!", "Muziek! De Sint houdt van een goed liedje.", "Op het podium, {naam}. Het publiek wacht.", "Zingen maar. Vals mag.", "De Sint heeft zijn oordopjes klaar. Ga je gang.", "Laat maar horen wat je kan, {naam}.", "Karaoke! De Pieten dansen al."], "quizGoed": ["Goed zo, {naam}! Dat had de Sint niet verwacht.", "Helemaal goed. Je hebt opgelet in de klas.", "Juist! De Piet die dit verzon, is trots op je.", "Goed! Zie je wel dat je slimmer bent dan je eruitziet.", "Correct. De Sint schrijft het op in het Grote Boek.", "Ja! Wie heeft jou dat verteld?", "Goed geantwoord, {naam}. Een pepernoot voor jou. In gedachten dan.", "Precies. Je verdient een plekje op de stoomboot.", "Bravo! Dit ga ik aan de Pieten vertellen.", "Goed! En dat zonder te spieken. Toch, {naam}?"], "quizFout": ["Helaas, {naam}. Het staat toch echt in het Grote Boek.", "Nee hoor. Maar het was een mooie gok.", "Fout. De Sint zal het niet verder vertellen. Nou ja, misschien een beetje.", "Mis! Volgend jaar beter.", "Ach, {naam}. Dat was het net niet.", "Nee. Maar de Sint waardeert je zelfvertrouwen.", "Helaas. Zelfs de paarden wisten dit.", "Fout! De Pieten liggen dubbel.", "Oei. Daar moet je nog even over nadenken.", "Nee, nee, nee. Maar je zat er niet heel ver naast. Toch wel."], "timerStart": ["De tijd loopt. Vanaf nu!", "Daar gaat ie. Laat maar zien, {naam}.", "Klaar? Start!", "De klok tikt, {naam}.", "Begin maar. De Sint kijkt mee.", "Go! Zoals de Pieten zeggen.", "Tijd gaat in. Geen paniek.", "En… nu!"], "timerTien": ["Nog tien seconden!", "Opschieten, nog tien tellen!", "Bijna voorbij, {naam}!", "Laatste tien seconden!", "Tempo, tempo!", "Het zand loopt bijna door de zandloper.", "Nog even volhouden!", "Tien… de Sint telt mee."], "timerOm": ["Tijd! Pennen neer.", "Stop! De tijd is om.", "En… tijd!", "Klaar! Of je wilt of niet.", "Afgelopen. Applaus voor {naam}!", "Stop maar. Dat was het.", "De tijd is op. Wat vond de tafel ervan?", "Tijd! De Sint heeft genoeg gezien."], "jachtStart": ["Help de Sint, {naam}. En pas op voor de spookjes!", "Eet ze allemaal op. De Sint heeft honger.", "Pepernoten! Spookjes! Rennen, {naam}!", "De Sint rekent op je. Niet laten pakken.", "Ga maar. En kijk achter je.", "Jacht geopend. Smakelijk!"], "jachtWin": ["Heerlijk! De Sint zit vol. Dank je wel, {naam}.", "Gewonnen! Dat was een smakelijk potje.", "Wat een jacht! De spookjes zijn diep teleurgesteld.", "Burp. Pardon. Goed gedaan, {naam}.", "Knap gespeeld! De Sint heeft voorlopig genoeg.", "Allemaal op! Jij bent een held."], "jachtVerlies": ["Oei. De spookjes waren sneller.", "Gepakt! Arme Sint.", "Ach, {naam}. De spookjes lachen je uit.", "Daar ging de Sint. Met lege maag.", "Helaas. Die spookjes zijn ook wel heel snel.", "Gevangen. De Sint gaat met honger naar bed."], "pongStart": ["{naam} tegen {iemand}. Moge de beste staf winnen.", "Pepernotenpong! Spelen maar.", "Staven omhoog. Het gaat beginnen!", "Twee spelers, één pepernoot. Wie wint?", "{naam} en {iemand}. De Sint kijkt toe.", "Pong! Laat de pepernoot vliegen."], "pongPunt": ["Au. Die zag je niet aankomen.", "Punt!", "Mooi geslagen.", "Die pepernoot is weg.", "Raak!", "Hop, daar gaat ie.", "Oei. Te laat.", "Wat een klap!", "Netjes!", "De Sint telt mee."], "pongEinde": ["En de winnaar is… {winnaar}!", "Wat een partij. {winnaar} wint!", "{winnaar} is de koning van de pepernotenpong!", "Gelijkspel? Nee hoor. {winnaar} wint.", "Applaus voor {winnaar}!", "Spannend tot het eind. {winnaar} wint!"], "beurt": ["{naam} is aan de beurt."], "worp": ["Het is {getal}.", "Je gooit {getal}.", "{Getal} ogen.", "Dat is {getal}."],};   // wat de Sint zegt als je zijn mond niet ziet (26 nov)
  const COMMENTAAR_NAMEN = { quizGoed: 'Quizvraag goed', quizFout: 'Quizvraag fout', timerStart: 'Timer start', timerTien: 'Timer: nog tien seconden', timerOm: 'Timer: tijd om',
    karaoke: 'Karaoke', jachtStart: 'Pepernotenjacht start', jachtWin: 'Pepernotenjacht gewonnen', jachtVerlies: 'Pepernotenjacht verloren', pongStart: 'Pong start', pongPunt: 'Pong: een punt', pongEinde: 'Pong einde', beurt: 'Wie aan de beurt is', worp: 'Na de worp (gebruik {Getal} of {getal})' };
  // ---------- eigenschapscodes per opdracht (26 nov): sturen de volgorde in spel.js (trekLootje) ----------
  // energie rustig|middel|wild, wie solo|duo|groep, vanaf ronde 1|2, loopt ''|beurt (tot je volgende beurt)|lang, groot = groot nummer
  window.lootjeCodes = l => {   // wat er is ingesteld, anders een schatting uit de tekst (voor nieuwe opdrachten)
    const t = (typeof l === 'string' ? l : l?.tekst) || '', o = typeof l === 'object' && l ? l : {};
    return {
      energie: o.energie || (o.vraag ? 'rustig' : o.video || o.minispel === 'pong' ? 'wild' : 'middel'),
      wie: o.wie || (/iedereen|allemaal|de groep|de tafel/i.test(t) ? 'groep' : /\{iemand\}|\{links\}|\{rechts\}/.test(t) ? 'duo' : 'solo'),
      vanaf: o.vanaf || (o.vraag ? 1 : /afpak|pak een cadeau (af |van \{|van ie)|geef een cadeau|ruil|steel|cadeau van \{/i.test(t) ? 2 : 1),
      loopt: o.loopt ?? (/tot je (weer|volgende)/i.test(t) ? 'beurt' : /einde van het spel|komende tien minuten/i.test(t) ? 'lang' : ''),
      groot: o.groot ?? !!o.video,
      soort: o.vraag ? 'quiz' : o.minispel ? 'minispel' : o.video ? 'karaoke' : (o.loopt ?? '') ? 'doorloper' : 'doe',
    };
  };
  const S = window.SPEL;

  // Karaoke: een YouTube-video bij een opdracht (teruggezet op Daniels verzoek, 28 nov). De speler staat groot in beeld en wordt
  // pas geladen als iemand op 'Start karaoke' klikt, via youtube-nocookie.com (geen cookies vooraf). De playlist als
  // achtergrondmuziek en het muziekscherm blijven weg: alleen geluid met de video uit beeld mag niet van YouTube.
  window.youtubeUit = function (link) {   // YouTube-link -> { id, start } (watch?v=, youtu.be/, shorts/, embed/; begintijd uit t= of start=)
    const m = String(link || '').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
    if (!m) return null;
    const t = String(link).match(/[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?/);
    return { id: m[1], start: t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0 };
  };
  window.youtubeEmbed = (y, api) => `https://www.youtube-nocookie.com/embed/${y.id}?autoplay=1&rel=0&playsinline=1&modestbranding=1${y.start ? '&start=' + y.start : ''}${api ? '&enablejsapi=1&mute=1&origin=' + encodeURIComponent(location.origin) : ''}`;   // api: gedempt starten, het spel fadet zelf in
  // lootjes zijn { tekst, aan } in de instellingen; inhoud.js mag ook kale tekst gebruiken
  const normaal = d => { d.lootjes = d.lootjes.map(l => typeof l === 'string' ? { tekst: l, aan: true } : l); return d; };
  function vervang(nieuw) { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, normaal(nieuw)); }
  normaal(S); normaal(STANDAARD);
  // Bewaarde instellingen bijwerken als de standaard nieuwer is. Deze publieke versie begint schoon (versie 1):
  // er zijn nog geen migraties. Alleen ontbrekende onderdelen worden aangevuld; wat iemand zelf aanpaste blijft staan.
  function werkBij(o) {
    if (!o.commentaar) { o.commentaar = JSON.parse(JSON.stringify(window.COMMENTAAR_STANDAARD)); o.bijgewerkt = true; }
    Object.keys(window.COMMENTAAR_STANDAARD).forEach(k => { if (!o.commentaar[k]) { o.commentaar[k] = [...window.COMMENTAAR_STANDAARD[k]]; o.bijgewerkt = true; } });
    if (o.slot === undefined) o.slot = STANDAARD.slot;
    if ((o.versie || 1) < 2) {   // versie 2: ronde 1 zonder klok (alleen als de oude standaardklok er nog onaangepast in staat)
      const r = o.rondes?.[0];
      if (r && r.timerMinuten === 20 && /^De tijd is om\. Ligt er nog iets/.test(r.tijdOm || '')) { delete r.timerMinuten; delete r.tijdOm; r.uitleg = STANDAARD.rondes[0].uitleg; }
      o.versie = 2; o.bijgewerkt = true;
    }
    if ((o.versie || 1) < 3) {   // versie 3: de afspraak 'niet meteen terugpakken' is eruit (Daniel, 27 nov)
      (o.rondes || []).forEach(r => { if (r.uitleg) r.uitleg = r.uitleg.replace(' Eén afspraak: wat net van je is afgepakt, pak je niet meteen terug.', ''); });
      o.versie = 3; o.bijgewerkt = true;
    }
    if ((o.versie || 1) < 4) {   // versie 4: de karaoke-opdracht met video erbij (alleen als hij er nog niet in staat)
      const nieuw = (STANDAARD.lootjes || []).find(l => l.video && /All we want for Christmas/.test(l.tekst));
      if (nieuw && !(o.lootjes || []).some(l => (l.tekst || l) === nieuw.tekst)) o.lootjes = [...(o.lootjes || []), JSON.parse(JSON.stringify(nieuw))];
      o.versie = 4; o.bijgewerkt = true;
    }
    if ((o.versie || 1) < 5) {   // versie 5: de lijst 'Sint zegt' is leeggemaakt om de vormgeving op te bouwen (Daniel, 28 nov)
      if ((o.lootjes || []).length) o.archiefLootjes = o.lootjes;   // wat er in deze browser stond blijft hier bewaard, niet in het spel
      o.lootjes = []; o.versie = 5; o.bijgewerkt = true;
    }
    if ((o.versie || 1) < 6) {   // versie 6: het script is vervangen door lievelingsopdrachten (Daniel, 28 nov). De eerste tien
      const lijsten = [o.lootjes || [], o.archiefLootjes || []];   // scriptnummers worden een ster, de rest van het script vervalt
      lijsten.forEach(lijst => { lijst.filter(l => l && l.script > 0).sort((a, b) => a.script - b.script).forEach((l, i) => { if (i < 10 && lijst === o.lootjes) l.lief = true; delete l.script; }); });
      delete o.scriptElke; o.versie = 6; o.bijgewerkt = true;
    }
    if ((o.versie || 1) < 7) {   // versie 7: 'Gedaan? Pak ...' wordt 'Heb je de opdracht gedaan? Pak dan ...' (Daniel, 29 nov: klonk schreeuwerig)
      (o.rondes || []).forEach(r => { if (/^Gedaan\? /.test(r.beloning || '')) r.beloning = r.beloning.replace(/^Gedaan\? (\S+) /, 'Heb je de opdracht gedaan? $1 dan '); });
      o.versie = 7; o.bijgewerkt = true;
    }
    return o;
  }
  try { const opgeslagen = JSON.parse(localStorage.getItem(SLEUTEL)); if (opgeslagen?.rondes) { const o = werkBij(normaal(opgeslagen)); const nieuw = o.bijgewerkt; delete o.bijgewerkt; vervang(o);
    if (nieuw) localStorage.setItem(SLEUTEL, JSON.stringify(S)); } } catch {}   // aanvulling meteen bewaren

  // een ander tabblad (eindscène, luisterpagina, tweede spelvenster) heeft de instellingen bewaard: neem die over in plaats van
  // ze later met de oude stand te overschrijven
  addEventListener('storage', e => {
    if (e.key !== SLEUTEL || !e.newValue) return;
    try { const o = werkBij(normaal(JSON.parse(e.newValue))); delete o.bijgewerkt; vervang(o); if (paneel) toonTab(tab); } catch {}
  });
  let bewaarTimer;
  function bewaar() {
    clearTimeout(bewaarTimer);
    bewaarTimer = setTimeout(() => { try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch {} melding('Bewaard'); }, 300);
  }

  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // vaste soorten acties (naast vrije tekst): [naam in het keuzelijstje, uitleg]
  const VAST = {
    'lootje': ['Sint zegt', 'De Sint leest een opdracht voor uit het Grote Boek'],
    'lootje-samen': ['Sint zegt, samen', 'De Sint leest een opdracht voor, voor de speler samen met een aangewezen speler'],
    'omkeren': ['Omkeren', 'De beurtvolgorde draait om'],
    'vraag': ['Sint vraagt', 'Een meerkeuzevraag uit het Grote Boek (finale)'],
    'pong': ['Pepernotenpong', 'Pepernotenpong tegen een aangewezen speler (finale)'],
    'overslaan': ['Overslaan', 'Wie gooit slaat deze beurt over'],
  };
  const ogenVan = r => r.stenen === 2 ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [1, 2, 3, 4, 5, 6];
  const kans = s => Math.round((6 - Math.abs(s - 7)) / 36 * 100) + '%';   // kans op deze som met 2 stenen
  const OGEN = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  // ---------- opmaak ----------
  const css = document.createElement('style');
  css.textContent = `
  .inst { position: fixed; inset: 0; z-index: 100; background: rgba(10,3,2,.97); color: #f3e6c8;
    font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; display: flex; flex-direction: column; opacity: 0; transition: opacity .35s; }
  .inst.open { opacity: 1; }
  .inst * { box-sizing: border-box; }
  .inst-kop { display: flex; flex-wrap: wrap; align-items: baseline; gap: .8rem 2rem; padding: 1.2rem 2.5rem .9rem; border-bottom: 1px solid rgba(226,191,98,.25); }
  .inst-terug { flex: none; white-space: nowrap; }
  .inst-tabs { flex-wrap: wrap; }
  @media (max-width: 1000px) { .inst .inst-kop .inst-tabs { flex: 1 1 100%; order: 3; } }
  .inst-kop h1 { font: 400 1.9rem "IM Fell English SC", serif; color: #e2bf62; margin: 0; letter-spacing: .04em; }
  .inst-tabs { display: flex; gap: 1.8rem; flex: 1; }
  .inst-tabs button { font: 600 1rem -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; letter-spacing: .02em; color: rgba(243,230,200,.65); background: none;
    border: 0; border-bottom: 2px solid transparent; padding: .3rem 0; cursor: pointer; }
  .inst-tabs button[aria-selected="true"] { color: #e2bf62; border-bottom-color: #e2bf62; }
  .inst-melding { color: rgba(243,230,200,.7); font-size: .9rem; min-width: 5rem; text-align: right; transition: opacity .6s; }
  .inst-body { flex: 1; overflow-y: auto; padding: 1.6rem 2.5rem 4rem; }
  .inst-body .smal { max-width: 62rem; margin: 0 auto; }
  .inst-uitleg { color: rgba(243,230,200,.8); margin: 0 0 1.6rem; line-height: 1.5; font-size: .95rem; }
  .inst-uitleg code { font-family: ui-monospace, Menlo, monospace; font-size: .9em; color: #e2bf62; }
  .inst h2 { font: 400 1.5rem "IM Fell English SC", serif; color: #e2bf62; margin: 0 0 .8rem; letter-spacing: .04em; display: flex; justify-content: space-between; align-items: baseline; }
  .inst section { border: 1px solid rgba(226,191,98,.22); padding: 1.3rem 1.5rem 1.4rem; margin-bottom: 1.6rem; background: rgba(255,255,255,.015); }
  .inst label.veld { display: block; margin-bottom: .9rem; }
  .inst label.veld > span { display: block; font-size: .78rem; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: rgba(226,191,98,.9); margin-bottom: .3rem; }
  .inst input[type=text], .inst input[type=number], .inst textarea, .inst select {
    width: 100%; font: inherit; font-size: 1rem; color: #fff8e6; background: rgba(0,0,0,.45);
    border: 1px solid rgba(226,191,98,.25); padding: .5rem .65rem; outline: none; }
  .inst input:focus, .inst textarea:focus, .inst select:focus { border-color: #e2bf62; }
  .inst textarea { resize: none; overflow: hidden; min-height: 3.2rem; line-height: 1.4; }   /* groeit vanzelf mee met de tekst */
  .inst .rij3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; align-items: start; }
  .inst .actie .oog.getal { font-size: 1.3rem; font-weight: 700; line-height: 1.1; }
  .inst .actie .oog small { display: block; font-size: .7rem; font-weight: 400; color: rgba(243,230,200,.65); }
  .inst .rij2 { display: grid; grid-template-columns: 1fr 2fr; gap: 1rem; }
  .inst .vlag { display: flex; align-items: center; gap: .6rem; margin: .2rem 0 1rem; cursor: pointer; }
  .inst input[type=checkbox] { width: 1.1rem; height: 1.1rem; accent-color: #e2bf62; }
  .inst .actie { display: grid; grid-template-columns: 2.6rem 8.5rem 1fr 9.5rem; gap: .7rem; align-items: center; margin-bottom: .5rem; }
  .inst .actie .kort { font: inherit; font-size: .85rem; padding: .35rem .5rem; background: transparent; color: #e2bf62; border: 0; border-bottom: 1px solid rgba(226,191,98,.25); min-width: 0; }
  .inst .actie .kort::placeholder { color: rgba(226,191,98,.4); font-style: italic; }
  .inst .actie .oog { font-size: 2rem; line-height: 1; color: #e2bf62; text-align: center; }
  .inst .actie textarea, .inst textarea[data-veld=beurt] { min-height: 0; }
  .inst .actie textarea:disabled { opacity: .35; }
  .inst .actie { align-items: start; }
  .inst .actie .oog { padding-top: .2rem; }
  .inst-knop { font: 600 .9rem -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; letter-spacing: .04em; color: #e2bf62; background: rgba(20,6,4,.7);
    border: 1px solid #e2bf62; padding: .55rem 1.4rem; cursor: pointer; }
  .inst-knop:hover { background: #e2bf62; color: #2a0808; }
  .inst-knop.stil { border-color: rgba(226,191,98,.3); color: rgba(243,230,200,.65); }
  .inst-knop.stil:hover { background: rgba(226,191,98,.15); color: #f3e6c8; }
  .inst-knop.gevaar { border-color: rgba(220,120,100,.45); color: #e8a090; }
  .inst-knop.gevaar:hover { background: rgba(220,120,100,.15); color: #f3e6c8; }
  .inst .knoprij { display: flex; gap: .8rem; flex-wrap: wrap; align-items: center; }
  .inst .lootje { display: grid; grid-template-columns: 2.4rem 1.6rem 1fr minmax(2rem, auto); gap: .6rem; align-items: start;
    padding: .45rem 0; border-bottom: 1px solid rgba(226,191,98,.1); }
  .inst .lootje .nr { color: rgba(226,191,98,.8); font-size: .85rem; padding-top: .55rem; text-align: right; cursor: grab; user-select: none; touch-action: none; white-space: nowrap; }
  .inst .lootje .nr::before { content: '≡ '; color: rgba(226,191,98,.3); }
  .inst .lootje:hover .nr::before { color: #e2bf62; }
  .inst .lootje.sleept { background: rgba(226,191,98,.14); outline: 1px solid rgba(226,191,98,.4); }
  .inst.slepen, .inst.slepen * { cursor: grabbing !important; user-select: none; }
  .inst .lootje input[type=checkbox] { margin-top: .6rem; }
  .inst .lootje textarea { min-height: 0; height: auto; padding: .4rem .55rem; border-color: transparent; background: transparent; }
  .inst .lootje textarea:hover { border-color: rgba(226,191,98,.2); }
  .inst .lootje textarea:focus { border-color: #e2bf62; background: rgba(0,0,0,.35); }
  .inst .lootje.uit textarea { color: rgba(243,230,200,.35); text-decoration: line-through; }
  .inst .wis { background: none; border: 0; color: rgba(243,230,200,.3); font-size: 1.2rem; cursor: pointer; padding-top: .35rem; }
  .inst .wis:hover { color: #e8a090; }
  .inst .wis.zeker { color: #fff; background: #a3161b; font: 600 .8rem -apple-system, sans-serif; padding: .35rem .5rem; margin-top: .25rem; white-space: nowrap; justify-self: end; }
  .inst .inst-knop.zeker { background: #a3161b; color: #fff; border-color: #a3161b; }
  .inst .nieuw-rij { display: flex; gap: .8rem; align-items: flex-start; }
  .inst .nieuw-rij textarea { flex: 1; min-height: 0; font-size: 1.1rem; padding: .65rem .8rem; border-color: rgba(226,191,98,.6); }
  .inst .nieuw-rij .inst-knop { padding: .75rem 1.4rem; }
  .inst .lootje.nieuw { animation: nieuwlootje 1.6s ease; }
  @keyframes nieuwlootje { from { background: rgba(226,191,98,.28); } to { background: transparent; } }
  .inst .inst-knop.plus { display: block; width: 100%; margin-top: .8rem; padding: .8rem; font-size: 1rem; border-style: dashed; }
  .inst .lootje-knoppen { display: flex; gap: .2rem; align-items: flex-start; justify-content: flex-end; }
  .inst .lootje .script-nr { width: 4.6rem; cursor: pointer; -webkit-appearance: none; appearance: none; font: inherit; font-size: .85rem; padding: .3rem .4rem; background: transparent; color: #e2bf62;
    border: 0; border-bottom: 1px solid rgba(226,191,98,.25); text-align: center; }
  .inst details.commentaar { margin: .6rem 0 1rem; }
  .inst details.commentaar summary { cursor: pointer; color: #e2bf62; }
  .inst details.commentaar textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: .85rem; background: rgba(0,0,0,.25); color: #f3e6c8; border: 1px solid rgba(226,191,98,.25); padding: .4rem; margin-bottom: .5rem; }
  .inst .lootje .codes-knop { font: inherit; font-size: .72rem; color: rgba(226,191,98,.6); background: transparent; border: 0; border-bottom: 1px solid rgba(226,191,98,.2); cursor: pointer; white-space: nowrap; padding: .3rem .2rem; }
  .inst .lootje .codes-knop:hover { color: #e2bf62; }
  .inst .lootje .codes-rij { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: .3rem 1.2rem; padding: .35rem 0 .5rem 3.6rem; font-size: .82rem; color: rgba(243,230,200,.7); }
  .inst .lootje .codes-rij select { font: inherit; background: #1c0b06; color: #f3e6c8; border: 1px solid rgba(226,191,98,.25); margin-left: .3rem; }
  .inst .lootje .spel-keuze { width: 8.6rem; cursor: pointer; -webkit-appearance: none; appearance: none; font: inherit; font-size: .85rem; padding: .3rem .4rem; background: transparent;
    color: rgba(226,191,98,.45); border: 0; border-bottom: 1px solid rgba(226,191,98,.25); }
  .inst .lootje .spel-keuze.heeft { color: #e2bf62; border-bottom-color: #e2bf62; }
  .inst .lootje .spel-keuze option { background: #1c0b06; color: #f3e6c8; }
  .inst .lootje .script-nr.tijd { width: 3.6rem; -moz-appearance: textfield; }
  .inst .lootje .script-nr.tijd::placeholder { color: rgba(226,191,98,.35); }
  .inst .toon-knop { background: none; border: 1px solid rgba(226,191,98,.3); color: rgba(243,230,200,.6); font: 600 .72rem -apple-system, sans-serif; letter-spacing: .04em; cursor: pointer; padding: .25rem .5rem; margin-top: .4rem; }
  .inst .toon-knop:hover { color: #2a0808; background: #e2bf62; }
  .inst .video-knop { background: none; border: 0; color: rgba(243,230,200,.3); font-size: .95rem; cursor: pointer; padding: .5rem .35rem 0; }
  .inst .video-knop:hover { color: #e2bf62; } .inst .video-knop.heeft { color: #e2bf62; }
  /* ---------- wizard voor een nieuwe kaart ---------- */
  .inst .wiz { position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center; background: rgba(8,2,2,.86); padding: 1.5rem; }
  .inst .wiz-vak { width: min(38rem, 100%); max-height: 100%; overflow-y: auto; padding: 1.5rem 1.8rem 1.4rem; background: #1a0605; border: 1px solid #c9a24a;
    box-shadow: 0 0 0 4px #1a0605, 0 0 0 5px rgba(201,162,74,.5), 0 1.5rem 4rem #000; }
  .inst .wiz-kop { display: flex; justify-content: space-between; font-size: .75rem; letter-spacing: .14em; text-transform: uppercase; color: rgba(226,191,98,.75); margin-bottom: 1rem; }
  .inst .wiz h3 { margin: 0 0 1rem; font: 400 1.6rem "IM Fell English", Georgia, serif; color: #f3e6c8; }
  .inst .wiz p { margin: -.4rem 0 1rem; color: rgba(243,230,200,.75); font-size: .95rem; }
  .inst .wiz-keuzes { display: grid; gap: .6rem; }
  .inst .wiz-keuze { display: grid; gap: .15rem; text-align: left; font: inherit; color: #f3e6c8; background: rgba(0,0,0,.35); border: 1px solid rgba(226,191,98,.3); padding: .8rem 1rem; cursor: pointer; }
  .inst .wiz-keuze:hover, .inst .wiz-keuze:focus-visible { border-color: #e2bf62; background: rgba(226,191,98,.1); outline: none; }
  .inst .wiz-keuze.gekozen { border-color: #e2bf62; background: rgba(226,191,98,.16); box-shadow: inset 4px 0 0 #e2bf62; }
  .inst .wiz-zegt { margin-top: 1rem; padding: .6rem .9rem; background: rgba(0,0,0,.35); border-left: 3px solid rgba(226,191,98,.6); font-size: .95rem; color: rgba(243,230,200,.85); }
  .inst .wiz-zegt i { color: #fff8e6; }
  .inst .wiz-keuze[role=button] { cursor: pointer; }
  .inst .wiz-rij { display: grid; grid-template-columns: 13rem 1fr; gap: .8rem; align-items: center; padding: .55rem 0; border-bottom: 1px solid rgba(226,191,98,.12); }
  .inst .wiz-rij .wiz-aan { margin-top: 0; }
  .inst .wiz-rij-kop { font-size: .95rem; color: rgba(243,230,200,.85); }
  .inst .plank { margin-top: 2rem; max-width: 46rem; }
  /* brievenbus: opdrachten van gasten (28 nov) */
  .inst .bus { max-width: 46rem; margin: 0 0 2rem; padding: 1.1rem 1.2rem; border: 1px solid rgba(226,191,98,.28); background: rgba(226,191,98,.04); }
  .inst .bus-kop b { display: block; font-weight: 400; font-size: .85rem; letter-spacing: .1em; text-transform: uppercase; color: #e2bf62; margin-bottom: .25rem; }
  .inst .bus-kop span { color: rgba(243,230,200,.8); font-size: .95rem; line-height: 1.5; }
  .inst .bus-rij { display: flex; gap: .8rem; margin: .9rem 0 0; align-items: center; }
  .inst .bus-rij input { flex: 1; min-width: 0; }
  .inst .bus #bus-post { margin-top: 1rem; }
  .inst .bus #bus-post .inst-uitleg { margin: 0 0 .5rem; }
  .inst .bus-brief { display: grid; grid-template-columns: 9rem 1fr auto auto; gap: 1rem; align-items: center; padding: .55rem 0; border-top: 1px solid rgba(226,191,98,.12); font-size: .95rem; }
  .inst .bus-brief .soort { font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: rgba(226,191,98,.75); }
  .inst .bus-tekst { color: rgba(243,230,200,.9); line-height: 1.4; }
  .inst .bus-gevolg { display: flex; flex-wrap: wrap; gap: .2rem 1.4rem; margin-top: .3rem; font-size: .78rem; letter-spacing: .06em; text-transform: uppercase; color: rgba(243,230,200,.6); }
  .inst .bus-gevolg b { font-weight: 600; color: rgba(226,191,98,.85); margin-right: .3rem; }
  .inst .bus .meer { font: inherit; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: rgba(243,230,200,.7); background: none; border: 0; border-bottom: 1px solid rgba(226,191,98,.4); padding: 0 0 .1rem; cursor: pointer; }
  .inst .bus .meer:hover { color: #e2bf62; }
  .inst .bus .knoprij { margin-top: .8rem; }
  .inst .plank-kop { font: inherit; font-size: .85rem; letter-spacing: .1em; text-transform: uppercase; color: rgba(226,191,98,.8); background: none; border: 0; padding: .3rem 0; cursor: pointer; }
  .inst .plank-kop:hover { color: #e2bf62; }
  .inst .plank-rij { display: grid; grid-template-columns: 7.5rem 1fr auto auto; gap: 1rem; align-items: center; padding: .45rem 0; border-bottom: 1px solid rgba(226,191,98,.12); font-size: .9rem; }
  .inst .plank-rij .soort { font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: rgba(226,191,98,.7); }
  .inst .plank-tekst { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: rgba(243,230,200,.8); }
  .inst .plank .meer { font: inherit; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: rgba(243,230,200,.6); background: none; border: 0; border-bottom: 1px solid rgba(226,191,98,.4); padding: 0 0 .1rem; cursor: pointer; }
  .inst .plank .meer:hover { color: #e2bf62; }
  .inst .wiz-plaatje { display: flex; align-items: center; gap: .6rem; flex-wrap: wrap; margin-top: 1rem; }
  .inst #lijst .kaart-acties { display: flex; gap: 1rem; align-items: center; }
  .inst #lijst .kaart-kop .soort { margin-right: auto; }
  .inst #lijst .kaart-kop .ster { font: inherit; font-size: 1.15rem; line-height: 1; color: rgba(226,191,98,.45); background: none; border: 0; padding: 0 .1rem; cursor: pointer; }
  .inst #lijst .kaart-kop .ster:hover { color: #e2bf62; }
  .inst #lijst .kaart-kop .ster.aan { color: #f0c84a; text-shadow: 0 0 .5rem rgba(240,200,74,.45); }
  .inst #lijst .lootje.lief { border-color: rgba(240,200,74,.55); }
  .inst #lijst .lootje .gevolg-rij.samenvatting { display: grid; font-size: .85rem; color: rgba(243,230,200,.7); }
  .inst #lijst .lootje .gevolg-rij.samenvatting span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .inst #lijst .lootje .gevolg-rij.samenvatting b { font-weight: 600; color: rgba(226,191,98,.85); margin-right: .25rem; }
  .inst #lijst .lootje .gevolg-rij.samenvatting .leeg { font-style: italic; color: rgba(243,230,200,.45); }
  .inst .wiz-aan { display: flex; flex-wrap: wrap; align-items: center; gap: .45rem; margin-top: .5rem; }
  .inst .wiz-aan button { font: inherit; color: #f3e6c8; background: rgba(0,0,0,.35); border: 1px solid rgba(226,191,98,.4); padding: .3rem .7rem; cursor: pointer; }
  .inst .wiz-aan button.aan { background: #e2bf62; color: #2a1408; border-color: #e2bf62; }
  .inst .wiz .wiz-keuzes + .naamvak { margin-top: .7rem; }
  .inst .wiz-keuze b { font-weight: 600; font-size: 1.05rem; } .inst .wiz-keuze span { font-size: .9rem; color: rgba(243,230,200,.65); }
  .inst .wiz .naamvak { background: rgba(0,0,0,.45); } .inst .wiz .naamvak textarea { background: transparent; min-height: 0; }
  .inst .wiz .naamvak .naamlaag { padding: .5rem .65rem; }
  .inst .wiz .naamvak .klinkt { padding: .3rem .65rem .4rem; }
  .inst .wiz-namen { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem .5rem; margin-top: .8rem; font-size: .85rem; color: rgba(243,230,200,.6); }
  .inst .wiz-namen button { font: inherit; color: #f3e6c8; background: rgba(226,191,98,.14); border: 0; border-bottom: 2px solid #e2bf62; padding: .2rem .55rem; cursor: pointer; }
  .inst .wiz-veld { display: block; margin-top: .9rem; } .inst .wiz-veld > span { display: block; font-size: .75rem; letter-spacing: .12em; text-transform: uppercase; color: rgba(226,191,98,.8); margin-bottom: .3rem; }
  .inst .wiz-opties { display: grid; gap: .5rem; } .inst .wiz-opties label { display: grid; grid-template-columns: auto 1.4rem 1fr; gap: .6rem; align-items: center; } .inst .wiz-opties b { color: #e2bf62; }
  .inst .wiz-voorbeeld { background: rgba(0,0,0,.35); border-left: 3px solid #e2bf62; padding: .9rem 1.1rem; } .inst .wiz-voorbeeld p { margin: 0 0 .5rem; font-size: 1.15rem; color: #fff8e6; }
  .inst .wiz-voorbeeld ul { margin: 0 0 .5rem; padding: 0; list-style: none; } .inst .wiz-voorbeeld li.goed { color: #e2bf62; } .inst .wiz-voorbeeld small { display: block; color: rgba(243,230,200,.7); }
  .inst .wiz-melding { min-height: 1.3rem; margin-top: .8rem; color: #e8a090; font-size: .9rem; }
  .inst .wiz-voet { display: flex; gap: .6rem; align-items: center; margin-top: .4rem; } .inst .wiz-voet span { flex: 1; }
  /* ---------- opdrachten als kaartjes (Daniel, 28 nov: geen lijst, strakke kaartjes die allemaal even groot zijn) ----------
     Dicht: nummer, vinkje, soort en 'Meer' bovenin; de tekst in een vak van vaste hoogte; onderin Gedaan? en Niet gedaan?.
     Open ('Meer'): de kaart wordt paginabreed en toont ook tijd, volgorde, eigenschappen, quizvraag, spelletje, video, verwijderen. */
  .inst #lijst { display: grid; grid-template-columns: minmax(0, 46rem); gap: 1rem; align-items: start; }   /* onder elkaar (Daniel: naast elkaar is niet overzichtelijk) */
  .inst #lijst .lootje { display: grid; grid-template-columns: auto auto 1fr; grid-template-areas: "nr aan kop" "tekst tekst tekst" "namen namen namen" "gevolg gevolg gevolg";
    grid-template-rows: auto 1fr auto auto; gap: .5rem .6rem; height: 11.5rem; padding: .7rem .85rem .8rem; border: 1px solid rgba(226,191,98,.32); border-bottom: 1px solid rgba(226,191,98,.32);
    background: rgba(8,2,2,.55); box-shadow: 0 0 0 3px #150504, 0 0 0 4px rgba(226,191,98,.16); }
  .inst #lijst .lootje.uit { opacity: .5; }
  .inst #lijst .lootje .nr { grid-area: nr; padding-top: 0; align-self: center; }
  .inst #lijst .lootje > input[type=checkbox] { grid-area: aan; margin-top: 0; align-self: center; }
  .inst #lijst .kaart-kop { grid-area: kop; align-self: center; display: flex; justify-content: space-between; align-items: center; gap: .6rem; min-width: 0; }
  .inst #lijst .kaart-kop .soort { font-size: .72rem; letter-spacing: .12em; text-transform: uppercase; color: rgba(226,191,98,.8); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .inst #lijst .kaart-kop .meer { font: inherit; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: rgba(243,230,200,.6); background: none; border: 0; border-bottom: 1px solid rgba(226,191,98,.4); padding: 0 0 .1rem; cursor: pointer; }
  .inst #lijst .kaart-kop .meer:hover { color: #e2bf62; }
  .inst #lijst .lootje > .naamvak { grid-area: tekst; align-self: stretch; min-height: 0; overflow: hidden; border-top: 1px solid rgba(226,191,98,.14); border-bottom: 1px solid rgba(226,191,98,.14); }
  .inst #lijst .lootje:not(.open) > .naamvak textarea { height: 100% !important; overflow-y: auto; }
  .inst #lijst .lootje:not(.open) > .naamvak .klinkt { display: none !important; }
  .inst #lijst .lootje > .naamknoppen { grid-area: namen; }
  .inst #lijst .lootje .gevolg-rij { grid-column: 1 / -1; grid-row: 4; grid-template-columns: 1fr 1fr; gap: .3rem 1rem; margin: 0; align-self: end; }
  .inst #lijst .lootje .gevolg-rij span { white-space: nowrap; }
  .inst #lijst .lootje:not(.open) .gevolg-rij textarea { height: 2rem !important; overflow: hidden; white-space: nowrap; }
  .inst #lijst .lootje .gevolg-rij.leeg { display: flex; align-items: center; min-height: 2rem; font-size: .85rem; font-style: italic; color: rgba(243,230,200,.45); }
  .inst #lijst .lootje:not(.open) > :not(.nr):not(input):not(.kaart-kop):not(.naamvak):not(.gevolg-rij):not(.naamknoppen) { display: none; }
  .inst #lijst .lootje.open { grid-column: 1 / -1; height: auto; grid-template-columns: auto auto 1fr; grid-template-rows: auto;
    grid-template-areas: "nr aan kop" "tekst tekst tekst" "namen namen namen" "knoppen knoppen knoppen" "gevolg gevolg gevolg"; border-color: #e2bf62; }
  .inst #lijst .lootje.open > .naamvak { overflow: visible; }
  .inst #lijst .lootje.open .lootje-knoppen { grid-area: knoppen; }
  .inst #lijst .lootje.open .gevolg-rij { grid-row: 5; }
  .inst #lijst .lootje.open .gevolg-rij:not(.leeg) { grid-template-columns: 1fr 1fr; gap: .4rem .8rem; }
  .inst #lijst .lootje.open > :not(.nr):not(input):not(.kaart-kop):not(.naamvak):not(.gevolg-rij):not(.lootje-knoppen):not(.naamknoppen) { grid-column: 1 / -1; }
  /* namen in een opdracht: gouden streep onder het woord (laag achter het tekstvak, zelfde letter en marge) */
  .inst .naamvak { position: relative; flex: 1; min-width: 0; }
  .inst .naamvak .naamlaag { position: absolute; left: 0; right: 0; top: 0; padding: .4rem .55rem; border: 1px solid transparent; font: inherit; font-size: 1rem; line-height: 1.4;
    white-space: pre-wrap; overflow-wrap: break-word; color: transparent; pointer-events: none; }
  .inst .naamvak .naamlaag .hint { color: rgba(243,230,200,.38); font-style: italic; }   /* lichte aanwijzing achter 'De speler' */
  .inst .naamvak .naamlaag mark { color: transparent; background: rgba(226,191,98,.2); box-shadow: 0 2px 0 #e2bf62; }
  .inst .naamvak textarea { position: relative; display: block; }
  .inst .naamvak .klinkt { font-size: .85rem; font-style: italic; color: rgba(243,230,200,.6); padding: .15rem .55rem 0; display: none; }
  .inst .naamvak:focus-within .klinkt:not(:empty) { display: block; }
  .inst .gevolg-rij .naamvak { background: rgba(0,0,0,.45); }
  .inst .gevolg-rij .naamvak textarea { min-height: 0; background: transparent; }
  /* uitleg bij een naamknopje: een regeltje erboven zodra je er met de muis boven hangt of er met de tab op staat */
  .inst [data-uitleg] { position: relative; }
  .inst [data-uitleg]:hover::after, .inst [data-uitleg]:focus-visible::after { content: attr(data-uitleg); position: absolute; left: 0; bottom: calc(100% + .45rem); z-index: 6;
    white-space: nowrap; font: 400 .85rem/1.3 -apple-system, "Helvetica Neue", sans-serif; letter-spacing: 0; text-transform: none; color: #1a0605; background: #f3d98f; padding: .3rem .6rem;
    box-shadow: 0 .3rem .8rem rgba(0,0,0,.6); pointer-events: none; }
  .inst [data-uitleg]:last-child::after { left: auto; right: 0; }   /* het laatste knopje: uitleg naar links laten uitlopen, anders valt hij buiten het venster */
  .inst [data-uitleg]:hover::before, .inst [data-uitleg]:focus-visible::before { content: ""; position: absolute; left: .7rem; bottom: calc(100% + .15rem); z-index: 6;
    border: .32rem solid transparent; border-top-color: #f3d98f; border-bottom: 0; pointer-events: none; }
  .inst .zoek.weinig { display: none; }   /* zoeken en sorteren pas bij tien of meer opdrachten */
  /* namen invoegen: een rijtje op de kaart, alleen zichtbaar zolang je in die kaart typt */
  .inst .naamknoppen { display: none; grid-column: 1 / -1; flex-wrap: wrap; align-items: center; gap: .3rem .45rem; font-size: .78rem; letter-spacing: .04em; color: rgba(243,230,200,.6); }
  .inst #lijst .lootje:focus-within > .naamknoppen { display: flex; }
  .inst .naamknoppen button { font: inherit; color: #f3e6c8; background: rgba(226,191,98,.14); border: 0; border-bottom: 2px solid #e2bf62; padding: .15rem .45rem; cursor: pointer; }
  /* toevoegen: een lege kaart van dezelfde maat, als laatste in het raster */
  .inst #lijst .kaart-plus { height: 4.6rem; display: flex; flex-direction: row; align-items: center; justify-content: center; gap: .4rem; cursor: pointer;
    font: inherit; font-size: .95rem; letter-spacing: .06em; color: rgba(226,191,98,.8); background: none; border: 1px dashed rgba(226,191,98,.45); }
  .inst #lijst .kaart-plus b { font-weight: 400; font-size: 1.8rem; line-height: 1; margin-right: .3rem; }
  .inst #lijst .kaart-plus:hover { color: #f3d98f; border-color: #e2bf62; background: rgba(226,191,98,.06); }
  .inst .naamknoppen button:hover { background: rgba(226,191,98,.3); }
  /* onder elke opdracht: wat je wint en wat er gebeurt als je hem niet doet */
  .inst .gevolg-rij { grid-column: 3 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: .4rem .8rem; margin: .1rem 0 .5rem; }
  .inst .gevolg-rij label { display: flex; align-items: baseline; gap: .5rem; }
  .inst .gevolg-rij span { flex: none; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: rgba(226,191,98,.75); }
  .inst .lootje.uit .gevolg-rij { opacity: .4; }
  .inst .video-rij { grid-column: 3 / -1; display: grid; grid-template-columns: 1fr auto; gap: .5rem .6rem; align-items: center; margin: .1rem 0 .5rem; }
  .inst .video-rij input { font-size: .9rem; padding: .4rem .6rem; }
  .inst .video-rij .inst-knop { padding: .4rem 1rem; }
  .inst .video-status { grid-column: 1 / -1; color: #e8a090; font-size: .85rem; }
  .inst .video-status:empty { display: none; }
  .inst .video-proef { grid-column: 1 / -1; }
  .inst .video-proef iframe { width: 100%; max-width: 34rem; aspect-ratio: 16 / 9; border: 1px solid rgba(226,191,98,.3); display: block; }
  .inst .vraag-rij { grid-column: 3 / -1; display: grid; gap: .5rem; margin: .2rem 0 .7rem; padding: .7rem .8rem; border-left: 2px solid rgba(226,191,98,.35); background: rgba(226,191,98,.04); }
  .inst .vraag-opties { display: grid; grid-template-columns: 1fr 1fr; gap: .4rem .8rem; }
  .inst .vraag-rij .optie { display: flex; align-items: center; gap: .45rem; }
  .inst .vraag-rij .optie b { color: #e2bf62; width: 1rem; }
  .inst .vraag-rij input[type=text] { flex: 1; font-size: .9rem; padding: .35rem .55rem; }
  .inst .vraag-rij input[type=radio] { accent-color: #e2bf62; }
  .inst .vraag-rij .veld { margin: 0; }
  .inst .plaatje-rij { display: flex; align-items: center; gap: .6rem; flex-wrap: wrap; }
  .inst .plaatje-mini { height: 4.2rem; width: auto; border: 1px solid rgba(226,191,98,.35); }
  .inst .vraag-weg { display: flex; align-items: center; gap: .8rem; }
  .inst .zoek { display: flex; gap: 1rem; align-items: center; margin: 1.4rem 0 .6rem; }
  .inst .nummer { display: flex; align-items: center; gap: .8rem; padding: .45rem 0; border-bottom: 1px solid rgba(226,191,98,.12); }
  .inst .nummer img { width: 4.2rem; height: 3.15rem; object-fit: cover; flex: none; }
  .inst .nummer .nr { width: 1.6rem; text-align: right; color: rgba(226,191,98,.8); font-size: .85rem; flex: none; }
  .inst .nummer .ntitel { flex: 1; min-width: 0; font: inherit; font-size: .95rem; letter-spacing: 0; text-shadow: none; margin: 0; color: inherit; }
  .inst .nummer .ntitel small { display: block; opacity: .55; font-size: .8rem; }
  .inst .zoek input { max-width: 22rem; }
  .inst .teller { color: rgba(243,230,200,.75); }
  `;
  document.head.append(css);

  // ---------- menu ----------
  let wilNieuw = false;
  let paneel = null, tab = 'rondes', bijSluiten = null, meldTimer;
  function melding(t, duur = 1500) {
    const m = paneel?.querySelector('.inst-melding'); if (!m) return;
    m.textContent = t; m.style.opacity = 1; clearTimeout(meldTimer); meldTimer = setTimeout(() => m.style.opacity = 0, duur);
  }

  function open(cb, begintab) {
    bijSluiten = cb; if (begintab) { tab = begintab; wilNieuw = begintab === 'lootjes'; }
    paneel = document.createElement('div');
    paneel.className = 'inst';
    paneel.innerHTML = `
      <div class="inst-kop">
        <button class="inst-knop inst-terug" data-doe="klaar">&larr; Terug naar het spel</button>
        <h1>Instellingen</h1>
        <div class="inst-tabs" role="tablist">
          <button data-tab="rondes">Rondes</button>
          <button data-tab="lootjes">Sint zegt</button>
          <button data-tab="bediening">Bediening</button>
          <button data-tab="muziek">Muziek</button>
          <button data-tab="algemeen">Algemeen</button>
        </div>
        <div class="inst-melding"></div>
      </div>
      <div class="inst-body"><div class="smal"></div></div>`;
    document.body.append(paneel);
    requestAnimationFrame(() => paneel.classList.add('open'));
    paneel.addEventListener('click', klik);
    paneel.addEventListener('scroll', e => { const l = e.target.matches?.('.naamvak textarea') && e.target.closest('.naamvak').querySelector('.naamlaag'); if (l) l.style.transform = `translateY(${-e.target.scrollTop}px)`; }, true);
    // naam invoegen: het knopje zet het woord op de plek van de cursor in het vak waar je het laatst in stond
    let laatsteVak = null;
    paneel.addEventListener('focusin', e => { if (e.target.matches?.('.naamvak textarea')) laatsteVak = e.target; });
    paneel.addEventListener('mousedown', e => { if (e.target.closest?.('[data-naam]')) e.preventDefault(); });   // de cursor blijft in het tekstvak staan
    paneel.addEventListener('click', e => {
      const knop = e.target.closest?.('[data-naam]'); if (!knop) return;
      const ta = laatsteVak && laatsteVak.isConnected ? laatsteVak : null;
      if (!ta) return;
      const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a, voor = ta.value.slice(0, a);
      const begin = !voor.trim() || /[.!?]\s*$/.test(voor), w = NAAMWOORD[knop.dataset.naam];
      const stuk = A + (begin ? w.charAt(0).toUpperCase() + w.slice(1) : w) + Z;
      ta.value = voor + stuk + ta.value.slice(b); ta.focus(); ta.selectionStart = ta.selectionEnd = a + stuk.length;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    paneel.addEventListener('pointerdown', sleepLootje);
    paneel.addEventListener('input', invoer);
    paneel.addEventListener('change', invoer);
    toonTab(tab);
  }
  function sluit() {
    if (!paneel) return;
    S.lootjes = S.lootjes.filter(l => l.tekst.trim());
    clearTimeout(bewaarTimer); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch {}
    const p = paneel; paneel = null; p.classList.remove('open'); setTimeout(() => p.remove(), 350);
    bijSluiten?.();
  }

  function toonTab(t) {
    tab = t;
    paneel.querySelectorAll('.inst-tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
    paneel.querySelector('[data-tab="lootjes"]').textContent = `Sint zegt (${S.lootjes.filter(l => l.aan).length})`;
    const body = paneel.querySelector('.smal');
    body.innerHTML = t === 'rondes' ? htmlRondes() : t === 'lootjes' ? htmlLootjes() : t === 'bediening' ? htmlBediening() : t === 'muziek' ? htmlMuziek() : htmlAlgemeen();
    body.querySelectorAll('textarea').forEach(groei);
    vulPlaatjes();
    if (t === 'lootjes' && wilNieuw) { wilNieuw = false; setTimeout(nieuwLootje, 60); }
    if (t === 'lootjes' && window.__bus?.mijn()) window.__bus.linkVoorGasten(window.__bus.mijn().code).then(l => { const v = paneel?.querySelector('#bus-link'); if (v) v.value = l; });
    if (t === 'lootjes' && window.__bus?.mijn() && !busBezig) { busBezig = true; laadBus().finally(() => { busBezig = false; }); }   // elke keer opnieuw kijken
  }
  // ---------- namen in een opdracht, zonder accolades (Daniel, 28 nov) ----------
  // In de opslag staat {naam}, {links}, {rechts}, {iemand}. In het tekstvak ziet de gebruiker gewone woorden ('de speler',
  // 'linkerbuur', ...) met een gouden streep eronder; invoegen gaat met de knopjes boven de lijst. Het woord is in het vak
  // omgeven door twee onzichtbare tekens (A en Z), zodat het spel weet dat het een naam is. Wie het woord verandert of de
  // tekens weghaalt, houdt gewone tekst over.
  const NAAMWOORD = { naam: 'de speler', links: 'linkerbuur', rechts: 'rechterbuur', iemand: 'iemand anders' };
  // wat elk woord betekent: verschijnt als je met de muis boven het knopje hangt (Daniel, 28 nov)
  const NAAMUITLEG = { naam: 'Wie er aan de beurt is', links: 'Wie links van de speler zit', rechts: 'Wie rechts van de speler zit', iemand: 'Een willekeurige andere speler' };
  const naamKnoppen = () => Object.entries(NAAMWOORD).map(([k, v]) => `<button type="button" data-naam="${k}" data-uitleg="${NAAMUITLEG[k]}">${v}</button>`).join('');
  const A = '\u2063', Z = '\u2064', NAAM_RE = new RegExp(A + '([^' + A + Z + ']*)' + Z, 'g');
  const naarBeeld = t => String(t ?? '').replace(/\{(naam|links|rechts|iemand)\}/g, (m, k, i, heel) => {
    const begin = i === 0 || /[.!?]\s+$/.test(heel.slice(0, i)), w = NAAMWOORD[k];
    return A + (begin ? w.charAt(0).toUpperCase() + w.slice(1) : w) + Z; });
  const naarOpslag = t => String(t ?? '').replace(NAAM_RE, (m, w) => { const k = Object.keys(NAAMWOORD).find(k => NAAMWOORD[k] === w.trim().toLowerCase()); return k ? '{' + k + '}' : w; })
    .replace(new RegExp('[' + A + Z + ']', 'g'), '');
  // voorbeeld met echte namen: de namen van het namenscherm als die er zijn, anders vier voorbeeldnamen
  function voorbeeld(t) {
    let n = []; try { n = (JSON.parse(localStorage.getItem('cadeauspel-sint-namen'))?.namen || []).filter(Boolean); } catch {}
    const wie = [n[0] || 'Pietje', n[1] || 'Bram', n[2] || 'Carlijn', n[n.length > 3 ? n.length - 1 : 3] || 'Daan'];
    return naarOpslag(t).replace(/\{naam\}/g, wie[0]).replace(/\{links\}/g, wie[1]).replace(/\{iemand\}/g, wie[2]).replace(/\{rechts\}/g, wie[3]);
  }
  function tekenLaag(ta) {
    const vak = ta.closest('.naamvak'); if (!vak) return;
    const kaal = ta.value.replace(NAAM_RE, '').replace(/[\s,]/g, ''); NAAM_RE.lastIndex = 0;   // staat er meer dan alleen de naam?
    vak.querySelector('.naamlaag').innerHTML = esc(ta.value).replace(NAAM_RE, (m, w) => A + '<mark>' + w + '</mark>' + Z)
      + (ta.dataset.hint && ta.value && !kaal ? `<span class="hint">${esc(ta.dataset.hint)}</span>` : '') + '\n';
    const k = vak.querySelector('.klinkt'); if (k) { const heeft = NAAM_RE.test(ta.value); NAAM_RE.lastIndex = 0; k.textContent = heeft && kaal ? 'Zo klinkt het: ' + voorbeeld(ta.value) : ''; /* pas als er meer staat dan alleen de naam */ }
  }
  const groei = ta => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; tekenLaag(ta); };

  const HULP = `In alle teksten kun je <code>{naam}</code> gebruiken (wie aan de beurt is), <code>{links}</code> (de speler links, die hierna komt) <code>{rechts}</code> (de speler rechts) en <code>{iemand}</code> (een andere willekeurige speler die de Sint aanwijst). Alles wordt meteen bewaard.`;

  function htmlRondes() {
    return `<p class="inst-uitleg">${HULP}</p>` + S.rondes.map((r, i) => `
      <section data-ronde="${i}">
        <h2><span>Ronde ${i + 1}</span>${S.rondes.length > 1 ? `<button class="inst-knop gevaar" data-doe="ronde-weg">Ronde verwijderen</button>` : ''}</h2>
        <div class="rij2">
          <label class="veld"><span>Titel</span><input type="text" data-veld="titel" value="${esc(r.titel)}"></label>
          <label class="veld"><span>Naam van de ronde</span><input type="text" data-veld="naam" value="${esc(r.naam)}"></label>
        </div>
        <label class="veld"><span>Uitleg op het scherm</span><textarea data-veld="uitleg">${esc(r.uitleg)}</textarea></label>
        ${r.dobbel ? `<label class="veld"><span>Beloning na Sint zegt (als er geen cadeau in de opdracht staat; leeg = geen beloning)</span><input type="text" data-veld="beloning" value="${esc(r.beloning || '')}" placeholder="bv. Gedaan? Pak een cadeau van de stapel."></label>` : ''}
        <div class="rij3">
          <div><label class="vlag"><input type="checkbox" data-veld="dobbel" ${r.dobbel ? 'checked' : ''}> Met dobbelsteen</label>
          ${r.dobbel && r.stenen === 2 ? `<label class="vlag"><input type="checkbox" data-veld="dubbel" ${r.dubbel ? 'checked' : ''}> Dubbel gegooid: nog een keer</label>` : ''}</div>
          ${r.dobbel ? `<label class="veld"><span>Aantal dobbelstenen</span><select data-veld="stenen">
            <option value="1" ${r.stenen === 2 ? '' : 'selected'}>1 steen: 6 uitkomsten</option>
            <option value="2" ${r.stenen === 2 ? 'selected' : ''}>2 stenen: 11 uitkomsten (2 t/m 12)</option></select></label>` : '<span></span>'}
          <div><label class="veld"><span>Klok in minuten (leeg = geen klok)</span><input type="number" min="0" max="240" data-veld="timerMinuten" value="${r.timerMinuten || ''}"></label>
          ${r.timerMinuten ? `<label class="vlag"><input type="checkbox" data-veld="geheimeKlok" ${r.geheimeKlok ? 'checked' : ''}> Geheime klok (niet in beeld)</label>` : ''}</div>
        </div>
        ${r.dobbel ? ogenVan(r).map(o => {
          const a = r.acties?.[o] ?? '', loot = Object.keys(VAST).includes(a);
          return `<div class="actie" data-oog="${o}">
            <div class="oog ${r.stenen === 2 ? 'getal' : ''}">${r.stenen === 2 ? o : OGEN[o]}${r.stenen === 2 ? `<small>${kans(o)}</small>` : ''}</div>
            <select data-veld="soort"><option value="actie" ${loot ? '' : 'selected'}>Actie</option>${Object.entries(VAST).map(([k, v]) => `<option value="${k}" ${a === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
            <textarea rows="1" data-veld="actie" placeholder="${loot ? VAST[a][1] : 'Wat moet de speler doen?'}" ${loot ? 'disabled' : ''}>${loot ? '' : esc(a)}</textarea>
            <input type="text" class="kort" data-veld="kort" maxlength="24" title="Korte naam in de worplijst bij de stenen" value="${esc(r.kort?.[o] || '')}" placeholder="${esc(window.korteActie({ acties: r.acties }, o))}">
          </div>`;
        }).join('') : `<label class="veld"><span>Tekst bij elke beurt</span><textarea rows="1" data-veld="beurt">${esc(r.beurt)}</textarea></label>`}
      </section>`).join('') +
      `<div class="knoprij"><button class="inst-knop" data-doe="ronde-erbij">Ronde toevoegen</button></div>`;
  }

  let zoekterm = '';
  function htmlLootjes() {
    const aan = S.lootjes.filter(l => l.aan).length;
    // Rustig houden (Daniel, 28 nov: ingewikkeld en onoverzichtelijk): één zin uitleg; zoeken en sorteren verschijnen pas bij
    // tien of meer opdrachten; namen invoegen staat op de kaart waar je in typt; toevoegen is een kaart in het raster.
    return `<p class="inst-uitleg">De opdrachten die de Sint voorleest. Eén kaart per opdracht.</p>${busHtml()}
      <div class="zoek${S.lootjes.length < 10 ? ' weinig' : ''}"><input type="text" id="zoek" placeholder="Zoeken" value="${esc(zoekterm)}"><span class="teller">${aan} van de ${S.lootjes.length} doen mee</span>
        <button class="inst-knop stil" data-doe="sorteer" title="Volgorde: lievelingsopdrachten, vragen, spelletjes, gewone opdrachten. Daarna kun je nog slepen.">Sorteer op soort</button></div>
      <div id="lijst">${lijstHtml()}</div>${plankHtml()}`;
  }
  // ---------- brievenbus: gasten sturen vooraf opdrachten in (28 nov) ----------
  // Het spel staat alleen op deze laptop; de brievenbus staat online (doorgeefluik/src/bus.js, lokaal tools/server.py).
  // window.__bus.mijn() = { code, sleutel, titel } (eigen opslag 'cadeauspel-bus', gedeeld met de uitnodigingskaart). De code zit in de link voor de gasten; met de sleutel haalt alleen dit spel de post op.
  // Wat binnenkomt wordt eerst gelezen: pas met 'Erbij' komt het in het spel. Opgehaald of weggegooid = online gewist.
  let busPost = null, busFout = '', busBezig = false;
  const busKlaar = new Set();   // al erbij gezet of weggegooid: niet terug laten komen als het wissen online nog bezig is
  if (S.bus) { if (window.__bus && !window.__bus.mijn()) window.__bus.bewaarMijn(S.bus); delete S.bus; }   // eerste proefversie bewaarde hem in de instellingen
  function busHtml() {
    if (!window.__bus) return '';
    const bus = window.__bus.mijn();
    if (!bus) return `<section class="bus"><div class="bus-kop"><b>Opdrachten van je gasten</b><span>Stuur je gasten een link. Ze schrijven een opdracht of quizvraag voor het Grote Boek, en jij kiest hier wat erbij komt.</span></div>
      <div class="bus-rij"><input type="text" id="bus-titel" maxlength="60" placeholder="Voor wie? Bijvoorbeeld: de pakjesavond bij Pietje"><button class="inst-knop" data-doe="bus-nieuw">Maak een link</button></div></section>`;
    return `<section class="bus"><div class="bus-kop"><b>Opdrachten van je gasten</b><span>Stuur deze link naar je gasten. Wat ze insturen, komt hier binnen.</span></div>
      <div class="bus-rij"><input type="text" id="bus-link" readonly value="${esc(window.__bus.link(bus.code))}"><button class="inst-knop" data-doe="bus-kopieer">Kopieer de link</button></div>
      <div id="bus-post">${busPostHtml()}</div></section>`;
  }
  function busPostHtml() {
    if (busFout) return `<p class="inst-uitleg">${esc(busFout)}</p>`;
    if (busPost === null) return `<p class="inst-uitleg">Even in de brievenbus kijken...</p>`;
    if (!busPost.length) return `<p class="inst-uitleg">Nog niets binnen.</p>`;
    const tekst = p => p.soort === 'vraag' ? `${p.tekst} <span style="opacity:.65">(${p.opties.map((o, j) => j === p.goed ? '<u>' + esc(o) + '</u>' : esc(o)).join(', ')})</span>` : esc(voorbeeld(briefNaarLootje(p).tekst));
    return `<p class="inst-uitleg">Nieuw in de brievenbus: ${busPost.length}. Lees ze en kies wat erbij komt.</p>` +
      busPost.map((p, i) => `<div class="bus-brief" data-brief="${i}"><span class="soort">${p.soort === 'vraag' ? 'Quizvraag' : 'Opdracht'}${p.van ? '<br>van ' + esc(p.van) : ''}</span>
        <span class="bus-tekst">${p.soort === 'vraag' ? tekst(p).replace(/^([^<]*)/, m => esc(m)) : tekst(p)}<span class="bus-gevolg">${samenvatting(briefNaarLootje(p))}</span></span>
        <button type="button" class="meer" data-doe="bus-erbij">Erbij</button><button type="button" class="meer" data-doe="bus-weg" title="Weggooien">&#10005;</button></div>`).join('') +
      (busPost.length > 1 ? `<div class="knoprij"><button type="button" class="inst-knop stil" data-doe="bus-alles">Alles erbij</button></div>` : '');
  }
  async function laadBus() {
    const bus = window.__bus?.mijn(); if (!bus) return;
    try { busPost = ((await window.__bus.lees(bus.code, bus.sleutel)).post || []).filter(p => !busKlaar.has(p.id)); busFout = ''; }
    catch (e) {
      if (/bestaat niet/.test(e.message)) {   // verlopen of verdwenen: meteen een nieuwe, met een nieuwe link
        window.__bus.bewaarMijn(null); busPost = []; busFout = '';
        try { await window.__bus.zorgVoor(bus.titel || ''); } catch { busFout = 'De brievenbus is nu niet te bereiken. Straks opnieuw proberen.'; }
        if (paneel && tab === 'lootjes') toonTab('lootjes'); melding('De oude link werkte niet meer. Er is een nieuwe: stuur die naar je gasten.', 5000); return;
      }
      busFout = e.message === 'geen verbinding' ? 'De brievenbus is nu niet te bereiken. Straks opnieuw proberen.' : 'De brievenbus geeft geen antwoord: ' + e.message + '.';
    }
    const v = paneel?.querySelector('#bus-post'); if (v) v.innerHTML = busPostHtml();
  }
  function briefNaarLootje(p) {   // een inzending wordt een gewone kaart, met de naam van de gast erbij
    const l = { aan: true };
    if (p.van) l.van = p.van;
    // winst en verlies: de gast koos uit dezelfde voorbeelden als de wizard (GEVOLG); hier wordt het de zin
    const winst = ['', 'Pak een cadeau af van wie je wilt.', '-'][p.winst] ?? '';
    const verlies = ['', `Geef een cadeau aan {${['links', 'rechts', 'iemand'].includes(p.aan) ? p.aan : 'links'}}.`, 'Leg een cadeau terug op de stapel.'][p.verlies] ?? '';
    const gevolg = { winst, verlies, ...(p.verlies === 2 ? { verliesTot: 1 } : {}) };
    if (p.soort === 'vraag') { l.tekst = p.tekst; l.vraag = { opties: p.opties, goed: p.goed, ...gevolg }; }
    else { l.tekst = '{naam}, ' + (/^[A-Z][a-z]/.test(p.tekst) ? p.tekst[0].toLowerCase() + p.tekst.slice(1) : p.tekst); Object.assign(l, gevolg); if (!l.winst) delete l.winst; if (!l.verlies) delete l.verlies; }
    const c = window.lootjeCodes(l); ['energie', 'wie', 'vanaf', 'loopt', 'groot'].forEach(k => { l[k] = c[k]; });
    return l;
  }
  function busVerwerk(welke, erbij) {
    const ids = welke.map(p => p.id);
    if (erbij) { S.lootjes = S.lootjes.filter(x => x.tekst.trim()); welke.forEach(p => S.lootjes.push(briefNaarLootje(p))); }
    busPost = busPost.filter(p => !ids.includes(p.id));
    bewaar();
    ids.forEach(id => busKlaar.add(id));
    const bus = window.__bus.mijn(); if (bus) window.__bus.weg(bus.code, bus.sleutel, ids).catch(() => {});   // lukt dat nu niet, dan staat het hier toch niet meer in de lijst
    toonTab('lootjes');
    if (erbij) melding(welke.length === 1 ? 'Staat erbij, onderaan de lijst.' : `${welke.length} kaarten erbij, onderaan de lijst.`, 3000);
  }

  // Opgeborgen kaarten (Daniel, 28 nov): uit het spel maar bewaard, om later terug te zetten. Zelfde plek als het archief
  // dat bij de update van 28 nov is gemaakt (S.archiefLootjes), dus de oude opdrachten staan hier ook.
  let plankOpen = false;
  function plankHtml() {
    const plank = S.archiefLootjes || [];
    if (!plank.length) return '';
    const soort = l => l.vraag ? 'Quizvraag' : l.minispel === 'pong' ? 'Pepernotenpong' : l.minispel ? 'Pepernotenjacht' : l.video ? 'Karaoke' : 'Opdracht';
    return `<section class="plank"><button type="button" class="plank-kop" data-doe="plank">${plankOpen ? '&#9662;' : '&#9656;'} Opgeborgen kaarten (${plank.length})</button>
      ${plankOpen ? `<p class="inst-uitleg">Deze doen niet mee. Zet terug wat je weer wilt gebruiken.</p>${plank.map((l, i) => `<div class="plank-rij" data-plank="${i}">
        <span class="soort">${soort(l)}</span><span class="plank-tekst">${esc(voorbeeld(naarBeeld(l.tekst || '')))}</span>
        <button type="button" class="meer" data-doe="terugzetten">Terugzetten</button><button type="button" class="meer" data-doe="plank-weg" title="Voorgoed verwijderen">&#10005;</button></div>`).join('')}` : ''}</section>`;
  }
  const kaartOpen = new Set();   // opdrachten waarvan de kaart is opengeklapt (Meer)
  function lijstHtml() {
    const z = zoekterm.toLowerCase();
    return S.lootjes.map((l, i) => (!z || l.tekst.toLowerCase().includes(z)) ? `
      <div class="lootje ${l.aan ? '' : 'uit'} ${l.lief ? 'lief' : ''}" data-lootje="${i}">
        <div class="nr" title="${zoekterm ? 'Wis de zoekterm om te slepen' : 'Sleep om de volgorde te veranderen'}">${i + 1}</div>
        <input type="checkbox" data-veld="aan" title="Doet mee" ${l.aan ? 'checked' : ''}>
        <div class="kaart-kop"><button type="button" class="ster${l.lief ? ' aan' : ''}" data-doe="lief" aria-pressed="${!!l.lief}" data-uitleg="${l.lief ? 'Lievelingsopdracht: komt vrijwel zeker langs in het spel. Klik om de ster weg te halen.' : 'Maak er een lievelingsopdracht van: die komt vrijwel zeker langs in het spel. Hooguit tien.'}">${l.lief ? '&#9733;' : '&#9734;'}</button><span class="soort">${l.vraag ? 'Quizvraag' : l.minispel === 'pong' ? 'Pepernotenpong' : l.minispel ? 'Pepernotenjacht' : l.video ? 'Karaoke' : ''}${l.pakket === 'volwassen' ? (l.vraag || l.minispel || l.video ? ' &middot; ' : '') + 'volwassen' : ''}${l.van ? (l.vraag || l.minispel || l.video ? ' &middot; ' : '') + 'van ' + esc(l.van) : ''}</span>
          <span class="kaart-acties"><button type="button" class="meer" data-doe="toon-in-spel" title="Deze kaart nu laten voorlezen in het spel">Toon</button><button type="button" class="meer" data-doe="kaart-bewerk" title="Alles van deze kaart aanpassen, stap voor stap">Bewerken</button><button type="button" class="meer" data-doe="opbergen" title="Uit het spel halen maar bewaren. Onderaan kun je hem terugzetten.">Opbergen</button><button type="button" class="meer" data-doe="lootje-weg" title="Voorgoed verwijderen">&#10005;</button></span></div>
        <div class="naamvak"><div class="naamlaag" aria-hidden="true"></div><textarea rows="1" data-veld="tekst" placeholder="Typ een opdracht">${esc(naarBeeld(l.tekst))}</textarea><div class="klinkt"></div></div>
        <div class="naamknoppen">Naam:${naamKnoppen()}</div>
        <div class="gevolg-rij samenvatting">${samenvatting(l)}</div>
      </div>` : '').join('') + (z ? '' : `<button type="button" class="kaart-plus" data-doe="lootje-plus"><b>+</b>Opdracht toevoegen</button>`);
  }

  // wat er na afloop gebeurt, als gewone zin op de kaart (aanpassen gaat via Bewerken, de wizard)
  function samenvatting(l) {
    if (l.minispel) return '<span class="leeg">Winst en verlies horen bij het spelletje.</span>';
    const v = l.vraag, b = v || l, wi = (b.winst || '').trim(), ve = (b.verlies || '').trim();
    const wz = wi === '-' ? 'niets' : wi ? voorbeeld(naarBeeld(wi)) : 'het cadeau van de ronde';
    const vz = ve ? voorbeeld(naarBeeld(ve)) + (b.verliesTot ? ' (alleen in ronde 1)' : '') : 'er gebeurt niets';
    return `<span><b>${v ? 'Goed?' : 'Gedaan?'}</b> ${esc(wz)}</span><span><b>${v ? 'Fout?' : 'Niet gedaan?'}</b> ${esc(vz)}</span>`;
  }
  // meerkeuzevraag: 2-4 antwoorden, één goed, winst (en optioneel verlies), plaatje
  function vraagHtml(l) {
    const v = l.vraag, L = 'ABCD';
    return `<div class="vraag-rij">
      <div class="vraag-opties">${[0, 1, 2, 3].map(i => `<label class="optie"><input type="radio" name="goed-${S.lootjes.indexOf(l)}" data-veld="goed" value="${i}" ${v.goed === i ? 'checked' : ''} title="Dit is het goede antwoord"><b>${L[i]}</b><input type="text" data-veld="optie" data-i="${i}" placeholder="Antwoord ${L[i]}${i > 1 ? ' (mag leeg)' : ''}" value="${esc(v.opties[i] || '')}"></label>`).join('')}</div>
      <label class="veld"><span>Als het goed is (de winst)</span><input type="text" data-veld="winst" placeholder="Bijvoorbeeld: pak een cadeau van de stapel" value="${esc(v.winst || '')}"></label>
      <label class="veld"><span>Als het fout is (mag leeg)</span><input type="text" data-veld="verlies" placeholder="Bijvoorbeeld: geef een cadeau aan je linkerbuur" value="${esc(v.verlies || '')}"></label>
      <div class="plaatje-rij">${l.plaatje ? `<img class="plaatje-mini" data-plaatje="${l.plaatje}" alt="">` : ''}
        <button class="inst-knop stil" data-doe="plaatje-kies">${l.plaatje ? 'Ander plaatje' : 'Plaatje toevoegen'}</button>
        ${l.plaatje ? '<button class="inst-knop stil" data-doe="plaatje-weg">Plaatje weg</button>' : ''}
        <input type="file" accept="image/*" data-veld="plaatje" hidden></div>
      <div class="vraag-weg"><button class="inst-knop stil" data-doe="vraag-weg">Geen vraag meer</button> <span class="inst-uitleg">Vink het goede antwoord aan. Zonder minstens twee antwoorden is het een gewone opdracht.</span></div>
    </div>`;
  }
  function vulPlaatjes() {   // miniaturen in de lijst laden (ze staan in IndexedDB)
    paneel?.querySelectorAll('img[data-plaatje]').forEach(async img => { img.src = await window.__plaatjes?.haal(img.dataset.plaatje) || ''; });
  }
  // opdrachten verslepen aan hun nummer (niet tijdens zoeken: dan zie je maar een deel van de lijst)
  function sleepLootje(e) {
    const greep = e.target.closest('.lootje .nr'); if (!greep || zoekterm) return;
    e.preventDefault();
    const rij = greep.closest('.lootje'), lijst = rij.parentNode, body = paneel.querySelector('.inst-body');
    rij.classList.add('sleept'); paneel.classList.add('slepen');
    let x = e.clientX, y = e.clientY, rol = null;
    const verplaats = () => {
      const doel = document.elementFromPoint(x, y)?.closest('.lootje');
      if (!doel || doel === rij || doel.parentNode !== lijst) return;
      const rijen = [...lijst.querySelectorAll('.lootje')];
      rijen.indexOf(rij) < rijen.indexOf(doel) ? doel.after(rij) : lijst.insertBefore(rij, doel);
      lijst.querySelectorAll('.lootje .nr').forEach((n, i) => n.textContent = i + 1);
    };
    const beweeg = ev => {
      x = ev.clientX; y = ev.clientY; verplaats();
      // automatisch scrollen bij de rand van het menu
      const r = body.getBoundingClientRect(), rand = 60;
      clearInterval(rol);
      if (y < r.top + rand || y > r.bottom - rand) rol = setInterval(() => { body.scrollTop += y < r.top + rand ? -12 : 12; verplaats(); }, 30);
    };
    const los = () => {
      clearInterval(rol); removeEventListener('pointermove', beweeg); removeEventListener('pointerup', los); removeEventListener('pointercancel', los);
      rij.classList.remove('sleept'); paneel.classList.remove('slepen');
      const volgorde = [...lijst.querySelectorAll('.lootje')].map(r => S.lootjes[+r.dataset.lootje]);
      if (volgorde.length === S.lootjes.length && volgorde.some((l, i) => l !== S.lootjes[i])) { S.lootjes = volgorde; bewaar(); }
      herteken();
    };
    addEventListener('pointermove', beweeg); addEventListener('pointerup', los); addEventListener('pointercancel', los);
  }
  const codesOpen = new Set();
  const codesKort = l => { const c = window.lootjeCodes(l); return `${c.energie} · ${c.wie} · r${c.vanaf}${c.loopt ? ' · loopt' : ''}${c.groot ? ' · groot' : ''}`; };
  function codesHtml(l) {
    const c = window.lootjeCodes(l), kies = (veld, nu, opties) => `<select data-veld="${veld}">${opties.map(([w, n]) => `<option value="${w}" ${String(nu) === String(w) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
    return `<div class="codes-rij">
      <label>Energie ${kies('energie', c.energie, [['rustig', 'rustig'], ['middel', 'middel'], ['wild', 'wild']])}</label>
      <label>Wie ${kies('wie', c.wie, [['solo', 'solo'], ['duo', 'met z\'n tweeën'], ['groep', 'de hele groep']])}</label>
      <label>Mag vanaf ${kies('vanaf', c.vanaf, [[1, 'ronde 1'], [2, 'ronde 2']])}</label>
      <label>Loopt door ${kies('loopt', c.loopt, [['', 'nee'], ['beurt', 'tot je volgende beurt'], ['lang', 'lang (tot het einde)']])}</label>
      <label><input type="checkbox" data-veld="groot" ${c.groot ? 'checked' : ''}> groot nummer</label>
    </div>`;
  }
  function herteken(i, focus) {
    paneel.querySelector('#lijst').innerHTML = lijstHtml(); paneel.querySelectorAll('#lijst textarea').forEach(groei); vulPlaatjes();
    if (focus) paneel.querySelector(`[data-lootje="${i}"] ${focus}`)?.focus();
  }

  const KNOPPEN = [
    ['gooi', 'Gooien', 'Vasthouden is schudden, loslaten is gooien. Kort tikken als er geen worp klaarstaat werkt als Volgende, zodat één pad genoeg is.'],
    ['volgende', 'Volgende', 'Optioneel: een aparte knop voor Volgende.'],
    ['antwoord-0', 'Antwoord A', 'Bij een meerkeuzevraag: kiest antwoord A.'],
    ['antwoord-1', 'Antwoord B', 'Kiest antwoord B.'],
    ['antwoord-2', 'Antwoord C', 'Kiest antwoord C.'],
    ['antwoord-3', 'Antwoord D', 'Kiest antwoord D.'],
    ['spel-op', 'Spel omhoog', 'Pepernotenjacht: omhoog. Niet ingesteld = de Gooien-pad.'],
    ['spel-rechts', 'Spel rechts', 'Pepernotenjacht: naar rechts. Niet ingesteld = de Volgende-pad.'],
    ['spel-links', 'Spel links', 'Pepernotenjacht: naar links. Niet ingesteld = de pad van antwoord A.'],
    ['spel-neer', 'Spel omlaag', 'Pepernotenjacht: omlaag. Niet ingesteld = de pad van antwoord D.'],
  ];
  function htmlBediening() {
    const st = window.__bediening?.status || {};
    const midi = st.brug ? 'Verbonden via de padbrug. Elke MIDI-pad op deze Mac werkt.'
      : st.midi === 'aan'
      ? (st.apparaten.length ? `Gevonden: ${st.apparaten.map(esc).join(', ')}.` : 'MIDI staat aan, maar er is nog geen apparaat gevonden. Koppel de pad eerst (zie hieronder).')
      : st.midi === 'geweigerd' ? 'De browser mag geen MIDI gebruiken. Sta MIDI toe via het slotje in de adresbalk en herlaad de pagina.'
      : st.midi === 'niet ondersteund' ? 'Deze browser kan geen MIDI. Gebruik Chrome.' : 'MIDI wordt gestart...';
    const b = S.bediening || {};
    return `<p class="inst-uitleg">Geef een pad of afstandsbediening door over tafel, dan hoeft niemand naar de laptop. Spatie (vasthouden = gooien) en Enter (Volgende) werken altijd.</p>
      <section>
        <h2><span>MIDI-pads</span></h2>
        <p class="inst-uitleg" style="margin-bottom:.4rem">${midi}</p>
        ${st.midi !== 'aan' && !st.brug ? '<div class="knoprij" style="margin:.6rem 0 1rem"><button class="inst-knop" data-doe="midi-aan">MIDI aanzetten</button></div>' : ''}
        <p class="inst-uitleg" style="margin:0">Bluetooth-pad koppelen op de Mac: Audio-MIDI-configuratie, menu Venster, Toon MIDI-studio, dan het Bluetooth-icoon en Verbind. Daarna deze pagina herladen.</p>
      </section>
      <section>
        <h2><span>Knoppen</span></h2>
        ${KNOPPEN.map(([k, titel, uitleg]) => `
          <div class="actie" style="grid-template-columns: 9rem 1fr auto auto; margin-bottom: 1rem">
            <div style="font-weight: 600; color: #e2bf62">${titel}</div>
            <div><div id="knop-${k}">${b[k] ? esc(b[k].naam) : '<span style="opacity:.6">niet ingesteld</span>'}</div><div class="inst-uitleg" style="margin:0;font-size:.9rem">${uitleg}</div></div>
            <button class="inst-knop" data-doe="leer" data-knop="${k}">Leren</button>
            ${b[k] ? `<button class="inst-knop stil" data-doe="wis-knop" data-knop="${k}">Wissen</button>` : '<span></span>'}
          </div>`).join('')}
      </section>`;
  }

  // ---------- muziek: alleen het eigen muziekje van het spel ----------
  // De YouTube-playlist als achtergrondmuziek is eruit (Daniel, 28 nov) en komt niet terug: alleen geluid zonder video mag niet van YouTube.
  function htmlMuziek() {
    return `<p class="inst-uitleg">Onder het spel speelt een zacht eigen muziekje. Aan of uit en het volume regel je in het menu bovenin het spel.</p>`;
  }

  function htmlAlgemeen() {
    return `<section>
        <h2><span>Dubbel gooien</span></h2>
        <label class="vlag"><input type="checkbox" data-veld="dubbelAan" ${S.dubbelAan !== false ? 'checked' : ''}> Dubbel gegooid (twee dezelfde): nog een keer gooien. Geldt voor alle rondes; uit = nooit, ook niet in rondes waar het aanstaat.</label>
      </section>
      <section>
        <h2><span>Quizvragen</span></h2>
        <label class="veld"><span>Bedenktijd bij een quizvraag, in seconden (0 = geen klok). Per vraag anders: vul 'tijd' in bij die vraag.</span><input type="number" min="0" max="120" data-veld="quizTijd" value="${S.quizTijd ?? 15}"></label>
      </section>
      <section>
        <h2><span>Slot</span></h2>
        <label class="veld"><span>Wat de Sint voorleest als het spel afgelopen is</span><textarea data-veld="slot">${esc(S.slot)}</textarea></label>
      </section>
      <section>
        <h2><span>Bewaren en overzetten</span></h2>
        <p class="inst-uitleg">De instellingen staan alleen in deze browser. Exporteer ze als bestand om ze veilig te bewaren of op een andere computer te zetten.</p>
        <div class="knoprij">
          <button class="inst-knop" data-doe="export">Exporteren</button>
          <button class="inst-knop stil" data-doe="import">Importeren</button>
          <input type="file" id="importbestand" accept="application/json,.json" hidden>
        </div>
      </section>
      <section>
        <h2><span>Terug naar het origineel</span></h2>
        <p class="inst-uitleg">Zet alle rondes en opdrachten terug zoals het spel ze meelevert. Je eigen wijzigingen gaan dan verloren.</p>
        <button class="inst-knop gevaar" data-doe="standaard">Standaard herstellen</button>
      </section>`;
  }

  // ---------- invoer ----------
  function invoer(e) {
    const el = e.target, veld = el.dataset.veld;
    if (el.tagName === 'TEXTAREA') groei(el);
    if (el.id === 'zoek') { zoekterm = el.value; paneel.querySelector('#lijst').innerHTML = lijstHtml(); paneel.querySelectorAll('#lijst textarea').forEach(groei); vulPlaatjes(); return; }
    if (el.id === 'importbestand' && e.type === 'change') return importeer(el.files[0]);
    if (!veld) return;
    const sec = el.closest('[data-ronde]'), lo = el.closest('[data-lootje]');
    if (sec) {
      const r = S.rondes[+sec.dataset.ronde], oog = el.closest('[data-oog]')?.dataset.oog;
      if (veld === 'dobbel') {
        if (e.type !== 'change') return;
        r.dobbel = el.checked;
        if (r.dobbel && !r.acties) r.acties = { 1: '', 2: '', 3: '', 4: '', 5: 'lootje', 6: '' };
        if (!r.dobbel && !r.beurt) r.beurt = 'Jij bent aan de beurt, {naam}.';
        bewaar(); return toonTab('rondes');
      }
      if (veld === 'geheimeKlok') { if (e.type !== 'change') return; r.geheimeKlok = el.checked; bewaar(); return; }
      if (veld === 'dubbel') { if (e.type !== 'change') return; r.dubbel = el.checked; bewaar(); return; }
      if (veld === 'stenen') {
        if (e.type !== 'change') return;
        r.stenen = +el.value;
        // de bestaande teksten schuiven mee: 1-6 wordt 2-7 (en terug); de rest blijft leeg om in te vullen
        const oud = r.acties || {}, schuif = r.stenen === 2 ? 1 : -1; r.acties = {};
        ogenVan(r).forEach(o => r.acties[o] = oud[o - schuif] ?? '');
        bewaar(); return toonTab('rondes');
      }
      if (veld === 'soort') {
        if (e.type !== 'change') return;
        r.acties[oog] = el.value === 'actie' ? '' : el.value;
        bewaar(); return toonTab('rondes');
      }
      if (veld === 'actie') { r.acties[oog] = el.value; const k = el.closest('.actie')?.querySelector('.kort'); if (k) k.placeholder = window.korteActie({ acties: r.acties }, oog); }
      else if (veld === 'kort') { r.kort = r.kort || {}; if (el.value.trim()) r.kort[oog] = el.value; else delete r.kort[oog]; }
      else if (veld === 'timerMinuten') {
        const had = !!r.timerMinuten, m = Math.max(0, Number(el.value) || 0); if (m) r.timerMinuten = m; else delete r.timerMinuten;
        if (had !== !!m && e.type === 'change') { bewaar(); return toonTab('rondes'); }   // vinkje 'geheime klok' tonen of verbergen
      }
      else r[veld] = el.value;
    } else if (lo) {
      const l = S.lootjes[+lo.dataset.lootje];
      if (veld === 'winstL' || veld === 'verliesL') { const k = veld === 'winstL' ? 'winst' : 'verlies'; if (el.value.trim()) l[k] = naarOpslag(el.value); else delete l[k]; }
      else if (veld === 'video') {
        l.video = el.value.trim();
        lo.querySelector('.video-status').textContent = !l.video || window.youtubeUit(l.video) ? '' : 'geen geldige YouTube-link';
        lo.querySelector('[data-doe=video-toon]').classList.toggle('heeft', !!l.video);
      }
      else if (veld === 'aan') { l.aan = el.checked; lo.classList.toggle('uit', !l.aan); tellers(); }
      else if (veld === 'optie') { l.vraag.opties[+el.dataset.i] = el.value; }
      else if (veld === 'goed') { if (el.checked) l.vraag.goed = +el.value; }
      else if (veld === 'winst' || veld === 'verlies') { l.vraag[veld] = el.value; }
      else if (veld === 'plaatje') {
        if (e.type !== 'change' || !el.files[0]) return;
        const oud = l.plaatje, i = +lo.dataset.lootje;
        window.__plaatjes.bewaar(el.files[0]).then(id => { l.plaatje = id; bewaar(); if (oud) window.__plaatjes.weg(oud); herteken(i); })
          .catch(() => alert('Dit plaatje kan ik niet lezen.'));
        return;
      }
      else if (['energie', 'wie', 'vanaf', 'loopt', 'groot'].includes(veld)) {
        if (e.type !== 'change') return;
        l[veld] = veld === 'groot' ? el.checked : veld === 'vanaf' ? +el.value : el.value;
        lo.querySelector('.codes-knop').textContent = codesKort(l); bewaar(); return;
      }
      else if (veld === 'minispel') {
        if (e.type !== 'change') return;
        if (el.value) { l.minispel = el.value; delete l.vraag; } else delete l.minispel;
        bewaar(); herteken(+lo.dataset.lootje); return;
      }
      else if (veld === 'timer') { const n = parseInt(el.value, 10); if (n > 0) l.timer = n; else delete l.timer; }
      else l.tekst = naarOpslag(el.value);
    } else if (veld === 'slot') S.slot = el.value;
    else if (veld === 'jokers') S.jokers = el.checked;
    else if (veld === 'dubbelAan') S.dubbelAan = el.checked;
    else if (veld === 'stem') S.stem = el.checked;
    else if (veld === 'commentaar') { S.commentaar = S.commentaar || JSON.parse(JSON.stringify(window.COMMENTAAR_STANDAARD)); S.commentaar[el.dataset.soort] = el.value.split('\n').map(z => z.trim()).filter(Boolean); }
    else if (veld === 'quizTijd') { const n = parseInt(el.value, 10); S.quizTijd = n >= 0 ? n : 15; }
    bewaar();
  }
  function nieuwLootje(teksten) {   // lege regel onderaan (of een geplakte lijst) en de cursor erin
    S.lootjes = S.lootjes.filter(l => l.tekst.trim());                // geen lege regels laten slingeren
    (teksten || ['']).forEach(tekst => S.lootjes.push({ tekst, aan: true }));
    zoekterm = ''; const z = paneel.querySelector('#zoek'); if (z) z.value = '';
    paneel.querySelector('#lijst').innerHTML = lijstHtml(); paneel.querySelectorAll('#lijst textarea').forEach(groei); vulPlaatjes(); tellers();
    const laatste = [...paneel.querySelectorAll('#lijst textarea[data-veld=tekst]')].pop();
    laatste.placeholder = 'Typ een opdracht'; laatste.focus(); laatste.scrollIntoView({ block: 'center' });
    if (teksten) bewaar();
  }
  // ---------- wizard: stap voor stap naar een nieuwe kaart (Daniel, 28 nov) ----------
  // 'Opdracht toevoegen' opent deze wizard. Stap 1 kiest de soort; daarna alleen de vragen die bij die soort horen; de laatste
  // stap laat zien hoe het in het spel klinkt. Daarna staat de kaart in de lijst en is hij daar ook nog direct te bewerken.
  const PAKTEKST = 'Pak een cadeau van de stapel en maak het open. Is de stapel op? Pak er dan een af van iemand anders.';
  const SPELTEKST = { pepernoten: 'Pepernotenjacht! {naam}, help de Sint pepernoten eten voordat de spookjes hem pakken.', pong: 'Pepernotenpong! {naam} speelt tegen {iemand}. Wie het eerst vijf punten heeft, wint.' };
  function wizard(bewerk = -1) {   // bewerk = index van een bestaande kaart; dan begint hij ingevuld bij stap 2
    if (paneel.querySelector('.wiz')) return;
    const oud = bewerk >= 0 ? S.lootjes[bewerk] : null, nieuwePlaatjes = [];
    const w = { soort: '', tekst: '', winst: '', verlies: '', opties: ['', '', '', ''], goed: 0, minispel: 'pepernoten', video: '', timer: 0, plaatje: '', codes: null };
    let stap = 0, melding = '';
    const el = document.createElement('div'); el.className = 'wiz'; paneel.append(el);
    const stappen = () => (w.soort === 'vraag' ? ['soort', 'tekst', 'antwoorden', 'winst', 'verlies'] : w.soort === 'spel' ? ['soort', 'spel']
      : w.soort === 'karaoke' ? ['soort', 'tekst', 'video'] : ['soort', 'tekst', 'winst', 'verlies']).concat(['meer', 'klaar']);
    // Wat het oplevert: twee aparte vragen, elk met kant-en-klare voorbeelden om uit te kiezen (Daniel, 28 nov: de wizard moet
    // helpen met voorbeelden; 'Gedaan? mag leeg' met losse knopjes eronder was onduidelijk). 'Iets anders' = zelf typen.
    const GEVOLG = {
      // [titel, zin, uitleg]. Winst leeg = wat bij de ronde hoort, '-' = niets (zie gevolgen() in spel.js).
      winst: [['Een cadeau, zoals bij de ronde hoort', '', ''], ['Altijd een cadeau afpakken van iemand', 'Pak een cadeau af van wie je wilt.', 'In elke ronde, ook als er nog een stapel ligt.'], ['Niets, het is voor de lol', '-', '']],
      verlies: [['Er gebeurt niets', '', ''], ['Een cadeau weggeven', '', ''], ['Een cadeau terugleggen op de stapel', 'Leg een cadeau terug op de stapel.', 'Alleen in ronde 1. Daarna is er geen stapel meer en gebeurt er niets.']],
    };
    const AAN = [['links', 'de linkerbuur'], ['rechts', 'de rechterbuur'], ['iemand', 'iemand anders']];
    const loon = i => (S.rondes[i]?.beloning || '').trim().replace(/^(gedaan|gelukt)\?\s*/i, '');   // wat de ronde zelf oplevert
    const perRonde = () => S.rondes.map((r, i) => loon(i) ? `${r.titel}: ${loon(i)}` : '').filter(Boolean);
    w.keuze = { winst: 0, verlies: 0 }; w.aan = 'links';   // voorgekozen: het cadeau van de ronde, en geen straf
    if (oud) {   // bestaande kaart: alles overnemen, ook welke voorbeeldkeuze erbij past
      w.soort = oud.vraag ? 'vraag' : oud.minispel ? 'spel' : oud.video ? 'karaoke' : 'opdracht';
      w.tekst = oud.tekst || ''; w.minispel = oud.minispel || 'pepernoten'; w.video = oud.video || ''; w.timer = oud.timer || 0; w.plaatje = oud.plaatje || '';
      if (oud.vraag) { w.opties = [0, 1, 2, 3].map(i => oud.vraag.opties?.[i] || ''); w.goed = oud.vraag.goed || 0; }
      const b = oud.vraag || oud; w.winst = (b.winst || '').trim(); w.verlies = (b.verlies || '').trim();
      const wi = GEVOLG.winst.findIndex(g => g[1] === w.winst); w.keuze.winst = wi >= 0 ? wi : 'zelf';
      const geef = w.verlies.match(/^Geef een cadeau aan \{(links|rechts|iemand)\}\.$/);
      if (geef) { w.keuze.verlies = 1; w.aan = geef[1]; }
      else { const vi = GEVOLG.verlies.findIndex((g, i) => i !== 1 && g[1] === w.verlies); w.keuze.verlies = vi >= 0 ? vi : 'zelf'; }
      w.codes = window.lootjeCodes(oud); stap = 1;
    }
    // zo ziet de kaart er nu uit, voor de schatting van de eigenschappen (lootjeCodes)
    const concept = () => ({ tekst: w.tekst, vraag: w.soort === 'vraag' ? {} : undefined, minispel: w.soort === 'spel' ? w.minispel : undefined, video: w.soort === 'karaoke' ? (w.video || ' ') : undefined });
    const MEER = [   // [veld, vraag, keuzes]: de eigenschappen die vroeger onder 'Meer' zaten, in gewone taal
      ['wie', 'Met wie?', [['solo', 'de speler alleen'], ['duo', 'met z\'n tweeën'], ['groep', 'de hele groep']]],
      ['vanaf', 'Vanaf welke ronde?', [[1, 'al in ronde 1'], [2, 'pas vanaf ronde 2']]],
      ['energie', 'Hoe druk is het?', [['rustig', 'rustig'], ['middel', 'gewoon'], ['wild', 'wild']]],
      ['loopt', 'Duurt het langer dan de beurt?', [['', 'nee'], ['beurt', 'tot de volgende beurt'], ['lang', 'tot het einde van het spel']]],
      ['groot', 'Is het een hoogtepunt?', [[false, 'nee'], [true, 'ja, niet meteen aan het begin']]],
    ];
    const vak = (id, waarde, ph, rijen, hint = '') => `<div class="naamvak"><div class="naamlaag" aria-hidden="true"></div><textarea rows="${rijen}" data-w="${id}" placeholder="${ph}"${hint ? ` data-hint="${hint}"` : ''}>${esc(naarBeeld(waarde))}</textarea><div class="klinkt"></div></div>`;
    const namen = `<div class="wiz-namen">Naam invoegen: ${naamKnoppen()}</div>`;
    const kies = (waarde, kop, uitleg) => `<button type="button" class="wiz-keuze${waarde === w.soort || (w.soort === 'spel' && waarde === w.minispel) ? ' gekozen' : ''}" data-kies="${waarde}"><b>${kop}</b><span>${uitleg}</span></button>`;
    // wat de Sint na afloop zegt, met echte namen; bij 'zoals bij de ronde hoort' per ronde
    function zegt(naam, kop) {
      const t = w[naam].trim(), zin = x => '<i>' + esc(kop + voorbeeld(naarBeeld(x))) + '</i>';
      if (naam === 'winst' && !t) return perRonde().length ? 'De Sint zegt dan wat bij de ronde hoort:<br>' + S.rondes.map((r, i) => loon(i) ? `${esc(r.titel)}: ${zin(loon(i))}` : '').filter(Boolean).join('<br>') : 'De Sint zegt hier dan niets over.';
      if (!t || t === '-') return 'De Sint zegt hier dan niets over.';
      return 'De Sint zegt dan: ' + zin(t) + (naam === 'verlies' && w.keuze.verlies === 2 ? '<br>Na ronde 1 zegt hij hier niets meer over.' : '');
    }
    function lees() {   // wat er in deze stap is ingevuld overnemen
      el.querySelectorAll('[data-w]').forEach(v => { const k = v.dataset.w; if (k.startsWith('optie')) w.opties[+k.slice(5)] = v.value; else if (k === 'goed') { if (v.checked) w.goed = +v.value; } else w[k] = v.tagName === 'TEXTAREA' ? naarOpslag(v.value) : v.value; });
    }
    function mag(naam) {   // mag je door naar de volgende stap?
      if (naam === 'soort' && !w.soort) return 'Kies eerst wat voor kaart het wordt.';
      if (naam === 'tekst' && !w.tekst.replace(/\{naam\}/g, '').replace(/[\s,]/g, '')) return w.soort === 'vraag' ? 'Typ eerst de vraag.' : 'Typ eerst wat de speler moet doen.';
      if (naam === 'antwoorden') { const vol = w.opties.map(o => o.trim()); if (vol.filter(Boolean).length < 2) return 'Vul minstens twee antwoorden in.'; if (!vol[w.goed]) return 'Kies welk antwoord goed is.'; }
      return '';
    }
    function teken() {
      const lijst = stappen(), naam = lijst[stap], laatste = stap === lijst.length - 1;
      let midden = '';
      if (naam === 'soort') midden = `<h3>Wat voor kaart wordt het?</h3><div class="wiz-keuzes">
        ${kies('opdracht', 'Een opdracht', 'Iets doen: zingen, uitbeelden, vertellen.')}${kies('vraag', 'Een quizvraag', 'Een vraag met antwoorden en een klok.')}
        ${kies('spel', 'Een spelletje', 'Pepernotenjacht of Pepernotenpong.')}${kies('karaoke', 'Karaoke', 'Een liedje zingen met een video erbij.')}</div>`;
      else if (naam === 'tekst') midden = `<h3>${w.soort === 'vraag' ? 'Wat is de vraag?' : w.soort === 'karaoke' ? 'Wat zegt de Sint bij het liedje?' : 'Wat moet de speler doen?'}</h3>
        ${vak('tekst', w.tekst, w.soort === 'vraag' ? 'Bijvoorbeeld: Hoe heet het paard van Sinterklaas?' : w.soort === 'karaoke' ? 'Bijvoorbeeld: Zing dit lied zo vals als je kunt.' : 'Bijvoorbeeld: Doe een kat na die een cadeau uitpakt.', 3, w.soort === 'opdracht' ? 'schrijf hier de opdracht' : '')}${w.soort === 'vraag' ? '' : namen}`;
      else if (naam === 'antwoorden') midden = `<h3>Welke antwoorden zijn er?</h3><p>Vul er twee tot vier in en kies welk antwoord goed is.</p><div class="wiz-opties">
        ${w.opties.map((o, i) => `<label><input type="radio" name="wizgoed" data-w="goed" value="${i}" ${w.goed === i ? 'checked' : ''}><b>${'ABCD'[i]}</b><input type="text" data-w="optie${i}" value="${esc(o)}"></label>`).join('')}</div>
        <div class="wiz-plaatje">${w.plaatje ? `<img class="plaatje-mini" data-plaatje="${w.plaatje}" alt="">` : ''}
          <button type="button" class="inst-knop stil" data-wplaatje="kies">${w.plaatje ? 'Ander plaatje' : 'Plaatje erbij (mag)'}</button>
          ${w.plaatje ? '<button type="button" class="inst-knop stil" data-wplaatje="weg">Plaatje weg</button>' : ''}<input type="file" accept="image/*" hidden data-wbestand></div>`;
      else if (naam === 'winst' || naam === 'verlies') {
        const vr = w.soort === 'vraag', zelf = w.keuze[naam] === 'zelf', kop = naam === 'winst' ? (vr ? 'Goed? ' : 'Gedaan? ') : (vr ? 'Fout? ' : 'Niet gedaan? ');
        midden = `<h3>${naam === 'winst' ? (vr ? 'Wat krijgt de speler bij een goed antwoord?' : 'Wat krijgt de speler als het gelukt is?') : (vr ? 'En bij een fout antwoord, of te laat?' : 'En als de speler het niet doet?')}</h3>
          <div class="wiz-keuzes">${GEVOLG[naam].map(([titel, zin, uitleg], i) => { const gek = w.keuze[naam] === i, ronde = naam === 'winst' && i === 0, geef = naam === 'verlies' && i === 1;
              return `<div class="wiz-keuze${gek ? ' gekozen' : ''}" role="button" tabindex="0" data-gevolg="${i}"><b>${titel}</b>${ronde ? perRonde().map(x => `<span>${esc(x)}</span>`).join('') : uitleg ? `<span>${uitleg}</span>` : ''}
                ${geef && gek ? `<span class="wiz-aan">Aan wie? ${AAN.map(([k, t]) => `<button type="button" class="${w.aan === k ? 'aan' : ''}" data-aan="${k}">${t}</button>`).join('')}</span>` : ''}</div>`; }).join('')}
            <div class="wiz-keuze${zelf ? ' gekozen' : ''}" role="button" tabindex="0" data-gevolg="zelf"><b>Iets anders</b><span>Schrijf zelf wat er gebeurt.</span></div></div>
          ${zelf ? vak(naam, w[naam] === '-' ? '' : w[naam], 'Typ hier wat er gebeurt', 2) + namen : ''}
          <div class="wiz-zegt">${zegt(naam, kop)}</div>`;
      }
      else if (naam === 'meer') {
        const c = w.codes || (w.codes = window.lootjeCodes(concept()));
        const rij = (veld, kop, opties, nu) => `<div class="wiz-rij"><span class="wiz-rij-kop">${kop}</span><span class="wiz-aan">${opties.map(([v, t]) => `<button type="button" class="${String(nu) === String(v) ? 'aan' : ''}" data-code="${veld}" data-waarde="${v}">${t}</button>`).join('')}</span></div>`;
        const klok = [[0, 'geen klok'], [30, '30 seconden'], [60, '1 minuut'], [120, '2 minuten']];
        if (w.timer && !klok.some(k => k[0] === w.timer)) klok.push([w.timer, w.timer + ' seconden']);
        midden = `<h3>Nog een paar dingen</h3><p>Dit is al ingevuld. Pas aan wat niet klopt, of klik meteen op Volgende.</p>
          ${w.soort === 'vraag' || w.soort === 'spel' ? '' : rij('timer', 'Loopt er een klok?', klok, w.timer)}
          ${MEER.map(([veld, kop, opties]) => rij(veld, kop, opties, c[veld])).join('')}`;
      }
      else if (naam === 'spel') midden = `<h3>Welk spelletje?</h3><div class="wiz-keuzes">
        ${kies('pepernoten', 'Pepernotenjacht', 'Eén speler eet pepernoten en ontwijkt de spookjes.')}${kies('pong', 'Pepernotenpong', 'Twee spelers tegen elkaar.')}</div>`;
      else if (naam === 'video') midden = `<h3>Welke video hoort erbij?</h3><p>Plak de link van een YouTube-video, liefst een karaokeversie met de tekst in beeld. Mag leeg: dan is het een gewone zangopdracht.</p>
        <input type="text" data-w="video" placeholder="https://www.youtube.com/watch?v=..." value="${esc(w.video)}">`;
      else {   // klaar: zo klinkt het
        const wk = w.soort === 'vraag' ? 'Goed? ' : 'Gedaan? ', vk = w.soort === 'vraag' ? 'Fout? ' : 'Niet gedaan? ', ja = w.soort === 'opdracht' || w.soort === 'vraag';
        const regels = [...(!ja || w.winst.trim() === '-' ? [] : w.winst.trim() ? [wk + voorbeeld(naarBeeld(w.winst))] : S.rondes.map((r, i) => loon(i) ? `${r.titel}: ${wk}${voorbeeld(naarBeeld(loon(i)))}` : '')),
          w.verlies.trim() && vk + voorbeeld(naarBeeld(w.verlies)) + (w.keuze.verlies === 2 ? ' (alleen in ronde 1)' : '')].filter(Boolean);
        midden = `<h3>Zo komt hij in het boek</h3><div class="wiz-voorbeeld"><p>${esc(voorbeeld(naarBeeld(w.tekst)))}</p>
          ${w.soort === 'vraag' ? `<ul>${w.opties.map((o, i) => o.trim() ? `<li${i === w.goed ? ' class="goed"' : ''}><b>${'ABCD'[i]}</b> ${esc(o)}${i === w.goed ? ' (goed)' : ''}</li>` : '').join('')}</ul>` : ''}
          ${w.soort === 'spel' ? `<small>Daarna start ${w.minispel === 'pong' ? 'Pepernotenpong' : 'de Pepernotenjacht'}.</small>` : ''}
          ${w.soort === 'karaoke' && w.video.trim() ? `<small>${window.youtubeUit(w.video) ? 'Daarna kan de video gestart worden.' : 'Let op: dit is geen geldige YouTube-link, de video wordt overgeslagen.'}</small>` : ''}
          ${regels.map(x => `<small>${esc(x)}</small>`).join('')}</div>`;
      }
      el.innerHTML = `<div class="wiz-vak"><div class="wiz-kop"><span>${oud ? 'Kaart bewerken' : 'Nieuwe kaart'}</span><span>stap ${stap + 1} van ${lijst.length}</span></div>${midden}
        <div class="wiz-melding">${esc(melding)}</div>
        <div class="wiz-voet"><button type="button" class="inst-knop stil" data-wiz="stop">Annuleren</button><span></span>
          ${stap ? '<button type="button" class="inst-knop stil" data-wiz="terug">Vorige</button>' : ''}
          ${naam === 'soort' || (naam === 'spel' && !oud) ? '' : `<button type="button" class="inst-knop" data-wiz="${laatste ? 'klaar' : 'verder'}">${laatste ? (oud ? 'Bewaar' : 'Zet in het boek') : 'Volgende'}</button>`}</div></div>`;
      el.querySelectorAll('img[data-plaatje]').forEach(async img => { img.src = await window.__plaatjes?.haal(img.dataset.plaatje) || ''; });
      el.querySelectorAll('textarea').forEach(groei);
      const eerste = el.querySelector('textarea, input[type=text]') || el.querySelector('button'); eerste?.focus();
      if (eerste?.tagName === 'TEXTAREA') eerste.selectionStart = eerste.selectionEnd = eerste.value.length;   // cursor achteraan, na 'De speler, '
    }
    function sluit(bewaard) {   // geannuleerd: plaatjes die alleen in deze wizard zijn gekozen weer opruimen
      nieuwePlaatjes.filter(id => !bewaard || id !== w.plaatje).forEach(id => window.__plaatjes?.weg(id));
      el.remove();
    }
    el.addEventListener('change', e => {
      if (!e.target.matches('[data-wbestand]') || !e.target.files[0]) return;
      lees();
      window.__plaatjes.bewaar(e.target.files[0]).then(id => { nieuwePlaatjes.push(id); w.plaatje = id; teken(); })
        .catch(() => { melding = 'Dit plaatje kan ik niet lezen.'; teken(); });
    });
    el.addEventListener('click', e => {
      const k = e.target.closest('[data-kies]'), knop = e.target.closest('[data-wiz]')?.dataset.wiz;
      if (e.target === el) return;   // naast het venster klikken sluit niet: per ongeluk weg is vervelender dan een extra klik
      if (k) { melding = '';
        if (stappen()[stap] === 'soort') { if (w.soort !== k.dataset.kies) w.codes = null; w.soort = k.dataset.kies; if (w.soort === 'opdracht' && !w.tekst.trim()) w.tekst = '{naam}, '; }   // een opdracht begint met de speler (Daniel, 28 nov)
        else { w.minispel = k.dataset.kies; if (!w.tekst.trim() || Object.values(SPELTEKST).includes(w.tekst)) w.tekst = SPELTEKST[w.minispel]; w.codes = null; }
        stap++; return teken(); }
      const code = e.target.closest('[data-code]'), wp = e.target.closest('[data-wplaatje]')?.dataset.wplaatje;
      if (code) { const v = code.dataset.waarde, veld = code.dataset.code;
        if (veld === 'timer') w.timer = +v; else w.codes[veld] = veld === 'vanaf' ? +v : veld === 'groot' ? v === 'true' : v;
        return teken(); }
      if (wp === 'kies') return el.querySelector('[data-wbestand]').click();
      if (wp === 'weg') { lees(); w.plaatje = ''; return teken(); }
      const aan = e.target.closest('[data-aan]'), gv = e.target.closest('[data-gevolg]');
      if (aan) { w.aan = aan.dataset.aan; w.verlies = `Geef een cadeau aan {${w.aan}}.`; return teken(); }
      if (gv) { const naam = stappen()[stap]; lees(); melding = '';
        if (gv.dataset.gevolg === 'zelf') w.keuze[naam] = 'zelf';              // de tekst van het gekozen voorbeeld blijft staan, om aan te passen
        else { w.keuze[naam] = +gv.dataset.gevolg; w[naam] = naam === 'verlies' && w.keuze[naam] === 1 ? `Geef een cadeau aan {${w.aan}}.` : GEVOLG[naam][w.keuze[naam]][1]; }
        return teken(); }
      if (!knop) return;
      if (knop === 'stop') return sluit(false);
      lees();
      if (knop === 'terug') { melding = ''; stap--; return teken(); }
      melding = mag(stappen()[stap]); if (melding) return teken();
      if (knop === 'verder') { stap++; return teken(); }
      // klaar: de kaart maken (bij bewerken over de oude heen; ster, aan/uit en andere velden blijven staan)
      const l = oud ? { ...oud } : { aan: true };
      ['vraag', 'minispel', 'video', 'winst', 'verlies', 'verliesTot', 'timer', 'plaatje'].forEach(k => delete l[k]);
      l.tekst = w.tekst.trim();
      const tot1 = w.keuze.verlies === 2 && w.verlies.trim();   // terugleggen op de stapel: alleen in ronde 1
      if (w.soort === 'vraag') { l.vraag = { opties: w.opties.map(o => o.trim()), goed: w.goed, winst: w.winst.trim(), verlies: w.verlies.trim() }; if (tot1) l.vraag.verliesTot = 1; if (w.plaatje) l.plaatje = w.plaatje; }
      else if (w.soort === 'spel') l.minispel = w.minispel;
      else { if (w.soort === 'opdracht') { if (w.winst.trim()) l.winst = w.winst.trim(); if (w.verlies.trim()) l.verlies = w.verlies.trim(); if (tot1) l.verliesTot = 1; } if (w.soort === 'karaoke' && w.video.trim()) l.video = w.video.trim(); if (w.timer) l.timer = w.timer; }
      const c = w.codes || window.lootjeCodes(concept());
      ['energie', 'wie', 'vanaf', 'loopt', 'groot'].forEach(k => { l[k] = c[k]; });
      if (oud?.plaatje && oud.plaatje !== l.plaatje) window.__plaatjes?.weg(oud.plaatje);
      if (oud) S.lootjes[bewerk] = l; else { S.lootjes = S.lootjes.filter(x => x.tekst.trim()); S.lootjes.push(l); }
      bewaar();
      const waar = oud ? bewerk : S.lootjes.length - 1;
      sluit(true); toonTab('lootjes'); wilNieuw = false;
      setTimeout(() => paneel.querySelector(`#lijst [data-lootje="${waar}"]`)?.scrollIntoView({ block: 'center' }), 80);      setTimeout(() => [...paneel.querySelectorAll('#lijst .lootje')].pop()?.scrollIntoView({ block: 'center' }), 80);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); sluit(); } if (e.key === 'Enter' && !e.shiftKey && e.target.tagName !== 'BUTTON') { e.preventDefault(); e.stopPropagation(); el.querySelector('[data-wiz=verder], [data-wiz=klaar]')?.click(); } }, true);
    teken();
  }

  function tellers() {
    const aan = S.lootjes.filter(l => l.aan).length;
    const t = paneel.querySelector('.teller'); if (t) t.textContent = `${aan} van de ${S.lootjes.length} doen mee`;
    paneel.querySelector('[data-tab="lootjes"]').textContent = `Sint zegt (${aan})`;
  }

  function klik(e) {
    const t = e.target.closest('[data-tab]'); if (t) return toonTab(t.dataset.tab);
    const doe = e.target.closest('[data-doe]')?.dataset.doe; if (!doe) return;
    const sec = e.target.closest('[data-ronde]'), lo = e.target.closest('[data-lootje]');
    if (doe === 'klaar') return sluit();
    if (doe === 'leer') {
      const k = e.target.closest('[data-knop]').dataset.knop, vak = paneel.querySelector('#knop-' + k);
      vak.innerHTML = '<span style="color:#e2bf62">Druk nu op de knop of pad...</span>';
      window.__bediening.leer().then(x => {
        S.bediening = S.bediening || {}; S.bediening[k] = { sig: x.sig, naam: x.naam };
        bewaar(); if (paneel && tab === 'bediening') toonTab('bediening');
      });
    }
    if (doe === 'midi-aan') { window.__bediening.start(); setTimeout(() => paneel && toonTab('bediening'), 800); }
        if (doe === 'wis-knop') {
      const k = e.target.closest('[data-knop]').dataset.knop;
      if (S.bediening) delete S.bediening[k]; bewaar(); toonTab('bediening');
    }
    if (doe === 'ronde-erbij') {
      S.rondes.push({ titel: `Ronde ${S.rondes.length + 1}`, naam: 'Nieuwe ronde', uitleg: '', dobbel: true,
        acties: { 1: '', 2: '', 3: '', 4: '', 5: 'lootje', 6: '' } });
      bewaar(); toonTab('rondes'); paneel.querySelector('.inst-body').scrollTop = 1e6;
    }
    if (doe === 'ronde-weg') {
      const i = +sec.dataset.ronde;
      if (!zeker(e.target.closest('[data-doe]'), 'Zeker verwijderen?')) return;
      S.rondes.splice(i, 1); bewaar(); toonTab('rondes');
    }
    if (doe === 'lootje-plus') return wizard();
    if (doe === 'bus-nieuw') {
      const titel = paneel.querySelector('#bus-titel')?.value.trim() || '', knop = e.target.closest('[data-doe]');
      knop.disabled = true;
      window.__bus.zorgVoor(titel).then(() => { busPost = []; busFout = ''; toonTab('lootjes'); melding('De link is klaar. Kopieer hem en stuur hem naar je gasten.', 3500); })
        .catch(err => { knop.disabled = false; melding(err.message === 'geen verbinding' ? 'Geen verbinding met de brievenbus. Probeer het zo nog eens.' : 'Dat lukte niet: ' + err.message, 4500); });
      return;
    }
    if (doe === 'bus-kopieer') {
      const v = paneel.querySelector('#bus-link'); v.select();
      (navigator.clipboard?.writeText(v.value) || Promise.reject()).catch(() => document.execCommand('copy'));
      melding('Link gekopieerd. Plak hem in de groepsapp.', 3000); return;
    }
    if (doe === 'bus-alles') return busVerwerk([...busPost], true);
    const brief = e.target.closest('[data-brief]');
    if (brief && doe === 'bus-erbij') return busVerwerk([busPost[+brief.dataset.brief]], true);
    if (brief && doe === 'bus-weg') { if (!zeker(e.target.closest('[data-doe]'), 'Weggooien?')) return; return busVerwerk([busPost[+brief.dataset.brief]], false); }
    if (doe === 'lief') {   // ster aan/uit; hooguit tien, anders is het geen voorrang meer
      const l = S.lootjes[+lo.dataset.lootje];
      if (!l.lief && S.lootjes.filter(x => x.lief).length >= 10) { melding('Hooguit tien lievelingsopdrachten. Haal eerst ergens een ster weg.', 4500); return; }
      if (l.lief) delete l.lief; else l.lief = true;
      bewaar(); herteken(); tellers(); return;
    }
    if (doe === 'plank') { plankOpen = !plankOpen; return toonTab('lootjes'); }
    const pr = e.target.closest('[data-plank]');
    if (pr && doe === 'terugzetten') {   // terug onderaan de lijst, meteen aan
      const [l] = S.archiefLootjes.splice(+pr.dataset.plank, 1); l.aan = true; delete l.lief; S.lootjes.push(l); bewaar(); return toonTab('lootjes');
    }
    if (pr && doe === 'plank-weg') {
      if (!zeker(e.target.closest('[data-doe]'), 'Voorgoed weg?')) return;
      const [l] = S.archiefLootjes.splice(+pr.dataset.plank, 1); if (l.plaatje) window.__plaatjes?.weg(l.plaatje); bewaar(); return toonTab('lootjes');
    }
    if (doe === 'opbergen') {
      const [l] = S.lootjes.splice(+lo.dataset.lootje, 1); delete l.lief;   // opgeborgen telt niet mee voor de tien
      if (l.tekst.trim()) S.archiefLootjes = [l, ...(S.archiefLootjes || [])];   // bovenaan de plank, dan vind je hem terug
      bewaar(); return toonTab('lootjes');
    }
    if (doe === 'codes-toon') { const i = +lo.dataset.lootje; codesOpen.has(i) ? codesOpen.delete(i) : codesOpen.add(i); herteken(i); return; }
    if (doe === 'toon-in-spel') {   // menu dicht en dit lootje meteen laten voorlezen
      const i = +lo.dataset.lootje, tekst = S.lootjes[i].tekst;
      bijSluiten = null; sluit();
      const j = S.lootjes.findIndex(l => l.tekst === tekst);   // index kan verschuiven als lege regels zijn opgeruimd
      return window.__spel?.toonLootje(j);
    }
    if (doe === 'video-toon') {   // linkveld tonen of (als het leeg is) weer verbergen
      const l = S.lootjes[+lo.dataset.lootje];
      if (l.video === undefined) l.video = ''; else if (!l.video) delete l.video;
      paneel.querySelector('#lijst').innerHTML = lijstHtml(); paneel.querySelectorAll('#lijst textarea').forEach(groei); vulPlaatjes();
      paneel.querySelector(`[data-lootje="${lo.dataset.lootje}"] input[data-veld=video]`)?.focus();
      return;
    }
    if (doe === 'video-test') {
      const l = S.lootjes[+lo.dataset.lootje], y = window.youtubeUit(l.video), proef = lo.querySelector('.video-proef');
      if (proef.firstChild) { proef.innerHTML = ''; return; }
      if (!y) { lo.querySelector('.video-status').textContent = 'geen geldige YouTube-link'; return; }
      proef.innerHTML = `<iframe src="${window.youtubeEmbed(y)}" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        <p class="inst-uitleg" style="margin:.4rem 0 0">Speelt hij hier af, dan werkt hij ook in het spel. Zie je "Video niet beschikbaar", dan staat insluiten uit: kies een andere video. Klik nog eens op Test om te stoppen.</p>`;
      return;
    }
    if (doe === 'kaart-bewerk') return wizard(+lo.dataset.lootje);   // Daniel, 28 nov: de uitklap (Meer) was onbegrijpelijk; alles via de wizard
    if (doe === 'sorteer') {   // op soort; binnen een soort blijft de volgorde zoals hij was
      if (!zeker(e.target.closest('[data-doe]'), 'Zeker? Volgorde wordt per soort')) return;
      const soort = l => l.lief ? 0 : l.vraag ? 1 : l.minispel === 'pepernoten' ? 2 : l.minispel === 'pong' ? 3 : l.video ? 4 : 5;
      S.lootjes = S.lootjes.map((l, i) => [l, i]).sort((a, b) => soort(a[0]) - soort(b[0]) || a[1] - b[1]).map(x => x[0]);
      bewaar(); herteken(); return;
    }
    if (doe === 'minispel-toon') {   // aan/uit: deze opdracht wordt Pepernotenjacht
      const i = +lo.dataset.lootje, l = S.lootjes[i];
      if (!l.minispel) { l.minispel = 'pepernoten'; delete l.vraag; } else if (l.minispel === 'pepernoten') l.minispel = 'pong'; else delete l.minispel;
      bewaar(); herteken(i); return;
    }
    if (doe === 'vraag-toon') {
      const i = +lo.dataset.lootje, l = S.lootjes[i];
      if (!l.vraag) l.vraag = { opties: ['', '', '', ''], goed: 0, winst: '', verlies: '' };
      bewaar(); herteken(i, 'input[data-veld=optie]'); return;
    }
    if (doe === 'vraag-weg') {
      const i = +lo.dataset.lootje, l = S.lootjes[i];
      if (!zeker(e.target.closest('[data-doe]'), 'Zeker? Vraag weg')) return;
      delete l.vraag; if (l.plaatje) { window.__plaatjes.weg(l.plaatje); delete l.plaatje; }
      bewaar(); herteken(i); return;
    }
    if (doe === 'plaatje-kies') { lo.querySelector('input[data-veld=plaatje]').click(); return; }
    if (doe === 'plaatje-weg') {
      const i = +lo.dataset.lootje, l = S.lootjes[i];
      window.__plaatjes.weg(l.plaatje); delete l.plaatje; bewaar(); herteken(i); return;
    }
    if (doe === 'lootje-weg') {
      const i = +lo.dataset.lootje;
      if (S.lootjes[i].tekst.trim() && !zeker(e.target.closest('[data-doe]'), 'Voorgoed weg?')) return;
      const [weg] = S.lootjes.splice(i, 1); if (weg.plaatje) window.__plaatjes?.weg(weg.plaatje); bewaar();
      paneel.querySelector('#lijst').innerHTML = lijstHtml(); paneel.querySelectorAll('#lijst textarea').forEach(groei); vulPlaatjes(); tellers();
    }
    if (doe === 'export') { exporteer(); return; }
    if (doe === 'import') paneel.querySelector('#importbestand').click();
    if (doe === 'standaard') {
      if (!zeker(e.target.closest('[data-doe]'), 'Zeker? Je wijzigingen gaan verloren')) return;
      vervang(JSON.parse(JSON.stringify(STANDAARD))); localStorage.removeItem(SLEUTEL); toonTab(tab); melding('Hersteld');
    }
  }
  async function exporteer() {   // plaatjes gaan als data-URL mee in het bestand
    const ids = S.lootjes.map(l => l.plaatje).filter(Boolean);
    const plaatjes = ids.length && window.__plaatjes ? await window.__plaatjes.alle(ids) : {};
    {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...S, plaatjes }, null, 2)], { type: 'application/json' }));
      a.download = `cadeauspel-instellingen-${new Date().toISOString().slice(0, 10)}.json`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  }
  async function importeer(bestand) {
    if (!bestand) return;
    try {
      const d = JSON.parse(await bestand.text());
      if (!Array.isArray(d.rondes) || !Array.isArray(d.lootjes)) throw 0;
      if (d.plaatjes && window.__plaatjes) await window.__plaatjes.zetAlle(d.plaatjes);
      delete d.plaatjes;
      vervang(d); bewaar(); toonTab(tab); melding('Geïmporteerd');
    } catch { alert('Dit bestand kan ik niet lezen.'); }
  }

  addEventListener('keydown', e => {
    if (paneel && e.key === 'Escape') sluit();
    if (paneel && e.key === 'Enter' && !e.shiftKey && e.target.matches?.('textarea[data-veld=actie], textarea[data-veld=beurt]')) { e.preventDefault(); e.target.blur(); }
    const rij = paneel && e.target.closest?.('[data-lootje]');
    if (rij && e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'TEXTAREA') {   // Enter = klaar; in de laatste regel: meteen een nieuwe
      e.preventDefault();
      if (e.target.dataset.veld === 'tekst' && +rij.dataset.lootje === S.lootjes.length - 1 && e.target.value.trim()) nieuwLootje(); else e.target.blur();
    }
  });
  addEventListener('paste', e => {   // een hele lijst in een lootje plakken: elke regel wordt een lootje
    if (paneel && e.key === 'Enter' && !e.shiftKey && e.target.matches?.('textarea[data-veld=actie], textarea[data-veld=beurt]')) { e.preventDefault(); e.target.blur(); }
    const rij = paneel && e.target.closest?.('[data-lootje]'); if (!rij) return;
    const regels = (e.clipboardData?.getData('text') || '').split('\n').map(r => r.trim()).filter(Boolean);
    if (regels.length < 2) return;
    e.preventDefault(); nieuwLootje(regels);
  });
  addEventListener('bediening-status', () => { if (paneel && tab === 'bediening') toonTab('bediening'); });
  window.__instellingen = { open, bewaar, get isOpen() { return !!paneel; } };
})();
