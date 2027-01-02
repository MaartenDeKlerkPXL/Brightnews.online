# Hoe de Limburg-pagina en de nieuwsbrieven tot stand kwamen

Voor "Goed nieuws in beeld" staat hetzelfde in `playground/goed-nieuws-in-beeld/`.
Alle besluiten, bronnen en open punten staan in `TODO.md`, punt 91 (Limburg) en
punt 49 (de algemene nieuwsbrief).

## De opdracht van Maarten (23 december 2026, spelling bijgewerkt)

- "Voor elke provincie een subdomein pagina maken, bv limburg.brightnews.online
  of brightnews.online/limburg. Hier worden alleen de NL Limburgse artikels
  getoond en daaronder een sectie met de rest van NL."
- "In dezelfde stijl als huidige BrightNews, maar misschien ergens met een
  Limburgse vlag."
- Over de vlag: "met leeuw, vlag in het landschap".
- Over de nieuwsbrief: gratis, 3 tot 5 verhalen per week, op vrijdag, en pas
  weg als Maarten de week heeft goedgekeurd.

## Behouden, en waarom

| Keuze | Waarom |
| --- | --- |
| `brightnews.online/limburg` | Eén domein per repo bij GitHub Pages; inloggen en instellingen werken er meteen. |
| De stijl van BrightNews | Limburg hoort bij de site en is geen apart merk. |
| Een getekend landschap met de vlag | Herkenbaar Limburgs, zonder foto's waar rechten op zitten. |
| Plaats en datum aan het begin van de tekst | Zoals in de krant: je ziet meteen of het bij jou in de buurt is. |
| Eén week per pagina | Er zijn te weinig verhalen voor elke dag nieuw nieuws. |
| Goedkeuren met de hand | Het gaat om mensen en bedrijven uit de buurt; een fout valt snel op. |
| Nieuwsbrief met tekst en links, zonder foto's | Geen fotorechten, en leesbaar in elk mailprogramma. |

## Afgevallen, en waarom

| Idee | Waarom niet |
| --- | --- |
| Limburg vervangt de hele site | Te weinig verhalen om elke dag voor terug te komen. |
| Een subdomein per provincie | Vraagt per provincie een eigen repo of andere hosting. |
| De twee Limburgen in één | Lezers willen nieuws van hun eigen kant van de grens. |
| Noord-Brabant erbij | Dan is het niet meer lokaal. |
| De vlag bij de titel of als band bovenaan | Het landschap werd gekozen. |
| Foto's van de bronsites | Daar hebben we geen toestemming voor. |

## AI

Claude kiest elke week de berichten en vat ze samen. De volledige opdracht staat
in `backend/limburg-prompt.md`. Er staan geen AI-beelden op de pagina of in de
nieuwsbrief.

## Bronnen en licenties

| Onderdeel | Bron | Licentie |
| --- | --- | --- |
| Vlag van Limburg | Wikimedia Commons, `Flag of Limburg (Netherlands).svg` | publiek domein |
| Landschap | zelf getekend (SVG in `limburg.html`) | eigen werk |
| Berichten van gemeenten en provincies | per bron nagekeken, zie `BRONNEN` in `backend/limburg.js` | geen voorbehoud op de tekst gevonden |
| Berichten van het CBS | cbs.nl | CC BY 4.0, met bron en licentielink op de pagina |
| Lettertypes en iconen | dezelfde als de rest van de site | zie `css/fonts.css` en `assets/iconen.svg` |
