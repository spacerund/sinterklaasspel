// =====================================================================
//  THEMA SINT (Nederlands) — rondes, acties en opdrachten van de publieke versie.
//
//  Regels voor deze teksten (lessen van 26 nov 2026, zie docs/lessen-2026.md):
//    - Nooit een vaste naam in een opdracht. Alleen deze invulwoorden:
//        {naam}    de speler die aan de beurt is
//        {links}   de speler links (die is hierna aan de beurt)
//        {rechts}  de speler rechts (die was hiervoor aan de beurt)
//        {iemand}  een willekeurige andere speler, door de Sint aangewezen
//    - Elke keer dat iemand een cadeau PAKT, staat erbij wat er met uitpakken gebeurt
//      (van de stapel = openmaken; afpakken van iemand = het is al open).
//    - Standaardopdrachten zijn geschikt voor gezinnen. Een apart volwassenenpakket is voorlopig
//      geschrapt (Daniel, 28 nov): het veld pakket wordt niet meer gebruikt.
//
//  Acties: 'lootje' = de Sint leest een opdracht voor; 'lootje-samen' = voor twee spelers;
//  'vraag' = een quizvraag; 'pong' = Pepernotenpong; 'omkeren' en 'overslaan' spreken voor zich.
// =====================================================================
(() => {
  // van de stapel zolang die er is (ronde 1), daarna van elkaar
  const PAK = 'Pak een cadeau van de stapel en maak het open. Is de stapel op? Pak er dan een af van iemand anders.';
  const vraag = (tekst, opties, goed, toelichting = '') => ({ tekst, aan: true, vraag: { opties, goed, winst: PAK, verlies: '', ...(toelichting ? { toelichting } : {}) } });

  window.SPEL = {
    thema: 'sint',
    versie: 9,
    stem: false,        // de stem van de Sint zit nog niet in de publieke versie (keuze volgt)
    volwassen: false,   // volwassenenpakket: voorlopig geschrapt, wordt niet gebruikt
    jokers: false,      // joker geschrapt (Daniel, 28 nov); wordt niet meer gebruikt
    quizTijd: 15,
    rondes: [
      {
        titel: 'Ronde 1',
        naam: 'Cadeautjes verdelen',
        beloning: 'Heb je de opdracht gedaan? Pak dan een cadeau van de stapel en maak het open.',
        kort: { 2: 'Drie cadeaus', 3: 'Twee cadeaus', 4: 'Eén voor links', 5: 'Eén voor iemand', 6: 'Pakjesregen', 7: 'Pak een cadeau', 8: 'Samen met rechts', 11: 'Stoelendans' },
        uitleg: 'Om de beurt gooien met twee stenen. Wat je van de stapel pakt, maak je meteen open. Dubbel gegooid? Dan mag je nog een keer. Is de stapel op, dan begint ronde 2.',
        dobbel: true,
        stenen: 2,
        dubbel: true,
        // geen klok: deze ronde duurt tot de stapel op is (Daniel, 27 nov); verder met 'volgende ronde' in het menu
        acties: {
          2:  'De Sint is je gunstig gezind! {naam}, pak drie cadeaus van de stapel en maak ze open.',
          3:  'De Sint is gul. {naam}, pak twee cadeaus van de stapel en maak ze open.',
          4:  '{naam}, pak een cadeau van de stapel, maak het open en geef het aan {links}.',
          5:  '{naam}, pak een cadeau van de stapel en geef het aan {iemand}. Die maakt het open.',
          6:  'Pakjesregen! Iedereen pakt één cadeau van de stapel. Tel tot drie en maak ze tegelijk open.',
          7:  '{naam}, pak een cadeau van de stapel en maak het open.',
          8:  '{naam} en {rechts} pakken allebei een cadeau van de stapel en maken het open.',
          9:  'lootje',
          10: 'lootje',
          11: 'Stoelendans! Iedereen schuift één stoel op naar links. De cadeaus blijven liggen.',
          12: 'lootje-samen',
        },
      },
      {
        titel: 'Ronde 2',
        naam: 'Ruilen en stelen',
        beloning: 'Heb je de opdracht gedaan? Pak dan een cadeau af van wie je wilt.',
        kort: { 5: 'Laat twee ruilen', 6: 'Geef er een weg', 7: 'Pak er een af' },
        uitleg: 'Alles is uitgepakt: nu wordt het menens. De klok loopt.',
        geheimeKlok: false,
        dobbel: true,
        stenen: 2,
        dubbel: true,
        timerMinuten: 20,
        acties: {
          2:  'Omwenteling! Iedereen schuift zijn hele stapel cadeaus door naar links.',
          3:  'Beschermd! {naam}, kies één cadeau van jezelf. Dat mag niemand meer afpakken.',
          4:  'omkeren',
          5:  '{naam}, kies twee spelers die een cadeau met elkaar ruilen. Je mag er zelf een van zijn.',
          6:  '{naam}, geef een cadeau van jezelf aan {iemand}.',
          7:  '{naam}, pak een cadeau af van iemand anders.',
          8:  'lootje',
          9:  'lootje',
          10: 'overslaan',
          11: 'Robin Hood! Wie de minste cadeaus heeft, pakt er twee af van wie de meeste heeft.',
          12: 'Pakjesstorm! Alle cadeaus naar het midden. Om de beurt pakt iedereen er één terug, te beginnen bij {naam}, tot alles op is.',
        },
      },
      {
        titel: 'Ronde 3',
        naam: 'De laatste ronde',
        beloning: '',
        kort: { 1: 'Pong', 2: 'Quizvraag', 3: 'Eerlijk delen', 4: 'Sint zegt', 5: 'Afpakken', 6: 'Doorgeven' },
        uitleg: 'Iedereen gooit nog één keer. Daarna sluit de Sint het Grote Boek.',
        dobbel: true,
        stenen: 1,
        eenKeer: true,
        acties: {
          1: 'pong',
          2: 'vraag',
          // les: de laatste ronde krijgt een actie die de cadeaus herverdeelt, anders eindigt het te scheef
          3: 'Eerlijk delen! Wie de meeste cadeaus heeft, geeft er één aan wie de minste heeft. {naam} mag kiezen welk cadeau.',
          4: 'lootje',
          5: '{naam}, pak een cadeau af van wie je wilt.',
          6: 'Doorgeven! Iedereen kiest één cadeau van zichzelf en geeft het aan de speler links.',
        },
      },
    ],

    // het slot verdeelt nog één keer eerlijk, zodat niemand met lege handen of een scheve stapel eindigt
    slot: 'Het is gedaan. De Sint kijkt de tafel rond: wie de meeste cadeaus heeft, geeft er één aan wie de minste heeft. Wat je nu hebt, mag je houden. De Sint sluit het Grote Boek.',

    minispel: {
      winst: 'pak een cadeau van de stapel en maak het open. Is de stapel op? Kies dan een cadeau van jezelf. Dat cadeau is voorgoed van jou: niemand mag het nog afpakken.',
      verlies: 'geef een cadeau aan {iemand}. Heb je er nog geen? Dan heb je geluk.',
      pong: '{winnaar}, pak een cadeau af van {verliezer}. Heeft {verliezer} er geen? Pak er dan een van de stapel en maak het open.',
    },

    // Standaardset 'Sint zegt' voor volwassenen (Daniel koos ze op 29 nov in de artifact 'Sint zegt: kiezen').
    // Kinderversie volgt eventueel later. Oude opdrachten: assets/archief/ (cadeauspel).
    lootjes: [
      // ---------- minispellen en karaoke ----------
      {tekst: "Pepernotenpong! {naam} speelt tegen {iemand}. Wie het eerst vijf punten heeft, wint.", "aan": true, "minispel": "pong", "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Pepernotenjacht! {naam}, help de Sint pepernoten eten voordat de spookjes hem pakken.", "aan": true, "minispel": "pepernoten", "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "All we want for Christmas is {naam} singing this song.", "aan": true, "video": "https://www.youtube.com/watch?v=l3iEnBThkIc", "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog", "nodig": ["muziek"]},

      // ========== Daniels eerste keuze (29 nov) ==========

      // ---------- optreden: zingen, toneel, speech ----------
      {tekst: "Zing \"Sinterklaas Kapoentje\" alsof je de zanger van een heavymetalband bent.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "Zing \"Zie ginds komt de stoomboot\" met een zelfverzonnen tekst over {iemand}.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "{naam}, je bent een countrylinedanceleraar. Leer ons in één minuut een dansje.", "aan": true, "energie": "wild", "wie": "groep", "vanaf": 1, "groot": true, "vorm": "optreden", "tafel": "doetmee", "durf": "hoog"},
      {tekst: "Verzin ter plekke een Sinterklaasgedicht van acht regels over {iemand}.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Lees de hand van {iemand} en voorspel het komende jaar. Hoe specifieker, hoe beter.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Breng hectisch live verslag uit voor het journaal over een uit de hand gelopen sinterklaasspel.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Je krijgt een belangrijk telefoontje van de Kerstman. Hij is boos. Wij horen alleen jouw kant.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Ga de discussie aan: je weet zeker dat de aarde plat is. {iemand} is het niet met je eens.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Spreek je voornemen voor volgend jaar uit, in de stijl van een zweverige goeroe.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Vertel een verzonnen achtergrondverhaal over een cadeau op tafel, alsof je archeoloog bent.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Je bent een baby die voor het eerst een cadeau uitpakt. Laat zien hoe dat gaat.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "De familiefoto. {naam}, jij bent de fotograaf: je hebt één minuut om de meest ongemakkelijke familiefoto aller tijden te maken.", "aan": true, "energie": "wild", "wie": "groep", "vanaf": 1, "groot": true, "vorm": "optreden", "tafel": "doetmee", "durf": "laag"},
      {tekst: "Catwalk! Loop een modeshow door de kamer met een cadeau op je hoofd. De tafel geeft een cijfer.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "groot": true, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "Vertel een mop. Lacht er niemand, dan vertel je er nog een.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Geef wie de minste cadeaus heeft een paar complimenten, zo overdreven dat het pijn doet.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 2, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Doe een goocheltruc met een cadeau. Hij hoeft niet te lukken.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},

      // ---------- raden: de tafel raadt ----------
      {tekst: "Speel met {iemand} een beroemde filmscène na. De tafel raadt welke film het is.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Teken in één minuut een portret van {iemand}. De tafel raadt wie het is.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 60, "vorm": "raden", "tafel": "raadt", "durf": "laag"},

      // ---------- vertellen en bekennen ----------
      {tekst: "Vertel een gênante jeugdherinnering.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "Vertel over je meest recente aankoop waar je spijt van hebt.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Vertel over het slechtste cadeau dat je ooit kreeg. En van wie.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Hoe kwam jij erachter hoe het zat met Sinterklaas?", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "De leugenaar. Vertel drie bijzondere dingen die je hebt meegemaakt, één ervan is verzonnen. De tafel stemt tegelijk. Van iedereen die erin trapt, pak je een cadeau af.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 2, "groot": true, "vorm": "cadeau", "tafel": "raadt", "durf": "middel"},
      {tekst: "Stel een gênante vraag aan {iemand}. Geen antwoord? Dan geeft {iemand} jou een cadeau.", "aan": true, "energie": "rustig", "wie": "duo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "hoog"},

      // ---------- wedstrijd: duels en de hele tafel ----------
      {tekst: "Doe zeven push-ups met een cadeau op je rug. Valt het, dan begin je opnieuw.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "middel"},

      // ---------- regels en geheimen die doorlopen ----------
      {tekst: "Operaster. Alles wat je zegt tot je volgende beurt, zing je.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "middel", "bezet": "praten"},
      {tekst: "Praat met een accent tot je weer aan de beurt bent.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "laag", "bezet": "praten"},
      {tekst: "Niet praten tot je weer aan de beurt bent. Wie jou aan het praten krijgt, pakt een cadeau van je af.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 2, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "bezet": "praten"},
      {tekst: "Steel in de komende tien minuten ongemerkt een cadeau van iemand. Word je betrapt, dan geef je het terug plus nog een van jezelf.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 2, "loopt": "lang", "vorm": "cadeau", "tafel": "oordeelt", "durf": "middel", "bezet": "cadeaus"},

      // ---------- met de telefoon ----------
      {tekst: "Stuur iemand in je chats een voicebericht als Sinterklaas. Zonder uitleg.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "telefoon", "tafel": "oordeelt", "durf": "hoog", "nodig": ["telefoon"]},

      // ---------- cadeaus schuiven (vanaf ronde 2) ----------
      {tekst: "Geef een cadeau aan degene die het zieligst kijkt. Iedereen mag zijn best doen.", "aan": true, "energie": "rustig", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag"},
      {tekst: "Verwissel twee cadeaus van twee andere spelers. Niemand mag protesteren.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Houd een pleidooi waarom jij een cadeau van {iemand} verdient. De tafel stemt: meerderheid duim omhoog en het is van jou.", "aan": true, "energie": "rustig", "wie": "duo", "vanaf": 2, "timer": 60, "vorm": "cadeau", "tafel": "oordeelt", "durf": "middel", "min": 4},
      {tekst: "Zet een cadeau op je hoofd en pak een cadeau af van {iemand}. Valt het cadeau van je hoofd? Dan geef je er twee aan {links}.", "aan": true, "energie": "rustig", "wie": "duo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Ruil je grootste cadeau met het kleinste cadeau dat er is.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Ruil een cadeau met degene die het laatst jarig was.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Iedereen met iets roods aan geeft een cadeau door naar links.", "aan": true, "energie": "rustig", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag"},

      // ========== Daniels keuze uit de 1000 (30 nov, docs/kiezen/duizend) ==========

      // ---------- optreden: zingen, toneel, speech ----------
      {tekst: "{naam} en {iemand} zingen allebei een reclamejingle van tien seconden voor pepernoten. De tafel stemt welke jingle het best blijft hangen.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 10, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "{naam} en {iemand}, jullie kennen elkaar al vijftig jaar en vertellen hoe jullie elkaar ontmoetten. Jullie zijn het over geen enkel detail eens. Eén minuut.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "{naam} eet langzaam één pepernoot. {iemand} doet het live sportcommentaar erbij, alsof het de Olympische finale is.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "{iemand} belt de klantenservice van de Sint omdat het verkeerde cadeau is bezorgd. {naam} neemt op en mag nooit \"nee\" zeggen.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "{naam} en {iemand}: pitch samen een nieuw Sinterklaasproduct aan de tafel, alsof het Dragons' Den is. Dertig seconden. Daarna stemt de tafel: investeren of niet.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 30, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "min": 4},
      {tekst: "{iemand} is net uit de middeleeuwen in deze kamer beland. {naam} legt in een minuut uit wat een telefoon is.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "{naam} geeft een workshop surprise maken. {iemand} is de cursist die alles beter weet. Na een minuut stemt de tafel: wie geeft de workshop volgend jaar?", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Doe samen een reisverslag van de stoomboot, als twee overdreven reisvloggers. {naam} filmt met de telefoon, {iemand} praat. Een minuut. Daarna samen kijken.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "nodig": ["telefoon"]},
      {tekst: "{naam} en {iemand}, jullie zijn twee Sinten die elkaar tegenkomen op hetzelfde dak. Wie heeft hier het recht om door de schoorsteen? De tafel beslist.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "De tafel is een kerkkoor en zingt een Sinterklaasliedje. {naam} dirigeert en wijst steeds iemand aan die solo verder moet. {naam} kiest de beste solist: die wint.", "aan": true, "energie": "wild", "wie": "groep", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Film dertig seconden een unboxing van een cadeau dat al open is, als een overdreven influencer. Speel het filmpje daarna af voor de tafel.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 2, "timer": 10, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog", "nodig": ["telefoon"]},
      {tekst: "Iedereen pakt zijn telefoon en zet de zaklamp aan. Lichten uit in de kamer. De tafel zingt Zie ginds komt de stoomboot, jij dirigeert de lichtshow.", "aan": true, "energie": "wild", "wie": "groep", "vanaf": 1, "groot": true, "vorm": "optreden", "tafel": "doetmee", "durf": "laag", "nodig": ["telefoon"]},
      {tekst: "Je bent makelaar. Verkoop de stoel van {iemand} alsof het een villa aan zee is. Daarna zegt {iemand} of hij koopt.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Natuurfilm: spreek fluisterend de beelden in van {iemand} die een pepernoot eet. {iemand} doet zo natuurlijk mogelijk.", "aan": true, "energie": "rustig", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Rechtszaak: {iemand} wordt verdacht van het leegeten van de pepernotenschaal. Jij bent de advocaat, {links} de aanklager. De tafel is de jury.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Persconferentie: de Sint stopt ermee en jij bent zijn woordvoerder. De tafel stelt de vragen. Na vijf vragen sluit je af.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "middel"},
      {tekst: "Tolk: {iemand} spreekt een minuut in een verzonnen taal. Jij vertaalt live, zin voor zin, vol overtuiging.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Je bent pakketbezorger. Je hebt een pakje voor {iemand}, maar je hebt het onderweg al opengemaakt. Leg dat maar eens uit.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Speel de laatste tien seconden van een actiefilm: je redt een cadeau uit een ontploffend gebouw. In slow motion, met muziek uit je eigen mond.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "timer": 10, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "Je bent etiquettecoach. Leer {iemand} hoe je blij reageert op een cadeau dat je vreselijk vindt. Hij oefent tot de tafel het gelooft.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Teleshopping! Verkoop het lelijkste cadeau op tafel in één minuut. Daarna steekt iedereen die het zou kopen zijn hand op.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Je bent maffiabaas en \"beschermt\" de cadeaustapel. Leg {iemand} rustig uit waarom hij beter niet aan jouw cadeaus kan komen.", "aan": true, "energie": "rustig", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Je bent marktkoopman en verkoopt pepernoten per stuk. {iemand} betaalt alleen met complimenten en wil afdingen. Sluit binnen een minuut een deal.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Talkshow: interview {iemand}, die al dertig jaar de cadeaus van de Sint inpakt. Anderhalve minuut, met minstens één emotioneel moment.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 90, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Presenteer een spelshow met {iemand} als kandidaat. Alle vragen gaan over hemzelf, maar jij zegt steeds dat zijn antwoord fout is.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Jij en {iemand} zitten vast in een lift met samen nog één pepernoot. Speel de scène. Na een minuut gaat de deur open.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Jij en {iemand} beweren allebei de echte Sint te zijn. De tafel stelt vragen en stemt daarna wie de echte is.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Je belt de klantenservice van de Sint: je cadeau van vorig jaar is kapot. {iemand} is de medewerker en verbindt je steeds door.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "{iemand} solliciteert als nieuwe Sinterklaas. Jij bent de strenge selectiecommissie. Daarna beslist de tafel met duimen: aangenomen of niet?", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "min": 4},
      {tekst: "Je zit de jaarvergadering voor van de Vereniging van Schoorstenen. De tafel is de leden, en ze hebben klachten. Behandel er drie.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "middel"},
      {tekst: "Ouderavond: jij bent de leraar van {iemand} toen hij acht was. Bespreek zijn rapport met {links} en {rechts}, zijn ouders voor vanavond.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "min": 4},
      {tekst: "Je geeft de cursus \"schoorsteen afdalen voor beginners\". {iemand} is je cursist en doet alles verkeerd. Hij slaagt pas als de tafel het goedkeurt.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "De Kerstman wil fuseren met de Sint. Jij bent de Kerstman, {iemand} de Sint. Onderhandel over wie wat doet in december.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Je leidt een praatgroep voor mensen die altijd sokken krijgen. De tafel zijn de deelnemers. Geef er drie het woord.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "middel", "min": 4},
      {tekst: "Speel een sterfscène van precies dertig seconden, zoals een overdreven toneelacteur. Het moordwapen is een pepernoot.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "timer": 30, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "Je bent nachtradio-dj op vijf december, drie uur. {iemand} belt in: hij hoort al een uur iets op zijn dak.", "aan": true, "energie": "rustig", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Je bent een oud-Sint aan de bar en vertelt over je wildste pakjesavond ooit. {iemand} is de barman en blijft doorvragen.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Geef een TED-talk van een minuut over waarom plakband de belangrijkste uitvinding ooit is. Sluit af met één vraag uit het publiek.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 60, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "Wat is jouw meest onnodige talent? Vertel het en laat het meteen zien. De tafel geeft een cijfer.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "De Sint heeft een nieuwe afdeling. {iemand} roept drie willekeurige letters, jij legt uit waar die afkorting voor staat en wat die afdeling doet.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Vertel in dertig seconden een verhaal waarin het woord bank in zoveel mogelijk betekenissen voorkomt. De tafel telt hardop elke nieuwe betekenis.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 30, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "{iemand} verzint een woord dat niet bestaat. Jij geeft er binnen vijf tellen een overtuigende uitleg bij, alsof je het woordenboek voorleest. Drie woorden.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Zet een bekend liedje op je telefoon en zing mee. {iemand} zet het geluid tien seconden uit, jij zingt door. Valt de muziek weer precies op jouw plek in?", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 10, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "nodig": ["telefoon", "muziek"]},
      {tekst: "Fluisterconcert: zing één refrein van een stadionhit, maar op fluistertoon, want de buren slapen. De tafel juicht en klapt zonder één geluid.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "{links} noemt een muziekstijl, {rechts} een Sinterklaasliedje. Zing die combinatie, minstens één couplet.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "Playback! {iemand} zingt een Sinterklaasliedje, jij playbackt er volledig overdreven bij. De tafel geeft een cijfer voor jouw overgave.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Je bent de wachtmuziek van de klantenservice van de Sint. Zing door tot {iemand} zegt: \"U bent nu aan de beurt.\"", "aan": true, "energie": "rustig", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Zing alles wat je vandaag gegeten hebt als Italiaanse opera-aria. Minstens één hoge noot, en eindig op je knieën.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},
      {tekst: "De tafel klapt een ritme, jij danst erop. De tafel mag versnellen, vertragen en plotseling stoppen. Jij moet het dertig seconden bijhouden.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "timer": 30, "vorm": "optreden", "tafel": "doetmee", "durf": "hoog"},
      {tekst: "Zing \"Sinterklaasje bonne bonne bonne\" als Duitse schlager. Bij het refrein deint de tafel arm in arm mee.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "middel"},
      {tekst: "Zing als Disney-schurk over je geniale plan om het mooiste cadeau van tafel in te pikken. De tafel sist na elke regel.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "hoog"},
      {tekst: "Zing de begintune van een tv-programma van vroeger. Wie hem herkent, zingt mee. Hoeveel mensen zingen er aan het eind mee?", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "middel"},
      {tekst: "Zangduel met {iemand}: zing om de beurt één regel van een Sinterklaasliedje, zo vals mogelijk. De tafel kiest de valste stem.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Zing \"Hij komt, hij komt\" zoals André Hazes het in een bruin café had gezongen. Bij het refrein heft de tafel het glas, of de hand.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "hoog"},
      {tekst: "Verzin in dertig seconden een reclamejingle voor het cadeau dat het dichtst bij je ligt. Daarna zingt de hele tafel hem mee.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 30, "vorm": "optreden", "tafel": "doetmee", "durf": "middel"},
      {tekst: "Dans dertig seconden zoals je danste op je eerste schoolfeest. Wie aan tafel lacht, moet meedansen.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "timer": 30, "vorm": "optreden", "tafel": "doetmee", "durf": "hoog"},
      {tekst: "Je bent koorleider en de tafel is je koor. Doe drie stemoefeningen voor, de tafel doet alles na. Eindig met een gezamenlijke hoge noot.", "aan": true, "energie": "wild", "wie": "groep", "vanaf": 1, "vorm": "optreden", "tafel": "doetmee", "durf": "middel"},
      {tekst: "Buikspreken: een cadeau zingt een Sinterklaasliedje, jouw lippen mogen niet bewegen. De tafel let scherp op en roept bij elke beweging.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Zingend interview: {iemand} stelt je drie vragen. Je antwoordt alleen zingend, op de melodie van een Sinterklaasliedje.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "optreden", "tafel": "oordeelt", "durf": "hoog"},

      // ---------- raden: de tafel raadt ----------
      {tekst: "Beeld een Sinterklaasliedje uit zonder geluid. De tafel heeft een minuut om te raden welk.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 60, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Beeld een Nederlands spreekwoord uit, zonder te praten. De tafel heeft een minuut.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 60, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Maak met {links} en {rechts} een levend standbeeld van een beroemd schilderij. Fluister het ze in. De tafel raadt welk schilderij.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel", "min": 4},
      {tekst: "Bouw met cadeaus van tafel een bekend Nederlands bouwwerk na. De tafel raadt wat het is. Je hebt een minuut.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 60, "vorm": "raden", "tafel": "raadt", "durf": "laag"},
      {tekst: "Beschrijf een bekende film als boze klantrecensie met één ster. De tafel raadt welke film.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "laag"},
      {tekst: "Vertel een bekend sprookje na alsof het je eigen weekend was, heel nuchter. De tafel raadt welk sprookje.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "laag"},
      {tekst: "Draai je om met je rug naar de tafel. De tafel wijst stil iemand aan, die met verdraaide stem \"Dag Sinterklaas\" zegt. Raad wie het was, in drie pogingen.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "doetmee", "durf": "laag"},
      {tekst: "Beeld met je lichaam een bekend logo uit. De tafel raadt het merk.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Doe een bekende dans na, zonder muziek. De tafel raadt welke dans, of bij welk liedje hij hoort.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "hoog"},
      {tekst: "Mime het maken van je lievelingsgerecht, van boodschappen tot de eerste hap. De tafel raadt het gerecht.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "{iemand} is je marionet. Beweeg zijn armen en benen om een beroep uit te beelden. Hij weet zelf ook niet wat het is. De tafel raadt.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Beeld drie sporten uit in extreme slow motion. Elke beweging duurt minstens drie tellen. De tafel raadt welke sport.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Beeld een typisch Nederlands woord uit dat je niet kunt vertalen. De tafel heeft een minuut.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 60, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Doe de stem van een bekende Nederlander na, in één zin over pakjesavond. De tafel raadt wie het is.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Fluister {iemand} de naam van een beroemd duo in. Beeld het samen uit, zonder verder overleg. De tafel heeft een minuut.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 60, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Zing de eerste regel van een Sinterklaasliedje met elke klinker vervangen door een oe. De tafel raadt welk liedje.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Neem een bekende filmzin en vervang één woord door pepernoot. De tafel raadt de film. Lukt het met drie films?", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "laag"},
      {tekst: "Zing het refrein van drie Engelse liedjes, maar vertaal het woord voor woord naar het Nederlands. De tafel raadt welk liedje het is.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel"},
      {tekst: "Zing een regel die je jarenlang verkeerd verstond, precies zoals je hem toen zong. De tafel raadt de echte tekst.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "raden", "tafel": "raadt", "durf": "middel"},

      // ---------- vertellen en bekennen ----------
      {tekst: "Wie van ons heeft het langst in Sinterklaas geloofd? Iedereen wijst op drie. Daarna zegt iedereen eerlijk zijn leeftijd van toen.", "aan": true, "energie": "rustig", "wie": "groep", "vanaf": 1, "vorm": "vertellen", "tafel": "doetmee", "durf": "middel", "min": 4},
      {tekst: "Noem iets wat jij volgens jezelf beter kunt dan iedereen hier. De tafel stemt met duimen of ze je geloven. Meerderheid ongelovig? Dan bewijs je het meteen.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Eerlijke peiling: wie heeft ooit een pepernoot van de vloer opgeraapt en opgegeten? Handen omhoog. Wie twijfelt, moet uitleggen hoe lang hij daar lag.", "aan": true, "energie": "rustig", "wie": "groep", "vanaf": 1, "vorm": "vertellen", "tafel": "doetmee", "durf": "middel"},
      {tekst: "Wat is de ergste autocorrectie die je ooit hebt verstuurd of ontvangen? Vertel het, of laat hem zien als je hem nog hebt. De tafel stemt: ergste ooit of valt mee.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Vertel over een plek waar je ooit bent weggestuurd. Echt gebeurd of verzonnen, dat kies jij. De tafel stemt tegelijk: duim omhoog is echt, omlaag is verzonnen.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "raadt", "durf": "middel"},
      {tekst: "Verhaalduel: jij en {iemand} vertellen allebei in twintig seconden over je slechtste vakantiedag ooit. De tafel stemt met handen wie het echt het zwaarst had.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 20, "vorm": "vertellen", "tafel": "oordeelt", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Vat je meest gênante schoolmoment samen in drie woorden. De tafel raadt het verhaal met vragen, jij zegt alleen ja of nee. Je hebt één minuut.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "timer": 60, "vorm": "vertellen", "tafel": "raadt", "durf": "hoog"},
      {tekst: "Welke leugen heb jij als kind het langst volgehouden? Zeg eerst alleen de leugen. De tafel raadt hoe lang hij standhield: een dag, een maand of jaren.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "raadt", "durf": "middel"},
      {tekst: "Vertel over iets dat je ooit kapot hebt gemaakt en nooit hebt opgebiecht. {iemand} speelt de eigenaar en mag nu eindelijk reageren.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Vertel de beste smoes die je ooit hebt gebruikt om ergens onderuit te komen. De tafel stemt met duimen: zou hij vandaag nog werken?", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Wat is het raarste dat je ooit hebt opgegeten, alleen om beleefd te zijn? De tafel raadt eerst wat het was. Daarna trek je het gezicht dat je toen inhield.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "raadt", "durf": "middel"},
      {tekst: "Vertel in dertig seconden het slechtste plan dat je ooit echt hebt uitgevoerd. Bij elk nieuw detail roept de tafel: oei. Hoe vaker oei, hoe beter.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "timer": 30, "vorm": "vertellen", "tafel": "oordeelt", "durf": "middel"},
      {tekst: "Wat is de raarste plek waar jij ooit in slaap bent gevallen? Wie een rarere plek heeft, steekt zijn hand op. Jij kiest de winnaar.", "aan": true, "energie": "rustig", "wie": "groep", "vanaf": 1, "vorm": "vertellen", "tafel": "doetmee", "durf": "laag", "ontvanger": "winnaar"},
      {tekst: "Welke film heb jij veel te jong gezien? Beschrijf de engste scène zonder de titel te noemen. De tafel raadt de film.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "raadt", "durf": "laag"},
      {tekst: "Welk dier heeft jou ooit te grazen genomen? Een meeuw, een gans, een geit? Doe het dier eerst na, de tafel raadt welk het was. Dan volgt het verhaal.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "raadt", "durf": "middel"},
      {tekst: "Wat heb jij als kind verzameld? De tafel krijgt eerst drie pogingen om het te raden.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "raadt", "durf": "laag"},
      {tekst: "Welk klusje in huis heb je ooit zo slecht gedaan dat je het nooit meer hoefde te doen? Vertel het. De tafel stemt: opzet of pech?", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Wie hing er bij jou vroeger aan de muur van je slaapkamer? De tafel krijgt drie pogingen om het te raden.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "raadt", "durf": "middel"},
      {tekst: "Wat is het meest kinderachtige dat je nu nog steeds stiekem doet? Wie het ook doet, steekt eerlijk zijn hand op.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "doetmee", "durf": "middel"},
      {tekst: "Waar werd jij ooit woedend om, terwijl het iets heel kleins was? Zeg alleen dat kleine ding. De tafel stemt eerst: terecht boos of niet? Dan vertel je.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "vertellen", "tafel": "oordeelt", "durf": "middel"},

      // ---------- wedstrijd: duels en de hele tafel ----------
      {tekst: "{naam} tegen {iemand}. Tongbreker: zeg drie keer snel \"Sinterklaas zijn schimmel schuift schuin over schuine schuren.\" Wie de minste fouten maakt, wint. De tafel telt.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag", "ontvanger": "winnaar"},
      {tekst: "{naam} tegen {iemand}: wie trekt het eerst een sok uit en houdt die omhoog? De winnaar pakt een cadeau af van de verliezer.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "{naam} tegen {iemand}: wie maakt in twintig seconden de mooiste mijter van een servet of inpakpapier? De tafel wijst de winnaar aan. Opzetten verplicht.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "timer": 20, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Laat een pepernoot vanaf je schouder over je gestrekte arm naar je hand rollen en vang hem. Drie pogingen, de tafel telt.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Buig je arm, leg een pepernoot op je elleboog en vang hem met dezelfde hand als je je arm snel strekt. Drie pogingen, de tafel roept hoe vaak.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Houd samen met {iemand} één pepernoot vast tussen jullie wijsvingers en loop zo een rondje om de tafel. Valt hij, dan begin je opnieuw.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "De stoomboot zinkt en we spoelen aan op een onbewoond eiland. Wie van ons overleeft het langst? Drie, twee, één, wijzen.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 1, "vorm": "wedstrijd", "tafel": "doetmee", "durf": "laag", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Wie van ons zou de beste Sinterklaas zijn? En wie de slechtste? Twee keer wijzen. De beste Sint wint. Is dat ook de slechtste, dan legt die uit hoe dat kan.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 1, "vorm": "wedstrijd", "tafel": "doetmee", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Wie van ons zou in een horrorfilm als eerste het enge kelderdeurtje opendoen? Op drie wijzen.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 1, "vorm": "wedstrijd", "tafel": "doetmee", "durf": "laag", "min": 4},
      {tekst: "Wie van ons had vroeger de beste smoesjes op school? Op drie wijzen. De winnaar verzint ter plekke een smoes waarom hij dit jaar geen gedicht heeft geschreven.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 1, "vorm": "wedstrijd", "tafel": "doetmee", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "Wie van ons doet het best alsof hij blij is met een slecht cadeau? Op drie wijzen. Bewijs het: {iemand} geeft je een gebruikt servetje.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 1, "vorm": "wedstrijd", "tafel": "doetmee", "durf": "middel", "min": 4, "ontvanger": "winnaar"},
      {tekst: "We gaan rijmen op \"Sinterklaas\". Snel rond, drie tellen per persoon. Wie stokt geeft een cadeau aan zijn linker buur.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag"},
      {tekst: "{naam} en {iemand} typen allebei: Sinterklaas kapoentje, gooi wat in mijn schoentje. Wie het eerst foutloos klaar is, wint. De tafel controleert.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag", "nodig": ["telefoon"], "ontvanger": "winnaar"},
      {tekst: "Kettingwoord rond de tafel: pakjesavond, avondeten, etenstijd. Elk maakt van het laatste deel een nieuw woord. {naam} begint. Wie hapert, ligt eruit.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 1, "vorm": "wedstrijd", "tafel": "doetmee", "durf": "laag", "ontvanger": "winnaar"},
      {tekst: "Woordgrappenduel: {naam} en {iemand} maken om de beurt een flauwe woordgrap met pepernoten. Wie het eerst moet lachen of niets meer weet, verliest.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 1, "vorm": "wedstrijd", "tafel": "oordeelt", "durf": "laag", "ontvanger": "winnaar"},

      // ---------- regels en geheimen die doorlopen ----------
      {tekst: "Tot je volgende beurt geef je een staande ovatie aan iedereen die een opdracht af heeft. Blijf je zitten, dan pakt die speler een cadeau van je af.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 2, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "middel", "bezet": "lichaam"},
      {tekst: "Tot je volgende beurt kondig je iedereen die gaat gooien aan als een bokser die de ring in komt. Vergeet je het, dan pakt die speler een cadeau van je af.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 2, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "middel", "bezet": "praten"},
      {tekst: "Tot je volgende beurt ben je de hypeman van {links}. Na elke zin roep je: JA! Zeg het nog een keer! Laat je er een liggen, dan pakt {links} een cadeau af.", "aan": true, "energie": "wild", "wie": "duo", "vanaf": 2, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "middel", "bezet": "praten"},
      {tekst: "Tot je volgende beurt is {links} je advocaat. Alles wat je wilt zeggen, loopt via {links}. Mijn cliënt wil graag de chips. Praat je zelf, dan pakt {links} een cadeau af.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 2, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "laag", "bezet": "praten"},
      {tekst: "Tot je volgende beurt praat je als een navigatiesysteem. Over driehonderd meter: de pepernoten. Houd links aan. Val je uit je stem, dan pakt wie het eerst roept een cadeau van je af.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 2, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "middel", "bezet": "praten"},
      {tekst: "Tot je volgende beurt sta je op als je iets wilt zeggen, en begin je met: Voorzitter. Praat je zittend, dan roept de tafel je met geklop tot de orde.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "middel", "bezet": "lichaam"},
      {tekst: "Tot je volgende beurt ben je onzichtbaar. Niemand mag op je reageren, wat je ook doet of zegt. Reageert iemand toch, dan pak jij een cadeau van die persoon af.", "aan": true, "energie": "wild", "wie": "groep", "vanaf": 2, "loopt": "beurt", "vorm": "cadeau", "tafel": "doetmee", "durf": "laag", "bezet": "praten"},
      {tekst: "{naam}, even niet kijken! Draai je om en stop je vingers in je oren.", "aan": true, "geheim": "Tafel: iedereen weet dat {naam} morgen met de Sint mee naar Spanje verhuist. Laat het merken: we gaan je missen, heb je al ingepakt? Volgende beurt van {naam}: twee keer raden. Goed? Applaus. Fout? Een afscheidszwaai.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "{naam}, draai je om, oren dicht en neurie zachtjes een liedje. Dan hoor je zeker niks.", "aan": true, "geheim": "Tafel: iedereen gelooft dat {naam} voor het eerst pakjesavond viert. Leg dus geduldig uit wat er gebeurt: dit heet een pepernoot, dat is de Sint. Volgende beurt van {naam}: twee keer raden. Goed? Welkomstapplaus.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "{naam}, even niet kijken! Draai je om en stop je vingers in je oren.", "aan": true, "geheim": "Tafel: iedereen gelooft dat {naam} vloeiend Frans spreekt. Vraag af en toe: hoe zeg je dat in het Frans? Knik tevreden, wat {naam} ook zegt. Volgende beurt van {naam}: twee keer raden. Goed? Merci, zegt de tafel.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "Even onder ons. {naam}, ogen dicht en vingers in je oren. Ik zeg wel wanneer het weer mag.", "aan": true, "geheim": "Tafel: wijs stil één echo aan. Die herhaalt vaak zachtjes het laatste woord van een zin van {naam}. Niet altijd, wel vaak. Volgende beurt van {naam}: twee keer raden wie. Fout? Echo, echo, roept de tafel.", "energie": "rustig", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "Geheime vergadering. {naam}, rug naar de tafel en vingers in je oren.", "aan": true, "geheim": "Tafel: wijs stil één weerman aan. Die begint om de paar minuten ongevraagd over het weer. De tafel reageert alsof dat heel normaal is. Volgende beurt van {naam}: twee keer raden wie. Fout? Nog één weerbericht.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "{naam}, de Sint vertrouwt je even niet. Draai je om en stop je vingers in je oren.", "aan": true, "geheim": "Tafel: iedereen neuriet af en toe heel kort een stukje van Zie ginds komt de stoomboot, als een oorwurm. Volgende beurt van {naam}: twee keer raden. Goed? Applaus. Fout? De tafel zingt het voor, {naam} dirigeert.", "energie": "rustig", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "{naam}, ogen dicht en vingers in je oren. De Sint heeft iets met de rest te bespreken.", "aan": true, "geheim": "Tafel: iedereen gedraagt zich alsof {links} straks iets groots gaat aankondigen. Kijk {links} verwachtingsvol aan, fluister erover. {links} zwijgt geheimzinnig. Volgende beurt van {naam}: twee keer raden. Goed? Applaus.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "Geheime vergadering. {naam}, rug naar de tafel en vingers in je oren.", "aan": true, "geheim": "Tafel: de buren hebben geklaagd, dat weet iedereen behalve {naam}. Wordt {naam} luid, dan wijst iemand naar de muur en sist: buren. Volgende beurt van {naam}: twee keer raden. Goed? Fluisterapplaus.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "Geheime vergadering. {naam}, rug naar de tafel en vingers in je oren.", "aan": true, "geheim": "Tafel: haal vol weemoed herinneringen op aan dingen van vijf minuten geleden. Weet je nog, toen {rechts} net gooide? Mooie tijd was dat. Volgende beurt van {naam}: twee keer raden. Goed? Applaus.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "{naam}, handen op je oren en kijk naar het plafond. Niet luisteren, niet spieken.", "aan": true, "geheim": "Tafel: na elke worp zegt de hele tafel tegelijk, heel droog: interessant. Wat er ook gegooid wordt. Volgende beurt van {naam}: één keer raden. Goed? Applaus. Fout? Interessant, zegt de tafel.", "energie": "rustig", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "{naam}, even niet kijken! Draai je om en stop je vingers in je oren.", "aan": true, "geheim": "Tafel: iedereen gelooft dat {naam} alle kaarten in het Grote Boek heeft geschreven. Kijk na elke kaart even naar {naam}: mooi gevonden, of: was dit nodig? Volgende beurt van {naam}: twee keer raden. Goed? Applaus.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "{naam}, ogen dicht en vingers in je oren. De Sint heeft iets met de rest te bespreken.", "aan": true, "geheim": "Tafel: wie iets eet of drinkt, steekt er sjiek de pink bij op. Ook bij een pepernoot, ook bij water. Volgende beurt van {naam}: twee keer raden. Goed? Applaus met opgestoken pink.", "energie": "rustig", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "Geheime vergadering. {naam}, rug naar de tafel en vingers in je oren.", "aan": true, "geheim": "Tafel: een onzichtbare vlieg zoemt rond de tafel. Volg hem met je ogen, wapper, mep een keer mis. Volgende beurt van {naam}: twee keer raden. Goed? Applaus.", "energie": "middel", "wie": "groep", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "doetmee", "durf": "laag", "min": 4, "bezet": "geheim"},
      {tekst: "Laat voor je volgende beurt terloops deze zin vallen: Daarom ben ik nooit meer gaan zeilen. Het moet klinken alsof het erbij hoort. De tafel stemt daarna of het je lukte.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "middel", "bezet": "praten"},
      {tekst: "Kies in stilte iemand aan tafel. Tot je volgende beurt ben je diens stille fan: net te hard lachen, net te snel bijschenken. Bij je volgende beurt raadt de tafel wie het was.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "raadt", "durf": "laag", "bezet": "geheim"},
      {tekst: "Kies een woord en typ het in je telefoon. Laat het {rechts} zien. Zorg dat {links} dat woord voor je volgende beurt hardop zegt. Lukt het, dan bevestigt {rechts} het.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "loopt": "beurt", "vorm": "regel", "tafel": "oordeelt", "durf": "laag", "nodig": ["telefoon"], "bezet": "geheim"},
      {tekst: "Ergens voor het einde van het spel mag jij één keer Ruil! roepen als iemand net een cadeau krijgt. Dat cadeau wordt van jou, en die speler krijgt er een van jou terug.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 2, "loopt": "lang", "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag", "bezet": "cadeaus"},
      {tekst: "Bom! {naam} zet stiekem een timer op de telefoon tussen één en drie minuten en legt hem in het midden. Wie aan de beurt is als hij afgaat, geeft {naam} een cadeau.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 2, "loopt": "lang", "vorm": "cadeau", "tafel": "doetmee", "durf": "laag", "nodig": ["telefoon"], "bezet": "spel"},
      {tekst: "Tot je volgende beurt zegt niemand aan tafel meer het woord cadeau. {naam} is de controleur. Wie het toch zegt, geeft {naam} een cadeau.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 2, "loopt": "beurt", "vorm": "cadeau", "tafel": "doetmee", "durf": "laag", "bezet": "praten"},

      // ---------- met de telefoon ----------
      {tekst: "Open je lijst met vaakst gebruikte emoji. Laat de bovenste vijf zien. De tafel vertelt wat voor mens jij volgens hen bent.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "telefoon", "tafel": "oordeelt", "durf": "middel", "nodig": ["telefoon"]},
      {tekst: "Lees een appje voor dat je vandaag hebt verstuurd. Jij kiest welk. De tafel raadt aan wie het was: familie, vriend of collega.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "telefoon", "tafel": "raadt", "durf": "middel", "nodig": ["telefoon"]},
      {tekst: "Zoek een foto die je nooit zou posten, maar die je wel durft te laten zien. De tafel stemt met duimen: had je hem toch moeten posten?", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 1, "vorm": "telefoon", "tafel": "oordeelt", "durf": "hoog", "nodig": ["telefoon"]},
      {tekst: "Open je agenda en lees de raarste afspraak van deze maand voor, zonder uitleg. De tafel mag twee vragen stellen.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "telefoon", "tafel": "oordeelt", "durf": "middel", "nodig": ["telefoon"]},
      {tekst: "Zoek de vaagste naam in je contacten, zoals Loodgieter Tuinfeest. Lees hem voor. De tafel raadt wie dat is.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 1, "vorm": "telefoon", "tafel": "raadt", "durf": "laag", "nodig": ["telefoon"]},
      {tekst: "Maak met AI een filmposter van {iemand}: heldhaftig, van onderen gefotografeerd, met een cadeau in de hand. Bedenk er een titel bij. De tafel stemt of ze naar die film zouden gaan.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 1, "vorm": "telefoon", "tafel": "oordeelt", "durf": "laag", "nodig": ["telefoon"], "min": 4},
      {tekst: "Zet de zelfontspanner op tien seconden en maak een groepsfoto waarop iedereen een cadeau voor zijn gezicht houdt. Jij moet zelf ook op tijd op de foto staan.", "aan": true, "energie": "wild", "wie": "groep", "vanaf": 1, "groot": true, "timer": 10, "vorm": "telefoon", "tafel": "doetmee", "durf": "laag", "nodig": ["telefoon"]},

      // ---------- cadeaus schuiven (vanaf ronde 2) ----------
      {tekst: "Ruilmarkt! {naam} legt een eigen cadeau in het midden. Wie het wil, legt er snel een eigen cadeau naast. {naam} kiest één aanbod en die twee wisselen van eigenaar.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag"},
      {tekst: "Pakjesbelasting! Wie nu de meeste cadeaus heeft, geeft {naam} het cadeau dat die zelf het minst mooi vindt.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Robin Hood. Pak een cadeau af van wie de meeste cadeaus heeft en geef het aan wie de minste heeft. Bij gelijkspel kies jij.", "aan": true, "energie": "rustig", "wie": "solo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Iedereen kijkt naar het batterijpercentage van zijn telefoon. Wie het laagst zit, krijgt een cadeau van wie het hoogst zit. Stroom is ook liefde.", "aan": true, "energie": "rustig", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag", "nodig": ["telefoon"]},
      {tekst: "Kies je eigen minst geliefde cadeau en maak er twintig seconden reclame voor. Wie het daarna wil, roept \"Hier!\". De eerste ruilt het tegen een cadeau naar jouw keuze.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 2, "timer": 20, "vorm": "cadeau", "tafel": "doetmee", "durf": "middel"},
      {tekst: "{naam} en {iemand} kiezen allebei in stilte een cadeau van de ander en wijzen op drie tegelijk aan. Die twee ruilen jullie, of je nu blij bent of niet.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Wie woont het verst van hier? Die krijgt een cadeau van wie het dichtstbij woont. Voor de benzine.", "aan": true, "energie": "rustig", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag"},
      {tekst: "Wie het laatst binnenkwam vanavond, geeft een cadeau aan wie er het eerst was. Te laat komen heeft gevolgen.", "aan": true, "energie": "rustig", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag"},
      {tekst: "Iedereen legt nu een hand op zijn lievelingscadeau: die zijn veilig. Daarna pakt {naam} één cadeau af waar géén hand op ligt, van wie {naam} maar wil.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag"},
      {tekst: "Het cadeau waar vanavond het hardst om gelachen werd, gaat naar {naam}. Weet niemand het meer? De tafel wijst op drie-twee-één.", "aan": true, "energie": "middel", "wie": "groep", "vanaf": 2, "vorm": "cadeau", "tafel": "doetmee", "durf": "laag"},
      {tekst: "Wraak! Pak het cadeau terug dat jou vanavond het laatst werd afgepakt. Is jou nog niets afgepakt? Pak er dan een af van wie je wilt.", "aan": true, "energie": "middel", "wie": "solo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Je hebt twintig seconden om één ruil te sluiten met wie je wilt. De ander moet hardop \"Deal!\" zeggen. Geen deal binnen twintig seconden? Dan geef je een cadeau aan {links}.", "aan": true, "energie": "wild", "wie": "solo", "vanaf": 2, "timer": 20, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Op drie steken {naam} en {iemand} een duim op of omlaag. Allebei op: er gebeurt niets. Eén omlaag: die pakt een cadeau van de ander. Allebei omlaag: allebei één cadeau naar {links}.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "laag"},
      {tekst: "Kies een cadeau van {iemand} en vertel wat jij ermee gaat doen. Daarna vertelt {iemand} wat {iemand} ermee gaat doen. Wie volgens de tafel het beste plan heeft, krijgt het cadeau en mag het definitief houden.", "aan": true, "energie": "middel", "wie": "duo", "vanaf": 2, "vorm": "cadeau", "tafel": "oordeelt", "durf": "middel", "min": 4},

      // ---------- quizvragen ----------
      vraag("In welk land ligt Myra nu?", ["Griekenland", "Italië", "Turkije", "Spanje"], 2),
      vraag("Van welke Nederlandse stad is Sint-Nicolaas de beschermheilige?", ["Amsterdam", "Utrecht", "Den Haag", "Maastricht"], 0),
      vraag("Op welke datum is de naamdag van Sint-Nicolaas?", ["5 december", "6 december", "11 november", "25 december"], 1),
      vraag("Hoeveel ogen hebben twee tegenover elkaar liggende kanten van een dobbelsteen samen?", ["6", "7", "8", "Dat verschilt"], 1),
      vraag("Welk dier poept in de vorm van kubusjes?", ["Koala", "Wombat", "Luiaard", "Alpaca"], 1),
      vraag("Hoeveel harten heeft een octopus?", ["1", "2", "3", "8"], 2),
      vraag("Welk land heeft de eenhoorn als nationaal dier?", ["IJsland", "Schotland", "Noorwegen", "Ierland"], 1),
      vraag("Wat is de hoofdstad van Australië?", ["Sydney", "Melbourne", "Canberra", "Perth"], 2),
      vraag("Hoeveel toetsen heeft een gewone piano?", ["76", "88", "92", "100"], 1),

      // ---------- quiz uit de 1000: Sint en pakjesavond (30 nov) ----------
      vraag("Hoe kwamen de botten van Sint-Nicolaas in 1087 in Italië terecht?", ["Gestolen door zeelieden", "Gekocht door de paus", "Geschonken door een sultan", "Gewonnen in een oorlog"], 0, "Zeelieden uit Bari namen ze ongevraagd mee uit Myra. Een heilige roof, zeg maar."),
      vraag("Wat gaf Sint-Nicolaas volgens de legende stiekem aan drie arme zussen?", ["Goud als bruidsschat", "Drie warme jassen", "Drie paar schoenen", "Een eigen huis"], 0, "Hij gooide buidels goud naar binnen, zodat de zussen konden trouwen."),
      vraag("Uit welke Duitse stad komt de marsepein met de strengste regels voor veel amandelen?", ["Lübeck", "Keulen", "Neurenberg", "Aken"], 0, "Lübecker Marzipan: minstens zeven delen amandel op drie delen suiker."),
      vraag("Waarin had een herbergier volgens een legende drie studenten verstopt, voordat de Sint ze redde?", ["Een broodoven", "Een waterput", "Een ton met pekel", "Een kledingkast"], 2, "De Sint wekte ze weer tot leven. Gezellig verhaaltje voor het slapengaan."),
      vraag("Wat zagen wetenschappers aan de schedel van Sint-Nicolaas toen ze zijn gezicht reconstrueerden?", ["Een gebroken neus", "Een gouden tand", "Een kaakfractuur", "Een schedelbreuk"], 0, "De neus was scheef aangegroeid. Hoe hij gebroken is, weet niemand."),
      vraag("Welke schilder maakte het beroemde 'Sint-Nicolaasfeest' in het Rijksmuseum?", ["Rembrandt", "Jan Steen", "Vermeer", "Frans Hals"], 1, "Een huishouden van Jan Steen op pakjesavond, met één heel verdrietig jongetje."),
      vraag("Wie speelde van 1986 tot en met 2010 de Sint bij de landelijke intocht?", ["Stefan de Walle", "Jan Decleir", "Bram van der Vlugt", "Huub Stapel"], 2, "Vijfentwintig intochten lang, daarna nam Stefan de Walle het over."),
      vraag("Op welk Waddeneiland moeten vrouwen met Sunneklaas 's avonds van straat zijn?", ["Texel", "Vlieland", "Schiermonnikoog", "Ameland"], 3, "Dan zijn de straten van verklede mannen, de Sunneklazen."),
      vraag("Hoe heet de gehoornde duivel die in Oostenrijk met Sint-Nicolaas meeloopt?", ["Knecht Ruprecht", "Schmutzli", "Krampus", "Père Fouettard"], 2, "De Krampus loopt rond met kettingen en bellen en schrikt stoute kinderen af."),
      vraag("Hoe heet Sinterklaas in Zwitserland?", ["Kleeschen", "Sankt Klaus", "Samichlaus", "Nikolausli"], 2, "Samichlaus komt met zijn knecht Schmutzli."),
      vraag("Wat krijgen stoute Tsjechische kinderen van Mikuláš?", ["Aardappels of kolen", "Een zak zout", "Rauwe uien", "Een lege doos"], 0, "Mikuláš komt daar met een engel en een duivel."),
      vraag("Waarom is een chocoladeletter I dikker dan een W?", ["Anders breekt hij", "Allemaal even zwaar", "Traditie uit Spanje", "Hij is zeldzamer"], 1, "Smalle letters worden dikker of breder gemaakt. Niemand komt chocola tekort."),
      vraag("In welk lettertype worden chocoladeletters meestal gegoten?", ["Egyptienne", "Comic Sans", "Arial", "Times"], 0, "Een letter met dikke, blokvormige schreven."),
      vraag("Welke onderwijzer liet de Sint rond 1850 voor het eerst per stoomboot komen?", ["Hieronymus van Alphen", "Jan Schenkman", "Jan Pieter Heije", "Theo Thijssen"], 1, "Daarvoor kwam hij gewoon over de daken, zonder boot."),
      vraag("Waar vinden Poolse kinderen op 6 december vaak hun cadeautjes?", ["Onder hun kussen", "In de brievenbus", "Achter de kachel", "In de koelkast"], 0, "Onder het kussen, of in een schoen die ze eerst flink gepoetst hebben."),
      vraag("Wat betekende het Franse woord cadeau oorspronkelijk?", ["Een versierde hoofdletter", "Een klein pakje", "Een gouden munt", "Een strik"], 0, "Een hoofdletter met krullen. Daar past een chocoladeletter mooi bij."),
      vraag("Wat betekent het Duitse woord Gift?", ["Cadeau", "Vergif", "Bruidsschat", "Fooi"], 1, "Geef een Duitser dus nooit een Gift. De bruidsschat heet daar wel Mitgift."),
      vraag("Het Droste-effect, een plaatje in een plaatje, is genoemd naar een blik met wat erin?", ["Koffie", "Pepernoten", "Cacaopoeder", "Thee"], 2, "Op het blik stond een verpleegster met een blik met een verpleegster met een blik..."),

      // ---------- quiz uit de 1000: weetjes (30 nov) ----------
      vraag("Welke van deze vruchten is botanisch gezien een bes?", ["Aardbei", "Banaan", "Framboos", "Braam"], 1, "De banaan is een echte bes; aardbei, framboos en braam zijn dat juist niet."),
      vraag("Welk voedsel bederft vrijwel nooit, zolang het goed afgesloten blijft?", ["Rijst", "Kaas", "Chocola", "Honing"], 3, "Honing is zo zuur en zo droog dat bacteriën er geen kans krijgen."),
      vraag("Wat bestond er het eerst op aarde?", ["Bomen", "Dinosaurussen", "Bloemen", "Haaien"], 3, "De eerste haaiachtigen zwommen rond zo'n 450 miljoen jaar geleden; bomen kwamen pas zo'n 385 miljoen jaar geleden."),
      vraag("Welk land heeft de meeste piramides?", ["Soedan", "Egypte", "Mexico", "Peru"], 0, "Soedan heeft er ruim tweehonderd, Egypte zo'n honderddertig."),
      vraag("Welk dier is familie van de olifant?", ["Het nijlpaard", "De neushoorn", "De zeekoe", "De walrus"], 2, "Zeekoeien hebben zelfs nageltjes op hun flippers, net als olifanten."),
      vraag("Hoeveel weegt een gewone stapelwolk ongeveer?", ["Een kilo", "Honderd kilo", "Vijfhonderdduizend kilo", "Duizend kilo"], 2, "Dat is zo zwaar als honderd olifanten, maar verspreid over een kubieke kilometer."),
      vraag("Hoeveel tandjes heeft een tuinslak ongeveer?", ["Duizenden", "Nul", "Twee", "Tweeëndertig"], 0, "Ze zitten in rijen op een soort raspende tong en groeien steeds opnieuw aan."),

      // ---------- quiz uit de 1000: popcultuur (30 nov) ----------
      vraag("Welk beroep had Mario in zijn allereerste spel, Donkey Kong?", ["Timmerman", "Loodgieter", "Brandweerman", "Kok"], 0, "Pas in Mario Bros werd hij loodgieter."),
      vraag("Wie schreef Nothing Compares 2 U, de wereldhit van Sinéad O'Connor?", ["Bono", "George Michael", "Prince", "Sting"], 2, "Prince schreef het in de jaren tachtig voor zijn zijproject The Family."),
      vraag("Uit welk land komt Tetris?", ["Japan", "Verenigde Staten", "Zweden", "Sovjet-Unie"], 3, "Alexey Pajitnov bedacht het in 1984 op een computerinstituut in Moskou."),
      vraag("Wie maakte het opstartgeluidje van Windows 95?", ["Jean-Michel Jarre", "Moby", "Bill Gates", "Brian Eno"], 3, "En hij maakte het op een Mac, gaf hij later toe."),
      vraag("In welk land werd het eerste Grand Theft Auto gemaakt?", ["Verenigde Staten", "Canada", "Engeland", "Schotland"], 3, "In Dundee, door DMA Design, dat later Rockstar North werd."),
      vraag("Wie schreef I Will Always Love You, later een wereldhit voor Whitney Houston?", ["Dolly Parton", "Whitney zelf", "Mariah Carey", "Diana Ross"], 0, "Dolly schreef en zong het al in 1974."),
      vraag("Uit welk land komt Technotronic, bekend van Pump Up the Jam?", ["Nederland", "België", "Duitsland", "Verenigde Staten"], 1, "Het project van de Belg Jo Bogaert haalde de tweede plek in Amerika."),
      vraag("Wat eet Eleven het liefst in Stranger Things?", ["Pannenkoeken", "Donuts", "Pizza", "Wafels"], 3, "Diepvrieswafels van het merk Eggo, die ze zelfs uit de supermarkt steelt."),
    ],
  };
})();
