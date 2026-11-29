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
    versie: 7,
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

    // De lijst 'Sint zegt' is leeg (Daniel, 28 nov): eerst de vormgeving van de kaartjes opbouwen, de inhoud komt als laatste.
    // Alle opdrachten van vóór die dag staan in assets/archief/opdrachten-sint-2026-11-28.js (en .json).
    lootjes: [],
  };
})();
