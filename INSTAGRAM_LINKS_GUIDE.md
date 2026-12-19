# Instagram „Link in Bio“ ir kolekcijų gidas (DP FILMS)

## Nuorodos
- **Instagram profiliui:** `https://films.dominikphotofficial.lt/links` (nukreipia `301` į `/en/links/`)
- **Anglų k.:** `https://films.dominikphotofficial.lt/en/links/`
- **Lietuvių k.:** `https://films.dominikphotofficial.lt/lt/nuorodos/`
- **Žiemos kolekcija (EN):** `https://films.dominikphotofficial.lt/en/winter/`
- **Žiemos kolekcija (LT):** `https://films.dominikphotofficial.lt/lt/ziema/`

## Kaip pridėti naują Instagram įrašą
1. Įkelkite viršelio nuotrauką (4:5 arba 1:1 JPG) į:
   `/assets/instagram/<id>.jpg`
2. Atidarykite `/data/instagram-posts.json` ir pridėkite vieną naują objektą:
   ```json
   {
     "id": "naujas-irasas",
     "date": "2026-06-01",
     "title": { "en": "English title", "lt": "Lietuviškas pavadinimas" },
     "subtitle": { "en": "One short line.", "lt": "Viena trumpa eilutė." },
     "cover": "/assets/instagram/naujas-irasas.jpg",
     "target": { "en": "/en/filmography/frozen-time-what-if", "lt": "/lt/filmografija/frozen-time-what-if" },
     "visible": true
   }
   ```
   - `date` nustato rikiavimą (naujausi rodomi viršuje).
   - `visible: false` paslepia kortelę jos neištrinant.
   - `target` gali būti ir paprasta eilutė (pvz., `"/en/filmography/frozen-time-what-if"`).
3. Paleiskite `npm run build`, kad statiniai `/en/links/index.html` ir `/lt/nuorodos/index.html` puslapiai būtų sugeneruoti iš naujo (kortelės veikia ir be JavaScript).

## Saugumo pastaba
Aplankas `/data` lieka užblokuotas viešai HTTP prieigai (`server.js`), nes jame saugomas `submissions.json`. Puslapiai `instagram-posts.json` ir `collections.json` nuskaitomi serverio / build metu ir įrašomi tiesiai į HTML.
