# Keyboard Hulp

Een oefenapp voor keyboard, voor **Android** en **Windows**.
Typ de naam van een liedje en de app zet **alle noten met letters** op een keyboard met **61 toetsen** (C2 tot C7).

![Icoon](app-icon.png)

## Wat kan de app?

- **Zoeken op liedjesnaam**: ook andere namen werken, zoals *Twinkle Twinkle Little Star* voor *Altijd is Kortjakje ziek*.
- **Keyboard met 61 toetsen**: elke toets van het liedje krijgt een gekleurd stickertje met de letter. De noot die je nu moet spelen licht op, de volgende heeft een stippelring.
- **LCD-schermpje**: toont de huidige noot (met octaaf) en de vier noten die daarna komen.
- **Alle noten op een rij**: het hele liedje in gekleurde vakjes met letters, per regel. Een breder vakje is een langere noot. Tik op een vakje om erheen te springen.
- **Stap voor stap** (pijltjes of de pijltjestoetsen op je toetsenbord) of **automatisch afspelen** met geluid en instelbaar tempo.
- **Oefenen**: de app wacht tot je de juiste toets speelt. Fout? Dan flitst de toets rood.
- **Echt keyboard aansluiten** (Windows): verbind je keyboard via USB/MIDI en de app gaat vanzelf verder als je de juiste toets indrukt.
- **Transponeren** in halve tonen, **inzoomen** op het stuk van het keyboard dat je nodig hebt.
- **Do Re Mi** in plaats van letters, kruisen of mollen, octaafnummers: in te stellen.
- **Eigen liedjes** invoeren en bewaren.
- **MIDI-bestanden importeren**: de app haalt de melodie uit een `.mid`-bestand. Zo kun je elk liedje toevoegen waarvan je een MIDI-bestand hebt.

### Ingebouwde liedjes

Altijd is Kortjakje ziek, Vader Jacob, Alle eendjes zwemmen in het water, In de maneschijn, Hänschen klein, Mary Had a Little Lamb, Row Row Row Your Boat, London Bridge, Old MacDonald, Yankee Doodle, Happy Birthday, When the Saints, Auld Lang Syne, Amazing Grace, Jingle Bells, Stille nacht, We Wish You a Merry Christmas, Ode an die Freude, Für Elise, Menuet in G, Wiegenlied (Brahms), Eine kleine Nachtmusik, Greensleeves, In de hal van de bergkoning.

Alle ingebouwde liedjes zijn traditioneel of vrij van auteursrecht. Moderne liedjes (pop, film, ...) zitten er bewust niet in; die voeg je zelf toe met **Nieuw** of **MIDI**.

## De apps downloaden

De apps worden automatisch gebouwd door **GitHub Actions** (bestand `.github/workflows/build.yml`).

1. Ga in je repository naar het tabblad **Actions** en open de laatste geslaagde run van *Apps bouwen*.
2. Onderaan bij **Artifacts** staan:
   - `KeyboardHulp-Android` met `KeyboardHulp-Android.apk`
   - `KeyboardHulp-Windows` met de installer (`KeyboardHulp-Setup-x.y.z.exe`) en een versie zonder installatie (`KeyboardHulp-Portable-x.y.z.exe`)

Een echte download-pagina maken? Zet een tag, dan komen de bestanden in **Releases**:

```bash
git tag v1.0.0
git push origin v1.0.0
```

### Installeren op Android

Open het `.apk`-bestand op je telefoon of tablet en sta *installeren uit onbekende bronnen* toe voor je browser of bestandsbeheerder.
Het is een debug-build: wil je een nieuwere versie installeren en lukt dat niet, verwijder dan eerst de oude app. (Je eigen liedjes staan in de app zelf en verdwijnen dan ook.)

### Installeren op Windows

Start `KeyboardHulp-Setup-…exe`. Windows SmartScreen kan waarschuwen omdat de app niet digitaal ondertekend is: kies **Meer info** en daarna **Toch uitvoeren**.

## Noten zelf invoeren

| Schrijf          | Betekent                                   |
|------------------|--------------------------------------------|
| `C4 D4 E4`       | Noten met octaaf. De middelste C is `C4`.  |
| `D E F`          | Zonder octaaf geldt het vorige octaaf.     |
| `F#4` of `Fis4`  | Kruis (zwarte toets)                       |
| `Bb3` of `Bes3`  | Mol (zwarte toets)                         |
| `G4:2`           | Halve noot (2 tellen)                      |
| `E4:0.5`         | Achtste noot (een halve tel)               |
| `R` of `R:2`     | Rust                                       |
| `\|` of Enter    | Nieuwe regel                               |
| `Do4 Re Mi Sol`  | Do Re Mi mag ook                           |

Voorbeeld (*Alle eendjes*):

```
C4 D4 E4 F4 G4:2 G4:2 | A4 A4 A4 A4 G4:4
```

Een liedje vast in de app zetten voor iedereen? Voeg het toe aan `www/songs.js`.

## Zelf bouwen of aanpassen

Alles wat je ziet zit in de map `www/` (gewone HTML, CSS en JavaScript, geen build-stap nodig).

- **Snel bekijken**: open `www/index.html` via een lokale webserver, of start de Windows-versie:
  ```bash
  npm install
  npm start
  ```
- **Windows-installer** lokaal maken: `npm run dist:win` (resultaat in `dist/`).
- **Android** lokaal (Android Studio en JDK 21 nodig):
  ```bash
  npx cap add android
  npx cap sync android
  npx cap open android
  ```

### Opbouw

```
www/                 de app zelf (werkt offline)
  index.html
  style.css
  songs.js           ingebouwde liedjes
  music.js           noten lezen, namen, MIDI-import
  app.js             scherm, keyboard, afspelen, oefenen
  icon.png
main.js              Windows-venster (Electron)
capacitor.config.json  Android-app (Capacitor)
app-icon.png         icoon voor Windows
app-icon-1024.png    icoon voor Android
.github/workflows/build.yml  bouwt APK + Windows-exe op GitHub
```

Er zijn bewust maar twee mappen (`www` en `.github/workflows`), zodat je alles ook via de GitHub-website kunt uploaden.
