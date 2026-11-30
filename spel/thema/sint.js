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
  const vraag = (tekst, opties, goed) => ({ tekst, aan: true, vraag: { opties, goed, winst: PAK, verlies: '' } });

  window.SPEL = {
    thema: 'sint',
    versie: 8,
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
      {tekst: "Pepernotenpong! {naam} speelt tegen {iemand}. Wie het eerst vijf punten heeft, wint.", aan: true, minispel: "pong"},
      {tekst: "Pepernotenjacht! {naam}, help de Sint pepernoten eten voordat de spookjes hem pakken.", aan: true, minispel: "pepernoten"},
      {tekst: "All we want for Christmas is {naam} singing this song.", aan: true, video: "https://www.youtube.com/watch?v=l3iEnBThkIc", wie: "solo"},

      // ---------- zingen en optreden ----------
      {tekst: "Zing \"Sinterklaas Kapoentje\" alsof je de zanger van een heavymetalband bent.", aan: true, energie: "wild", vanaf: 1},
      {tekst: "Zing \"Zie ginds komt de stoomboot\" met een zelfverzonnen tekst over {iemand}.", aan: true, energie: "middel", vanaf: 1},
      {tekst: "{naam}, je bent een countrylinedanceleraar. Leer ons in één minuut een dansje.", aan: true, energie: "wild", groot: true, vanaf: 1, wie: "groep"},
      {tekst: "Verzin ter plekke een Sinterklaasgedicht van acht regels over {iemand}.", aan: true, energie: "middel", vanaf: 1},

      // ---------- toneel en uitbeelden ----------
      {tekst: "Lees de hand van {iemand} en voorspel het komende jaar. Hoe specifieker, hoe beter.", aan: true, energie: "middel", vanaf: 1},
      {tekst: "Breng hectisch live verslag uit voor het journaal over een uit de hand gelopen sinterklaasspel.", aan: true, energie: "middel", vanaf: 1},
      {tekst: "Je krijgt een belangrijk telefoontje van de Kerstman. Hij is boos. Wij horen alleen jouw kant.", aan: true, energie: "middel", vanaf: 1},
      {tekst: "Ga de discussie aan: je weet zeker dat de aarde plat is. {iemand} is het niet met je eens.", aan: true, energie: "middel", timer: 60, vanaf: 1},
      {tekst: "Speel met {iemand} een beroemde filmscène na. De tafel raadt welke film het is.", aan: true, energie: "middel", timer: 60, vanaf: 1},
      {tekst: "Spreek je voornemen voor volgend jaar uit, in de stijl van een zweverige goeroe.", aan: true, energie: "middel", vanaf: 1},
      {tekst: "Vertel een verzonnen achtergrondverhaal over een cadeau op tafel, alsof je archeoloog bent.", aan: true, energie: "middel", vanaf: 1},
      {tekst: "Je bent een baby die voor het eerst een cadeau uitpakt. Laat zien hoe dat gaat.", aan: true, energie: "wild", vanaf: 1},
      {tekst: "De familiefoto. {naam}, jij bent de fotograaf: je hebt één minuut om de meest ongemakkelijke familiefoto aller tijden te maken.", aan: true, energie: "wild", groot: true, vanaf: 1},
      {tekst: "Catwalk! Loop een modeshow door de kamer met een cadeau op je hoofd. De tafel geeft een cijfer.", aan: true, energie: "wild", groot: true, vanaf: 1},

      // ---------- vertellen en bekennen ----------
      {tekst: "Vertel een gênante jeugdherinnering.", aan: true, energie: "rustig", vanaf: 1},
      {tekst: "Vertel over je meest recente aankoop waar je spijt van hebt.", aan: true, energie: "rustig", vanaf: 1},
      {tekst: "Vertel over het slechtste cadeau dat je ooit kreeg. En van wie.", aan: true, energie: "rustig", vanaf: 1},
      {tekst: "Hoe kwam jij erachter hoe het zat met Sinterklaas?", aan: true, energie: "rustig", vanaf: 1},
      {tekst: "De leugenaar. Vertel drie bijzondere dingen die je hebt meegemaakt, één ervan is verzonnen. De tafel stemt tegelijk. Van iedereen die erin trapt, pak je een cadeau af.", aan: true, energie: "rustig", groot: true, vanaf: 2},
      {tekst: "Vertel een mop. Lacht er niemand, dan vertel je er nog een.", aan: true, energie: "rustig", vanaf: 1},
      {tekst: "Stel een gênante vraag aan {iemand}. Geen antwoord? Dan geeft {iemand} jou een cadeau.", aan: true, energie: "rustig", vanaf: 2},
      {tekst: "Geef wie de minste cadeaus heeft een paar complimenten, zo overdreven dat het pijn doet.", aan: true, energie: "rustig", vanaf: 1},

      // ---------- tot je volgende beurt ----------
      {tekst: "Operaster. Alles wat je zegt tot je volgende beurt, zing je.", aan: true, energie: "middel", vanaf: 1, loopt: "beurt"},
      {tekst: "Praat met een accent tot je weer aan de beurt bent.", aan: true, energie: "rustig", vanaf: 1, loopt: "beurt"},
      {tekst: "Niet praten tot je weer aan de beurt bent. Wie jou aan het praten krijgt, pakt een cadeau van je af.", aan: true, energie: "rustig", vanaf: 2, loopt: "beurt"},
      {tekst: "Steel in de komende tien minuten ongemerkt een cadeau van iemand. Word je betrapt, dan geef je er twee terug.", aan: true, energie: "rustig", vanaf: 2, loopt: "lang"},

      // ---------- met de telefoon ----------
      {tekst: "Stuur iemand in je chats een voicebericht als Sinterklaas. Zonder uitleg.", aan: true, energie: "middel", vanaf: 1},

      // ---------- lijf en handigheid ----------
      {tekst: "Doe zeven push-ups met een cadeau op je rug. Valt het, dan begin je opnieuw.", aan: true, energie: "wild", vanaf: 1},
      {tekst: "Teken in één minuut een portret van {iemand}. De tafel raadt wie het is.", aan: true, energie: "middel", timer: 60, vanaf: 1},
      {tekst: "Doe een goocheltruc met een cadeau. Hij hoeft niet te lukken.", aan: true, energie: "middel", vanaf: 1},

      // ---------- cadeaus schuiven ----------
      {tekst: "Geef een cadeau aan degene die het zieligst kijkt. Iedereen mag zijn best doen.", aan: true, energie: "rustig", vanaf: 2},
      {tekst: "Verwissel twee cadeaus van twee andere spelers. Niemand mag protesteren.", aan: true, energie: "rustig", vanaf: 2},
      {tekst: "Houd een pleidooi waarom jij een cadeau van {iemand} verdient. De tafel stemt: genoeg duimen omhoog en het is van jou.", aan: true, energie: "rustig", timer: 60, vanaf: 2},
      {tekst: "Zet een cadeau op je hoofd en pak een cadeau af van {iemand}. Valt het cadeau van je hoofd? Dan geef je er twee aan {links}.", aan: true, energie: "rustig", vanaf: 2},
      {tekst: "Ruil je grootste cadeau met het kleinste cadeau dat er is.", aan: true, energie: "rustig", vanaf: 2},
      {tekst: "Ruil een cadeau met degene die het laatst jarig was.", aan: true, energie: "rustig", vanaf: 2},
      {tekst: "Iedereen met iets roods aan geeft een cadeau door naar links.", aan: true, energie: "rustig", vanaf: 2},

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
    ],
  };
})();
