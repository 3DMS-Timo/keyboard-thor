/* Ingebouwde liedjes. Alleen traditionele liedjes en muziek waarvan het auteursrecht verlopen is.
   Notatie: noot + (kruis/mol) + octaaf, optioneel :duur in tellen (1 = kwartnoot).
   Voorbeeld: "C4 D4 E4:2 | R:1 G4:0.5"   R = rust, | = nieuwe regel. */
window.KH_SONGS = [
  {
    id: 'kortjakje', cat: 'Kinderliedjes', by: 'Traditioneel', bpm: 100,
    title: 'Altijd is Kortjakje ziek',
    aliases: ['Twinkle Twinkle Little Star', 'Ah vous dirai-je maman', 'Morgen kommt der Weihnachtsmann', 'ABC-lied'],
    notes: 'C4 C4 G4 G4 A4 A4 G4:2 | F4 F4 E4 E4 D4 D4 C4:2 | G4 G4 F4 F4 E4 E4 D4:2 | G4 G4 F4 F4 E4 E4 D4:2 | C4 C4 G4 G4 A4 A4 G4:2 | F4 F4 E4 E4 D4 D4 C4:2'
  },
  {
    id: 'vader-jacob', cat: 'Kinderliedjes', by: 'Traditioneel', bpm: 110,
    title: 'Vader Jacob',
    aliases: ['Frère Jacques', 'Brother John', 'Bruder Jakob'],
    notes: 'C4 D4 E4 C4 C4 D4 E4 C4 | E4 F4 G4:2 E4 F4 G4:2 | G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 | C4 G3 C4:2 C4 G3 C4:2'
  },
  {
    id: 'alle-eendjes', cat: 'Kinderliedjes', by: 'Traditioneel', bpm: 110,
    title: 'Alle eendjes zwemmen in het water',
    aliases: ['Alle meine Entchen'],
    notes: 'C4 D4 E4 F4 G4:2 G4:2 | A4 A4 A4 A4 G4:4 | A4 A4 A4 A4 G4:4 | F4 F4 F4 F4 E4:2 E4:2 | D4 D4 D4 D4 C4:4'
  },
  {
    id: 'maneschijn', cat: 'Kinderliedjes', by: 'Traditioneel (Frankrijk)', bpm: 100,
    title: 'In de maneschijn',
    aliases: ['Au clair de la lune'],
    notes: 'C4 C4 C4 D4 E4:2 D4:2 | C4 E4 D4 D4 C4:4 | C4 C4 C4 D4 E4:2 D4:2 | C4 E4 D4 D4 C4:4 | D4 D4 D4 D4 A3:2 A3:2 | D4 C4 B3 A3 G3:4 | C4 C4 C4 D4 E4:2 D4:2 | C4 E4 D4 D4 C4:4'
  },
  {
    id: 'haensschen', cat: 'Kinderliedjes', by: 'Traditioneel (Duitsland)', bpm: 110,
    title: 'Hänschen klein',
    aliases: ['Hansje klein'],
    notes: 'G4 E4 E4:2 F4 D4 D4:2 | C4 D4 E4 F4 G4 G4 G4:2 | G4 E4 E4:2 F4 D4 D4:2 | C4 E4 G4 G4 C4:4 | D4 D4 D4 D4 D4 E4 F4:2 | E4 E4 E4 E4 E4 F4 G4:2 | G4 E4 E4:2 F4 D4 D4:2 | C4 E4 G4 G4 C4:4'
  },
  {
    id: 'mary-lamb', cat: 'Kinderliedjes', by: 'Traditioneel (VS)', bpm: 110,
    title: 'Mary Had a Little Lamb',
    aliases: ['Mary had a little lamb'],
    notes: 'E4 D4 C4 D4 E4 E4 E4:2 | D4 D4 D4:2 E4 G4 G4:2 | E4 D4 C4 D4 E4 E4 E4 E4 | D4 D4 E4 D4 C4:4'
  },
  {
    id: 'row-boat', cat: 'Kinderliedjes', by: 'Traditioneel', bpm: 90,
    title: 'Row, Row, Row Your Boat',
    aliases: ['Row row row your boat'],
    notes: 'C4:1.5 C4:1.5 C4 D4:0.5 E4:1.5 | E4 D4:0.5 E4 F4:0.5 G4:3 | C5:0.5 C5:0.5 C5:0.5 G4:0.5 G4:0.5 G4:0.5 E4:0.5 E4:0.5 E4:0.5 C4:0.5 C4:0.5 C4:0.5 | G4 F4:0.5 E4 D4:0.5 C4:3'
  },
  {
    id: 'london-bridge', cat: 'Kinderliedjes', by: 'Traditioneel (Engeland)', bpm: 110,
    title: 'London Bridge Is Falling Down',
    aliases: ['London Bridge'],
    notes: 'G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2 | D4 E4 F4:2 E4 F4 G4:2 | G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2 | D4:2 G4:2 E4 C4:3'
  },
  {
    id: 'old-macdonald', cat: 'Kinderliedjes', by: 'Traditioneel', bpm: 120,
    title: 'Old MacDonald Had a Farm',
    aliases: ['Old MacDonald', 'Boer Harms'],
    notes: 'C4 C4 C4 G3 A3 A3 G3:2 | E4 E4 D4 D4 C4:3 G3 | C4 C4 C4 G3 A3 A3 G3:2 | E4 E4 D4 D4 C4:3 G3:0.5 G3:0.5 | C4 C4 C4 G3:0.5 G3:0.5 C4 C4 C4:2 | C4:0.5 C4:0.5 C4 C4:0.5 C4:0.5 C4 C4:0.5 C4:0.5 C4:0.5 C4:0.5 C4 C4 | C4 C4 C4 G3 A3 A3 G3:2 | E4 E4 D4 D4 C4:4'
  },
  {
    id: 'yankee-doodle', cat: 'Kinderliedjes', by: 'Traditioneel (VS)', bpm: 120,
    title: 'Yankee Doodle',
    aliases: [],
    notes: 'C4 C4 D4 E4 C4 E4 D4 G3 | C4 C4 D4 E4 C4:2 B3:2 | C4 C4 D4 E4 F4 E4 D4 C4 | B3 G3 A3 B3 C4:2 C4:2'
  },
  {
    id: 'happy-birthday', cat: 'Feest', by: 'Mildred & Patty Hill', bpm: 100,
    title: 'Happy Birthday',
    aliases: ['Happy Birthday to You', 'Verjaardag'],
    notes: 'G4:0.75 G4:0.25 A4 G4 C5 B4:2 | G4:0.75 G4:0.25 A4 G4 D5 C5:2 | G4:0.75 G4:0.25 G5 E5 C5 B4 A4 | F5:0.75 F5:0.25 E5 C5 D5 C5:3'
  },
  {
    id: 'saints', cat: 'Feest', by: 'Traditioneel (spiritual)', bpm: 120,
    title: 'When the Saints Go Marching In',
    aliases: ['Oh When the Saints', 'The Saints'],
    notes: 'C4 E4 F4 G4:4 | C4 E4 F4 G4:4 | C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4 | E4 E4 D4 C4:3 C4 E4:2 G4:2 G4 F4:3 | E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4'
  },
  {
    id: 'auld-lang-syne', cat: 'Feest', by: 'Traditioneel (Schotland)', bpm: 90,
    title: 'Auld Lang Syne',
    aliases: ['Nieuwjaarslied', 'Should auld acquaintance'],
    notes: 'C4 F4:1.5 F4:0.5 F4 A4 G4:1.5 F4:0.5 G4 A4:0.5 G4:0.5 | F4:1.5 F4:0.5 A4 C5 D5:3 D5 | C5:1.5 A4:0.5 A4 F4 G4:1.5 F4:0.5 G4 A4:0.5 G4:0.5 | F4:1.5 D4:0.5 D4 C4 F4:3'
  },
  {
    id: 'amazing-grace', cat: 'Feest', by: 'Traditioneel', bpm: 80,
    title: 'Amazing Grace',
    aliases: [],
    notes: 'D4 G4:2 B4:0.5 G4:0.5 B4:2 A4 G4:2 E4 D4:2 | D4 G4:2 B4:0.5 G4:0.5 B4:2 A4 D5:3 | B4 D5:1.5 B4:0.5 D5:0.5 B4:0.5 G4:2 D4 E4:1.5 G4:0.5 G4:0.5 E4:0.5 D4:2 | D4 G4:2 B4:0.5 G4:0.5 B4:2 A4 G4:3'
  },
  {
    id: 'jingle-bells', cat: 'Kerst', by: 'James Lord Pierpont', bpm: 120,
    title: 'Jingle Bells',
    aliases: ['Jingle bells refrein'],
    notes: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4 | F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 E4 D4 D4 E4 D4:2 G4:2 | E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:0.5 E4:4 | F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5 G4 G4 F4 D4 C4:4'
  },
  {
    id: 'stille-nacht', cat: 'Kerst', by: 'Franz Xaver Gruber', bpm: 90,
    title: 'Stille nacht',
    aliases: ['Silent Night', 'Stille Nacht, heilige Nacht'],
    notes: 'G4:1.5 A4:0.5 G4 E4:3 G4:1.5 A4:0.5 G4 E4:3 | D5:2 D5 B4:3 C5:2 C5 G4:3 | A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3 | A4:2 A4 C5:1.5 B4:0.5 A4 G4:1.5 A4:0.5 G4 E4:3 | D5:2 D5 F5:1.5 D5:0.5 B4 C5:3 E5:3 | C5 G4 E4 G4:1.5 F4:0.5 D4 C4:6'
  },
  {
    id: 'merry-christmas', cat: 'Kerst', by: 'Traditioneel (Engeland)', bpm: 120,
    title: 'We Wish You a Merry Christmas',
    aliases: ['Merry Christmas'],
    notes: 'G4 C5 C5:0.5 D5:0.5 C5:0.5 B4:0.5 A4 A4 | A4 D5 D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4 G4 | G4 E5 E5:0.5 F5:0.5 E5:0.5 D5:0.5 C5 A4 | G4:0.5 G4:0.5 A4 D5 B4 C5:2'
  },
  {
    id: 'ode-an-die-freude', cat: 'Klassiek', by: 'Ludwig van Beethoven', bpm: 100,
    title: 'Ode an die Freude',
    aliases: ['Ode aan de vreugde', 'Ode to Joy', 'Negende symfonie', 'Europees volkslied'],
    notes: 'E4 E4 F4 G4 G4 F4 E4 D4 | C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 | E4 E4 F4 G4 G4 F4 E4 D4 | C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2 | D4 D4 E4 C4 D4 E4:0.5 F4:0.5 E4 C4 | D4 E4:0.5 F4:0.5 E4 D4 C4 D4 G3:2 | E4 E4 F4 G4 G4 F4 E4 D4 | C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2'
  },
  {
    id: 'fur-elise', cat: 'Klassiek', by: 'Ludwig van Beethoven', bpm: 70,
    title: 'Für Elise',
    aliases: ['Voor Elise', 'Fur Elise'],
    notes: 'E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5 | C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 G#4:0.5 B4:0.5 C5:1.5 | E4:0.5 E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5 | C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 C5:0.5 B4:0.5 A4:3'
  },
  {
    id: 'menuet-g', cat: 'Klassiek', by: 'Christian Petzold (Notenboekje Anna Magdalena Bach)', bpm: 110,
    title: 'Menuet in G',
    aliases: ['Minuet in G', 'Bach menuet'],
    notes: 'D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 A4:3 | D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 D5 G4 G4 | E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 G5 G4 G4 | C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 | A4 B4:0.5 A4:0.5 G4:0.5 F#4:0.5 G4:3'
  },
  {
    id: 'wiegenlied', cat: 'Klassiek', by: 'Johannes Brahms', bpm: 80,
    title: 'Wiegenlied',
    aliases: ['Slaapliedje van Brahms', 'Brahms Lullaby', 'Guten Abend, gut Nacht'],
    notes: 'E4:0.5 E4:0.5 G4:2 E4:0.5 E4:0.5 G4:2 E4:0.5 G4:0.5 C5 B4:1.5 A4:0.5 A4 G4 | D4:0.5 E4:0.5 F4 D4 D4:0.5 E4:0.5 F4:2 D4:0.5 F4:0.5 B4:0.5 A4:0.5 G4 B4 C5:2 | C4:0.5 C4:0.5 C5:2 A4:0.5 F4:0.5 G4:2 E4:0.5 C4:0.5 F4 G4 A4 G4:2 | C4:0.5 C4:0.5 C5:2 A4:0.5 F4:0.5 G4:2 E4:0.5 C4:0.5 F4 E4 D4 C4:2'
  },
  {
    id: 'nachtmusik', cat: 'Klassiek', by: 'Wolfgang Amadeus Mozart', bpm: 110,
    title: 'Eine kleine Nachtmusik',
    aliases: ['Serenade nr. 13', 'Kleine nachtmuziek'],
    notes: 'G4 R:0.5 D4:0.5 G4 R:0.5 D4:0.5 G4:0.5 D4:0.5 G4:0.5 B4:0.5 D5:2 | C5 R:0.5 A4:0.5 C5 R:0.5 A4:0.5 C5:0.5 A4:0.5 F#4:0.5 A4:0.5 D4:2'
  },
  {
    id: 'greensleeves', cat: 'Klassiek', by: 'Traditioneel (Engeland, 16e eeuw)', bpm: 100,
    title: 'Greensleeves',
    aliases: ['What Child Is This'],
    notes: 'A4 C5:2 D5 E5:1.5 F5:0.5 E5 D5:2 B4 G4:1.5 A4:0.5 B4 | C5:2 A4 A4:1.5 G#4:0.5 A4 B4:2 G#4 E4:2 | A4 C5:2 D5 E5:1.5 F5:0.5 E5 D5:2 B4 G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 G#4:1.5 F#4:0.5 G#4 A4:3 | G5:3 G5:1.5 F#5:0.5 E5 D5:2 B4 G4:1.5 A4:0.5 B4 | C5:2 A4 A4:1.5 G#4:0.5 A4 B4:2 G#4 E4:3 | G5:3 G5:1.5 F#5:0.5 E5 D5:2 B4 G4:1.5 A4:0.5 B4 | C5:1.5 B4:0.5 A4 G#4:1.5 F#4:0.5 G#4 A4:3'
  },
  {
    id: 'bergkoning', cat: 'Klassiek', by: 'Edvard Grieg', bpm: 110,
    title: 'In de hal van de bergkoning',
    aliases: ['In the Hall of the Mountain King', 'Peer Gynt'],
    notes: 'B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4 | F4:0.5 C#4:0.5 F4 E4:0.5 C4:0.5 E4 | B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:0.5 B4:0.5 | A4:0.5 F#4:0.5 D4:0.5 F#4:0.5 A4:2'
  }
];
