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
  window.COMMENTAAR_STANDAARD = {"karaoke": ["Microfoon erbij, {naam}. De Sint luistert mee.", "Daar gaan we. Zing maar, {naam}, en niet te zacht!", "Muziek! De Sint houdt van een goed liedje.", "Op het podium, {naam}. Het publiek wacht.", "Zingen maar. Vals mag.", "De Sint heeft zijn oordopjes klaar. Ga je gang.", "Laat maar horen wat je kan, {naam}.", "Karaoke! Het hele huis luistert mee."], "quizGoed": ["Goed zo, {naam}! Dat had de Sint niet verwacht.", "Helemaal goed. Je hebt opgelet in de klas.", "Juist! Wie deze vraag verzon, is trots op je.", "Goed! Zie je wel dat je slimmer bent dan je eruitziet.", "Correct. De Sint schrijft het op in het Grote Boek.", "Ja! Wie heeft jou dat verteld?", "Goed geantwoord, {naam}. Een pepernoot voor jou. In gedachten dan.", "Precies. Je verdient een plekje op de stoomboot.", "Bravo! Dit vertel ik straks aan mijn paard.", "Goed! En dat zonder te spieken. Toch, {naam}?"], "quizFout": ["Helaas, {naam}. Het staat toch echt in het Grote Boek.", "Nee hoor. Maar het was een mooie gok.", "Fout. De Sint zal het niet verder vertellen. Nou ja, misschien een beetje.", "Mis! Volgend jaar beter.", "Ach, {naam}. Dat was het net niet.", "Nee. Maar de Sint waardeert je zelfvertrouwen.", "Helaas. Zelfs de paarden wisten dit.", "Fout! Mijn paard hinnikt van het lachen.", "Oei. Daar moet je nog even over nadenken.", "Nee, nee, nee. Maar je zat er niet heel ver naast. Toch wel."], "timerStart": ["De tijd loopt. Vanaf nu!", "Daar gaat ie. Laat maar zien, {naam}.", "Klaar? Start!", "De klok tikt, {naam}.", "Begin maar. De Sint kijkt mee.", "Go! Zoals ze op de stoomboot zeggen.", "Tijd gaat in. Geen paniek.", "En… nu!"], "timerTien": ["Nog tien seconden!", "Opschieten, nog tien tellen!", "Bijna voorbij, {naam}!", "Laatste tien seconden!", "Tempo, tempo!", "Het zand loopt bijna door de zandloper.", "Nog even volhouden!", "Tien… de Sint telt mee."], "timerOm": ["Tijd! Pennen neer.", "Stop! De tijd is om.", "En… tijd!", "Klaar! Of je wilt of niet.", "Afgelopen. Applaus voor {naam}!", "Stop maar. Dat was het.", "De tijd is op. Wat vond de tafel ervan?", "Tijd! De Sint heeft genoeg gezien."], "jachtStart": ["Help de Sint, {naam}. En pas op voor de spookjes!", "Eet ze allemaal op. De Sint heeft honger.", "Pepernoten! Spookjes! Rennen, {naam}!", "De Sint rekent op je. Niet laten pakken.", "Ga maar. En kijk achter je.", "Jacht geopend. Smakelijk!"], "jachtWin": ["Heerlijk! De Sint zit vol. Dank je wel, {naam}.", "Gewonnen! Dat was een smakelijk potje.", "Wat een jacht! De spookjes zijn diep teleurgesteld.", "Burp. Pardon. Goed gedaan, {naam}.", "Knap gespeeld! De Sint heeft voorlopig genoeg.", "Allemaal op! Jij bent een held."], "jachtVerlies": ["Oei. De spookjes waren sneller.", "Gepakt! Arme Sint.", "Ach, {naam}. De spookjes lachen je uit.", "Daar ging de Sint. Met lege maag.", "Helaas. Die spookjes zijn ook wel heel snel.", "Gevangen. De Sint gaat met honger naar bed."], "pongStart": ["{naam} tegen {iemand}. Moge de beste staf winnen.", "Pepernotenpong! Spelen maar.", "Staven omhoog. Het gaat beginnen!", "Twee spelers, één pepernoot. Wie wint?", "{naam} en {iemand}. De Sint kijkt toe.", "Pong! Laat de pepernoot vliegen."], "pongPunt": ["Au. Die zag je niet aankomen.", "Punt!", "Mooi geslagen.", "Die pepernoot is weg.", "Raak!", "Hop, daar gaat ie.", "Oei. Te laat.", "Wat een klap!", "Netjes!", "De Sint telt mee."], "pongEinde": ["En de winnaar is… {winnaar}!", "Wat een partij. {winnaar} wint!", "{winnaar} is de koning van de pepernotenpong!", "Gelijkspel? Nee hoor. {winnaar} wint.", "Applaus voor {winnaar}!", "Spannend tot het eind. {winnaar} wint!"], "zelfLezen": ["{naam}, deze staat niet in mijn handschrift. Lees jij hem even voor?", "Hm, deze heeft iemand anders in het Grote Boek geschreven. {naam}, lees maar voor.", "{naam}, mijn bril ligt nog op de stoomboot. Lees jij deze even?", "Deze kaart hebben jullie zelf geschreven. {naam}, lees hem maar hardop voor.", "{naam}, dit is niet mijn handschrift. Wil jij hem voorlezen?", "Ah, een eigen opdracht. {naam}, jij mag hem voorlezen.", "{naam}, lees jij deze even voor? De Sint luistert mee.", "Wie heeft dit geschreven? {naam}, lees het maar voor aan de tafel."], "beurt": ["{naam} is aan de beurt."], "worp": ["Het is {getal}.", "Je gooit {getal}.", "{Getal} ogen.", "Dat is {getal}.", "{Getal}."],};   // wat de Sint zegt als je zijn mond niet ziet (26 nov)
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
      // typering (30 nov): vorm, durf, nodig, min (spelers) en bezet sturen de volgorde mee; zonder waarde een veilige schatting
      vorm: o.vorm || (o.vraag ? 'quiz' : o.minispel ? 'minispel' : o.video ? 'optreden' : o.geheim ? 'regel' : ''),
      durf: o.durf || 'middel',
      nodig: Array.isArray(o.nodig) ? o.nodig : /telefoon/i.test(t) ? ['telefoon'] : [],
      min: +o.min || (o.geheim ? 4 : 3),
      bezet: o.bezet ?? (o.geheim ? 'geheim' : ''),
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
  const normaal = d => { d.lootjes = d.lootjes.filter(l => l && /object|string/.test(typeof l)).map(l => typeof l === 'string' ? { tekst: l, aan: true } : l);
    d.lootjes.forEach(l => { if (typeof l.tekst !== 'string') l.tekst = ''; }); return d; };   // een kaart zonder tekst (vreemd importbestand) mag het menu niet laten vastlopen
  // lege regel: mag weg bij het opruimen. Een quizvraag, spelletje of karaoke zonder tekst blijft staan, anders verdwijnen de antwoorden ongemerkt
  const leeg = l => !l.tekst.trim() && !l.vraag && !l.minispel && !l.video;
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
      (o.rondes || []).forEach(r => { if (/^Gedaan\? Pak een cadeau /.test(r.beloning || '')) r.beloning = r.beloning.replace(/^Gedaan\? Pak /, 'Heb je de opdracht gedaan? Pak dan '); });   // alleen de oude standaardzinnen: een eigen tekst blijft zoals hij was
      o.versie = 7; o.bijgewerkt = true;
    }
    if ((o.versie || 1) < 8) {   // versie 8: de standaardset opdrachten voor volwassenen (Daniel, 29 nov). Eigen kaarten blijven staan;
      const al = new Set((o.lootjes || []).map(l => (typeof l === 'string' ? l : l.tekst)));   // standaardkaarten die er nog niet in staan, komen erbij
      o.lootjes = [...(o.lootjes || []), ...JSON.parse(JSON.stringify(STANDAARD.lootjes || [])).filter(l => !al.has(typeof l === 'string' ? l : l.tekst))];
      o.versie = 8; o.bijgewerkt = true;
    }
    if ((o.versie || 1) < 9) {   // versie 9 (30 nov): Daniels keuze uit de 1000 erbij, typering op de standaardkaarten, geen Pieten in het commentaar
      const std = new Map((STANDAARD.lootjes || []).map(l => [l.tekst, l]));
      (o.lootjes || []).forEach(l => { const s = l && std.get(l.tekst); if (s) ['vorm', 'tafel', 'durf', 'nodig', 'min', 'bezet', 'geheim'].forEach(k => { if (s[k] !== undefined && l[k] === undefined) l[k] = JSON.parse(JSON.stringify(s[k])); }); });
      const al = new Set((o.lootjes || []).map(l => (typeof l === 'string' ? l : l.tekst)));
      o.lootjes = [...(o.lootjes || []), ...JSON.parse(JSON.stringify(STANDAARD.lootjes || [])).filter(l => !al.has(typeof l === 'string' ? l : l.tekst))];
      const PIET = { 'Karaoke! De Pieten dansen al.': 'Karaoke! Het hele huis luistert mee.', 'Juist! De Piet die dit verzon, is trots op je.': 'Juist! Wie deze vraag verzon, is trots op je.',
        'Bravo! Dit ga ik aan de Pieten vertellen.': 'Bravo! Dit vertel ik straks aan mijn paard.', 'Fout! De Pieten liggen dubbel.': 'Fout! Mijn paard hinnikt van het lachen.', 'Go! Zoals de Pieten zeggen.': 'Go! Zoals ze op de stoomboot zeggen.' };
      Object.values(o.commentaar || {}).forEach(lijst => Array.isArray(lijst) && lijst.forEach((z, i) => { if (PIET[z]) lijst[i] = PIET[z]; }));
      o.versie = 9; o.bijgewerkt = true;
    }
    // rondes liggen vast (Daniel, 1 dec): stenen, worpen en beloningen altijd zoals in het thema; het tabblad Rondes is weg
    o.rondes = JSON.parse(JSON.stringify(STANDAARD.rondes));
    if ((o.versie || 1) < 10) {   // versie 10 (1 dec): standaardteksten aangepast ({naam} vooraan). Oude tekst -> nieuwe, aan/uit blijft; dan ontbrekende erbij
      const nieuw = STANDAARD.vervangen || {};
      (o.lootjes || []).forEach(l => { if (l && nieuw[l.tekst]) l.tekst = nieuw[l.tekst]; });
      const al = new Set((o.lootjes || []).map(l => (typeof l === 'string' ? l : l.tekst)));
      o.lootjes = [...(o.lootjes || []), ...JSON.parse(JSON.stringify(STANDAARD.lootjes || [])).filter(l => !al.has(typeof l === 'string' ? l : l.tekst))];
      o.versie = 10; o.bijgewerkt = true;
    }
    if ((o.versie || 1) < 11) {   // versie 11 (1 dec): oude Even niet kijken-kaarten (gedeelde openingszin van vóór versie 10) weg; zelf maken kan niemand zo'n kaart
      const std = new Set((STANDAARD.lootjes || []).map(l => l.tekst));
      o.lootjes = (o.lootjes || []).filter(l => !(l && l.geheim && !std.has(l.tekst)));
      o.versie = 11; o.bijgewerkt = true;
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
    bewaarTimer = setTimeout(() => { try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); melding('Bewaard'); } catch { melding('Bewaren lukt niet in deze browser', 4000); } }, 300);   // opslag vol of geblokkeerd: dat moet de spelleider weten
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
  .inst .inst-knop.zeker { background: #a3161b; color: #fff; border-color: #a3161b; }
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
  .inst .wiz-aan { display: flex; flex-wrap: wrap; align-items: center; gap: .45rem; margin-top: .5rem; }
  .inst .wiz-aan button { font: inherit; color: #f3e6c8; background: rgba(0,0,0,.35); border: 1px solid rgba(226,191,98,.4); padding: .3rem .7rem; cursor: pointer; }
  .inst .wiz-aan button.aan { background: #e2bf62; color: #2a1408; border-color: #e2bf62; }
  .inst .wiz-sec { display: inline-flex; align-items: center; gap: .4rem; opacity: .85; }
  .inst .wiz-sec input { width: 5.5rem; padding: .3rem .5rem; font: inherit; color: #f3e6c8; background: rgba(0,0,0,.35); border: 1px solid rgba(226,191,98,.4); }
  .inst .wiz-sec.aan { opacity: 1; } .inst .wiz-sec.aan input { border-color: #e2bf62; box-shadow: 0 0 0 1px #e2bf62; }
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
     Nummer, vinkje, soort en de knoppen bovenin; de tekst in een vak van vaste hoogte; onderin wat afwijkt bij winst en verlies. Aanpassen gaat via Bewerken (de wizard). */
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
  .inst #lijst .lootje:not(.open) > :not(.nr):not(input):not(.kaart-kop):not(.naamvak):not(.gevolg-rij):not(.naamknoppen) { display: none; }
  /* namen in een opdracht: gouden streep onder het woord (laag achter het tekstvak, zelfde letter en marge) */
  .inst .naamvak { position: relative; flex: 1; min-width: 0; }
  .inst .naamvak .naamlaag { position: absolute; left: 0; right: 0; top: 0; padding: .4rem .55rem; border: 1px solid transparent; font: inherit; font-size: 1rem; line-height: 1.4;
    white-space: pre-wrap; overflow-wrap: break-word; color: transparent; pointer-events: none; }
  .inst .naamvak .naamlaag .hint { color: rgba(243,230,200,.38); font-style: italic; }   /* lichte aanwijzing achter 'De speler' */
  .inst .naamvak .naamlaag mark { color: transparent; background: rgba(226,191,98,.2); box-shadow: 0 2px 0 #e2bf62; }
  .inst .naamvak textarea { position: relative; display: block; }
  .inst .naamvak .klinkt { font-size: .85rem; font-style: italic; color: rgba(243,230,200,.6); padding: .15rem .55rem 0; display: none; }
  .inst .naamvak:focus-within .klinkt:not(:empty) { display: block; }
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
  .inst .gevolg-rij span { flex: none; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: rgba(226,191,98,.75); }
  .inst .lootje.uit .gevolg-rij { opacity: .4; }
  .inst .plaatje-mini { height: 4.2rem; width: auto; border: 1px solid rgba(226,191,98,.35); }
  .inst .zoek { display: flex; gap: 1rem; align-items: center; margin: 1.4rem 0 .6rem; }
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
          <button data-tab="spel">Het spel</button>
          <button data-tab="uitleg">Hoe werkt het?</button>
          <button data-tab="lootjes">Sint zegt</button>
          <button data-tab="bediening">Telefoon</button>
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
    dispatchEvent(new CustomEvent('inst-open', { detail: { paneel } }));   // boekvorm (boek.js) haakt hier in
    toonTab(tab);
  }
  function sluit() {
    if (!paneel) return;
    S.lootjes = S.lootjes.filter(l => !leeg(l));
    clearTimeout(bewaarTimer); try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch {}
    const p = paneel; paneel = null; p.classList.remove('open'); setTimeout(() => p.remove(), 350);
    bijSluiten?.();
  }

  function toonTab(t) {
    if (t === 'rondes') t = 'lootjes';   // tabblad Rondes bestaat niet meer (1 dec)
    tab = t;
    paneel.querySelectorAll('.inst-tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
    paneel.querySelector('[data-tab="lootjes"]').textContent = `Sint zegt (${S.lootjes.filter(l => l.aan).length})`;
    const body = paneel.querySelector('.smal');
    const spTab = paneel.querySelector('[data-tab="spel"]'); if (spTab) spTab.style.display = window.__regieInfo?.() ? '' : 'none';   // alleen tijdens een spel
    body.innerHTML = t === 'spel' ? htmlSpel() : t === 'uitleg' ? htmlUitleg() : t === 'rondes' ? htmlRondes() : t === 'lootjes' ? htmlLootjes() : t === 'bediening' ? htmlBediening() : t === 'muziek' ? htmlMuziek() : htmlAlgemeen();
    if (t === 'bediening') window.__afstand?.vulIn(body.querySelector('.inst-afstand'));
    dispatchEvent(new CustomEvent('inst-getekend', { detail: { paneel, tab: t } }));   // boekvorm: bladzijden opnieuw tellen
    body.querySelectorAll('textarea').forEach(groei);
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

  const HULP = `Namen in de acties en de beloning: <code>{naam}</code>, <code>{links}</code>, <code>{rechts}</code> en <code>{iemand}</code>. Alles wordt meteen bewaard.`;

  function htmlRondes() {
    return `<p class="inst-uitleg">${HULP}</p>` + S.rondes.map((r, i) => `
      <section data-ronde="${i}">
        <h2><span>Ronde ${i + 1}</span>${S.rondes.length > 1 ? `<button class="meer gevaar-link" data-doe="ronde-weg">Ronde verwijderen</button>` : ''}</h2>
        <div class="rij2">
          <label class="veld"><span>Titel</span><input type="text" data-veld="titel" value="${esc(r.titel)}"></label>
          <label class="veld"><span>Naam van de ronde</span><input type="text" data-veld="naam" value="${esc(r.naam)}"></label>
        </div>
        <label class="veld"><span>Uitleg op het scherm</span><textarea data-veld="uitleg">${esc(r.uitleg)}</textarea></label>
        ${r.dobbel ? `<label class="veld"><span>Beloning na een opdracht</span><input type="text" data-veld="beloning" value="${esc(r.beloning || '')}" placeholder="bv. Gedaan? Pak een cadeau van de stapel."></label>` : ''}
        <div class="rij3">
          <div><label class="vlag"><input type="checkbox" data-veld="dobbel" ${r.dobbel ? 'checked' : ''}> Met dobbelsteen</label>
          ${r.dobbel && r.stenen === 2 ? `<label class="vlag"><input type="checkbox" data-veld="dubbel" ${r.dubbel ? 'checked' : ''}> Dubbel gegooid: nog een keer</label>` : ''}</div>
          ${r.dobbel ? `<label class="veld"><span>Aantal dobbelstenen</span><select data-veld="stenen">
            <option value="1" ${r.stenen === 2 ? '' : 'selected'}>1 steen: 6 uitkomsten</option>
            <option value="2" ${r.stenen === 2 ? 'selected' : ''}>2 stenen: 11 uitkomsten (2 t/m 12)</option></select></label>` : '<span></span>'}
          <div><label class="veld"><span>Klok in minuten</span><input type="number" min="0" max="240" data-veld="timerMinuten" value="${r.timerMinuten || ''}"></label>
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

  let zoekterm = '', sintZien = false;
  // ---------- de kaarten van de Sint zijn een verrassing (Daniel, 30 nov) ----------
  // Standaardkaarten (zelfde tekst als in thema/sint.js) staan niet in de lijst: ook de spelleider wordt verrast. Alleen soorten
  // aan/uit (quiz, telefoon, Even niet kijken). Eigen kaarten en kaarten van gasten blijven gewoon zichtbaar en aanpasbaar.
  const STD_TEKST = new Set((STANDAARD.lootjes || []).map(l => l.tekst));
  const vanSint = l => STD_TEKST.has(l.tekst);
  window.__isStandaard = vanSint;   // spel.js: eigen kaarten krijgen voorrang (1 dec)
  const SINT_SOORT = { quiz: ['Quizvragen', l => !!l.vraag], telefoon: ['Met de telefoon', l => (l.nodig || []).includes('telefoon')], kijken: ['Even niet kijken', l => !!l.geheim] };
  function sintHtml() {
    const std = S.lootjes.filter(vanSint); if (!std.length) return '';
    const vragen = std.filter(l => l.vraag).length;
    const soort = Object.entries(SINT_SOORT).map(([k, [naam, past]]) => { const deze = std.filter(past); if (!deze.length) return '';
      const aan = deze.some(l => l.aan); return `<label class="sint-soort"><input type="checkbox" data-sint-soort="${k}" ${aan ? 'checked' : ''}> ${naam}</label>`; }).join('');
    return `<section class="sint-verrassing"><div class="bus-kop"><b>De kaarten van de Sint</b><span>${std.length - vragen} opdrachten en ${vragen} quizvragen. Je ziet ze niet: ze zijn ook voor jou een verrassing.</span></div>
      <div class="sint-soorten">${soort}</div>
      <button type="button" class="inst-knop stil" data-doe="sint-zien">${sintZien ? 'Verberg ze weer' : 'Toch bekijken'}</button></section>`;
  }
  function htmlLootjes() {
    const eigen = S.lootjes.filter(l => sintZien || !vanSint(l)), aan = eigen.filter(l => l.aan).length;
    // Rustig houden (Daniel, 28 nov: ingewikkeld en onoverzichtelijk): één zin uitleg; zoeken en sorteren verschijnen pas bij
    // tien of meer opdrachten; namen invoegen staat op de kaart waar je in typt; toevoegen is een kaart in het raster.
    return `${sintHtml()}<p class="inst-uitleg">${sintZien ? 'Alles wat de Sint uit dit boek kan voorlezen.' : 'Je eigen opdrachten. Die leest de Sint ook voor.'}</p>
      <div class="zoek${eigen.length < 10 ? ' weinig' : ''}"><input type="text" id="zoek" placeholder="Zoeken" value="${esc(zoekterm)}"><span class="teller">${aan} van de ${eigen.length} doen mee</span>
        <button class="inst-knop stil" data-doe="sorteer" title="Volgorde in deze lijst: lievelingsopdrachten, vragen, spelletjes, gewone opdrachten. Daarna kun je nog slepen.">Sorteer op soort</button></div>
      <div id="lijst">${lijstHtml()}</div>${plankHtml()}${busHtml()}`;   // gasten achteraan: zelden nodig (Daniel, kritische ronde 29 nov)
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
    const tekst = p => p.soort === 'vraag' ? `${esc(p.tekst)} <span style="opacity:.65">(${p.opties.map((o, j) => j === p.goed ? '<u>' + esc(o) + '</u>' : esc(o)).join(', ')})</span>` : esc(voorbeeld(briefNaarLootje(p).tekst));
    return `<p class="inst-uitleg">Nieuw in de brievenbus: ${busPost.length}. Lees ze en kies wat erbij komt.</p>` +
      busPost.map((p, i) => `<div class="bus-brief" data-brief="${i}"><span class="soort">${p.soort === 'vraag' ? 'Quizvraag' : 'Opdracht'}${p.van ? '<br>van ' + esc(p.van) : ''}</span>
        <span class="bus-tekst">${tekst(p)}<span class="bus-gevolg">${samenvatting(briefNaarLootje(p))}</span></span>
        <button type="button" class="meer" data-doe="bus-erbij">Erbij</button><button type="button" class="meer" data-doe="bus-weg" title="Weggooien">&#10005;</button></div>`).join('') +
      (busPost.length > 1 ? `<div class="knoprij"><button type="button" class="inst-knop stil" data-doe="bus-alles">Alles erbij</button></div>` : '');
  }
  async function laadBus() {
    const bus = window.__bus?.mijn(); if (!bus) return;
    try {
      const post = (await window.__bus.lees(bus.code, bus.sleutel)).post || [];
      // Staat al als kaart in het spel (het wissen online lukte toen niet, en na herladen is busKlaar leeg): niet nog eens aanbieden, wel opnieuw wissen
      const al = new Set([...S.lootjes, ...(S.archiefLootjes || [])].map(l => l.brief).filter(Boolean)), dubbel = post.filter(p => al.has(p.id)).map(p => p.id);
      if (dubbel.length) window.__bus.weg(bus.code, bus.sleutel, dubbel).catch(() => {});
      busPost = post.filter(p => !busKlaar.has(p.id) && !al.has(p.id)); busFout = '';
    }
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
    const l = { aan: true, brief: p.id };   // brief: het nummer van de inzending, zodat hij na herladen niet nog eens binnenkomt (laadBus)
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
    if (erbij) { S.lootjes = S.lootjes.filter(x => !leeg(x)); welke.forEach(p => S.lootjes.push(briefNaarLootje(p))); }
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
  function lijstHtml() {
    const z = zoekterm.toLowerCase();
    let nr = 0;   // nummer onder de zichtbare kaarten (de verborgen kaarten van de Sint tellen niet mee)
    return S.lootjes.map((l, i) => (sintZien || !vanSint(l)) && (!z || l.tekst.toLowerCase().includes(z)) ? `
      <div class="lootje ${l.aan ? '' : 'uit'} ${l.lief ? 'lief' : ''}" data-lootje="${i}">
        <div class="nr" title="${zoekterm ? 'Wis de zoekterm om te slepen' : 'Sleep om de lijst te ordenen. De volgorde in het spel staat daar los van.'}">${++nr}</div>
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
    // alleen wat afwijkt van de standaard (Daniel, kritische ronde 29 nov: 'het cadeau van de ronde / er gebeurt niets' onder elke opdracht was ruis)
    if (l.minispel) return '';
    const v = l.vraag, b = v || l, wi = (b.winst || '').trim(), ve = (b.verlies || '').trim();
    const wz = wi === '-' ? 'niets' : wi ? voorbeeld(naarBeeld(wi)) : '';
    const vz = ve ? voorbeeld(naarBeeld(ve)) + (b.verliesTot ? ' (alleen in ronde 1)' : '') : '';
    return (wz ? `<span><b>${v ? 'Goed?' : 'Gedaan?'}</b> ${esc(wz)}</span>` : '') + (vz ? `<span><b>${v ? 'Fout?' : 'Niet gedaan?'}</b> ${esc(vz)}</span>` : '');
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
  function herteken() {   // de lijst met kaarten opnieuw tekenen
    paneel.querySelector('#lijst').innerHTML = lijstHtml(); paneel.querySelectorAll('#lijst textarea').forEach(groei);
  }

  // ---------- telefoon als afstandsbediening (Daniel, 29 nov) ----------
  // Hier stond eerst het instellen van MIDI-pads en losse knoppen (alleen nodig voor Daniels eigen pad). Nu: koppelen met de
  // telefoon, duidelijk op één plek. Het vak zelf (QR, link, status) komt uit afstand.js en werkt zichzelf bij.
  function htmlBediening() {
    return `<p class="inst-uitleg">Met een telefoon als afstandsbediening hoeft niemand naar de computer: de telefoon gaat rond als een dobbelsteen. Vasthouden om te schudden, loslaten om te gooien. Zonder telefoon: spatie om te gooien, Enter voor Volgende.</p>
      <section>
        <h2><span>Telefoon koppelen</span></h2>
        <div class="afstand-vak inst-afstand"></div>
      </section>
      <section>
        <h2><span>Lukt het niet?</span></h2>
        <p class="inst-uitleg">Valt de verbinding weg, dan probeert de telefoon het zelf opnieuw en staat er een knop Opnieuw verbinden. Blijft het mis, scan dan de code hierboven nog een keer. Nog steeds niet? Maak een nieuwe code: de oude link werkt dan niet meer, scan daarna de nieuwe.</p>
        <div class="knoprij"><button class="inst-knop stil" data-doe="nieuwe-code">Nieuwe code maken</button></div>
      </section>`;
  }

  // ---------- het spel: wat eerst in het menu bovenin stond (Daniel, 29 nov: niets digitaals meer op het scherm) ----------
  function htmlSpel() {
    const i = window.__regieInfo?.(); if (!i) return '<p class="inst-uitleg">Er loopt nog geen spel.</p>';
    return `<section class="spel-hoofdstuk">
      <h2>${esc(i.titel)}</h2>
      <p><button class="tekst-link" data-regie="volgendeRonde">${esc(i.volgende)}</button></p>
      <h2>Muziek</h2>
      <p><button class="tekst-link" data-regie="muziek">${i.muziekAan ? 'Muziek uit' : 'Muziek aan'}</button></p>
      <label class="veld spel-volume"><span>Hoe hard</span><input type="range" min="0" max="100" value="${i.niveau}" data-regie-vol></label>
      <h2>Telefoon en uitleg</h2>
      <p><button class="tekst-link" data-tab="bediening">Telefoon koppelen</button> &nbsp; <button class="tekst-link" data-tab="uitleg">Hoe werkt het?</button></p>
    </section>`;
  }
  addEventListener('input', e => { if (e.target.matches?.('[data-regie-vol]') && window.__muziek) window.__muziek.niveau = +e.target.value; }, true);

  // ---------- uitleg: de handleiding als hoofdstuk in het boek (Daniel, 29 nov: echt alles moet in het boek) ----------
  // Leest ../handleiding.html (dezelfde tekst als de losse pagina) en zet de inhoud zonder kop, sierlijn en knoppen in het boek.
  function htmlUitleg() {
    fetch('../handleiding.html').then(r => r.text()).then(t => {
      const d = new DOMParser().parseFromString(t, 'text/html'), blad = d.querySelector('.blad'); if (!blad || !paneel || tab !== 'uitleg') return;
      blad.querySelectorAll('.kop, .sier, .start-telefoon, script, style').forEach(e => e.remove());
      const v = paneel.querySelector('.uitleg-boek'); if (!v) return;
      // de links gaan uit van de hoofdmap van de site, niet van spel/ (anders bestaat de pagina niet); in een nieuw tabblad, zodat het spel blijft staan
      blad.querySelectorAll('a[href]').forEach(a => { a.href = new URL(a.getAttribute('href'), new URL('../', location.href)); a.target = '_blank'; a.rel = 'noopener'; });
      v.innerHTML = blad.innerHTML;
      dispatchEvent(new CustomEvent('inst-getekend', { detail: { paneel, tab: 'uitleg' } }));
    }).catch(() => {});
    return '<div class="uitleg-boek"><p class="inst-uitleg">Even bladeren&hellip;</p></div>';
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
        <label class="veld"><span>Bedenktijd bij een quizvraag, in seconden (0 = geen klok)</span><input type="number" min="0" max="120" data-veld="quizTijd" value="${S.quizTijd ?? 15}"></label>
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
    if (el.id === 'zoek') { zoekterm = el.value; herteken(); return; }
    if (el.id === 'importbestand' && e.type === 'change') return importeer(el.files[0]);
    if (el.dataset.sintSoort && e.type === 'change') {   // een soort kaarten van de Sint aan of uit, zonder ze te laten zien
      const past = SINT_SOORT[el.dataset.sintSoort][1]; S.lootjes.filter(l => vanSint(l) && past(l)).forEach(l => { l.aan = el.checked; }); bewaar(); return;
    }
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
        // van twee stenen naar één vervallen de acties bij 8 t/m 12: dan eerst vragen. De keuzelijst springt terug en er komt een knop naast
        if (+el.value === 2 || ![8, 9, 10, 11, 12].some(o => r.acties?.[o])) return zetStenen(r, +el.value);
        el.value = 2;
        if (!sec.querySelector('[data-doe=stenen-een]')) el.insertAdjacentHTML('afterend', '<button type="button" class="inst-knop gevaar" data-doe="stenen-een">Naar 1 steen: worp 8 t/m 12 vervalt</button>');
        return;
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
      if (veld === 'aan') { l.aan = el.checked; lo.classList.toggle('uit', !l.aan); tellers(); }
      else l.tekst = naarOpslag(el.value);
    } else if (veld === 'slot') S.slot = el.value;
    else if (veld === 'dubbelAan') S.dubbelAan = el.checked;
    else if (veld === 'quizTijd') { const n = parseInt(el.value, 10); S.quizTijd = n >= 0 ? n : 15; }
    bewaar();
  }
  function zetStenen(r, n) {   // de bestaande teksten schuiven mee: 1-6 wordt 2-7 (en terug); de rest blijft leeg om in te vullen
    const oud = r.acties || {}, schuif = n === 2 ? 1 : -1; r.stenen = n; r.acties = {};
    ogenVan(r).forEach(o => r.acties[o] = oud[o - schuif] ?? '');
    delete r.kort;   // de korte namen hoorden bij de oude nummers; de worplijst leidt ze weer af uit de acties (korteActie)
    bewaar(); toonTab('rondes');
  }
  function nieuwLootje(teksten) {   // lege regel onderaan (of een geplakte lijst) en de cursor erin
    S.lootjes = S.lootjes.filter(l => !leeg(l));                // geen lege regels laten slingeren
    (teksten || ['']).forEach(tekst => S.lootjes.push({ tekst, aan: true }));
    zoekterm = ''; const z = paneel.querySelector('#zoek'); if (z) z.value = '';
    herteken(); tellers();
    const laatste = [...paneel.querySelectorAll('#lijst textarea[data-veld=tekst]')].pop();
    laatste.placeholder = 'Typ een opdracht'; laatste.focus(); laatste.scrollIntoView({ block: 'center' });
    if (teksten) bewaar();
  }
  // ---------- wizard: stap voor stap naar een nieuwe kaart (Daniel, 28 nov) ----------
  // 'Opdracht toevoegen' opent deze wizard. Stap 1 kiest de soort; daarna alleen de vragen die bij die soort horen; de laatste
  // stap laat zien hoe het in het spel klinkt. Daarna staat de kaart in de lijst en is hij daar ook nog direct te bewerken.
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
    const loon = i => (S.rondes[i]?.beloning || '').trim().replace(/^(heb je de opdracht gedaan|gedaan|gelukt)\?\s*/i, '').replace(/^(\S+) dan /i, '$1 ');   // wat de ronde zelf oplevert, zonder de aanhef (zelfde regel als rondeLoon in spel.js)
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
      ['loopt', 'Duurt het langer dan de beurt?', [['', 'nee'], ['beurt', 'tot de volgende beurt']]],   // 'tot het einde van het spel' biedt het venster niet meer aan (Daniel, 29 nov)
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
      if (naam === 'antwoorden') { const vol = w.opties.map(o => o.trim()); if (vol.filter(Boolean).length < 2) return 'Vul minstens twee antwoorden in.';
        if (new Set(vol.filter(Boolean).map(o => o.toLowerCase())).size < vol.filter(Boolean).length) return 'Twee antwoorden zijn hetzelfde.';
        if (!vol[w.goed]) return 'Kies welk antwoord goed is.'; }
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
        // zelf het aantal seconden kiezen (Daniel, 29 nov): het vak staat achter de vaste keuzes en kleurt mee als het gebruikt wordt
        const eigen = w.timer && !klok.some(k => k[0] === w.timer);
        const klokRij = rij('timer', 'Loopt er een klok?', klok, w.timer).replace(/<\/span><\/div>$/,
          `<label class="wiz-sec${eigen ? ' aan' : ''}">of <input type="number" min="5" max="900" step="5" inputmode="numeric" data-wtimer value="${eigen ? w.timer : ''}" placeholder="aantal"> seconden</label></span></div>`);
        midden = `<h3>Nog een paar dingen</h3><p>Dit is al ingevuld. Pas aan wat niet klopt, of klik meteen op Volgende.</p>
          ${w.soort === 'vraag' || w.soort === 'spel' ? '' : klokRij}
          ${MEER.map(([veld, kop, opties]) => rij(veld, kop, veld === 'loopt' && c.loopt === 'lang' ? [...opties, ['lang', 'nog langer (zoals tien minuten)']] : opties, c[veld])).join('')}`;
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
    el.addEventListener('input', e => {   // eigen aantal seconden voor de klok
      const v = e.target.closest('[data-wtimer]'); if (!v) return;
      const n = Math.min(900, Math.max(0, parseInt(v.value, 10) || 0)); w.timer = n;
      el.querySelectorAll('[data-code="timer"]').forEach(b => b.classList.toggle('aan', !n ? b.dataset.waarde === '0' : +b.dataset.waarde === n));
      v.closest('.wiz-sec').classList.toggle('aan', n > 0 && ![30, 60, 120].includes(n));
    });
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
      if (oud) ['vorm', 'tafel', 'durf', 'nodig', 'min', 'bezet', 'geheim'].forEach(k => { if (oud[k] !== undefined) l[k] = oud[k]; });   // typering blijft bij bewerken
      if (oud?.vraag?.toelichting && l.vraag) l.vraag.toelichting = oud.vraag.toelichting;
      if (oud?.plaatje && oud.plaatje !== l.plaatje) window.__plaatjes?.weg(oud.plaatje);
      if (oud) S.lootjes[bewerk] = l; else { S.lootjes = S.lootjes.filter(x => !leeg(x)); S.lootjes.push(l); }
      bewaar();
      const waar = oud ? bewerk : S.lootjes.length - 1;
      sluit(true); toonTab('lootjes'); wilNieuw = false;
      setTimeout(() => paneel.querySelector(`#lijst [data-lootje="${waar}"]`)?.scrollIntoView({ block: 'center' }), 80);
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
    const rg = e.target.closest('[data-regie]')?.dataset.regie;   // hoofdstuk 'Het spel'
    if (rg === 'volgendeRonde') { sluit(); setTimeout(() => window.__regieDoe?.('volgendeRonde'), 60); return; }
    if (rg) { window.__regieDoe?.(rg); return toonTab('spel'); }
    const doe = e.target.closest('[data-doe]')?.dataset.doe; if (!doe) return;
    const sec = e.target.closest('[data-ronde]'), lo = e.target.closest('[data-lootje]');
    if (doe === 'klaar') return sluit();
    if (doe === 'nieuwe-code') { if (zeker(e.target.closest('[data-doe]'), 'Zeker? De telefoon moet opnieuw scannen')) window.__afstand?.nieuweCode(); return; }
    if (doe === 'stenen-een') { if (zeker(e.target.closest('[data-doe]'))) zetStenen(S.rondes[+sec.dataset.ronde], 1); return; }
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
      if (!leeg(l)) S.archiefLootjes = [l, ...(S.archiefLootjes || [])];   // bovenaan de plank, dan vind je hem terug
      bewaar(); return toonTab('lootjes');
    }
    if (doe === 'toon-in-spel') {   // menu dicht en dit lootje meteen laten voorlezen
      const i = +lo.dataset.lootje, tekst = S.lootjes[i].tekst;
      bijSluiten = null; sluit();
      const j = S.lootjes.findIndex(l => l.tekst === tekst);   // index kan verschuiven als lege regels zijn opgeruimd
      return window.__spel?.toonLootje(j);
    }
    if (doe === 'kaart-bewerk') return wizard(+lo.dataset.lootje);   // Daniel, 28 nov: de uitklap (Meer) was onbegrijpelijk; alles via de wizard
    if (doe === 'sint-zien') {
      if (!sintZien && !zeker(e.target.closest('[data-doe]'), 'Zeker? Dan is de verrassing weg')) return;
      sintZien = !sintZien; return toonTab('lootjes');
    }
    if (doe === 'sorteer') {   // op soort; binnen een soort blijft de volgorde zoals hij was
      if (!zeker(e.target.closest('[data-doe]'), 'Zeker? Volgorde wordt per soort')) return;
      const soort = l => l.lief ? 0 : l.vraag ? 1 : l.minispel === 'pepernoten' ? 2 : l.minispel === 'pong' ? 3 : l.video ? 4 : 5;
      S.lootjes = S.lootjes.map((l, i) => [l, i]).sort((a, b) => soort(a[0]) - soort(b[0]) || a[1] - b[1]).map(x => x[0]);
      bewaar(); herteken(); return;
    }
    if (doe === 'lootje-weg') {
      const i = +lo.dataset.lootje;
      if (!leeg(S.lootjes[i]) && !zeker(e.target.closest('[data-doe]'), 'Voorgoed weg?')) return;
      const [weg] = S.lootjes.splice(i, 1); if (weg.plaatje) window.__plaatjes?.weg(weg.plaatje); bewaar();
      herteken(); tellers();
    }
    if (doe === 'export') { exporteer(); return; }
    if (doe === 'import') { if (zeker(e.target.closest('[data-doe]'), 'Zeker? Dit vervangt alles')) paneel.querySelector('#importbestand').click(); return; }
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
      const o = werkBij(normaal(d)); delete o.bijgewerkt;   // zelfde bijwerkstap als bij het laden: een ouder bestand krijgt wat er sindsdien bij kwam
      vervang(o); bewaar(); toonTab(tab); melding('Geïmporteerd');
    } catch { melding('Dit bestand kan ik niet lezen.', 4000); }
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
  window.__instellingen = { open, bewaar, get isOpen() { return !!paneel; } };
})();
