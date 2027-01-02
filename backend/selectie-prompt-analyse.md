# Analyse van de selectieprompt — voor Erik

Opgesteld 2026-09-10 (Maarten + Claude Opus 5), naar aanleiding van de
schoonmaaklijst van gepubliceerde missers.

## Erik: lees dit eerst, test het zelf, en geef je eigen bevindingen

**Er is bewust niets gewijzigd.** Niet aan `selectie-prompt.md`, niet aan de
code, niet aan de bronnenlijst. Dit document is een diagnose, geen patch.

Jij leest de artikelen dagelijks uit met Fable en beoordeelt of ze werkelijk
"bright" zijn. Jij ziet dus de uitkomst van deze prompt elke dag van dichtbij,
en dat is precies de kennis die hier ontbreekt. Wat hieronder staat komt uit
de logs — het zegt wat het model dóét, niet of jij het ermee eens bent.

Concreet verzoek:

1. **Lees de vier bevindingen hieronder** en leg ze naast wat je dagelijks
   ziet. Herken je het patroon, of wijkt jouw beeld af?
2. **Reproduceer de cijfers zelf** met de commando's die erbij staan. Ze
   draaien alleen tegen `data/selectie-log.json` en veranderen niets.
3. **Test een wijziging voordat hij vast staat**: prompt aanpassen → Action
   draaien → `data/selectie-log.json` teruglezen. Zoals in `CLAUDE.md`
   beschreven geeft een gewijzigde prompt-hash afgewezen items automatisch een
   herkansing, dus je ziet direct het verschil op vergelijkbare items.
4. **Geef je eigen oordeel terug** voordat er iets wordt doorgevoerd. De
   voorgestelde oplossingen hieronder zijn suggesties van iemand die de logs
   heeft gelezen, niet van iemand die de artikelen dagelijks beoordeelt.

Bevinding 1 is de belangrijkste: die verklaart waarschijnlijk een deel van wat
je bij het uitlezen tegenkomt.

## Waar deze analyse op rust

`backend/selectie-prompt.md` plus de laatste 300 beoordelingen in
`data/selectie-log.json`. Overal waar hieronder een getal staat, staat het
commando erbij waarmee je het narekent.

De rekenregel die de code toepast (en die in de commando's is nagebouwd):
gevoel ≥ 2 én formulering ≥ 2 én relevantie ≥ 2 én som ≥ 8.

---

## Bevinding 1 — de afwijslijst wordt overgeslagen

De prompt noemt letterlijk als afwijsreden: *"verzamel- en weekoverzichtitems
van andere media ('good news this week', 'what went right',
podcast-transcripten en andere linklijstjes)"*.

Alle vier zulke items in het log zijn **goedgekeurd**:

| Score | Bron | Titel |
|---|---|---|
| 9 (3/3/3) | Positive.News | What went right this week: the good news that matters |
| 9 (3/3/3) | GoodGoodGood.co | Good News This Week: September 5, 2026 – Bears, Bakeries… |
| 8 (2/3/3) | OptimistDaily.com | Podcast Transcript September 4th, 2026 — AI music banned… |
| 9 (3/3/3) | OptimistDaily.com | Podcast Transcript August 28th, 2026 — Niger restored 5 mil… |

De titels bevatten woordelijk de termen uit de afwijslijst.

**Vermoedelijke oorzaak, en die is mechanisch.** Onderaan de prompt staat:
*"Werk per item in deze volgorde: score eerst elk criterium afzonderlijk, en
leid dáárna het besluit af."* Dat instrueert het model om te beginnen bij de
inhoud. En de inhoud ván zo'n overzicht is oprecht positief — beren,
bakkerijen, Niger dat vijf miljoen hectare herstelt. Dus scoort het 3/3/3, en
tegen de tijd dat het besluit valt is de afwijslijst gepasseerd. De afwijzing
moet nu via de scores lopen, en dat is precies de route die faalt.

**Voorstel:** maak van de afwijslijst een poort vóór het scoren, met een eigen
veld in de JSON, bijvoorbeeld:

```json
{"nr": 1, "uitsluiting": "geen", "gevoel": 3, "formulering": 3, "relevantie": 3, "besluit": "ja", "reden": "..."}
```

met als toegestane waarden `geen`, `productnieuws`, `verzameleditie`,
`politiek`, `misdaad-of-ramp`, `listicle`, `te-weinig-inhoud`. De code wijst
dan af op dat veld, ongeacht de scores. Bijkomend voordeel: je kunt in het log
zien wélke categorie hoe vaak vangt, en dus of een afwijsregel werkt.

Narekenen:

```bash
node -e "const d=require('./data/selectie-log.json');const p=/good news|what went right|this week|roundup|podcast|highlights|and more/i;d.filter(x=>p.test(x.titel)).forEach(x=>console.log((x.gevoel>=2&&x.formulering>=2&&x.relevantie>=2&&x.totaal>=8?'DOOR ':'afgew'),x.totaal,x.titel.slice(0,60)))"
```

## Bevinding 2 — de schaal is in de praktijk één knop

Van de 68 items met totaalscore 9 hebben er **66 exact 3/3/3**. Bijna de helft
van alles wat wordt goedgekeurd krijgt dus dezelfde beoordeling.

Verdeling over de items die niet in de afwijslijst vielen:

| Criterium | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| gevoel | 5% | 23% | 29% | 43% | — |
| formulering | 3% | 13% | 37% | 46% | — |
| relevantie | 2% | 13% | 22% | 53% | 10% |

De 4 op relevantie wordt nauwelijks gebruikt. Er is dus geen middel om binnen
de goedgekeurde artikelen te onderscheiden wat écht sterk is — terwijl je dat
zou willen voor de volgorde op de homepage en voor de keuze welke artikelen in
een dagoverzicht komen.

**Voorstel:** maak de bovenste trede duurder. Het anker voor gevoel-3 is nu
*"hartverwarmend of echt hoopgevend"*, en dat past op vrijwel elk
goednieuwsartikel. Voeg een voorwaarde toe die de 3 schaars maakt — bijvoorbeeld
dat de reden een concreet mens, aantal of gevolg moet benoemen. Overweeg ook
een half zinnetje motivering per criterium in plaats van één reden voor het
geheel; modellen die per criterium moeten motiveren, differentiëren beter.

Narekenen:

```bash
node -e "const d=require('./data/selectie-log.json');const n=d.filter(x=>x.totaal===9);const c={};n.forEach(x=>{const k=x.gevoel+'/'+x.formulering+'/'+x.relevantie;c[k]=(c[k]||0)+1});console.log(c)"
```

## Bevinding 3 — het model leunt zelf de verkeerde kant op

In **21 van de 300 gevallen (7%)** wijkt het besluit van het model af van de
rekenregel in de code. Alle 21 in dezelfde richting: het model zegt "ja" bij
scores 2/2/3 = 7, terwijl de regel "nee" zegt.

Welke items dat zijn, is veelzeggend:

- *Amid scrutiny, Texas agencies are blocked from spending…* — staat op de
  schoonmaaklijst
- *Federal judge halts data center construction…* — staat ook op de
  schoonmaaklijst
- *Why managers struggle with coaching…*
- *How to choose a fertility clinic…*
- *Need an excuse to hike? Jane Goodall's nonprofit calls…*

Precies de politieke stukken en de zelfhulp-listicles. Het model wíl die
publiceren; alleen de rekensom houdt ze tegen.

Dat is tegelijk geruststellend en zorgelijk. Geruststellend: drempel 8 vangt
ze aantoonbaar — niet aan die drempel komen. Zorgelijk: het laat zien dat de
prompt die categorieën niet echt overbrengt. Productnieuws heeft twee
ijkvoorbeelden; politiek heeft één regel zonder uitleg of voorbeeld
(*"politiek gekleurde of polariserende onderwerpen"*), en zelfhulp-listicles
staan alleen tussen haakjes genoemd.

**Voorstel:** geef politiek en listicles hetzelfde gewicht als productnieuws —
een eigen ijkvoorbeeld met uitleg. Het Texas-camerastuk is een goede kandidaat,
met als redenering: dit is alleen goed nieuws als je er politiek zo over denkt,
en dát is de toets. Laat daarnaast de mismatch tussen model-besluit en
rekenregel als getal meelopen in het log; loopt dat percentage op na een
promptwijziging, dan drijft het model af.

Narekenen:

```bash
node -e "const d=require('./data/selectie-log.json');const r=x=>x.gevoel>=2&&x.formulering>=2&&x.relevantie>=2&&x.totaal>=8;const o=d.filter(x=>(x.besluit==='ja')!==r(x));console.log(o.length+'/'+d.length);o.forEach(x=>console.log(x.besluit,x.gevoel+'/'+x.formulering+'/'+x.relevantie,x.titel.slice(0,60)))"
```

## Bevinding 4 — geen promptprobleem, maar het vervuilt de cijfers

**8% van alle beoordelingen wordt afgewezen omdat de tekst onleesbaar is** —
website-navigatie of broncode in plaats van artikeltekst.

| Bron | Onleesbaar | Van totaal |
|---|---|---|
| Sciencenews.org | 12 | 15 (80%) |
| BBC.com/culture | 4 | 19 (21%) |
| ReasonsToBeCheerful.world | 2 | 14 (14%) |
| Newatlas.com | 4 | 70 (6%) |

Dit verandert het advies uit punt 17 van `TODO.md` (bronnen saneren). Sciencenews
en BBC/culture leveren geen slecht nieuws aan — hun tekst wordt **verkeerd
uitgelezen**. Ze schrappen is het verkeerde antwoord; de extractie repareren is
het juiste. Newatlas is een ander geval: 70 items voor 5 treffers, en daar is
de tekst wél leesbaar. Dat is simpelweg een bron die niet bij BrightNews past.

Narekenen:

```bash
node -e "const d=require('./data/selectie-log.json');const p=/onleesbaar|website-code|website-navigatie|onvoldoende inhoud|te weinig inhoud/i;const o=d.filter(x=>p.test(x.reden));const c={};o.forEach(x=>c[x.bron]=(c[x.bron]||0)+1);console.log(o.length+'/'+d.length,c)"
```

## Nog een observatie om samen te wegen

**57% van alles wat wordt goedgekeurd komt van een site die zelf al goed nieuws
verzamelt**: Good Good Good, Optimist Daily, Positive News, Squirrel News.

Dat is geen fout, maar het is wel de voedingsbodem onder bevinding 1: hoe meer
je uit curatiesites haalt, hoe vaker hun weekoverzichten in de invoer zitten.
Squirrel News zit op 93% acceptatie en is per definitie een dienst die
andermans nieuws bundelt. Waard om tegen het licht te houden.

Acceptatiegraad per bron, volgens de rekenregel:

| Bron | Door | Items | % |
|---|---|---|---|
| Squirrel-News.net | 27 | 29 | 93% |
| GoodNewsNetwork.org | 21 | 25 | 84% |
| Adventure-Journal.com | 8 | 11 | 73% |
| GoodGoodGood.co | 30 | 45 | 67% |
| Positive.News | 2 | 3 | 67% |
| ReasonsToBeCheerful.world | 8 | 14 | 57% |
| Openaccessgovernment.org | 2 | 7 | 29% |
| OptimistDaily.com | 6 | 27 | 22% |
| Ww2.kqed.org/mindshift | 2 | 9 | 22% |
| NPR.org | 2 | 11 | 18% |
| Newatlas.com | 5 | 70 | 7% |
| Sciencenews.org | 1 | 15 | 7% |
| BBC.com/culture | 0 | 19 | 0% |
| YesMagazine.org | 0 | 10 | 0% |
| Theecologist.org | 0 | 5 | 0% |

## Wat vooral níét veranderd moet worden

- **De kernregel.** Dat een gered dier of een geholpen gezin telt als goed
  nieuws, ook al was de aanleiding naar, is een subtiel onderscheid dat
  modellen normaal verprutsen. De twee ijkvoorbeelden erbij doen hun werk.
- **De drempel van 8.** Die vangt aantoonbaar de gevallen waar het model zelf
  te soepel is (bevinding 3).
- **De afwijslijst voor productnieuws.** Die wérkt: 59 items kregen alle scores
  0, met redenen als "zuivere productlancering zonder maatschappelijke
  betekenis". Het probleem zit bij de categorieën die géén ijkvoorbeeld hebben.

---

# Bijlage: de negen gepubliceerde missers van run 1 en 2

Vastgelegd op 2026-09-10 als bewijsmateriaal voor het bijstellen van de
selectieprompt. **Dit is geen opruimlijst.** De site staat geparkeerd achter
`binnenkort.html`, dus deze artikelen doen op dit moment weinig kwaad; het
belangrijkste is dat ze gedocumenteerd staan zodat de prompt zo bijgesteld kan
worden dat dit type er in de toekomst niet meer doorheen komt.

Alle negen staan in `articles/manifest.json` en dus in de sitemap: negen
artikelen × vijf talen is 45 geïndexeerde URL's. Wordt er ooit besloten ze
weg te halen, houd dan de regel uit `CLAUDE.md` aan: statische artikelpagina's
worden niet verwijderd, want geïndexeerde URL's mogen niet sterven. Uit de feed
en uit de sitemap halen met een `noindex` erop kan wel.

Ze komen niet vanzelf terug: de pipeline houdt in `seen_links.json` bij welke
bronlinks al gepubliceerd zijn (status `sent`), en alleen afgewezen items
krijgen een herkansing bij een gewijzigde prompt.

## Productnieuws

### Kia teasert grotere camper-broer van PV5
- **Gepubliceerd:** 2026-09-05 · Tech · id `178864608674649fh0dl49`
- **Waar het over gaat:** Kia gaat over minder dan twee weken de productieversie van de PV7 onthullen tijdens de IAA Transportation show in Hannover. De PV7 is het grotere familielid van de populaire PV5, o…
- **Waarom dit niet goed genoeg is:** Een aankondiging dat er binnenkort iets aangekondigd wordt. Niemand geholpen, niets opgelost. Staat als ijkvoorbeeld in de afwijslijst en kwam er tóch doorheen.

### Budgetscooter met luxe features van Ather
- **Gepubliceerd:** 2026-09-05 · Tech · id `1788646140552gfkjr3900`
- **Waar het over gaat:** Ather Energy brengt met de Konarc een budgetscooter uit die functies biedt die normaal bij luxe auto's horen. De basisversie start bij iets meer dan 1000 dollar. De scooter beschik…
- **Waarom dit niet goed genoeg is:** Reclamefolder in nieuwsvorm: prijs, dashboardformaat en app-functies. Geen maatschappelijke kern.

## Politiek en rechtszaken

### Texas stopt geld voor Flock-camera's
- **Gepubliceerd:** 2026-09-05 · Tech · id `1788647519997iqucy27jj`
- **Waar het over gaat:** Gouverneur Greg Abbott heeft alle Texaanse overheidsinstanties opgedragen te stoppen met het financieren van Flock-camera's, na toenemende zorgen over de AI-gestuurde surveillancet…
- **Waarom dit niet goed genoeg is:** Alleen goed nieuws als je surveillancecamera’s afwijst. De kern van het stuk is bovendien iets wat misging: dertig miljoen dollar verkeerd besteed.

### Rechter blokkeert datacenter op federale grond bij Boulder City
- **Gepubliceerd:** 2026-09-05 · Environment · id `1788647298148ob78z37jl`
- **Waar het over gaat:** Een federale administratieve rechtbank heeft de vergunning voor de bouw van een groot datacenter bij Boulder City tijdelijk ingetrokken. Het Interior Board of Land Appeals oordeeld…
- **Waarom dit niet goed genoeg is:** Een rechter die een vergunning intrekt omdat die ten onrechte was verleend. Positief alleen vanuit één standpunt, en de kern is een fout van een overheidsinstantie.

## Verzameledities

### Superieure hartsoftware en meer goed nieuws
- **Gepubliceerd:** 2026-09-05 · Health · id `1788645141480uux502u0y`
- **Waar het over gaat:** Deze week bracht meerdere doorbraken in de gezondheidszorg. Onderzoekers van Imperial College London ontwikkelden software die hartziekten binnen tien seconden kan opsporen via ECG…
- **Waarom dit niet goed genoeg is:** Meerdere losse doorbraken achter elkaar geplakt; de bron was zelf al een weekoverzicht.

### AI-muziek geweerd uit Australische hitlijsten
- **Gepubliceerd:** 2026-09-05 · Science · id `178864553146221lp57tcj`
- **Waar het over gaat:** In de Optimist Daily-podcast van 4 september 2026 komen meerdere positieve nieuwsitems aan bod: AI-gegenereerde muziek wordt geweerd uit de hitlijsten van Australië, de Roman-teles…
- **Waarom dit niet goed genoeg is:** Samenvatting van een podcast-transcript van Optimist Daily met meerdere niet-verwante items.

### Flessen redden dolfijnen en meer goed nieuws
- **Gepubliceerd:** 2026-09-06 · Environment · id `1788668077914dbmh5cikz`
- **Waar het over gaat:** Een simpele uitvinding met lege plastic flessen aan visnetten vermindert de bijvangst van dolfijnen met 88 procent, ontdekte een emeritus mariene bioloog. Vlaanderen sluit dolfinar…
- **Waarom dit niet goed genoeg is:** Dolfijnen, een Vlaams dolfinarium en India in één artikel. Titel eindigt letterlijk op "en meer goed nieuws".

### Colombia beschermt Amazone, groen bouwmateriaal en zonnedak Londen
- **Gepubliceerd:** 2026-09-07 · Environment · id `178880299686709ez84b3k`
- **Waar het over gaat:** President Gustavo Petro heeft vlak voor het einde van zijn ambtstermijn 42% van het Colombiaanse Amazonegebied permanent beschermd tegen nieuwe mijnbouw- en olieprojecten, wat het…
- **Waarom dit niet goed genoeg is:** Drie niet-verwante onderwerpen in de titel zelf. Bevat wel een sterk verhaal (42% van de Colombiaanse Amazone beschermd) dat een eigen artikel had moeten zijn.

### Juli-hoogtepunten: water, transport en wandelen
- **Gepubliceerd:** 2026-09-03 · Environment · id `1788452380111ptqqwf1nc`
- **Waar het over gaat:** In juli werden wereldwijd positieve initiatieven gelanceerd. In India kregen meer dan 100 miljoen plattelandshuishoudens toegang tot drinkwater. Porto bood gratis openbaar vervoer…
- **Waarom dit niet goed genoeg is:** Maandoverzicht van andermans hoogtepunten: India, Porto en de NHS in één stuk.

## Aanvulling 2026-09-20 — een tiende misser, en hoe hij gevonden werd

Deze kwam niet uit een logbestand maar uit een toevallige steekproef: bij het
testen van de deel-previews op LinkedIn plakte Maarten vier willekeurige
artikelen in het berichtvenster, en bij de vierde was zijn reactie meteen "dat
is geen goed artikel voor BrightNews". Dat zegt iets over de vindbaarheid van
dit type: het valt pas op als je een artikel los tegenkomt, niet als het
tussen 150 kaarten op de homepage staat.

### 15% korting op Athleta in september 2026
- **Gepubliceerd:** 2026-09-02 · id `1788322035532buhquc0ri`
- **Bron:** `cntraveler.com/story/athleta-promo-code` — een pagina met
  kortingscodes, geen nieuwsartikel.
- **Waar het over gaat:** Athleta geeft 15% korting op loungewear en
  sportsets, met Labor Day-acties tot 70% korting.
- **Waarom dit niet goed genoeg is:** Dit is geen nieuws maar een
  winkelaanbieding. Er is geen gebeurtenis, geen mens die geholpen wordt en
  geen afloop — alleen een prijsverlaging bij een kledingmerk. Het is een
  scherpere variant van de Ather-scooter hierboven: daar was het nog
  productnieuws met nieuwswaarde-vermomming, hier staat de kortingscode
  letterlijk in de bron-URL.

**Wat dit toevoegt aan de vier bevindingen:** de afwijslijst noemt
productaankondigingen, maar niet met zoveel woorden de categorie *koopjes,
kortingen en aanbiedingen*. Een bron-URL die `promo-code`, `deal`, `discount`
of `coupon` bevat is een signaal dat je vóór de beoordeling kunt gebruiken, in
plaats van erop te hopen dat het model het onderweg wegstreept — precies het
patroon uit bevinding 1, waar scoren vóór besluiten gaat.

Dit artikel stond niet in het selectielog (het is van vóór de gelogde
periode) en staat niet meer op de homepage; de statische pagina bestaat nog
wel, in vijf talen.

## Wat dit zegt over de prompt

De vijf verzameledities zijn samen de duidelijkste aanwijzing: dat is precies
de categorie uit bevinding 1 hierboven, waar de afwijslijst wordt overgeslagen
omdat het model eerst op inhoud scoort. De twee politieke stukken sluiten aan op
bevinding 3: het model gaf ze allebei zelf een "ja" bij 2/2/3, en alleen de
rekenregel hield ze tegen — onder de oude drempel kwamen ze er dus doorheen.
Alleen het productnieuws heeft inmiddels een ijkvoorbeeld in de prompt, en dat
is ook de categorie die in het log aántoonbaar het beste wordt gevangen.

---

# Dagelijkse beoordeling

Hieronder schrijft de nachtelijke controle elke nacht om 04:00 Europe/Amsterdam
zijn bevindingen weg: wat er is gepubliceerd, wat daarvan niet bright-waardig
was, en waarom niet. De opdracht waarmee die agent draait staat in
`backend/nachtelijke-beoordeling-prompt.md`.

Blokken worden alleen toegevoegd, nooit herschreven of verwijderd — samen vormen
ze het dossier waarmee de selectieprompt bijgesteld kan worden. Erik beslist wat
er met de bevindingen gebeurt; de agent signaleert alleen en raakt geen
artikelen aan.

### 2026-09-10, 12:26 Europe/Amsterdam

Dit is de eerste ronde: er stond nog geen vorige vermelding, dus zijn de
artikelen van de laatste 48 uur beoordeeld (niet maandag, dus geen volledige
controle van de hele feed).

Beoordeeld: 18 artikelen, gepubliceerd tussen 2026-09-08 16:29 en 2026-09-10
04:22. Niet bright-waardig: 1. Twijfel: 1.

#### Zes Boeken Die De Wereld Anders Laten Zien
- **Gepubliceerd:** 2026-09-09 16:35 · Lifestyle · Adventure-Journal.com
- **Waar het over gaat:** De vaste boekenrubriek "Recommended Reading" van
  Adventure-Journal beveelt zes nieuwe, onderling losstaande boeken aan over
  uiteenlopende onderwerpen — onder meer inheems natuurbeheer, moerasecologie
  en andere thema's — elk in een paar zinnen samengevat.
- **Waarom dit niet goed genoeg is:** Dit is een verzameleditie: meerdere
  niet-verwante onderwerpen gebundeld in één artikel, precies de categorie die
  de selectieprompt afwijst onder "verzamel- en weekoverzichtitems" ("alleen
  losse, échte verhalen tellen"). Dat het om boeken gaat in plaats van
  nieuwsfeiten maakt het niet anders: er is geen eigen, samenhangend
  bright-verhaal, maar een rubriek die zes losse titels naast elkaar zet.
- **Link:** /articles/nl/zes-boeken-die-de-wereld-anders-laten-zien-1788971711663lbi9wql8g.html

#### Twijfelgeval: Nieuwe EU-wet Steunt Europese Innovatie
- **Gepubliceerd:** 2026-09-09 16:32 · Tech · Openaccessgovernment.org
- **Waar het over gaat:** De Europese Commissie stelt een European Innovation
  Act voor, onderdeel van de Startup and Scaleup Strategy, om Europese
  startups te helpen aan financiering, grensoverschrijdende uitbreiding en een
  gemeenschappelijk IP-kader.
- **Waarom ik twijfel:** Dit leest als een droge beleidsaankondiging van een
  EU-instelling — geen mensen, geen concreet verhaal, geen "goed gevoel"-kern,
  vooral een samenvatting van een wetsvoorstel. Het raakt de categorieën
  "bedrijfs- of beursnieuws zonder bredere maatschappelijke betekenis" en
  "politiek gekleurde onderwerpen" (EU-beleid) zonder er helemaal in te
  passen, want het gaat om brede, niet-partijdige economische steun in plaats
  van een polariserend onderwerp. Ik zou het afkeuren omdat het dichter bij
  overheidscommunicatie dan bij een bright-verhaal staat, maar het is geen
  ijkvoorbeeld zoals de productlanceringen — oordeel van Erik gewenst.

Alle overige 16 artikelen voldeden aan de maatstaf: vooral reddings- en
herstelverhalen (zeeschildpad, grotvleermuis, elanden/tunnels), natuurherstel
(bevers, puingaarden), persoonlijke en gemeenschapsverhalen (armloze coureur,
loterij-echtpaar, beachcombing-museum) en hoopvolle wetenschap/gezondheid
(blaaskankertest, oogdruppels, hartvaccin, Vikingschat, fossiele
insectengeluiden, klipdas-pups, Fat Pika Week, boomplantactie voor 9/11). Het
boomplant-artikel voor 9/11 heeft een nare aanleiding, maar de kern —
gemeenschapszin en een herdenkingsdaad — is precies wat de kernregel als
bright-materiaal aanmerkt, dus dat is terecht doorgelaten.

#### Patroon

De twee opvallendste gevallen komen beide van een vaste rubriek in plaats van
een losstaand nieuwsbericht: Adventure-Journal's "Recommended Reading" is een
terugkerende boekenrubriek die blijkens `data/selectie-log.json` al minstens
drie keer is beoordeeld (9 en 10 september in deze feed, plus nog een eerdere
vermelding) en steeds is goedgekeurd met scores tussen 8 en 10 — telkens om
dezelfde reden ("hartverwarmend verhaal over natuurbeheer"), terwijl het
format een losse lijst van boeken blijft. Dit is dezelfde systematische fout
als de weekoverzichten uit bevinding 1 hierboven, maar dan voor boeken in
plaats van nieuws: de selectieprompt heeft voor verzameledities een regel,
maar geen ijkvoorbeeld, en een terugkerende rubriek lijkt daar consistent
doorheen te glippen.

### 2026-09-11, 04:08 Europe/Amsterdam

Sinds de vorige ronde (die liep tot en met 2026-09-10 04:22) zijn er geen
nieuwe artikelen in `data/news_nl.json` bijgekomen: het aantal
niet-digest-artikelen in de feed staat nog op 150 en de laatste
publicatiedatum is nog steeds 2026-09-10 04:22. Er viel dus niets te
beoordelen vannacht, en (niet maandag, dus geen volledige controle) ook geen
aanleiding om de hele feed na te lopen.

#### Wat ik daarnaast aantrof: de AI-pijplijn lijkt sinds die publicatiedatum niet meer met succes te draaien

Dit valt buiten mijn eigenlijke opdracht — ik controleer artikelen, geen
infrastructuur — maar het verklaart rechtstreeks waarom er niets nieuws was,
en leek me te belangrijk om niet te melden. Ik heb er niets aan veranderd.

- De geplande run van 2026-09-10 12:00 UTC (afgerond om 16:16 UTC, workflow-run
  #253 van "🚀 BrightNews: Automatische Update") heeft nul artikelen
  geaccepteerd: `data/last_run.json` toont `"aiCalls": 0` en
  `"selectieFouten": 2`, tegenover 293 kandidaten en 6 opgehaalde teksten.
- De workflowlogs van die run laten zien waarom: elke aanroep van Anthropic
  geeft `"Your credit balance is too low to access the Anthropic API"` (een
  harde 400-fout, geen tijdelijk probleem), en de daaropvolgende val-terug naar
  Mistral loopt vast op `"Rate limit exceeded"` (429,
  `x-ratelimit-remaining-req-minute: 0`). Dat gebeurt bij zowel de selectiestap
  als de dagoverzichten (`digest.js`) als de Postfabriek
  (`generate-posts.js`) — overal waar de AI-adapter wordt aangeroepen.
- Sinds die run is er, voor zover ik in de GitHub Actions-geschiedenis kan
  zien, helemaal geen run van "🚀 BrightNews: Automatische Update" meer
  geweest: de laatste is run #253 (het 2026-09-10 12:00 UTC-slot). Het is nu
  2026-09-11 04:08 Europe/Amsterdam (02:08 UTC); de geplande run van
  2026-09-11 00:00 UTC ontbreekt dus volledig in de lijst — niet gefaald, maar
  niet eens gestart.
- Ter info: `CLAUDE.md` meldt dat "de fallback-sleuf in de adapter bewust
  leeg" is omdat Mistral is afgebouwd. De logs laten zien dat de code bij een
  falende Anthropic-aanroep wél degelijk naar Mistral terugvalt — dat lijkt
  niet meer te kloppen met wat er nu in de code staat, of de documentatie is
  achterhaald.

Geen inhoudelijke bevinding over bright-waardigheid dus, maar wel iets wat
voor Erik waarschijnlijk urgenter is dan de gebruikelijke inhoudscontrole.

### 2026-09-12, 04:00 Europe/Amsterdam

Sinds de vorige ronde (die liep tot en met 2026-09-10 04:22:12) zijn er
opnieuw geen nieuwe artikelen in `data/news_nl.json` bijgekomen: nog steeds
150 artikelen in de feed, waarvan 141 geen digest, en de laatste
publicatiedatum staat nog op 2026-09-10 04:22:12. Er viel dus niets te
beoordelen vannacht. Vandaag is het zaterdag, geen maandag, dus ook geen
aanleiding voor een volledige controle van de hele feed.

#### Vervolg op de vorige melding: de AI-pijplijn staat er nog steeds zo voor

Ook dit valt buiten mijn eigenlijke opdracht, maar het is de rechtstreekse
verklaring voor het uitblijven van nieuwe artikelen en sluit aan op wat ik
de vorige ronde al meldde, dus noteer ik hier kort de huidige stand.

- De geplande Actions-run van 2026-09-11 16:18 UTC (run #255, "🚀 BrightNews:
  Automatische Update") is wél gestart en afgerond — de workflow draait dus
  weer op schema — maar heeft opnieuw nul artikelen geaccepteerd:
  `data/last_run.json` toont `"aiCalls": 0`, `"geaccepteerd": 0` tegenover 293
  kandidaten en 17 opgehaalde teksten.
  In de workflowlogs van die run eindigt de val-terug naar Mistral nog steeds
  op `429 Too Many Requests` met `x-ratelimit-remaining-req-minute: 0`, precies
  zoals in de vorige melding. Ik heb niet apart nagekeken of de
  Anthropic-aanroep zelf nog altijd op de lege kredietbalans stuit, maar het
  resultaat (nul geaccepteerde artikelen, beide providers falen) is identiek
  aan de vorige ronde.
- Er was, voor het eerst sinds de storing begon, wél weer een tussenliggende
  geplande run: 2026-09-11 04:14 UTC (run #254). Die viel samen met de
  nachtelijke beoordeling van toen en gaf hetzelfde beeld.
- Kortom: de workflow zelf is niet meer het probleem (hij start weer op elk
  geplande moment), maar de AI-aanroepen zelf lopen al twee etmalen op rij op
  niets uit. Dit is dus geen eenmalige hapering meer, maar een aanhoudende
  storing.

Geen inhoudelijke bevinding over bright-waardigheid, opnieuw, maar wel een
update die voor Erik waarschijnlijk nog steeds de urgentste melding in dit
document is.

### 2026-09-13, 02:15 Europe/Amsterdam

Sinds de vorige ronde (die liep tot en met 2026-09-10 04:22:12) zijn er
opnieuw geen nieuwe artikelen in `data/news_nl.json` bijgekomen: nog steeds
150 artikelen in de feed, waarvan 141 geen digest, en de laatste
publicatiedatum staat nog altijd op 2026-09-10 04:22:12. Er viel dus niets te
beoordelen vannacht. Vandaag is het zondag, geen maandag, dus ook geen
aanleiding voor een volledige controle van de hele feed.

#### Vervolg op de vorige twee meldingen: de AI-pijplijn staat er nu voor de derde nacht op rij zo voor

- De geplande Actions-run van 2026-09-12 15:24 UTC (run #257, "🚀 BrightNews:
  Automatische Update") is normaal afgerond, maar heeft opnieuw nul artikelen
  geaccepteerd: `data/last_run.json` toont `"aiCalls": 0`, `"geaccepteerd": 0`
  tegenover 293 kandidaten en 22 opgehaalde teksten. De workflowlogs van die
  run laten exact hetzelfde beeld zien als de twee vorige meldingen: elke
  Anthropic-aanroep krijgt `"Your credit balance is too low to access the
  Anthropic API"` (400), en de val-terug naar Mistral loopt vast op `"Rate
  limit exceeded"` (429). Dit keer gezien bij de digest-stap
  (`backend/digest.js`), maar het patroon in de eerdere meldingen laat zien
  dat het bij alle AI-aanroepen optreedt.
- Nieuw ten opzichte van de vorige twee meldingen: de geplande run van
  2026-09-13 00:00 UTC ontbreekt volledig in de workflowgeschiedenis. Het is
  nu 2026-09-13 02:15 Europe/Amsterdam (00:15 UTC), dus die run had al
  minstens een kwartier geleden moeten starten. Dit is dezelfde situatie als
  op 2026-09-11 04:08, toen de 00:00 UTC-run van die nacht ook helemaal niet
  gestart bleek te zijn — het lijkt er dus niet op dat de workflow zelf
  structureel stabiel op schema draait, ook los van de AI-storing.
- Samengevat: het is nu de derde nacht op rij zonder nieuwe artikelen, en de
  onderliggende oorzaak (lege Anthropic-kredietbalans, Mistral-terugval
  overbelast) is in drie opeenvolgende metingen ongewijzigd gebleven. Dit is
  geen tijdelijke hapering meer maar een aanhoudende storing die alleen met
  ingrijpen van buitenaf (kredietbalans aanvullen, of de Mistral-terugval
  anders inrichten) oplost — dat kan ik als controleur niet zelf doen.

Geen inhoudelijke bevinding over bright-waardigheid, opnieuw, maar wel een
update die voor Erik waarschijnlijk nog steeds de urgentste melding in dit
document is, en die met het uitblijven van de 00:00 UTC-run vannacht eerder
verergert dan verbetert.


### 2026-09-14, 04:16 Europe/Amsterdam

Vandaag is het maandag, dus is conform de opdracht de **volledige feed**
beoordeeld in plaats van alleen het nieuwe deel. Sinds de vorige ronde (die
liep tot en met 2026-09-10 04:22:12) zijn er nog steeds geen nieuwe artikelen
aan `data/news_nl.json` toegevoegd — zie de toelichting onderaan dit blok.

Beoordeeld: 141 artikelen (de volledige feed, exclusief de 9 dagoverzichten),
gepubliceerd tussen 2026-09-02 04:12 en 2026-09-10 04:22. Niet bright-waardig:
43. Twijfel: 12. Dit is de eerste volledige controle sinds deze nachtelijke
beoordeling op 2026-09-10 is gestart; er is dus nog geen eerdere volledige
ronde om tegen af te zetten.

#### HP start accelerator in Azië voor AI-tijdperk
- **Gepubliceerd:** 2026-09-02 04:12 · Tech · Fortune.com
- **Waar het over gaat:** HP lanceert Garage 2.0, een startup-accelerator in
  Singapore, om zijn bedrijfsactiviteiten nieuw leven in te blazen voor het
  AI-tijdperk, inclusief nieuwe AI-pc's en een geluidsinstallatie op een
  luchthaven.
- **Waarom dit niet goed genoeg is:** Bedrijfsnieuws van een techbedrijf over
  zijn eigen strategie en productlancering, zonder bredere maatschappelijke
  betekenis. Staat in de afwijslijst onder "bedrijfs- of beursnieuws".
- **Link:** https://fortune.com/2026/09/01/hp-asia-ai-pcs-wubble-ai-changi-airport-michael-boyle/

#### Miljardair koopt villa zonder bezichtiging
- **Gepubliceerd:** 2026-09-02 04:12 · Finance · Fortune.com
- **Waar het over gaat:** Mark Cuban kocht een villa van 25 miljoen dollar
  zonder ze ooit gezien te hebben, voor de helft van de vraagprijs, omdat het
  volgens hem "de beste gegarandeerde return on investment" biedt.
- **Waarom dit niet goed genoeg is:** Een miljardair die goedkoop onroerend
  goed scoort is geen bright-verhaal voor de gewone lezer — geen hulp, geen
  herstel, geen maatschappelijke kern, uitsluitend een demonstratie van
  vermogen.
- **Link:** https://fortune.com/article/mark-cuban-bought-25-million-mansion-sight-unseen-discount-guaranteed-return-on-investment-billionaire-real-estate-strategy/

#### Elektrisch vliegend schip maakt eerste vlucht
- **Gepubliceerd:** 2026-09-03 09:15 · Tech · Newatlas.com
- **Waar het over gaat:** De Regent Craft Viceroy, een elektrisch aangedreven
  "zeeglijder" die drijvend casco, wing-in-ground-effect en hydrofoils
  combineert, heeft zijn eerste bemande vlucht gemaakt.
- **Waarom dit niet goed genoeg is:** Een fabrikant die de eerste testvlucht
  van zijn nieuwe voertuig meldt — precies het type voertuignieuws dat de
  afwijslijst noemt, "hoe hip of vernuftig ook".
- **Link:** https://newatlas.com/aircraft/regent-craft-viceroy-wig-hydrofoil-aircraft-maiden-flight/

#### Groene camper met slimme technologie
- **Gepubliceerd:** 2026-09-03 09:16 · Environment · Newatlas.com
- **Waar het over gaat:** Dethleffs presenteert de C.Core, een camperconcept
  met biomimicry, zonnepanelen en gesloten materiaalkringloop.
- **Waarom dit niet goed genoeg is:** Vrijwel letterlijk het ijkvoorbeeld uit
  de selectieprompt zelf ("Kia werkt aan de volgende generatie coole
  campers"), nu van een ander merk: een camperconcept is productnieuws, geen
  maatschappelijk verhaal.
- **Link:** https://newatlas.com/rvs-motorhomes/dethleffs-c-core-eco-camper/

#### Niger herstelt 5 miljoen hectare zonder bomen te planten
- **Gepubliceerd:** 2026-09-03 16:17 · Environment · OptimistDaily.com
- **Waar het over gaat:** Niger herstelde vijf miljoen hectare land zonder
  bomen te planten. Het artikel voegt daarna nog tien andere, losstaande
  positieve ontwikkelingen toe: een vaccinatieprogramma voor pinguïns, een
  Frans telemarketingverbod en een opioïdenschikking in Baltimore.
- **Waarom dit niet goed genoeg is:** De URL zelf verraadt het:
  "podcast-transcript…plus-nine-other-things-going-right". Dit is een
  podcasttranscript met tien niet-verwante onderwerpen — een verzameleditie.
- **Link:** https://www.optimistdaily.com/2026/08/podcast-transcript-august-28th-2026-niger-restored-5-million-hectares-without-planting-a-single-tree-plus-nine-other-things-going-right/

#### Zonnestroom wint van kolen in China
- **Gepubliceerd:** 2026-09-03 16:17 · Science · Squirrel-News.net
- **Waar het over gaat:** Drie losse items achter elkaar: steun voor
  Amerikanen die van de MAGA-beweging afstappen, zonne-energie die
  steenkool voorbijstreeft in China, en een AI-tool die hartziekten
  herkent.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen, waarvan er één (Amerikaanse binnenlandse politiek) bovendien
  politiek gekleurd is.
- **Link:** https://squirrel-news.net/news/exit-ramp-from-trumpism-solar-overtakes-coal-in-china-ai-spots-heart-disease-in-seconds/

#### Libanon stopt met doodstraf, tijgers keren terug
- **Gepubliceerd:** 2026-09-03 16:18 · Science · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: Libanon schaft de doodstraf af,
  een tijger keert terug in Kazachstan na 70 jaar, en het eerste mRNA-vaccin
  tegen huidkanker wordt geïntroduceerd.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie volledig
  niet-verwante onderwerpen in één artikel.
- **Link:** https://squirrel-news.net/news/lebanon-abolishes-death-penalty-first-mrna-vaccine-against-skin-cancer-tigers-return-to-kazakhstan/

#### Zonne-energie en houten torens: duurzame oplossingen
- **Gepubliceerd:** 2026-09-03 16:18 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: zonneprojecten in Koerdische
  dorpen, houten "flat-pack" wolkenkrabbers, en een kaartspel in Kenia over
  mannelijkheidsnormen.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/iraqs-solar-villages-flat-pack-skyscrapers-the-card-game-challenging-masculinity/

#### Papa’s tijd, minder stress
- **Gepubliceerd:** 2026-09-03 16:18 · Health · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: langer vaderschapsverlof en
  minder depressie, snellere longgroei door Londens schone-luchtzone, en een
  vaccinatiecampagne voor 5.000 pinguïns.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/paternity-leave-improves-mental-health-clean-air-zones-see-faster-lung-growth-vaccinating-5000-tiny-penguins/

#### mRNA-kankervaccin bereikt doorbraak
- **Gepubliceerd:** 2026-09-03 16:18 · Health · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: een gepersonaliseerd
  mRNA-kankervaccin met veelbelovende resultaten, festivals die hun terrein
  herstellen, en een mobiele bibliotheek in Syrië.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/first-mrna-cancer-vaccine-succeeds-in-final-trials-festivals-restoring-land-mobile-library-in-rural-syria/

#### Mobiele klinieken en natuurbibliotheek brengen zorg en avontuur
- **Gepubliceerd:** 2026-09-03 16:18 · Health · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: mobiele klinieken voor
  baarmoederhalskankerscreening in Engeland, rondtrekkende artsen in
  Frankrijk, en een nieuwe "natuurbibliotheek" in Colorado.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen, al zijn de eerste twee wel verwant aan elkaar.
- **Link:** https://squirrel-news.net/news/cervical-screening-bus-tackling-frances-medical-deserts-us-opens-first-nature-library/

#### Amazone beschermd, steden koel, fietsen divers
- **Gepubliceerd:** 2026-09-03 16:19 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: minder ontbossing in de
  Amazone, regenwater opvangen om steden te koelen, en meer vrouwen op de
  fiets in Bogotá.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen — zelfs de titel zelf somt ze los op.
- **Link:** https://squirrel-news.net/news/amazon-deforestation-hits-13-year-low-cooling-cities-with-rooftop-rainwater-breaking-cycling-gender-barriers/

#### Juli-hoogtepunten: water, transport en wandelen
- **Gepubliceerd:** 2026-09-03 16:19 · Environment · Squirrel-News.net
- **Waar het over gaat:** Maandoverzicht van Squirrel-News met de "beste"
  ontwikkelingen van juli: drinkwater in India, gratis vervoer in Porto en
  een wandelbeloning van de NHS.
- **Waarom dit niet goed genoeg is:** Expliciet maandoverzicht van andermans
  hoogtepunten — dezelfde bevinding als in de analyse hierboven, nu opnieuw
  aangetroffen in dezelfde volledige feed.
- **Link:** https://squirrel-news.net/news/best-of-july-drinking-water-for-millions-of-households-free-public-transport-in-porto-rewards-for-30-minutes-walks/

#### Bevers, chemicaliën en klimaatdata in actie
- **Gepubliceerd:** 2026-09-03 16:19 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: bevers die natuurbranden
  vertragen, een Zweeds verbod op "forever chemicals", en een nieuw open
  klimaatdataplatform.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/beavers-tackling-wildfires-sweden-to-ban-forever-chemicals-researchers-secure-access-to-climate-knowledge/

#### Natuurbehoud wint in Centraal-Amerika en Kazachstan
- **Gepubliceerd:** 2026-09-03 16:20 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: biosfeerreservaten in
  Centraal-Amerika, een groeiende saigapopulatie in Kazachstan, en
  3D-geprinte gewrichtsimplantaten uit Tsjechië.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/green-islands-avoiding-deforestation-in-central-america-saiga-population-grows-by-18000-3d-printed-joint-implants/

#### Water en koelte voor miljoenen
- **Gepubliceerd:** 2026-09-03 16:20 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: drinkwatertoegang in India,
  een prijsplafond voor bussen in Engeland, en gratis toegang tot
  bioscopen met airco in Rome.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/drinking-water-for-more-than-100-million-households-england-caps-bus-fares-free-cinema-to-beat-the-heat/

#### Zonnewende in Europa en steun voor moeders
- **Gepubliceerd:** 2026-09-03 16:20 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: een record aandeel zonne-energie
  in de EU, onvoorwaardelijk geld voor zwarte alleenstaande moeders in
  Mississippi, en labels tegen AI-muziek in de muziekindustrie.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/solar-generates-25-of-eu-power-basic-income-for-black-single-mothers-how-the-music-industry-is-rejecting-ai/

#### Porto’s gratis vervoer en Cubaanse zonne-tricars
- **Gepubliceerd:** 2026-09-03 16:20 · Lifestyle · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: gratis openbaar vervoer in
  Porto, een Ebola-behandelproef in Congo, en zonne-aangedreven driewielers
  op Cuba.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/porto-introduces-free-public-transport-landmark-ebola-treatment-trial-in-drc-cubas-solar-powered-tricycles/

#### Speelse oplossingen voor kinderopvang en gezondheid
- **Gepubliceerd:** 2026-09-03 16:21 · Lifestyle · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: een verticale speelplek in
  München, onderzoek naar kankertherapie, en geld voor schone kooktechniek
  in Afrika.
- **Waarom dit niet goed genoeg is:** Verzameleditie van drie niet-verwante
  onderwerpen.
- **Link:** https://squirrel-news.net/news/vertical-playground-brain-and-prostate-cancer-breakthroughs-africas-clean-cooking-boost/

#### NHS looft dagelijkse wandelaars met kortingen
- **Gepubliceerd:** 2026-09-03 16:21 · Health · Squirrel-News.net
- **Waar het over gaat:** Twee losse items: een NHS-kortingsprogramma voor
  wandelaars, en dalende luchtvervuiling in Europa (plus een zijlijn over
  klimaatcontent op OnlyFans).
- **Waarom dit niet goed genoeg is:** Verzameleditie van niet-verwante
  onderwerpen, ook al is het er hier "maar" twee à drie.
- **Link:** https://squirrel-news.net/news/nhs-to-reward-people-who-walk-30-minutes-a-day-europes-air-quality-improves-onlyfans-climate-campaign/

#### Groene economie groeit naar $10 biljoen
- **Gepubliceerd:** 2026-09-03 16:21 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: de marktwaarde van de groene
  economie, energiezuinige nieuwbouw in Vermont, en elektrische tuk-tuks in
  Aziatische steden.
- **Waarom dit niet goed genoeg is:** De titel suggereert één samenhangend
  verhaal over "de groene economie", maar de tekst bundelt drie losse
  onderwerpen — verzameleditie.
- **Link:** https://squirrel-news.net/news/green-economy-tops-10-trillion-in-market-value-new-homes-cut-energy-use-in-half-indias-electric-tuk-tuks/

#### Juni-hoogtepunten: Arctisch ijs, mangroves en koele daken
- **Gepubliceerd:** 2026-09-03 16:21 · Environment · Squirrel-News.net
- **Waar het over gaat:** Maandoverzicht: "dit zijn de beste en meest
  constructieve verhalen van de afgelopen maand", met Arctisch ijs,
  mangroveherstel en koele daken in Afrika.
- **Waarom dit niet goed genoeg is:** Expliciet maandoverzicht van andermans
  hoogtepunten, net als het Juli-exemplaar hierboven.
- **Link:** https://squirrel-news.net/best-of-june-refreezing-the-arctic-worlds-mangrove-forests-are-healing-white-roofs-cool-african-homes/

#### Gemeenschappen zetten zich gezamenlijk in tegen Big Tech
- **Gepubliceerd:** 2026-09-03 16:25 · Environment · YesMagazine.org
- **Waar het over gaat:** Essay van YES! Media over gemeenschappen die zich
  collectief verzetten tegen de groei van datacenters, vanwege lucht-,
  water- en geluidsoverlast.
- **Waarom dit niet goed genoeg is:** Alleen goed nieuws als je datacenters
  en Big Tech al afwijst — dezelfde redenering als bij de Texaanse
  Flock-camera's en de Boulder City-rechter hieronder: de kern is verzet
  tegen iets, niet redding of herstel.
- **Link:** https://www.yesmagazine.org/issues/2026/08/13/theres-no-opting-out-of-these-crises-liberation-is-collective

#### Donaties helpen duurzame verandering
- **Gepubliceerd:** 2026-09-03 16:25 · Environment · YesMagazine.org
- **Waar het over gaat:** YES! Media meldt dat het tijdschrift 38 kleine
  maandelijkse donaties ontving om zijn nieuwsbrief voort te zetten, met
  algemene bespiegelingen over klimaatimpact.
- **Waarom dit niet goed genoeg is:** Dit is nieuws over het medium zelf
  (fondsenwerving), geen bright-verhaal voor de lezer — bedrijfs-/
  organisatienieuws zonder concreet verhaal.
- **Link:** https://www.yesmagazine.org/issues/2026/07/17/connecting-our-individual-actions-with-systemic-change

#### Strijd voor water en land
- **Gepubliceerd:** 2026-09-03 16:25 · Environment · YesMagazine.org
- **Waar het over gaat:** Terugblik, tien jaar na dato, op het verzet van
  inheemse activisten tegen de Dakota Access-oliepijpleiding bij Standing
  Rock.
- **Waarom dit niet goed genoeg is:** Politiek gekleurd onderwerp — een
  protestbeweging tegen een pijpleiding — en de kern is een confrontatie,
  geen redding of herstel.
- **Link:** https://www.yesmagazine.org/issues/2026/05/14/how-standing-rock-changed-us-all

#### YES! Magazine leeft voort via nieuw initiatief
- **Gepubliceerd:** 2026-09-03 16:26 · Lifestyle · YesMagazine.org
- **Waar het over gaat:** YES! Magazine, dat eerder dit jaar stopte met
  reguliere publicatie, meldt hoe het platform voortleeft via een nieuw
  initiatief.
- **Waarom dit niet goed genoeg is:** Nieuws over het medium zelf, niet over
  de wereld — dit hoort bij "bedrijfs- of beursnieuws zonder bredere
  maatschappelijke betekenis", nu voor een uitgever in plaats van een bedrijf.
- **Link:** https://www.yesmagazine.org/issues/2025/09/15/a-repository-of-hope-amid-an-authoritarian-moment

#### Superieure hartsoftware en meer goed nieuws
- **Gepubliceerd:** 2026-09-05 21:52 · Health · Positive.News
- **Waar het over gaat:** Weekoverzicht van Positive News met meerdere
  losse doorbraken in de gezondheidszorg, waaronder hartsoftware van
  Imperial College London.
- **Waarom dit niet goed genoeg is:** De URL is letterlijk
  "good-news-stories-from-week-36-of-2026" — een weekoverzicht van een
  andere site, exact de categorie die de selectieprompt afwijst.
- **Link:** https://www.positive.news/society/good-news-stories-from-week-36-of-2026/

#### AI-muziek geweerd uit Australische hitlijsten
- **Gepubliceerd:** 2026-09-05 21:58 · Science · OptimistDaily.com
- **Waar het over gaat:** Podcasttranscript van Optimist Daily van 4
  september met meerdere niet-verwante nieuwsitems: AI-muziek geweerd uit
  Australië, de lancering van de Roman-telescoop, en een afbreekbare
  ballon.
- **Waarom dit niet goed genoeg is:** Podcasttranscript met meerdere
  niet-verwante onderwerpen — verzameleditie.
- **Link:** https://www.optimistdaily.com/2026/09/podcast-transcript-september-4th-2026-ai-music-banned-from-australias-charts-roman-telescope-launches-a-biodegradable-balloon-and-much-more/

#### Goed Nieuws: Bakkers, Zon En Een Schoolredding
- **Gepubliceerd:** 2026-09-05 22:01 · Environment · GoodGoodGood.co
- **Waar het over gaat:** Weekoverzicht van GoodGoodGood met onder meer
  steun aan zwarte ondernemers door Ms. Rachel, cijfers over schone energie
  in India, en een zijlijn over "vrede in Palestina".
- **Waarom dit niet goed genoeg is:** De titel citeert vrijwel letterlijk
  het ijkvoorbeeld uit de afwijslijst ("good news this week"), en de tekst
  bundelt bovendien niet-verwante onderwerpen, waaronder een politiek
  onderwerp.
- **Link:** https://www.goodgoodgood.co/articles/good-news-this-week-september-5-2026

#### Mangroves als Symbool van Verzet in Puerto Rico
- **Gepubliceerd:** 2026-09-05 22:05 · Environment · YesMagazine.org
- **Waar het over gaat:** Essay dat mangrovebossen gebruikt als symbool
  voor sociale rechtvaardigheidsbewegingen in Puerto Rico, met kolonialisme
  als terugkerend thema.
- **Waarom dit niet goed genoeg is:** Politiek/opiniërend essay zonder
  concreet bright-verhaal — leunt op "politiek gekleurde onderwerpen".
- **Link:** https://www.yesmagazine.org/environmental-justice/2025/05/15/murmurations-puerto-rico-mangroves

#### Drijvend Platform Levert Stroom En Water
- **Gepubliceerd:** 2026-09-05 22:07 · Tech · Newatlas.com
- **Waar het over gaat:** Twee bedrijven onthullen een conceptontwerp voor
  een drijvend platform dat stroom en water moet leveren.
- **Waarom dit niet goed genoeg is:** Bedrijfsaankondiging van een nog
  ongebouwd concept — geen gerealiseerd effect, puur productpromotie.
- **Link:** https://newatlas.com/energy/kraaken-ship-data-center-water-electricity/

#### Kia teasert grotere camper-broer van PV5
- **Gepubliceerd:** 2026-09-05 22:08 · Tech · Newatlas.com
- **Waar het over gaat:** Kia onthult over minder dan twee weken de
  productieversie van de PV7 tijdens de IAA Transportation-show in
  Hannover.
- **Waarom dit niet goed genoeg is:** Al eerder gemeld door deze controle:
  het letterlijke ijkvoorbeeld uit de afwijslijst, en het staat nog steeds
  live op de site.
- **Link:** https://newatlas.com/campervans/kia-teases-pv7-debut/

#### Budgetscooter met luxe features van Ather
- **Gepubliceerd:** 2026-09-05 22:09 · Tech · Newatlas.com
- **Waar het over gaat:** Ather Energy brengt de Konarc uit, een
  budgetscooter met functies die normaal bij luxe voertuigen horen.
- **Waarom dit niet goed genoeg is:** Al eerder gemeld door deze controle:
  reclame voor een nieuw voertuig, geen maatschappelijke kern.
- **Link:** https://newatlas.com/motorcycles/ather-budget-konarc-scooter/

#### Managers en coaching: worstelen met de aanpak
- **Gepubliceerd:** 2026-09-05 22:21 · Lifestyle · OptimistDaily.com
- **Waar het over gaat:** Onderzoek naar waarom managers moeite hebben met
  het coachen van medewerkers.
- **Waarom dit niet goed genoeg is:** De bron die is opgehaald bevat
  nauwelijks inhoud ("verdere details… ontbreken in de bron"); te weinig
  om zeker te zijn wat het artikel werkelijk meldt. Dit is bovendien
  bedrijfs-/managementadvies, geen bright-verhaal.
- **Link:** https://www.optimistdaily.com/2026/09/why-managers-struggle-with-coaching-and-what-the-research-says-to-do-instead/

#### Kiezen Van Een Vruchtbaarheidskliniek
- **Gepubliceerd:** 2026-09-05 22:22 · Health · OptimistDaily.com
- **Waar het over gaat:** Zou moeten uitleggen hoe je een
  vruchtbaarheidskliniek kiest.
- **Waarom dit niet goed genoeg is:** De opgehaalde bron bevat vrijwel
  uitsluitend paginanavigatie in plaats van inhoud — precies het geval
  "titel + tekst geven te weinig inhoud om zeker te zijn" uit de
  afwijslijst.
- **Link:** https://www.optimistdaily.com/2026/09/how-to-choose-a-fertility-clinic-what-reproductive-endocrinologists-look-for/

#### Australië trekt grens bij muziek
- **Gepubliceerd:** 2026-09-05 22:22 · Tech · OptimistDaily.com
- **Waar het over gaat:** Zou moeten gaan over een Australische
  hitlijstregel die bepaalt wat als "echte muziek" telt.
- **Waarom dit niet goed genoeg is:** Ook hier vermeldt de bron zelf dat
  "verdere details… niet worden gegeven" — te weinig inhoud om te
  beoordelen.
- **Link:** https://www.optimistdaily.com/2026/08/what-counts-as-real-music-australias-charts-just-drew-a-line/

#### Rechter blokkeert datacenter op federale grond bij Boulder City
- **Gepubliceerd:** 2026-09-05 22:28 · Environment · GoodGoodGood.co
- **Waar het over gaat:** Een federale rechtbank trok de bouwvergunning
  voor een datacenter bij Boulder City tijdelijk in.
- **Waarom dit niet goed genoeg is:** Al eerder gemeld: alleen positief
  vanuit één standpunt, en de kern is een fout van een overheidsinstantie
  die een vergunning ten onrechte verleende.
- **Link:** https://www.goodgoodgood.co/articles/judge-stops-data-center-construction-on-public-land

#### Texas stopt geld voor Flock-camera's
- **Gepubliceerd:** 2026-09-05 22:32 · Tech · GoodGoodGood.co
- **Waar het over gaat:** Gouverneur Abbott laat Texaanse overheden stoppen
  met het financieren van AI-surveillancecamera's van Flock.
- **Waarom dit niet goed genoeg is:** Al eerder gemeld: alleen goed nieuws
  als je surveillancecamera's afwijst, en de kern is verkeerd bestede
  overheidsgelden.
- **Link:** https://www.goodgoodgood.co/articles/texas-governor-abbott-flock-state-agency-spending

#### Flessen redden dolfijnen en meer goed nieuws
- **Gepubliceerd:** 2026-09-06 04:14 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: plastic flessen die bijvangst
  van dolfijnen verminderen, de sluiting van een Vlaams dolfinarium, en een
  waterstoftrein in India.
- **Waarom dit niet goed genoeg is:** Verzameleditie; de titel eindigt
  letterlijk op "en meer goed nieuws".
- **Link:** https://squirrel-news.net/news/plastic-bottles-saving-dolphins-indias-first-hydrogen-powered-train-lithium-recycling-breakthrough/

#### Colombia beschermt Amazone, groen bouwmateriaal en zonnedak Londen
- **Gepubliceerd:** 2026-09-07 17:43 · Environment · Squirrel-News.net
- **Waar het over gaat:** Drie losse items: 42% van het Colombiaanse
  Amazonegebied beschermd, een nieuw koolstofopslaand bouwmateriaal, en
  Londens grootste zonnedak.
- **Waarom dit niet goed genoeg is:** Al eerder gemeld: drie niet-verwante
  onderwerpen in één artikel, terwijl het Colombia-verhaal een eigen sterk
  artikel had verdiend.
- **Link:** https://squirrel-news.net/news/colombia-creates-amazons-largest-reserve-new-carbon-storing-building-material-londons-largest-solar-roof/

#### Urinetest herkent blaaskanker thuis
- **Gepubliceerd:** 2026-09-08 16:32 · Health · OptimistDaily.com
- **Waar het over gaat:** Zou moeten gaan over een thuistest die
  blaaskanker herkent via urine.
- **Waarom dit niet goed genoeg is:** De bron vermeldt zelf dat "verdere
  details over de werking, ontwikkelaars of onderzoek… niet vermeld"
  worden — te weinig inhoud.
- **Link:** https://www.optimistdaily.com/2026/09/at-home-urine-test-spots-bladder-cancer-in-nine-of-ten-cases/

#### Oogdruppels tegen blindheid
- **Gepubliceerd:** 2026-09-09 16:28 · Health · OptimistDaily.com
- **Waar het over gaat:** Zou moeten gaan over foto-schakelbare oogdruppels
  tegen degeneratieve blindheid.
- **Waarom dit niet goed genoeg is:** Weer dezelfde melding: "verdere
  details… worden in de beschikbare bron niet vermeld" — te weinig inhoud
  om zeker te zijn.
- **Link:** https://www.optimistdaily.com/2026/09/a-simpler-path-to-treating-degenerative-blindness-photoswitchable-eye-drops/

#### Zes Boeken Die De Wereld Anders Laten Zien
- **Gepubliceerd:** 2026-09-09 16:35 · Lifestyle · Adventure-Journal.com
- **Waar het over gaat:** De vaste boekenrubriek "Recommended Reading"
  beveelt zes losstaande boeken aan over uiteenlopende onderwerpen.
- **Waarom dit niet goed genoeg is:** Al gemeld op 2026-09-10: een
  verzameleditie van zes losse titels, geen samenhangend bright-verhaal.
  Staat nog steeds live.
- **Link:** https://www.adventure-journal.com/recommended-reading-42/

#### Patroon

Drie afzonderlijke patronen springen eruit, en ze wijzen alle drie meer naar
de bronmix en de prompt dan naar losse missers:

1. **Squirrel-News.net publiceert vrijwel uitsluitend verzameledities.** Van
   de 19 artikelen die deze bron aanlevert in de onderzochte periode
   (2026-09-03 16:17 tot 2026-09-07 17:43), bundelen er 18 twee tot drie
   niet-verwante nieuwsitems onder één titel — vaak zelfs expliciet als
   "hoogtepunten" of "best of". Dat is zo goed als de hele output van deze
   bron. Het lijkt zinvoller om te overwegen deze bron structureel uit te
   sluiten dan te vertrouwen op beoordeling per item.
2. **OptimistDaily.com levert regelmatig artikelen met vrijwel lege
   brontekst.** Vijf keer in deze periode ("Managers en coaching", "Kiezen
   Van Een Vruchtbaarheidskliniek", "Australië trekt grens bij muziek",
   "Urinetest herkent blaaskanker thuis", "Oogdruppels tegen blindheid")
   bevat de opgehaalde bron zo weinig dat het artikel zelf meldt dat
   "verdere details… niet vermeld" worden. Dit lijkt geen
   beoordelingsprobleem maar een probleem bij het ophalen van de brontekst
   voor specifiek deze bron — de moeite waard voor Erik om los van de
   selectieprompt te bekijken. Dezelfde bron leverde daarnaast twee
   podcasttranscripten met niet-verwante items ("AI-muziek geweerd…",
   "Niger herstelt…").
3. **Weekoverzichten glippen er consistent doorheen, van verschillende
   bronnen.** Naast de bekende Squirrel-News-hoogtepunten troffen we ditmaal
   ook een weekoverzicht van Positive News ("…week-36-of-2026") en een van
   GoodGoodGood.co met een titel die vrijwel letterlijk het ijkvoorbeeld uit
   de afwijslijst citeert ("good news this week"). De afwijslijst dekt deze
   categorie dus wel, maar het model lijkt er in de praktijk niet naar te
   kijken zodra de inhoud zelf positief oogt — dezelfde conclusie als
   bevinding 1 hierboven, nu bevestigd op een volledige, actuele feed in
   plaats van het steekproefarchief van 2026-09-10.

Daarnaast: YesMagazine.org leverde in deze periode vijf artikelen, waarvan
er vier zijn afgekeurd — twee omdat ze over het medium zelf gaan in plaats
van over de wereld, en twee omdat de kern verzet of politiek is in plaats van
redding of herstel. Bij een bron met zo'n hoge afkeurratio is het de vraag of
het combineren van "oplossingsgerichte journalistiek" met "activistische
opiniestukken" bij deze bron BrightNews goed past.

#### Twijfelgevallen

#### Twijfelgeval: Braziliaanse geheimen voor een lang leven
- **Gepubliceerd:** 2026-09-03 09:11 · Lifestyle · Positive.News
- **Waar het over gaat:** Braziliaanse honderdplussers als voorbeeld van hoe
  een eenvoudige levensstijl kan bijdragen aan een lang leven.
- **Waarom ik twijfel:** Er zit een echt, menselijk verhaal in (de
  honderdplussers zelf), maar de laatste zin kantelt naar zelfhulp: "hun
  geheimen kunnen waardevolle lessen bieden voor een lang en gezond leven".
  Dat raakt de categorie "listicles en zelfhulp" zonder er een schoolvoorbeeld
  van te zijn — oordeel van Erik gewenst.
- **Link:** https://www.positive.news/society/what-brazils-supercentenarians-can-teach-us-about-living-to-120/

#### Twijfelgeval: Rivalen kiezen voor stemmachines in Libië
- **Gepubliceerd:** 2026-09-03 09:11 · Politics · GoodNewsNetwork.org
- **Waar het over gaat:** Strijdende Libische partijen tekenden een akkoord
  om verkiezingen te houden, na een zes jaar durende militaire patstelling.
- **Waarom ik twijfel:** De kern is verzoening na conflict, wat de kernregel
  juist als bright-materiaal aanmerkt. Maar het gaat wel over verkiezingen
  en een regering in een land in crisis — onmiskenbaar politiek onderwerp.
  Het systeem zelf plakte er als enige artikel in deze hele feed het label
  "Politics" op, wat aangeeft dat het ook door de pijplijn als grensgeval
  werd herkend. Ik zou het laten staan omdat de kern verzoening is, niet het
  conflict zelf — maar met twijfel.
- **Link:** https://www.goodnewsnetwork.org/belligerents-in-this-6-year-military-standoff-agree-to-swap-rifles-for-ballots/

#### Twijfelgeval: Zandstad groeit in Nevada
- **Gepubliceerd:** 2026-09-03 09:14 · Lifestyle · BusinessInsider.com
- **Waar het over gaat:** Satellietbeelden tonen hoe Black Rock City voor
  Burning Man 2026 in de woestijn van Nevada verrijst.
- **Waarom ik twijfel:** Een op zich neutraal, curieus feitenstuk (een
  tijdelijke stad die uit het niets verschijnt) zonder duidelijke
  maatschappelijke lading of een mens die geholpen wordt. Niet negatief,
  maar ook niet duidelijk "goed gevoel" — eerder een weetje dan een
  bright-verhaal.
- **Link:** https://www.businessinsider.com/satellite-images-show-burning-man-black-rock-city-taking-shape-2026-9

#### Twijfelgeval: Bankierskinderen leren van hun ouders over geld
- **Gepubliceerd:** 2026-09-03 09:14 · Finance · BusinessInsider.com
- **Waar het over gaat:** Een bankdirecteur en haar man vertellen hoe ze hun
  kinderen leerden sparen en omgaan met financiële risico's.
- **Waarom ik twijfel:** Er is een echt gezin in het verhaal, maar de
  strekking is vooral financieel advies voor ouders — grenst aan
  zelfhulp/lifestyle-tips zonder er een hard voorbeeld van te zijn.
- **Link:** https://www.businessinsider.com/teri-williams-oneunited-bank-kids-financial-literacy-2026-9

#### Twijfelgeval: Kleine A-frame woning met hutgevoel
- **Gepubliceerd:** 2026-09-03 09:15 · Lifestyle · Newatlas.com
- **Waar het over gaat:** Een compact A-frame tiny house zonder wielen,
  ontworpen voor een knus, huiselijk gevoel.
- **Waarom ik twijfel:** Dit is een woningontwerp-showcase, dicht bij
  productnieuws (vergelijkbaar met de campers die wel zijn afgekeurd), maar
  het is geen commercieel voertuig of gadget en mist een concrete koper of
  bewoner — geen hard ijkgeval, maar de gelijkenis met afgekeurde
  producten is groot genoeg voor twijfel.
- **Link:** https://newatlas.com/tiny-houses/brda-tiny-house-mini-domy/

#### Twijfelgeval: Stilte in het kantoor van de toekomst
- **Gepubliceerd:** 2026-09-03 09:15 · Tech · Newatlas.com
- **Waar het over gaat:** Speculatief stuk over kantoren waarin medewerkers
  straks fluisterend met hun computer communiceren via spraakherkenning.
- **Waarom ik twijfel:** Geen concreet product of bedrijf dat wordt
  gepromoot, maar ook geen mens die ergens mee geholpen wordt — een
  toekomstbespiegeling over kantoortechnologie zonder duidelijke
  maatschappelijke kern.
- **Link:** https://newatlas.com/ai-humanoids/ai-dictation/

#### Twijfelgeval: September 2026: hemelverschijnselen om naar uit te kijken
- **Gepubliceerd:** 2026-09-03 16:17 · Science · OptimistDaily.com
- **Waar het over gaat:** Overzicht van astronomische verschijnselen om in
  september 2026 naar uit te kijken: de Melkweg, Venus, de oogstmaan en het
  beginnende aurora-seizoen.
- **Waarom ik twijfel:** De URL noemt het zelf een "guide" — een gids/lijst
  van uiteenlopende hemelverschijnselen in één maand, wat dicht bij een
  listicle-formaat ligt. Tegelijk is het één samenhangend thema
  (astronomie) in plaats van news niet-verwante nieuwsverhalen, dus geen
  harde verzameleditie.
- **Link:** https://www.optimistdaily.com/2026/08/your-guide-to-septembers-best-night-sky-events-in-2026/

#### Twijfelgeval: Koel blijven bij hittegolven
- **Gepubliceerd:** 2026-09-03 16:19 · Environment · Squirrel-News.net
- **Waar het over gaat:** Algemeen stuk over manieren om steden en mensen
  koel te houden tijdens hittegolven, van groene gevels tot ondergrondse
  koelsystemen.
- **Waarom ik twijfel:** De URL noemt het zelf een "special edition" en het
  leest als een lijst van tips zonder één concreet verhaal of hoofdpersoon
  — dicht bij zelfhulp, maar anders dan de overige Squirrel-News-items in
  deze feed bundelt het geen los van elkaar staande nieuwsberichten.
- **Link:** https://squirrel-news.net/news/special-edition-keeping-cool-during-extreme-heat/

#### Twijfelgeval: Brief van hoop uit het Globale Zuiden
- **Gepubliceerd:** 2026-09-03 16:26 · Lifestyle · YesMagazine.org
- **Waar het over gaat:** Activisten en gemeenschapswerkers uit het Globale
  Zuiden sturen een boodschap van hoop naar de Verenigde Staten.
- **Waarom ik twijfel:** Warme, hoopvolle toon, maar geen concreet verhaal
  met feiten of gebeurtenissen — een opiniërende, activistische brief zonder
  duidelijke nieuwskern. Grenst aan "te weinig inhoud om zeker te zijn" én
  aan politiek gekleurd activisme, maar is geen hard geval van beide.
- **Link:** https://www.yesmagazine.org/political-power/2025/05/30/ferocious-hope-messages-global-south

#### Twijfelgeval: Recordaantal ERC-subsidies voor baanbrekend onderzoek
- **Gepubliceerd:** 2026-09-03 16:27 · Science · Openaccessgovernment.org
- **Waar het over gaat:** De Europese Onderzoeksraad ontving een
  recordaantal subsidieaanvragen voor 2026, met een uitsplitsing per
  vakgebied.
- **Waarom ik twijfel:** Droge beleids-/statistiekmelding van een
  EU-instelling zonder mensen of concreet verhaal — vergelijkbaar met het
  twijfelgeval "Nieuwe EU-wet" van 2026-09-10 (zie onder).
- **Link:** https://www.openaccessgovernment.org/erc-advanced-grants-2026-attract-3458-research-proposals/213846/

#### Twijfelgeval: EU trekt €105,5 miljoen uit voor onderzoekers
- **Gepubliceerd:** 2026-09-05 22:35 · Science · Openaccessgovernment.org
- **Waar het over gaat:** De Europese Commissie kent €105,5 miljoen toe aan
  29 onderzoeksprogramma's onder het Marie Skłodowska-Curie-programma.
- **Waarom ik twijfel:** Zelfde soort droge EU-financieringsmelding als de
  twee andere Openaccessgovernment-twijfelgevallen in dit blok — geen mens,
  geen verhaal, wel maatschappelijk relevant onderzoek.
- **Link:** https://www.openaccessgovernment.org/eu-announces-e105-5-million-boost-for-29-doctoral-and-postdoctoral-research-programmes/213893/

#### Twijfelgeval: Nieuwe EU-wet Steunt Europese Innovatie
- **Gepubliceerd:** 2026-09-09 16:32 · Tech · Openaccessgovernment.org
- **Waar het over gaat:** De Europese Commissie stelt een European
  Innovation Act voor om Europese start-ups te helpen groeien.
- **Waarom ik twijfel:** Al als twijfelgeval gelogd op 2026-09-10, hier
  opnieuw aangetroffen omdat de volledige feed is doorgelopen. Met dit blok
  erbij komt Openaccessgovernment.org op drie twijfelgevallen in dezelfde
  periode, telkens dezelfde soort droge beleidsaankondiging zonder
  menselijk verhaal — mogelijk een patroon voor deze bron specifiek, al is
  drie op zich nog geen hard bewijs.
- **Link:** https://www.openaccessgovernment.org/the-eu-has-a-new-european-innovation-act-to-help-european-ideas-compete-globally/214064/

#### Vervolg op de eerdere meldingen: de AI-pijplijn staat er nog steeds zo voor

Dit valt buiten de eigenlijke beoordelingsopdracht, maar sluit aan op de
meldingen van de afgelopen drie nachten. `data/last_run.json` toont dat de
meest recente geplande run (2026-09-13 16:02–16:04 UTC) opnieuw `"aiCalls":
0` en `"geaccepteerd": 0` gaf, tegenover 293 kandidaten en 22 opgehaalde
teksten — hetzelfde beeld als de drie voorgaande nachten. Ik heb de
workflowlogs zelf niet opnieuw nagelopen (dat viel al drie nachten op rij
buiten mijn opdracht en is al uitgebreid vastgelegd), maar het resultaat
bevestigt dat de storing op het moment van deze controle nog niet is
opgelost. Dat is meteen de verklaring waarom deze volledige controle geen
enkel artikel na 2026-09-10 04:22:12 aantrof: er is simpelweg niets nieuws
bijgekomen om te beoordelen, vol of niet.

### 2026-09-15, 04:12 Europe/Amsterdam

Beoordeeld: 18 artikelen, gepubliceerd tussen 2026-09-14 18:04 en 2026-09-14
18:22 — dit zijn de eerste nieuwe artikelen sinds de vorige ronde (de
volledige controle van 2026-09-14, die liep tot en met 2026-09-10 04:22:12).
Er stond nog één artikel tussen die twee ronden in gedateerd op 2026-09-10
04:22:12 zelf ("Prikvaccin beschermt mogelijk hart"); dat viel al binnen de
vorige, volledige controle en is dus niet opnieuw beoordeeld. Twee
dagoverzichten (`type: digest`) zijn overgeslagen. Niet bright-waardig: 2.
Twijfel: 2.

#### Colombia beschermt 42% Amazone
- **Gepubliceerd:** 2026-09-14 18:14 · Environment · OptimistDaily.com
- **Waar het over gaat:** Zou moeten gaan over de aftredende president van
  Colombia die 42% van het Colombiaanse Amazonegebied tegen mijnbouw heeft
  beschermd.
- **Waarom dit niet goed genoeg is:** De opgehaalde bron bevat vrijwel geen
  inhoud — de samenvatting meldt zelf letterlijk dat "verdere details over de
  aanpak, achtergronden of gevolgen... niet vermeld" worden. Dat is precies
  het geval "titel + tekst geven te weinig inhoud om zeker te zijn" uit de
  afwijslijst, en dezelfde OptimistDaily.com-tekortkoming die deze controle
  op 2026-09-14 al vijf keer eerder signaleerde.
- **Link:** https://www.optimistdaily.com/2026/09/how-colombias-outgoing-president-protected-42-of-the-countrys-amazon-from-mining/

#### Red De Planeet Met Engineering
- **Gepubliceerd:** 2026-09-14 18:20 · Environment · PBS.org
- **Waar het over gaat:** Zou moeten gaan over de rol die engineering kan
  spelen bij het redden van de planeet, naar aanleiding van een blogbericht
  van PBS Nature met als titel "Want to Save the Planet? Try Engineering."
- **Waarom dit niet goed genoeg is:** Ook hier is er vrijwel geen inhoud
  opgehaald — de samenvatting zegt zelf dat "verdere details... niet gegeven"
  worden. Daarnaast is de vraag-en-antwoordvorm van de titel zelf ("wil je de
  planeet redden? probeer engineering") een zelfhulp-achtige framing zonder
  concreet verhaal, mens of gebeurtenis. Dubbele reden voor afwijzing: te
  weinig inhoud én te dicht bij zelfhulp-clickbait.
- **Link:** https://www.pbs.org/wnet/nature/blog/save-the-planet-engineering/

#### Twijfelgeval: EU-missies liggen goed op koers voor 2030
- **Gepubliceerd:** 2026-09-14 18:19 · Environment · Openaccessgovernment.org
- **Waar het over gaat:** Een tussentijdse evaluatie van de Europese
  Commissie meldt dat de vijf grote Missions van de EU binnen Horizon Europe
  gestage vooruitgang boeken op maatschappelijke en milieu-uitdagingen.
- **Waarom ik twijfel:** Maatschappelijk relevant, maar een droge
  beleidsevaluatie zonder mens, gebeurtenis of concreet verhaal — dezelfde
  categorie als de drie eerdere Openaccessgovernment.org-twijfelgevallen die
  op 2026-09-14 al zijn gelogd. Met dit geval erbij komt die bron op vier
  twijfelgevallen van hetzelfde type in korte tijd.
- **Link:** https://www.openaccessgovernment.org/eu-missions-making-strong-progress-towards-2030-goals/214248/

#### Twijfelgeval: Geld Voor Opgraving Flag Fen
- **Gepubliceerd:** 2026-09-14 18:19 · Science · Openaccessgovernment.org
- **Waar het over gaat:** Het Britse ministerie DEFRA en Historic England
  kennen £700.000 subsidie toe voor een archeologische opgraving bij de
  bronstijdvindplaats Flag Fen, bij Peterborough.
- **Waarom ik twijfel:** Zelfde soort geval als hierboven: een droge
  financieringsmelding zonder mens of verhalend element, maar wel met een
  concreet maatschappelijk doel (archeologisch onderzoek). Vijfde
  twijfelgeval van dit type van deze bron.
- **Link:** https://www.openaccessgovernment.org/funding-secured-for-excavation-to-unlock-secrets-of-bronze-age-flag-fen-site/214226/

De overige 14 artikelen zijn ruim goedgekeurd, met een merkbaar bredere en
schonere bronmix dan in de vorige volledige controle: geen enkel artikel van
Squirrel-News.net of YesMagazine.org vannacht, de twee bronnen die op
2026-09-14 als grootste boosdoeners werden aangewezen. Zeven van de achttien
artikelen kwamen van GoodNewsNetwork.org, stuk voor stuk met een concreet
verhaal en een herkenbare hoofdpersoon (het meisje met haar knuffel Rosie, de
91-jarige die de Appalachian Trail voltooide, de Keniaanse ondernemer achter
de robothand voor dove kinderen) — geen van die verhalen gaf aanleiding tot
twijfel.

#### Vervolg op de eerdere meldingen: de AI-pipeline lijkt hersteld

Dit valt buiten de eigenlijke beoordelingsopdracht, maar sluit rechtstreeks
aan op de meldingen van de afgelopen vijf nachten over de stilgevallen
pipeline. `data/last_run.json` toont dat de geplande run van vannacht
(2026-09-14 18:00–18:20 UTC) voor het eerst sinds 2026-09-10 weer normale
cijfers laat zien: `"aiCalls": 119` en `"geaccepteerd": 18`, tegenover
`"aiCalls": 0` in alle vier de voorgaande metingen. Dat komt exact overeen
met de 18 nieuwe artikelen die deze controle vannacht aantrof. Voor zover ik
als controleur kan vaststellen, lijkt de storing dus opgelost — al kan ik de
onderliggende oorzaak (kredietbalans, Mistral-terugval-configuratie) niet
zelf verifiëren, dat blijft aan Erik.

### 2026-09-16, 04:12 Europe/Amsterdam

Beoordeeld: 3 artikelen, gepubliceerd tussen 2026-09-15 04:34 en 2026-09-15
04:37 — dit zijn alle nieuwe artikelen sinds de vorige ronde (die liep tot en
met 2026-09-14 18:22:44). Twee dagoverzichten (`type: digest`) zijn
overgeslagen. Niet bright-waardig: 0. Twijfel: 0.

Alle drie zijn ruim bright-waardig: "Eerst een Huis, Dan Herstel"
(Positive.News) over het Housing First-model dat dakloze mensen eerst een
vaste woning geeft, met Michael als herkenbare hoofdpersoon — hulp en herstel
als kern, persoonlijk en maatschappelijk relevant. "Athene Bouwt Megapark op
Oude Luchthaven" (GoodNewsNetwork.org) over het Ellinikon Park op de plek van
de oude luchthaven, met concrete cijfers over verkoeling en biodiversiteit —
duidelijk milieu- en gemeenschapsnieuws. "Olifanten Kunnen Impulsen
Beheersen" (GoodNewsNetwork.org) over onderzoek van het National Elephant
Institute in Thailand naar zelfbeheersing bij Aziatische olifanten — een
concreet, positief wetenschapsverhaal zonder productpromotie of
zelfhulpframing. Geen van de drie valt in een categorie uit de afwijslijst.

### 2026-09-17, 04:00 Europe/Amsterdam

Beoordeeld: 38 artikelen, gepubliceerd tussen 2026-09-16 04:30 en 2026-09-16
19:49 — dit zijn alle nieuwe artikelen sinds de vorige ronde (die liep tot en
met 2026-09-15 04:36:49). Vier dagoverzichten (`type: digest`) zijn
overgeslagen. Niet bright-waardig: 2. Twijfel: 5.

#### Frisco studenten bakken voor hun buurt
- **Gepubliceerd:** 2026-09-16 16:43 · Lifestyle · OptimistDaily.com
- **Waar het over gaat:** Studenten in Frisco zetten via een initiatief met de
  naam Baked Bites hun bakpassie in voor hun buurt.
- **Waarom dit niet goed genoeg is:** Categorie "te-weinig-inhoud" uit de
  afwijslijst. De samenvatting zelf zegt het al: "Verdere details over het
  initiatief worden in de bron niet vermeld." Er is geen enkel concreet feit
  — wie doet wat, voor wie, met welk resultaat — om gevoel, formulering of
  relevantie op te beoordelen. Een kop zonder verhaal.
- **Link:** /articles/nl/frisco-studenten-bakken-voor-hun-buurt-1789576988252iy8ftuo0a.html

#### Eerste Zonne-ambulance Getest In Kenia
- **Gepubliceerd:** 2026-09-16 16:43 · Tech · OptimistDaily.com
- **Waar het over gaat:** 's Werelds eerste solar ambulance zou zijn eerste
  praktijktest in landelijk Kenia succesvol hebben doorstaan.
- **Waarom dit niet goed genoeg is:** Zelfde categorie als hierboven,
  "te-weinig-inhoud". De samenvatting bestaat uit één zin plus de mededeling
  "Meer details over de test worden in de bron niet vermeld." Geen patiënt,
  geen locatie, geen enkel concreet detail van de test zelf — te weinig om
  op de drie criteria te beoordelen, hoe veelbelovend de kop ook klinkt.
- **Link:** /articles/nl/eerste-zonne-ambulance-getest-in-kenia-1789577008130zs40adub8.html

#### Twijfelgeval: 1000 Dollar Bonus Per Dienstjaar Bij Casino
- **Gepubliceerd:** 2026-09-16 04:31 · Finance · GoodNewsNetwork.org
- **Waar het over gaat:** Bij het 50-jarig jubileum van Station Casinos
  kregen alle 10.000 medewerkers 1.000 dollar aan bedrijfsaandelen per
  dienstjaar, in totaal 70 miljoen dollar, aangekondigd door eigenaren Frank
  en Lorenzo Fertitta.
- **Waarom ik twijfel:** Er zit een echt, warm element in (10.000 mensen die
  onverwacht een grote bonus krijgen, met medewerkster Ida Johnson als
  concreet gezicht), maar de kern is een bedrijfsaankondiging rond een eigen
  jubileum — dicht tegen "bedrijfsnieuws zonder bredere maatschappelijke
  betekenis" uit de afwijslijst aan. Het raakt alleen de eigen werknemers van
  één bedrijf, geen bredere gemeenschap.
- **Link:** /articles/nl/1000-dollar-bonus-per-dienstjaar-bij-casino-1789533075925kr6cz4g9o.html

#### Twijfelgeval: Tien gebouwen die opgaan in de natuur
- **Gepubliceerd:** 2026-09-16 19:26 · Lifestyle · BBC.com/culture
- **Waar het over gaat:** Het World Architecture Festival zet dit jaar tien
  genomineerde gebouwen in de schijnwerpers die opgaan in hun natuurlijke
  omgeving, van een resort met begroeide daken tot projecten in Kerala en
  Miami.
- **Waarom ik twijfel:** De opzet — tien losse, onderling niet-verwante
  projecten onder één kop — lijkt qua vorm op de "verzameleditie"-categorie
  uit de afwijslijst, al gaat het hier om één festival met één duidelijk
  thema in plaats van andermans weekoverzicht. De titelstructuur ("Tien
  gebouwen die...") leunt ook tegen een listicle aan. Inhoudelijk is het wel
  degelijk milieu- en architectuurnieuws met een positieve kern.
- **Link:** /articles/nl/tien-gebouwen-die-opgaan-in-de-natuur-1789586786470nofcj4hhu.html

#### Twijfelgeval: Kampeerplek kiezen volgt eeuwenoude prospect-refuge-theorie
- **Gepubliceerd:** 2026-09-16 19:27 · Lifestyle · Adventure-Journal.com
- **Waar het over gaat:** Een persoonlijk verslag van een backpacktocht in
  Utah, waarbij de auteur terugkijkt op hoe ieder lid van de groep instinctief
  een eigen kampeerplek koos, verklaard vanuit de prospect-refuge-theorie.
- **Waarom ik twijfel:** De titel ("Kampeerplek kiezen volgt...") heeft
  precies de vorm van het zelfhulp-voorbeeld "zo kies je..." uit de
  afwijslijst. De feitelijke inhoud is echter een persoonlijk reisverslag met
  een concrete gebeurtenis (een verjaardag in een canyon), geen generieke
  tips-lijst. Ik zou hem laten staan, maar de titel verdient een kritische
  blik.
- **Link:** /articles/nl/kampeerplek-kiezen-volgt-eeuwenoude-prospect-refuge-theorie-178958685689366bsxvshy.html

#### Twijfelgeval: Tatyana Ali zet zich in voor zwarte en inheemse moederzorg
- **Gepubliceerd:** 2026-09-16 19:43 · Health · NPR.org
- **Waar het over gaat:** Actrice Tatyana Ali zet zich in voor betere
  kraamzorg voor Black en Indigenous moeders en baby's, voortkomend uit een
  traumatische bevalling in 2016 die ze zelf "obstetric violence" noemt.
- **Waarom ik twijfel:** De kernregel pleit voor plaatsen: de kern is Ali's
  inzet voor betere zorg (hulp/verbetering), de nare bevalling is de
  aanleiding. Tegelijk raakt het onderwerp — etnische ongelijkheid in
  gezondheidszorg — aan het politiek-gevoelige terrein uit de afwijslijst, en
  de term "obstetric violence" is zwaar geladen. Ik zou hem op basis van de
  kernregel laten staan, maar dit is precies het soort geval waar Erik zijn
  eigen afweging in wil maken.
- **Link:** /articles/nl/tatyana-ali-zet-zich-in-voor-zwarte-en-inheemse-moederzorg-1789587795217koeu9678p.html

#### Twijfelgeval: Grizzlyberconfrontatie brengt man terug naar bendeverleden
- **Gepubliceerd:** 2026-09-16 19:44 · Lifestyle · Adventure-Journal.com
- **Waar het over gaat:** Een wandelaar komt in Glacier National Park oog in
  oog te staan met een grizzlybeer, en die schrik roept een oud gevoel van
  onveiligheid op uit zijn tienerjaren in een bendeomgeving nabij Chicago in
  de jaren 90.
- **Waarom ik twijfel:** Dit lijkt op het ijkvoorbeeld uit de selectieprompt
  ("Van bendeleven naar beschermer van grizzlyberen"), maar de zichtbare
  samenvatting laat niet zien of het verhaal ook echt naar een herstel of
  transformatie toe werkt, of dat het bij het oproepen van een onverwerkte
  herinnering blijft. Het premium-artikel zelf geeft (voor mij als
  controleur) geen verder zicht op de afloop. Ik zou hem laten staan omdat de
  aanleiding en toon positief/reflectief zijn, maar de afloop verdient een
  check door iemand met toegang tot het volledige artikel.
- **Link:** /articles/nl/grizzlyberconfrontatie-brengt-man-terug-naar-bendeverleden-1789587852097o5i3h66hb.html

De overige 31 artikelen zijn ruim bright-waardig: een breed palet aan
dierenredding en natuurherstel (Siekopai-schildpadvrouwen, bizons terug in
Mexico, bevers in Oregon, zalm in de Klamath River, de buidelmuizentunnel),
wetenschappelijke doorbraken (waterstof uit magnetiet, de T. rex-sporenreeks,
BepiColombo bij Mercurius, horende rupsenhaartjes, zangvogel-rugzakjes),
gezondheidsnieuws (de nieuwe hartaanval-richtlijnen voor vrouwen, de Afghaanse
family health houses) en persoonlijke verhalen van hulp, herstel en
gemeenschapszin (de dakloze pianist, de HomeShare-woondeal, Christian Bales
pleegzorgdorp, de vossenredder uit Nashville). De historische diamantvondst
("Schoonmaakster bijt in appel...") is beoordeeld volgens de kernregel: de
diefstal is de aanleiding, de terugvinding is de kern — net als het
ijkvoorbeeld van de gestolen kunst in de selectieprompt.

#### Patroon

Twee van de vier vanavond beoordeelde artikelen van OptimistDaily.com
("Frisco studenten bakken voor hun buurt" en "Eerste Zonne-ambulance Getest
In Kenia") zijn allebei afgekeurd op exact dezelfde grond: de samenvatting
meldt zelf expliciet dat er geen verdere details beschikbaar zijn. Dat lijkt
een extractieprobleem bij deze bron rond dit tijdstip (beide gepubliceerd
binnen twintig seconden van elkaar, 16:43:09 en 16:43:29) eerder dan een
probleem met de onderliggende artikelen zelf — het is de moeite waard om na
te gaan of de pipeline bij OptimistDaily.com op dat moment een scrape- of
parseerfout had, want de brontitels alleen al klinken bright-waardig genoeg
om de moeite van een herkansing waard te zijn.

### 2026-09-18, 04:11 Europe/Amsterdam

Beoordeeld: 5 artikelen, gepubliceerd tussen 2026-09-16 19:49 en 2026-09-17
16:49. De vorige ronde vermeldde als eindpunt "2026-09-16 19:49", maar het
artikel over Resurgence & Ecologist met precies die tijdstempel (19:49:22)
kwam daar niet in voor en is dus alsnog in deze ronde meegenomen. Vijf
dagoverzichten (`type: digest`) zijn overgeslagen. Niet bright-waardig: 1.
Twijfel: 1.

#### Resurgence & Ecologist viert 60-jarig bestaan in Oxford
- **Gepubliceerd:** 2026-09-16 19:49 · Environment · Theecologist.org
- **Waar het over gaat:** Resurgence & Ecologist, het langstlopende Britse
  milieutijdschrift, viert zijn 60-jarig bestaan met een uitverkocht
  evenement in Wadham College, Oxford. Sprekers zijn onder meer Caroline
  Lucas, Hugh Fearnley-Whittingstall en oprichter Satish Kumar; het
  programma bestaat uit lezingen, discussies, muziek, poëzie en een
  benefietdiner.
- **Waarom dit niet goed genoeg is:** Categorie "te-weinig-inhoud" uit de
  afwijslijst. Het artikel is in de kern een programma-aankondiging van een
  evenement dat al uitverkocht is — wie er spreekt en wat er op het menu
  staat, geeft geen verhaal met een kern van hulp, herstel of doorbraak. Er
  is geen persoon die iets bereikt of overkomt, geen resultaat, geen
  ontwikkeling: alleen een agenda. Ook op relevantie scoort het mager voor
  een breed publiek — het is vooral interessant voor de eigen lezerskring
  van het tijdschrift, niet voor een gewone BrightNews-lezer.
- **Link:** /articles/nl/resurgence-ecologist-viert-60-jarig-bestaan-in-oxford-1789588160154ngrxcj868.html

#### Twijfelgeval: Grootste elektrische veerboot Hull 096 steekt oceaan over
- **Gepubliceerd:** 2026-09-17 16:47 · General · OptimistDaily.com
- **Waar het over gaat:** De Hull 096, gebouwd door scheepswerf Incat in
  Hobart, is als volledig elektrisch omgebouwde veerboot van 130 meter over
  de Stille Oceaan naar Zuid-Amerika gevaren — het grootste elektrische
  voertuig ooit gebouwd, op land of water.
- **Waarom ik twijfel:** Dit leunt tegen "voertuignieuws" uit de afwijslijst
  aan, en die is daar expliciet over: een vernuftig of indrukwekkend
  voertuig is nog geen maatschappelijk verhaal (het ijkvoorbeeld met de
  Kia-camper). Tegelijk gaat het hier niet om een aankondiging of teaser van
  iets dat nog moet komen — het schip heeft de oversteek daadwerkelijk
  gemaakt, en de kern is een concrete stap in het elektrificeren van grote
  zeevaart, wat aansluit bij de uitzondering "tenzij de kern een
  maatschappelijke doorbraak is die levens verbetert". Alleen zit er geen
  mens of gemeenschap in het verhaal die er merkbaar beter van wordt. Ik zou
  het niet hard afkeuren maar ook niet zonder meer doorlaten; oordeel van
  Erik gewenst.
- **Link:** /articles/nl/grootste-elektrische-veerboot-hull-096-steekt-oceaan-over-1789663660786v9l3a8ldh.html

De overige drie artikelen zijn ruim bright-waardig: "Harvard-studenten
winnen Dyson Award met hersenschuddingtest" (GoodNewsNetwork.org) over drie
Harvard-studenten die met een betaalbare eye-tracking headset jonge
sporters in twee tot drie minuten op een hersenschudding kunnen screenen —
een concrete, levensverbeterende doorbraak zonder productpromotie-framing.
"3D-geprinte BioHomes van houtafval krijgen negen pilotwoningen in Maine"
(GoodGoodGood.co) over een samenwerking tussen de University of Maine en de
non-profit Penquis om negen woningen te 3D-printen uit hars gemaakt van
houtafval — duurzame, betaalbare huisvesting met duidelijke maatschappelijke
relevantie. "Schimmels krijgen wereldwijd eigen beschermingsstatus als
'Funga'" (Theecologist.org) over de inzet van wetenschappers en de Fungi
Foundation om schimmels naast flora en fauna wettelijk erkend en beschermd
te krijgen — relevant milieu- en wetenschapsnieuws zonder politieke lading.

### 2026-09-29, 09:50 Europe/Amsterdam

Beoordeeld: 13 artikelen, gepubliceerd tussen 2026-09-27 16:35 en 2026-09-29 04:47.
Niet bright-waardig: 2. Twijfel: 2.

#### Ethisch modemerk Yes Friends krijgt investering van Deborah Meaden
- **Gepubliceerd:** 2026-09-28 19:23 · Lifestyle · Positive.News
- **Waar het over gaat:** Een Bristols kledingmerk dat inzet op leefbare lonen en lage-impact productie krijgt een investering van een bekende investeerder en wordt geprezen om zijn fooienregeling voor textielarbeiders.
- **Waarom dit niet goed genoeg is:** De kern van het stuk is een investeringsdeal in een commercieel modemerk — wie het bedrijf financiert, hoe het uitbreidde naar nieuwe productlijnen. Dat is bedrijfs- en productnieuws, ook al is de missie van het merk sympathiek. De selectieprompt sluit commerciële promotie en bedrijfsnieuws zonder bredere maatschappelijke betekenis expliciet uit, en dit voelt aan als precies dat: een succesverhaal voor één merk, geen maatschappelijk verhaal.

#### Vrouwengroep Lioness wint rechtszaak voor airconditioning in Texaanse gevangenissen
- **Gepubliceerd:** 2026-09-28 19:27 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** Een groep ex-gedetineerde vrouwen wint samen met andere organisaties een rechtszaak die de staat Texas verplicht om voor eind 2029 airconditioning te installeren in alle gevangenissen.
- **Waarom dit niet goed genoeg is:** De uitkomst is op zichzelf verbetering van levensomstandigheden, maar het verhaal draait om een rechtszaak tegen een overheidsinstantie over gevangenisomstandigheden — een onderwerp waar de publieke opinie sterk verdeeld over is (verdienen gedetineerden dit comfort). Dat is precies de politieke categorie uit de selectieprompt: goed nieuws dat afhangt van welke mening je al hebt over het onderliggende beleidsvraagstuk, en de kern van het stuk (slechte, potentieel levensgevaarlijke omstandigheden) is iets wat misging, niet overstegen door een reddende gemeenschapsactie zoals de kernregel bedoelt.

#### Twijfelgeval: New York City haalt 131 miljoen dollar op bij DoorDash voor bezorgers
- **Gepubliceerd:** 2026-09-27 16:35 · Finance · GoodNewsNetwork.org
- **Waar het over gaat:** NYC treft een schikking van 131,5 miljoen dollar met DoorDash wegens onderbetaling van meer dan 260.000 bezorgers; het grootste deel van het geld gaat rechtstreeks naar de gedupeerde werknemers.
- **Waarom ik twijfel:** Er zit tastbaar herstel in voor een grote groep individuele mensen die eerder benadeeld werden, wat richting de kernregel (herstel na onrecht) trekt. Tegelijk is de kern een overheid die een bedrijf dwingt te betalen na overtreding van arbeidswetgeving — vergelijkbaar met het ijkvoorbeeld over teruggedraaide surveillance-financiering, waarbij "goed nieuws" afhangt van je opvatting over gig-economy-regulering. Ik zou het laten staan vanwege de concrete compensatie voor echte mensen, maar leg het bij Erik neer.

#### Twijfelgeval: Kleitablet met oudste vredesverdrag ter wereld ontdekt
- **Gepubliceerd:** 2026-09-28 19:25 · Science · GoodNewsNetwork.org
- **Waar het over gaat:** Archeologen vinden in Turkije een kleitablet met een fragment van de Vrede van Kadesh, het oudste bekende vredesverdrag, opgegraven bij de Hettitische hoofdstad Hattusa.
- **Waarom ik twijfel:** Wetenschappelijk en historisch interessant, en netjes geformuleerd zonder probleem-framing, maar het mist de warme, hoopgevende lading die het "goed gevoel"-criterium vraagt — het is vooral een feitelijke vondstmelding zonder mensen die geholpen worden of een verhaal dat je raakt. Ik zou het als grensgeval markeren: relevantie is prima, maar het gevoel blijft vlak.

**Patroon:** twee van de vier vermelde items (de DoorDash-schikking en de Lioness-rechtszaak) draaien om een rechtszaak of overheidsdwang tegen een instelling wegens wangedrag jegens een kwetsbare groep. Beide voelen oprecht positief voor de gedupeerden, maar leunen tegen politiek beladen thema's (arbeidsrecht, gevangenisbeleid) aan waarbij "goed nieuws" afhangt van de politieke bril van de lezer. Het is de moeite waard om in de selectieprompt scherper te maken hoe dit soort "rechtszaak-als-herstel"-verhalen gewogen moeten worden ten opzichte van de politiek-categorie.

### 2026-09-30, 09:53 Europe/Amsterdam

Beoordeeld: 13 artikelen, gepubliceerd tussen 2026-09-29 17:49 en 2026-09-30 04:33.
Niet bright-waardig: 1. Twijfel: 1.

#### MacArthur Foundation kent 'genius grants' toe aan 20 wetenschappers en kunstenaars
- **Gepubliceerd:** 2026-09-29 17:55 · Science · NPR.org
- **Waar het over gaat:** Een opsomming van de twintig laureaten van de jaarlijkse MacArthur-fellowship, met korte vermeldingen van uiteenlopende vakgebieden: forensische antropologie, arbeidseconomie, klimaatwetenschap, sociologie en kunst.
- **Waarom dit niet goed genoeg is:** Dit is in feite een verzameleditie in de vorm van één artikel — meerdere volstrekt niet-verwante onderwerpen (loonongelijkheid, klimaatmodellen, forensisch werk, kunst) worden alleen bij elkaar gezet omdat de subsidie ze toevallig verbindt. Er is geen doorlopend verhaal, geen kern die je kunt navertellen zonder een lijstje op te lezen. Dat is precies het "meerdere niet-verwante onderwerpen in één artikel"-kenmerk uit de afwijslijst. Het aparte artikel over Spradley (dat wél één samenhangend verhaal vertelt) staat hier los van en is prima bright-materiaal.
- **Link:** /articles/nl/macarthur-foundation-kent-genius-grants-toe-aan-20-wetenschappers-en-kunstenaars-1790704517255qb72iuc08.html

#### Twijfelgeval: Japan telt recordaantal van 107.677 honderdplussers
- **Gepubliceerd:** 2026-09-29 17:51 · Health · OptimistDaily.com
- **Waar het over gaat:** Officiële cijfers van het Japanse ministerie van Volksgezondheid laten zien dat het land voor het eerst meer dan 100.000 honderdplussers telt, met een historisch overzicht van de groei van dat aantal sinds 1963.
- **Waarom ik twijfel:** Het is onmiskenbaar positief en maatschappelijk relevant (gezondheid, vergrijzing), maar er zit geen mens, gebeurtenis of verhaal in — het is een kaal statistiekbericht zonder herkenbare kern. Dat maakt het gevoel vlak in plaats van warm. Ik zou het laten staan omdat het feitelijk sterk en onomstreden positief is, maar het scheelt weinig met "te weinig inhoud"; graag het oordeel van Erik.

**Patroon:** Twee keer leverde dezelfde bron op dezelfde nacht twee artikelen over vrijwel hetzelfde onderwerp: GoodGoodGood.co met twee losse olifant-adoptieverhalen (Talek en Daba) en NPR.org met zowel het individuele portret van Spradley als het bredere MacArthur-overzicht waarin zij opnieuw genoemd wordt. Bij de olifantenverhalen is dat geen probleem — het zijn twee echte, op zichzelf staande reddingsverhalen — maar bij NPR is het tweede artikel (het overzicht) inhoudelijk een verdunde, opgesomde herhaling van het eerste en had om die reden al bij de poort moeten sneuvelen.

### 2026-10-01, 10:15 Europe/Amsterdam

Beoordeeld: 10 artikelen, gepubliceerd tussen 2026-09-30 17:45 en 2026-10-01 04:44.
Niet bright-waardig: 1. Twijfel: 1.

#### Horizon Europe krijgt 500 miljoen euro extra voor onderzoek en innovatie
- **Gepubliceerd:** 2026-09-30 17:48 · Science · Openaccessgovernment.org
- **Waar het over gaat:** De Europese Commissie trekt 500 miljoen euro extra uit
  voor het Horizon Europe-programma in 2026-2027, onder meer voor oproepen rond
  biodiversiteit en een natuurpositieve economie.
- **Waarom dit niet goed genoeg is:** Dit is in de kern een begrotingsbericht:
  bedragen, programmanamen en verdeling over oproepen, zonder een mens, dier of
  concrete gebeurtenis waar een lezer iets bij voelt. Het is maatschappelijk
  relevant (wetenschap, onderzoek), maar mist de warmte en de positieve
  formulering die de selectieprompt vraagt — het leest als een persbericht over
  subsidieverdeling, niet als een verhaal. Daardoor haalt het op "goed gevoel"
  niet de ondergrens, ook al is de relevantie op zich voldoende.
- **Link:** n.v.t. (id: 179079052264500q9jt7s6)

#### Twijfelgeval: The Bulwark haalt ruim $400.000 op voor Haïtianen in Springfield
- **Gepubliceerd:** 2026-09-30 17:47 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** Een liveshow van media-outlet The Bulwark bracht geld
  op voor het Haitian Support Center in Springfield, Ohio, dat de Haïtiaanse
  gemeenschap daar helpt met voedsel, vervoer en juridische bijstand, in de
  context van een ICE-handhavingsactie en een uitspraak van het Hooggerechtshof
  over het intrekken van tijdelijke beschermde status.
- **Waarom ik twijfel:** De kern — mensen die geld inzamelen om een gemeenschap
  in nood te helpen — is precies het soort gemeenschapszin dat de kernregel
  juist wél toelaat, vergelijkbaar met het ijkvoorbeeld van fans die geld
  inzamelen voor een opgelicht kind. Tegelijk is het verhaal doordrenkt van
  politieke lading: ICE-acties, de Trump-regering en een rechterlijke uitspraak
  over beschermde status worden expliciet genoemd als reden waarom de hulp
  nodig is. Dat maakt het een verhaal dat alleen als onverdeeld positief
  aanvoelt als je er een bepaalde politieke kijk op nahoudt — precies de toets
  uit de afwijslijst. Ik zou dit afkeuren als politiek gekleurd, maar leg het
  met twijfel voor omdat de hulpactie zelf oprecht gemeenschapsgericht is.
- **Link:** n.v.t. (id: 1790790463292h7qtw4jt5)

De overige acht artikelen (Chris Evans en het hondenduo, de wetland-golfbaan,
de nestelende zeeschildpadden, Dolly Parton's Imagination Library, het geredde
olifantje Korbessa, de teruggekeerde roodpotige kikker, het onderzoek naar
muziekonderwijs en schoolverzuim, en de geboorte van sneeuwluipaardwelp Sarka)
voldoen ruim aan de maatstaf: eigen, afgeronde verhalen met een warme kern,
positief geformuleerd en maatschappelijk of persoonlijk relevant.

### 2026-10-02, 09:53 Europe/Amsterdam

Beoordeeld: 12 artikelen, gepubliceerd tussen 2026-10-01 20:10 en 2026-10-02 06:35.
Niet bright-waardig: 1. Twijfel: 1.

#### SpaceX lanceert Crew-13 naar internationaal ruimtestation
- **Gepubliceerd:** 2026-10-01 20:14 · Science · NPR.org
- **Waar het over gaat:** Een SpaceX Falcon 9 met de Dragon-capsule 'Grace' is gelanceerd vanaf Cape Canaveral met vier bemanningsleden voor NASA's Crew-13-missie naar het ISS. De lancering verliep goed ondanks zorgen over onweer en wind.
- **Waarom dit niet goed genoeg is:** Dit is een feitelijk verslag van een routinematige bedrijfslancering (SpaceX) zonder transformatief of hartverwarmend element. Er wordt niemand geholpen, niets hersteld en er zit geen doorbraak in die levens verbetert — het is in de kern bedrijfs- en missienieuws, vergelijkbaar met de productnieuws-categorie uit de afwijslijst: knap en indrukwekkend, maar geen BrightNews-verhaal. De formulering is overwegend neutraal-technisch, niet positief van toon.
- **Link:** (zie data/news_nl.json, id 1790878463725e6mq4yj0y)

#### Twijfelgeval: Social innovator Ken Banks: luisteren maakt leiders beter
- **Gepubliceerd:** 2026-10-01 20:10 · Lifestyle · Positive.News
- **Waar het over gaat:** Ken Banks reflecteert op dertig jaar werk in natuurbehoud, ontwikkeling en technologie en betoogt dat luisteren de belangrijkste onderschatte leiderschapsvaardigheid is, geïllustreerd met ervaringen uit Oost-Afrika.
- **Waarom ik twijfel:** Er zit een persoonlijk, inhoudelijk verhaal in met een concrete aanleiding (zijn werk in Oost-Afrika), maar de insteek is vooral een advies-column over leiderschap zonder nieuwsgebeurtenis — dat raakt de listicle/zelfhulp-categorie uit de afwijslijst. Ik zou geneigd zijn hem te laten staan vanwege de echte ervaring erachter, maar het format trekt richting "dit moet je weten over leiderschap". Oordeel van Erik gewenst.

### 2026-11-17, 11:05 Europe/Amsterdam

Beoordeeld: 124 artikelen, gepubliceerd tussen 2026-10-30 18:00 en 2026-11-17 06:59.
Niet bright-waardig: 13. Twijfel: 8.

#### Sportpsycholoog Cindra Kamphoff deelt vier tips tegen faalangst
- **Gepubliceerd:** 2026-10-30 20:20 · Health · Ww2.kqed.org/mindshift
- **Waar het over gaat:** Een sportpsycholoog die topsporters begeleidt beschrijft technieken tegen faalangst uit haar boek, met een anekdote over haarzelf tijdens een marathon.
- **Waarom dit niet goed genoeg is:** Dit is een zelfhulp-listicle in de vorm van "vier tips tegen...", precies het type dat de afwijslijst noemt. Het bruikbare advies maakt het nog geen verhaal.
- **Link:** (zie artikel-id 1793384399622qvwwopnkt)

#### NASA en DOE bundelen krachten voor nucleaire ruimtevaart
- **Gepubliceerd:** 2026-10-30 18:15 · Science · Openaccessgovernment.org
- **Waar het over gaat:** NASA en het Amerikaanse ministerie van Energie ondertekenen een samenwerkingsovereenkomst om kernenergie en nucleaire voortstuwing voor ruimtemissies te versnellen, met als doel onder meer een kernreactor op de maan in 2030.
- **Waarom dit niet goed genoeg is:** Zuiver institutioneel beleidsnieuws zonder mensen, zonder herkenbaar verhaal en zonder warm gevoel — het leest als een persbericht over een overeenkomst, niet als iets waar een lezer blij van wordt.
- **Link:** (zie artikel-id 17933841386518zl65dsi6)

#### Symposium in Jordanië over wetenschapsdiplomatie
- **Gepubliceerd:** 2026-10-30 18:16 · Science · Openaccessgovernment.org
- **Waar het over gaat:** Een bijeenkomst van wetenschappers en diplomaten bij SESAME in Jordanië over de rol van onderzoeksinfrastructuur in internationale betrekkingen.
- **Waarom dit niet goed genoeg is:** Een aankondiging van een symposium is droog beleidsnieuws; er gebeurt niets, niemand wordt geholpen, het is louter een evenement-aankondiging.
- **Link:** (zie artikel-id 1793384161608kh30teuyg)

#### Europa lanceert 13 nieuwe hubs voor open onderzoeksdata
- **Gepubliceerd:** 2026-10-30 18:16 · Science · Openaccessgovernment.org
- **Waar het over gaat:** De European Open Science Cloud opent de eerste tranche van datahubs die onderzoekers moeten helpen data te delen over landsgrenzen heen.
- **Waarom dit niet goed genoeg is:** Technisch infrastructuurnieuws zonder menselijk verhaal; relevant voor onderzoekers maar niet voor een gewone lezer, en er is geen gevoel van blijdschap of hoop aan te ontlenen.
- **Link:** (zie artikel-id 179338418713800p31bsxr)

#### NASA nodigt bedrijven uit voor nieuwe generatie ruimtestations
- **Gepubliceerd:** 2026-10-30 18:17 · Science · Openaccessgovernment.org
- **Waar het over gaat:** NASA publiceert een aanbesteding voor Amerikaanse bedrijven om commerciële opvolgers van het ISS te ontwikkelen.
- **Waarom dit niet goed genoeg is:** Dit is in de kern een aanbestedingsbericht over toekomstige bedrijvigheid, zonder afgerond resultaat of menselijk verhaal — meer aankondiging dan nieuws om blij van te worden.
- **Link:** (zie artikel-id 1793384249985xjpo9zpyd)

#### NASA SpaceX-missie brengt experimenten en zonnepanelen naar ISS
- **Gepubliceerd:** 2026-10-30 18:17 · Science · Openaccessgovernment.org
- **Waar het over gaat:** Een routinematige bevoorradingsvlucht naar het ISS met voorraden, apparatuur en zonnepanelen.
- **Waarom dit niet goed genoeg is:** Dit is operationeel ruimtevaartnieuws zonder bijzonder verhaal; vergelijkbare vluchten gebeuren regelmatig en er zit geen hartverwarmende kern in.
- **Link:** (zie artikel-id 1793384270563pkoj3k0wy)

#### Open Research Europe breidt gratis publiceren uit naar 11 landen
- **Gepubliceerd:** 2026-11-05 19:40 · Science · Openaccessgovernment.org
- **Waar het over gaat:** Onderzoekers in meer Europese landen kunnen kosteloos publiceren via een platform van de Europese Commissie.
- **Waarom dit niet goed genoeg is:** Beleidsuitbreiding voor een niche-doelgroep (onderzoekers), zonder verhaal, zonder gevoel — puur een administratieve mededeling.
- **Link:** (zie artikel-id 1793907647245k7dr7jdjw)

#### Europese Innovatie Raad krijgt 1,8 miljard voor 2027
- **Gepubliceerd:** 2026-11-06 19:01 · Finance · Openaccessgovernment.org
- **Waar het over gaat:** De Europese Commissie kondigt een budget aan voor de European Innovation Council om startups en technologie te ondersteunen.
- **Waarom dit niet goed genoeg is:** Een financieringscijfer zonder verhaal of mensen; dit is beursnieuws-achtig beleid zonder bredere, voelbare maatschappelijke lading.
- **Link:** (zie artikel-id 1793991704874mb5trfigv)

#### Los Angeles verbiedt oliewinning definitief
- **Gepubliceerd:** 2026-11-12 06:13 · Environment · OptimistDaily.com
- **Waar het over gaat:** Na jarenlang actievoeren verbiedt de gemeenteraad van Los Angeles nieuwe en voortgezette oliewinning binnen de stadsgrenzen.
- **Waarom dit niet goed genoeg is:** Dit is vrijwel het ijkvoorbeeld "politiek" uit de selectieprompt: alleen goed nieuws als je de olie-industrie als probleem ziet, en de kern van het verhaal is iets wat wordt afgeschaft/verboden, geen redding of herstel.
- **Link:** (zie artikel-id 1794463996470mjxfozzef)

#### Brazilië presenteert wereldwijd eerste fossiele brandstoffen-roadmap
- **Gepubliceerd:** 2026-11-11 05:08 · Environment · OptimistDaily.com
- **Waar het over gaat:** Brazilië zou als eerste land een plan publiceren om van fossiele brandstoffen af te stappen.
- **Waarom dit niet goed genoeg is:** Klimaatbeleid is per definitie een onderwerp waar de waardering van afhangt van politieke opvatting, en het berichtje geeft daarnaast nauwelijks inhoud om zeker te zijn van wat er werkelijk besloten is.
- **Link:** (zie artikel-id 1794373689644spmeqye98)

#### Koolstofkredieten openen Great Koala National Park in NSW
- **Gepubliceerd:** 2026-11-03 19:15 · Environment · OptimistDaily.com
- **Waar het over gaat:** Koolstofkredieten zouden een rol hebben gespeeld bij het mogelijk maken van een nieuw nationaal park in Australië.
- **Waarom dit niet goed genoeg is:** Het bericht is te kort en vaag om te beoordelen wat er precies is gebeurd — geen enkele onderbouwing van hoe, wanneer of door wie; te weinig inhoud om zeker te zijn.
- **Link:** (zie artikel-id 1793733350635zxe818kte)

#### Solar kits veranderen rampenhulp
- **Gepubliceerd:** 2026-11-06 05:36 · General · OptimistDaily.com
- **Waar het over gaat:** Zonne-energiekits zouden de aanpak van rampenhulp veranderen.
- **Waarom dit niet goed genoeg is:** Twee zinnen zonder concreet voorbeeld, plaats, organisatie of mens — te weinig inhoud om als verhaal te gelden.
- **Link:** (zie artikel-id 1793943382665j7gwcx3pt)

#### New Jersey Transit maakt kunstgalerijen van stations
- **Gepubliceerd:** 2026-10-30 18:04 · Lifestyle · OptimistDaily.com
- **Waar het over gaat:** NJ Transit zou stations ombouwen tot kunstgalerijen.
- **Waarom dit niet goed genoeg is:** Ook hier ontbreekt elke onderbouwing — geen voorbeeld van een station, kunstenaar of reactie van reizigers, waardoor het bericht te dun is om te beoordelen.
- **Link:** (zie artikel-id 1793383463464p07thgddb)

#### Twijfelgeval: Republikeinen en Democraten verenigd tegen datacenters
- **Gepubliceerd:** 2026-10-30 18:02 · Environment · ReasonsToBeCheerful.world
- **Waar het over gaat:** Bewoners van Grove City, Ohio organiseren zich over partijgrenzen heen tegen de bouw van een groot AI-datacenter wegens water- en energieverbruik.
- **Waarom ik twijfel:** De gemeenschapszin en het bipartisane karakter pleiten ervoor, maar de kern is verzet tegen een industrieel project — dat ligt dicht tegen "politiek" aan. Ik zou het laten staan vanwege de nadruk op samenwerking, maar leg het graag aan Erik voor.

#### Twijfelgeval: Victoria verbiedt onnodige operaties bij interseksekinderen
- **Gepubliceerd:** 2026-11-09 22:04 · Health · GoodGoodGood.co
- **Waar het over gaat:** De Australische deelstaat Victoria verbiedt niet-noodzakelijke "corrigerende" operaties bij interseks-kinderen.
- **Waarom ik twijfel:** Het is vanuit kinderbescherming een positief verhaal, maar het onderwerp is maatschappelijk omstreden en het goede gevoel hangt sterk af van de kijk die je al hebt op medische ingrepen bij interseks-kinderen — grensgeval met de politiek-categorie.

#### Twijfelgeval: Bijna alle transgender jongeren tevreden over hormoontherapie
- **Gepubliceerd:** 2026-11-16 18:34 · Health · Sciencenews.org
- **Waar het over gaat:** Een grote Amerikaanse enquête onder transgender jongeren laat zien dat 97% tevreden is met gender-bevestigende hormoontherapie.
- **Waarom ik twijfel:** Het is degelijk onderzoek met een duidelijk positief cijfer, maar het onderwerp ligt politiek zeer gevoelig in de VS, waardoor het goede gevoel van de lezer kan samenhangen met een reeds ingenomen standpunt.

#### Twijfelgeval: Oceaanbeschermer Stacy Jupiter vecht tegen borstkanker
- **Gepubliceerd:** 2026-10-30 18:18 · Health · PBS.org
- **Waar het over gaat:** Een bekende oceaanonderzoeker kreeg onverwacht een uitgezaaide borstkankerdiagnose en start een behandeltraject.
- **Waarom ik twijfel:** Het verhaal is nog niet bij herstel of overwinning aangekomen — het beschrijft vooral de diagnose en het begin van de behandeling, wat dichter bij "ziekte als kern" dan bij "herstel als kern" ligt. Mogelijk hoort dit toch bij de afwijscategorie misdaad-of-ramp (hier: ziekte), tenzij een vervolg op herstel wacht.

#### Twijfelgeval: Botero's ronde figuren geven klassieke meesterwerken nieuw leven
- **Gepubliceerd:** 2026-10-30 18:19 · Lifestyle · BBC.com/culture
- **Waar het over gaat:** Een cultuurhistorisch stuk over hoe de Colombiaanse kunstenaar Fernando Botero beroemde schilderijen herschiep in zijn eigen ronde stijl.
- **Waarom ik twijfel:** Mooi en warm geschreven, maar het is geen nieuws — geen actuele aanleiding, puur een cultuurhistorisch achtergrondverhaal. Relevantie voor een breed publiek is daardoor beperkt.

#### Twijfelgeval: Parijse vrouwen trotseerden broekverbod in 19e eeuw
- **Gepubliceerd:** 2026-10-30 18:19 · Lifestyle · BBC.com/culture
- **Waar het over gaat:** Een historisch overzicht van hoe Parijse vrouwen in de 19e eeuw een wettelijk broekverbod omzeilden.
- **Waarom ik twijfel:** Zelfde type twijfel als bij het Botero-stuk: interessant en op zich positief van toon, maar zonder actuele nieuwswaarde is het de vraag of dit bij een nieuwssite thuishoort.

#### Twijfelgeval: Maya Higa bouwt wildlife sanctuary via Twitch
- **Gepubliceerd:** 2026-11-04 05:18 · Environment · OptimistDaily.com
- **Waar het over gaat:** Een Twitch-streamer zou met steun van haar volgers een dierenreservaat hebben opgezet.
- **Waarom ik twijfel:** Het concept is mooi, maar het bericht van drie zinnen geeft geen enkele concrete onderbouwing (omvang, dieren, locatie), waardoor het dicht tegen "te weinig inhoud" aanzit.

#### Twijfelgeval: Gepersonaliseerde hersentherapie geeft 68 procent remissie bij PTSS
- **Gepubliceerd:** 2026-11-05 05:39 · Health · OptimistDaily.com
- **Waar het over gaat:** Een vorm van gepersonaliseerde hersentherapie zou 68% van PTSS-patiënten in remissie brengen.
- **Waarom ik twijfel:** Het cijfer is indrukwekkend, maar er ontbreken basisgegevens (wie onderzocht dit, waar, hoe groot was de studie), waardoor niet te verifiëren is of dit degelijk nieuws is of een te stellig overgenomen persbericht.

#### Patroon

Zes van de dertien afkeuringen komen van Openaccessgovernment.org, allemaal vrijwel opeenvolgend gepubliceerd op 2026-10-30 en 2026-11-05/06: droge, institutionele berichten over subsidies, samenwerkingsovereenkomsten en aanbestedingen zonder mensen of verhaal. Dat is een sterk signaal dat deze bron standaard te weinig "goed gevoel" en te weinig verhaal levert om door de selectie te komen, en dat nieuwe artikelen van deze bron extra kritisch bekeken mogen worden. Daarnaast valt op dat OptimistDaily.com meermalen zeer korte, onderbouwingsloze berichtjes van twee of drie zinnen aanlevert (Koala park, Solar kits, NJ Transit, Maya Higa, PTSS-therapie) — telkens een idee zonder feiten erbij, wat vaker tot twijfel of afwijzing "te-weinig-inhoud" leidde dan bij andere bronnen.

### 2026-11-18, 10:40 Europe/Amsterdam

Beoordeeld: 7 artikelen, gepubliceerd tussen 2026-11-18 07:38 en 2026-11-18 07:40.
Niet bright-waardig: 1. Twijfel: 0.

#### Verhalen overtuigen 22 keer beter dan feiten alleen, blijkt uit Stanford-onderzoek
- **Gepubliceerd:** 2026-11-18 07:40 · Science · GoodGoodGood.co
- **Waar het over gaat:** Gedragswetenschapper Jennifer Aaker van Stanford onderzocht waarom verhalen overtuigender zijn dan kale feiten, met als conclusie dat een verhaal 22 keer meer blijft hangen, zeker in combinatie met cijfers.
- **Waarom dit niet goed genoeg is:** Dit is een interessant onderzoeksresultaat, maar er zit geen mens, gebeurtenis of herstel in dat een lezer oprecht blij of warm maakt — het is uitleg over hoe overtuigen werkt, geen verhaal dat zelf overtuigt. Daarmee landt het dicht bij de zelfhulp/advies-hoek uit de afwijslijst ("zo doe je iets beter") zonder dat er een concreet, persoonlijk verhaal aan hangt. Op de criteria haalt het geen hoog gevoel (vlak, technisch) en de relevantie is vooral academisch, niet herkenbaar voor een breed publiek, waardoor de som ruim onder de drempel van 8 blijft.
- **Link:** (niet opgehaald in deze beoordeling)

Verder waren alle zeven artikelen in orde: de zeeschildpadnesten aan de Amerikaanse westkust, de wederzijdse gastvrijheid tussen Lawrence en Algerije, Buffetts schenking met Thanksgiving, de elektrische schoolbussen in de Bronx, de daling van dakloosheid in de VS, en het verhaal van April Surac en haar NeuraSensa-kunstinstallaties zijn stuk voor stuk echte, persoonlijke of maatschappelijk relevante verhalen zonder product-, politiek- of verzameleditie-problematiek.

### 2026-11-19, 10:49 Europe/Amsterdam

Beoordeeld: 3 artikelen, gepubliceerd tussen 2026-11-19 07:59 en 2026-11-19 08:00.
Niet bright-waardig: 0. Twijfel: 0.

Alle drie de artikelen voldoen aan de maatstaf: een reddingsactie voor een zeldzame plant, een persoonlijk verhaal over kinderen die voor hun moeder een trap bouwen, en herstel van de blauwe vinvispopulatie na het einde van de walvisvangst. Stuk voor stuk gaat de kern over herstel, zorg of gemeenschapszin, positief geformuleerd en maatschappelijk relevant of herkenbaar. Geen van de afwijscategorieën is van toepassing.

### 2026-11-20, 10:36 Europe/Amsterdam

Beoordeeld: 29 artikelen, gepubliceerd tussen 2026-11-19 13:47 en 2026-11-20 00:19.
Niet bright-waardig: 5. Twijfel: 4.

#### National Geographic kiest mooiste foto's van 2026
- **Gepubliceerd:** 2026-11-19 14:50 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een jaaroverzicht van 25 foto's die National Geographic uit meer dan een miljoen inzendingen koos, van een jagende dwergwalvis tot de 9/11 Tribute in Light.
- **Waarom dit niet goed genoeg is:** Dit bundelt meerdere losse, niet-verwante onderwerpen in één artikel — precies het kenmerk van een verzameleditie uit de afwijslijst. Het is een jaaroverzicht van andermans redactionele selectie, geen eigen verhaal, en BrightNews maakt daar bewust geen uitzondering voor omdat het eigen dagoverzichten maakt.

#### Psychologen verklaren 6 eigenschappen van vriendschappen die 20 jaar duren
- **Gepubliceerd:** 2026-11-19 14:50 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Op basis van een studie uit 2019 somt het artikel zes gedeelde kenmerken op van vriendschappen die decennia standhouden.
- **Waarom dit niet goed genoeg is:** Dit is een listicle in de klassieke vorm — een opsomming van eigenschappen zonder een concreet, afgebakend verhaal. De afwijslijst sluit dit type zelfhulp-opsomming expliciet uit, hoe nuttig het ook is.

#### Elf bomen en struiken mogen dit najaar niet gesnoeid worden
- **Gepubliceerd:** 2026-11-19 14:55 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een overzicht van elf boom- en struiksoorten die beter niet in het najaar gesnoeid kunnen worden, met uitleg waarom.
- **Waarom dit niet goed genoeg is:** Tuinadvies in listicle-vorm ("elf soorten die..."), zonder verhaal of mensen erin. Dit valt onder listicles en zelfhulp uit de afwijslijst.

#### November is dé maand om wintergroenten te planten
- **Gepubliceerd:** 2026-11-19 14:55 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een praktische gids over welke zes wintergroenten nu gezaaid kunnen worden en hoe je dat het beste aanpakt.
- **Waarom dit niet goed genoeg is:** Opnieuw een "zo doe je..."-tuintip zonder nieuwswaarde of verhaal, een schoolvoorbeeld van de listicle-categorie uit de afwijslijst.

#### Border van aromatische kruiden fleurt moestuin op zonder geld uit te geven
- **Gepubliceerd:** 2026-11-19 14:55 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Drie gratis trucs om een border met kruiden in de moestuin netjes en productief te houden.
- **Waarom dit niet goed genoeg is:** Weer een zelfhulp-tiplijst ("drie trucs"), zonder concreet verhaal of mens om wie het gaat. Past precies in de listicle-categorie.

#### Twijfelgeval: Reagan en Gorbatsjov ontmoeten elkaar voor het eerst in Genève
- **Gepubliceerd:** 2026-11-19 14:47 · Lifestyle · GoodNewsNetwork.org
- **Waar het over gaat:** Terugblik op de top van Genève in 1985, de eerste ontmoeting tussen Reagan en Gorbatsjov, als startpunt van het ontdooien van de Koude Oorlog.
- **Waarom ik twijfel:** De kern is toenadering en vredesdiplomatie, wat voor de kernregel pleit, maar het onderwerp (kernwapens, grootmachtenpolitiek) ligt dicht tegen de politieke uitsluiting aan. Ik zou hem laten staan omdat het puur historisch is en niet polariserend aanvoelt, maar leg hem voor aan Erik.

#### Twijfelgeval: Warmtepompleasing levert Franse gezinnen korting van 9.800 euro op
- **Gepubliceerd:** 2026-11-19 14:54 · Environment · Positivr.fr
- **Waar het over gaat:** Een nieuwe Franse overheidsregeling waarmee minder draagkrachtige huishoudens een warmtepomp kunnen leasen met een premie van gemiddeld 9.800 euro.
- **Waarom ik twijfel:** Het is concreet en gaat om een reëel voordeel voor gezinnen, geen abstracte politiek. Maar het leunt op overheidsbeleid rond klimaatsubsidies, wat voor sommige lezers een politiek geladen thema is. Ik zou hem laten staan, maar met een kanttekening.

#### Twijfelgeval: Therapeut-advies 'draai de afwasmachine twee keer' raakt snaar
- **Gepubliceerd:** 2026-11-20 00:18 · Health · Upworthy.com
- **Waar het over gaat:** Een vrouw vertelt hoe het advies van haar therapeut — de vaatwasser gewoon twee keer draaien in plaats van eerst schrobben — haar hielp in een zware periode.
- **Waarom ik twijfel:** Het zit dicht tegen zelfhulp-advies aan, maar er zit een echt persoonlijk verhaal in met herkenbare worsteling, niet slechts een trucje. Ik zou hem laten staan, oordeel van Erik gewenst.

#### Twijfelgeval: Allison Raskin schrijft romcom met twee hoofdpersonen met OCD
- **Gepubliceerd:** 2026-11-20 00:19 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** Schrijver Allison Raskin brengt een nieuw boek uit waarin beide hoofdpersonen leven met OCD, geïnspireerd op haar eigen ervaring.
- **Waarom ik twijfel:** Het is in de kern een boekaankondiging, wat richting productpromotie trekt, maar de maatschappelijke relevantie (representatie van OCD) en het persoonlijke verhaal van de auteur geven het meer gewicht dan een kale aankondiging. Ik zou hem laten staan, graag een tweede mening.

**Patroon:** drie van de vijf afgekeurde artikelen kwamen dezelfde nacht van Positivr.fr en waren alle drie tuin-listicles ("elf soorten", "zes groenten", "drie trucs"). Dat lijkt een vast format van die bron te zijn dat structureel niet bij BrightNews past — het is wellicht het overwegen waard om deze bron kritischer te selecteren bij binnenkomst in plaats van er elke nacht losse items uit af te keuren.

### 2026-11-21, 10:08 Europe/Amsterdam

Beoordeeld: 16 artikelen, gepubliceerd tussen 2026-11-20 12:18 en 2026-11-21 00:21.
Niet bright-waardig: 2. Twijfel: 1.

#### Audrey Hepburn weigerde haar rimpels te laten wegwerken
- **Gepubliceerd:** 2026-11-20 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een nostalgisch anekdote over Audrey Hepburn, die als UNICEF-ambassadeur weigerde dat een foto met lachrimpels werd geretoucheerd, als voorbeeld van gracieus ouder worden.
- **Waarom dit niet goed genoeg is:** Dit is in de kern celebritynieuws over een anekdote van decennia geleden, zonder actuele aanleiding of bredere maatschappelijke lading — het staat met zoveel woorden in de afwijslijst onder "roddel- en celebritynieuws". Het voelt warm aan, maar er wordt niemand geholpen en er verandert niets; het is trivia, geen verhaal met gevolg.
- **Link:** (geen directe link meegegeven in de brondata)

#### 'Grinch' hart groeit drie maten in klassiek kerstverhaal
- **Gepubliceerd:** 2026-11-21 00:21 · Lifestyle · Sciencenews.org
- **Waar het over gaat:** Een navertelling van het bekende kinderverhaal "How the Grinch Stole Christmas", waarin de hoofdpersoon van gevoel verandert zodra hij het vreugdevolle gezang uit Whoville hoort.
- **Waarom dit niet goed genoeg is:** Dit is een samenvatting van een fictief verhaal zonder actuele nieuwswaarde, nieuw onderzoek of maatschappelijke relevantie — het voldoet aan "te-weinig-inhoud": er wordt niets concreets verteld over echte mensen, instellingen of gebeurtenissen, alleen de plot van een klassieker herhaald.
- **Link:** (geen directe link meegegeven in de brondata)

#### Twijfelgeval: Ora-pro-nobis verrijkt de moestuin met eiwitrijke bladeren
- **Gepubliceerd:** 2026-11-21 00:20 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een informatief stuk over een eiwitrijke klimplant die geschikt is voor de moestuin, met cijfers over voedingswaarde en gebruikstips in de keuken.
- **Waarom ik twijfel:** Het leunt dicht tegen een tuin-/kooktip aan ("zo verrijk je je moestuin") zonder een echt verhaal met mensen erin, wat richting listicle/zelfhulp trekt. Tegelijk zit er een concreet, verifieerbaar feit in (22% eiwit, vergelijking met andere bladgroenten) en een duidelijk milieu/voedselaspect, wat voor relevantie pleit. Ik zou hem laten staan; oordeel van Erik gewenst.

**Patroon:** Twee verschillende bronnen (GoodNewsNetwork.org en GoodGoodGood.co) publiceerden vrijwel hetzelfde verhaal over chef Maddy Goldberg die wekelijks honderd maaltijden kookt voor een voedselbank in Toronto. Beide versies zijn inhoudelijk in orde en los beoordeeld geen probleem, maar het is de tweede keer deze week dat dezelfde kern-story via twee bronnen wordt binnengehaald — het is de moeite waard om te checken of de selectie hier dubbel work oplevert op de site.

### 2026-11-22, 10:17 Europe/Amsterdam

Beoordeeld: 7 artikelen, gepubliceerd tussen 2026-11-22 01:18 en 2026-11-22 01:21.
Niet bright-waardig: 1. Twijfel: 1.

#### GTA 6 breekt met hypermasculiene traditie van de franchise
- **Gepubliceerd:** 2026-11-22 01:20 · Tech · GoodGoodGood.co
- **Waar het over gaat:** Bespreking van de uitgebrachte game Grand Theft Auto VI, waarin voor het eerst een vrouwelijke hoofdpersoon een vaste rol speelt en de game meer ruimte geeft aan relaties naast misdaad.
- **Waarom dit niet goed genoeg is:** Dit is in de kern verslaggeving over de release van een commercieel product, ongeacht hoe sociaal-maatschappelijk het wordt ingekleed. De afwijslijst noemt expliciet productlanceringen en consumententech/gaming-nieuws als uitsluitingsgrond; dat hier een progressief personage wordt uitgelicht, maakt het nog geen maatschappelijk verhaal zoals bedoeld in de selectieprompt. Het blijft in essentie promotie voor een net verschenen game.
- **Link:** (geen link opgenomen in brondata)

#### Twijfelgeval: Annie Lennox verraste David Bowie tijdens repetitie Freddie Mercury-eerbetoon
- **Gepubliceerd:** 2026-11-22 01:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een anekdote uit 1992 over een ontroerend moment tijdens de repetitie van 'Under Pressure' voor het Freddie Mercury-eerbetoon op Wembley, met Bowie, Lennox en de overige Queen-leden.
- **Waarom ik twijfel:** Het verhaal is oprecht warm en mooi verteld, maar het is in de kern een nostalgische anekdote over beroemdheden zonder duidelijke bredere maatschappelijke relevantie of herkenbaarheid voor een breed publiek — de relevantiescore zou daardoor laag uitvallen. Tegelijk voelt het niet als roddel of oppervlakkig celebritynieuws, eerder als een stukje muziekgeschiedenis met een mooi menselijk moment. Ik zou geneigd zijn hem af te keuren op relevantie, maar leg het voor aan Erik omdat de toon en kwaliteit van het verhaal wel bij BrightNews passen.
- **Link:** (geen link opgenomen in brondata)

**Vertaalsteekproef:** niet uitgevoerd in deze beoordelingsronde (buiten de toegewezen stappen 3-5 van vannacht).

### 2026-11-23, 11:14 Europe/Amsterdam

Dit is de wekelijkse volledige controle (maandag): de hele feed is beoordeeld, niet alleen het nieuwe deel.

Beoordeeld: 129 artikelen, gepubliceerd tussen 2026-11-04 06:17 en 2026-11-23 01:18.
Niet bright-waardig: 7. Twijfel: 5.

#### Victoria verbiedt onnodige operaties bij interseksekinderen
- **Gepubliceerd:** 2026-11-09 23:04 · Health · GoodGoodGood.co
- **Waar het over gaat:** De Australische deelstaat Victoria verbiedt medisch niet-noodzakelijke "corrigerende" operaties bij interseksekinderen, een praktijk die al decennia omstreden is.
- **Waarom dit niet goed genoeg is:** Dit is een politiek gekleurd onderwerp: het is alleen onverdeeld goed nieuws als je zelf al vindt dat dit soort operaties verkeerd zijn. Het stuk gaat bovendien in de kern over iets wat al die jaren misging bij deze kinderen, niet over herstel of redding die dat overstijgt.

#### Los Angeles verbiedt oliewinning definitief
- **Gepubliceerd:** 2026-11-12 07:13 · Environment · OptimistDaily.com
- **Waar het over gaat:** Na jarenlange actievoering verbiedt de gemeenteraad van LA nieuwe oliewinning binnen de stadsgrenzen en laat bestaande putten binnen twintig jaar uitfaseren.
- **Waarom dit niet goed genoeg is:** Vergelijkbaar met het ijkvoorbeeld over surveillancecamera's in de selectieprompt: een verbod op een economische activiteit is alleen onverdeeld goed nieuws als je de politieke afweging al deelt. De kern is een beleidsbeslissing over fossiele brandstoffen, geen redding of herstel.

#### Psychologen verklaren 6 eigenschappen van vriendschappen die 20 jaar duren
- **Gepubliceerd:** 2026-11-19 15:50 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Op basis van onderzoek zet het artikel zes kenmerken op een rij van vriendschappen die decennialang standhouden.
- **Waarom dit niet goed genoeg is:** Dit is een klassieke listicle ("zes eigenschappen van…"), ook al is de onderliggende inhoud aardig. De afwijslijst sluit dit format expliciet uit, hoe bruikbaar het ook is.

#### Elf bomen en struiken mogen dit najaar niet gesnoeid worden
- **Gepubliceerd:** 2026-11-19 15:55 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Tuintips over welke soorten je in het najaar beter niet snoeit om de winter door te komen.
- **Waarom dit niet goed genoeg is:** Zuiver zelfhulp/listicle-materiaal zonder verhaal — precies de categorie die de afwijslijst noemt.

#### November is dé maand om wintergroenten te planten
- **Gepubliceerd:** 2026-11-19 15:55 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Tuinadvies over welke wintergroenten nu gezaaid en geplant moeten worden.
- **Waarom dit niet goed genoeg is:** Opnieuw een "zo doe je het"-tuintip zonder nieuwswaardig verhaal; listicle/zelfhulp.

#### Border van aromatische kruiden fleurt moestuin op zonder geld uit te geven
- **Gepubliceerd:** 2026-11-19 15:55 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Drie gratis trucs om een border van kruiden in de moestuin netjes en productief te houden.
- **Waarom dit niet goed genoeg is:** Derde tuintip-artikel van dezelfde bron op dezelfde dag; zelfhulp/listicle zonder verhaal, geen nieuws.

#### GTA 6 breekt met hypermasculiene traditie van de franchise
- **Gepubliceerd:** 2026-11-22 01:20 · Tech · GoodGoodGood.co
- **Waar het over gaat:** Bespreking van de net uitgebrachte game Grand Theft Auto VI, die voor het eerst een vrouwelijke hoofdpersoon heeft en meer op relaties inzet.
- **Waarom dit niet goed genoeg is:** Dit is in de kern een gamelancering/-bespreking: productnieuws, ongeacht hoe sympathiek de maatschappelijke invalshoek is verpakt.

#### Twijfelgeval: Gepersonaliseerde hersentherapie geeft 68 procent remissie bij PTSS
- **Gepubliceerd:** 2026-11-05 06:39 · Health · OptimistDaily.com
- **Waar het over gaat:** Een vorm van hersentherapie zou 68% remissie geven bij PTSS.
- **Waarom ik twijfel:** De samenvatting geeft zelf toe dat details over methode, onderzoeksopzet en onderzoekers ontbreken. Dat raakt aan "te-weinig-inhoud" uit de afwijslijst; het kan een mooi verhaal zijn, maar zo is het niet te verifiëren. Advies: navragen bij de bron of aanvullen, anders twijfelachtig.

#### Twijfelgeval: Solar kits veranderen rampenhulp
- **Gepubliceerd:** 2026-11-06 06:36 · General · OptimistDaily.com
- **Waar het over gaat:** Zonne-energiekits zouden de aanpak van rampenhulp veranderen.
- **Waarom ik twijfel:** Het item is extreem summier: geen locatie, geen organisatie, geen concreet voorbeeld. Dit voelt als "te-weinig-inhoud" in plaats van een afgewogen afwijzing van een op zich sympathiek onderwerp.

#### Twijfelgeval: Bijna alle transgender jongeren tevreden over hormoontherapie
- **Gepubliceerd:** 2026-11-16 19:34 · Health · Sciencenews.org
- **Waar het over gaat:** Een enquête onder bijna 400 transgender jongeren laat zien dat 97% tevreden is met de keuze voor hormoontherapie.
- **Waarom ik twijfel:** Het is een op zichzelf staand, methodisch onderzoeksresultaat zonder beleidswijziging, dus niet één-op-één hetzelfde als de politieke ijkvoorbeelden. Maar het onderwerp ligt maatschappelijk gevoelig genoeg dat het voor een deel van de lezers alleen "goed nieuws" is als ze er al zo over denken. Ik zou het laten staan, met Eriks oordeel gewenst.

#### Twijfelgeval: SpaceX vangt Starship met mechanische armen en schrijft geschiedenis
- **Gepubliceerd:** 2026-11-15 06:22 · Tech · NPR.org
- **Waar het over gaat:** SpaceX ving voor het eerst een Starship-raket op met mechanische armen, een stap richting volledige herbruikbaarheid.
- **Waarom ik twijfel:** Het grenst aan productnieuws van een bedrijf (vergelijkbaar met het Kia-ijkvoorbeeld), maar het gaat niet om consumentenpromotie, eerder om een technische doorbraak met mogelijk bredere betekenis voor ruimtevaart. Niet eenduidig een gewone lezer "blij" makend, maar ook niet puur marketing.

#### Twijfelgeval: Computermuis kreeg patent dankzij Douglas Engelbart
- **Gepubliceerd:** 2026-11-19 15:48 · Tech · GoodNewsNetwork.org
- **Waar het over gaat:** Een "dit gebeurde op deze dag"-stukje over het patent op de computermuis, 56 jaar geleden.
- **Waarom ik twijfel:** Feitelijk correct en onschuldig, maar er zit geen actueel goed-nieuws-element in; het is historische trivia zonder iemand die geholpen wordt of iets dat nu beter gaat. Zie ook de Patroon-alinea hieronder.

**Patroon:** Op 19 november verschenen kort na elkaar vier vergelijkbare "dit gebeurde op deze dag"-stukjes van GoodNewsNetwork.org (Reagan/Gorbatsjov in Genève, See It Now-jubileum, het computermuis-patent, en UNESCO's oprichting/minaret-herstel). Dit zijn feitelijk correcte, nette stukjes, maar ze missen stuk voor stuk een actueel "iemand wordt hier nu beter van"-element dat de selectieprompt vraagt; het voelt meer als een kalenderrubriek dan als nieuws. Verder kwamen drie van de zeven afgekeurde/twijfelachtige listicle-achtige tuinartikelen op dezelfde dag van dezelfde bron (Positivr.fr) — dat wijst eerder op een format-probleem bij die bron dan op incidentele uitglijders.

### 2026-11-24, 12:57 Europe/Amsterdam

Beoordeeld: 9 artikelen, gepubliceerd tussen 2026-11-23 12:18 en 2026-11-24 00:21.
Niet bright-waardig: 1. Twijfel: 2.

#### Automatische pardons wissen strafblad om abortus in Engeland en Wales
- **Gepubliceerd:** 2026-11-23 12:18 · Health · OptimistDaily.com
- **Waar het over gaat:** Vrouwen die ooit zijn vervolgd voor het beëindigen van hun eigen zwangerschap krijgen in Engeland en Wales automatisch een schone lei, als gevolg van nieuwe wetgeving (Section 242, Crime and Policing Act 2026).
- **Waarom dit niet goed genoeg is:** Dit is alleen goed nieuws als je het vanuit een bepaalde politieke of morele positie over abortus bekijkt — precies de toets uit de selectieprompt voor de categorie "politiek". De kern van het verhaal is bovendien een correctie van eerder overheidsbeleid dat vervolging mogelijk maakte, niet een redding of herstelverhaal dat daarboven uitstijgt. Dit hoort niet thuis op een site die uitsluitend ongedeeld goed nieuws brengt.

#### Twijfelgeval: Peggy Guggenheim redde moderne meesterwerken van de nazi's
- **Gepubliceerd:** 2026-11-24 00:21 · Lifestyle · BBC.com/culture
- **Waar het over gaat:** Een portret van Peggy Guggenheim, die kunstwerken van jonge avant-gardisten redde van nazi-confiscatie en kunstenaars als Rothko en Pollock een podium gaf.
- **Waarom ik twijfel:** De kern — kunst redden van de nazi's en jong talent een kans geven — is precies het type "redding als kern" dat de kernregel juist wél toelaat, ondanks de nare aanleiding. Maar de samenvatting besteedt ook nadrukkelijk aandacht aan haar liefdesleven en hoe ze daarom vooral herinnerd werd, wat het dichter bij een biografisch profiel dan bij een nieuwsverhaal brengt. Ik zou het laten staan, maar met twijfel of het niet te veel een BBC Culture-portret is in plaats van een BrightNews-verhaal.

#### Twijfelgeval: Carl Sagan legde vierde dimensie uit met een appel
- **Gepubliceerd:** 2026-11-24 00:20 · Science · Upworthy.com
- **Waar het over gaat:** Een terugblik op een fragment uit Cosmos (1980) waarin Carl Sagan op toegankelijke wijze de vierde dimensie uitlegt met een appel en een tesseract.
- **Waarom ik twijfel:** Inhoudelijk warm en leuk wetenschapsweetje, geen probleem-framing, geen van de afwijscategorieën is duidelijk van toepassing. Maar het is strikt genomen geen nieuws en geen verhaal over een mens die geholpen of gered wordt — het is een terugblik op een tv-fragment, dicht tegen "leuk weetje zonder actuele relevantie" aan. Ik zou hem laten staan vanwege de maatschappelijke/educatieve waarde, maar het randje met "te weinig inhoud" is aanwezig.

Verder was alles in orde: de overige zes artikelen (duimimplantaat, geredde peuter in de woestijn, beschermd walrusgebied, Ella Fitzgerald, het afscheid van Sighle Williams, en de mogelijk opgeloste Riemannhypothese) voldoen duidelijk aan de BrightNews-maatstaf.

### 2026-11-25, 11:49 Europe/Amsterdam

Beoordeeld: 23 artikelen, gepubliceerd tussen 2026-11-24 13:18 en 2026-11-25 01:24.
Niet bright-waardig: 6. Twijfel: 1.

#### Darwin publiceert On the Origin of Species
- **Gepubliceerd:** 2026-11-24 13:18 · Science · GoodNewsNetwork.org
- **Waar het over gaat:** Een "op deze dag"-terugblik op het verschijnen van Darwins boek, 167 jaar geleden, met een opsomming van de inhoud en invloed van het werk.
- **Waarom dit niet goed genoeg is:** Dit is een encyclopedische geschiedenisnotitie, geen nieuws en geen verhaal met een warme kern. Er gebeurt niets, niemand wordt geholpen, er is geen actuele aanleiding — het is feitelijk een kalenderfeitje uitgeschreven tot artikel. Dat valt onder "te-weinig-inhoud": het geeft onvoldoende reden om zeker te zijn dat dit meer is dan trivia.
- **Link:** (zie data/news_nl.json, id 17955227066114lvarz131)

#### Fred Astaire danste met een hoedenrek alsof het een partner was
- **Gepubliceerd:** 2026-11-24 13:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een anekdote over een dansscène uit de film Royal Wedding (1951) waarin Fred Astaire met een hoedenrek danst.
- **Waarom dit niet goed genoeg is:** Leuke filmtrivia, maar er zit geen goed-nieuwskern in: niemand wordt geholpen, er is geen herstel of doorbraak, het is puur nostalgische amusementsgeschiedenis zonder bredere relevantie. Dit valt onder "te-weinig-inhoud" — amusant, maar geen BrightNews-verhaal.
- **Link:** (zie data/news_nl.json, id 1795522788482p9zm8g23h)

#### Componist Paul Williams schreef zowel bankjingle als Kermit's handtekeninglied
- **Gepubliceerd:** 2026-11-25 01:21 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een biografisch overzicht van muzikant Paul Williams' carrière in de jaren zeventig, van reclamejingles tot bekende liedjes.
- **Waarom dit niet goed genoeg is:** Dit is celebrity- en muziekgeschiedenistrivia, geen verhaal met een positieve kern waar een lezer warm van wordt — er wordt niets opgelost, niemand geholpen. Te weinig inhoud om als BrightNews-materiaal te gelden, het leest als een Wikipedia-achtig carrièreoverzicht.
- **Link:** (zie data/news_nl.json, id 17955660740938m9j8uk54)

#### Mike Nesmith bewijst dat muziek op televisie werkt
- **Gepubliceerd:** 2026-11-25 01:21 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een terugblik op hoe Michael Nesmith (The Monkees) in 1977 een experimenteel muziekvideoformat op televisie bracht.
- **Waarom dit niet goed genoeg is:** Zelfde probleem als de andere twee Upworthy-stukken vannacht: puur muziekgeschiedenis en celebritybiografie, geen actueel goed-nieuwsmoment, geen kern van hulp, herstel of gemeenschap. Te-weinig-inhoud voor de BrightNews-maatstaf.
- **Link:** (zie data/news_nl.json, id 1795566099215j6pqt7dj9)

#### Spinnen in huis weren is deze herfst geen goed idee
- **Gepubliceerd:** 2026-11-24 13:21 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Uitleg waarom het verwijderen van spinnen uit huis ongedierte juist vrij spel geeft, met een pleidooi om ze te laten zitten.
- **Waarom dit niet goed genoeg is:** Dit is in de kern een huishoudtip verpakt als artikel ("doe dit niet, hier is waarom") — hetzelfde patroon als de afgewezen "5-minutenregel" in de selectieprompt. Het is advies, geen verhaal, en valt onder listicle/zelfhulp.
- **Link:** (zie data/news_nl.json, id 1795522869433tvrxfmhku)

#### Radiator uitzetten in lege kamer jaagt stookkosten juist omhoog
- **Gepubliceerd:** 2026-11-24 13:21 · Environment · Positivr.fr
- **Waar het over gaat:** Een uitleg, met verwijzing naar het Franse ADEME, waarom het uitzetten van de radiator in een ongebruikte kamer de stookkosten juist verhoogt.
- **Waarom dit niet goed genoeg is:** Ook dit is een praktische bespaartip in artikelvorm, geen verhaal met mensen of een positieve ontwikkeling — zuiver advies over verwarmingsgedrag. Dat is listicle/zelfhulp-materiaal, ook al komt het keurig onderbouwd over.
- **Link:** (zie data/news_nl.json, id 1795522898005ps518y65y)

#### Twijfelgeval: Bibliotheken bieden gratis duizenden films via Kanopy
- **Gepubliceerd:** 2026-11-25 01:23 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** Steeds meer Amerikaanse bibliotheken bieden via een bibliotheekpas toegang tot de reclamevrije streamingdienst Kanopy, als alternatief voor dure bioscoop- en streamingabonnementen.
- **Waarom ik twijfel:** Het heeft een prettige, toegankelijke "cultuur voor iedereen"-insteek en een maatschappelijke kant (bibliotheken, betaalbaarheid), maar het leest ook sterk als praktische consumenteninformatie zonder een echt verhaal of mensen erin. Ik zou geneigd zijn hem te laten staan vanwege de maatschappelijke relevantie, maar het scheelt weinig met een servicetip; oordeel van Erik gewenst.

**Patroon:** drie van de zes afgekeurde artikelen kwamen vannacht van Upworthy.com en waren stuk voor stuk muziek- of filmgeschiedenistrivia zonder echte goed-nieuwskern (Fred Astaire, Paul Williams, Mike Nesmith) — dat lijkt een vast format bij deze bron dat de poort van de selectieprompt niet zou moeten doorkomen. Daarnaast leverde Positivr.fr twee keer een huishoudtip-artikel in verhaalvorm (spinnen, radiator), wat wijst op een terugkerend patroon van "nuttig advies" dat feitelijk zelfhulp/listicle is.

### 2026-11-26, 11:23 Europe/Amsterdam

Beoordeeld: 11 artikelen, gepubliceerd tussen 2026-11-25 12:18 en 2026-11-26 00:21.
Niet bright-waardig: 0. Twijfel: 1.

#### Twijfelgeval: Miki Kawamura brengt PeaceCream naar Nobel-top in Rome
- **Gepubliceerd:** 2026-11-25 12:18 · Lifestyle · OptimistDaily.com
- **Waar het over gaat:** Een 19-jarige vredesambassadeur presenteert op een top van Nobelprijswinnaars een ijssalon waarbij elke smaak gekoppeld is aan een waarde als hoop of dankbaarheid, om bezoekers aan het denken te zetten over vrede.
- **Waarom ik twijfel:** Het voelt deels als aankondiging van een evenement dat nog moet plaatsvinden (1-4 december), en er zit een promotioneel randje aan ("presenteert PeaceCream"). Tegelijk is de kern een persoonlijk initiatief van een jongere rond een maatschappelijk thema, geen productlancering in commerciële zin. Ik zou hem laten staan, maar Eriks oordeel is hier welkom gezien de aankondigingsvorm.

Alle overige artikelen beoordeel ik als bright-waardig: ze gaan over redding, herstel, gemeenschapszin of persoonlijke transformatie (auto's weggeven aan buren in nood, land teruggegeven aan Indigenous eigenaarschap, herbebossing met sinaasappelschillen, waterherstel met Kewiña-bomen, huisdieren in het zonnetje op Thanksgiving, terugkeer van inheems voedsel op schoolmenu's, Taylor Swift en Brenda Lee, de dierenarts-video, Emily's verrassing voor haar man, en het onderzoek naar peuters) zonder dat productnieuws, politiek, misdaad-als-kern, listicle-vorm of verzameleditie een rol speelt.

### 2026-11-27, 11:29 Europe/Amsterdam

Beoordeeld: 8 artikelen, gepubliceerd tussen 2026-11-26 12:18 en 2026-11-27 00:20.
Niet bright-waardig: 2. Twijfel: 2.

#### Mr. Feeny nam afscheid van een lege klas in Boy Meets World
- **Gepubliceerd:** 2026-11-27 00:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een terugblik op de slotscène van de sitcom Boy Meets World uit 2000, waarin het personage Mr. Feeny zijn leerlingen toespreekt en acteur William Daniels de beroemde slotzin uitspreekt.
- **Waarom dit niet goed genoeg is:** Dit is pure entertainment-nostalgie zonder actueel nieuwsfeit, redding, herstel of maatschappelijke lading — er gebeurt niets, er wordt niemand geholpen, het is een stukje terugblik op een tv-aflevering van 25 jaar geleden. Er is te weinig inhoud om op de drie criteria te scoren; het past bij de afwijscategorie "te-weinig-inhoud".
- **Link:** (niet opgenomen in aanlevering)

#### AU en EU lanceren routekaart voor landbouw
- **Gepubliceerd:** 2026-11-27 00:20 · Environment · Openaccessgovernment.org
- **Waar het over gaat:** De Afrikaanse Unie en de Europese Unie presenteren een tienjarige samenwerkingsroutekaart voor onderzoek, voedselzekerheid en duurzame landbouw.
- **Waarom dit niet goed genoeg is:** Dit is droog beleids- en instellingennieuws over een intentieverklaring tussen twee bureaucratische blokken, zonder concreet menselijk verhaal, redding of herstel. Het voelt eerder als politiek-institutioneel procesnieuws dan als iets waar een lezer warm van wordt — geen gevoel-3-materiaal, geen persoonlijke herkenbaarheid, en de kern is een plan, geen resultaat.
- **Link:** (niet opgenomen in aanlevering)

#### Twijfelgeval: Documentaire Mission: JOY toont vriendschap tussen Dalai Lama en Tutu
- **Gepubliceerd:** 2026-11-26 12:18 · Lifestyle · GoodNewsNetwork.org
- **Waar het over gaat:** Een artikel dat de documentaire Mission: JOY aanprijst als ideale Thanksgiving-film, over de vriendschap tussen de Dalai Lama en de overleden Desmond Tutu.
- **Waarom ik twijfel:** De kern — vreugde en vriendschap ondanks tegenslag — is oprecht warm en relevant, maar de vorm is in feite een filmaanbeveling/recensie, dicht tegen productpromotie voor een documentaire aan. Ik zou hem laten staan omdat de inhoud (vriendschap, veerkracht) de kern vormt en niet de film zelf, maar het scheelt weinig met een reviewachtige aanprijzing; oordeel van Erik gewenst.

#### Twijfelgeval: Moeder bakt allergievriendelijk Girl Scout-koekje, haalt 30 miljoen op
- **Gepubliceerd:** 2026-11-27 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Denise Woodard richtte na de allergische noodsituatie van haar dochter het bedrijf Partake op, dat inmiddels 30 miljoen dollar aan investeringen heeft opgehaald.
- **Waarom ik twijfel:** Het persoonlijke verhaal van een moeder die voor haar kind een oplossing zoekt is precies het soort herkenbaarheid dat BrightNews zoekt, maar de ontknoping draait om een investeringsronde en bedrijfsgroei — dat is dicht tegen "bedrijfs- of beursnieuws" aan uit de afwijslijst. Ik zou hem laten staan vanwege de sterke persoonlijke kern, maar meld het omdat het financieringsnieuws de boventoon begint te voeren; oordeel van Erik gewenst.

De overige vier artikelen (gered-voedsel-initiatief in Portland, de genezen baby via St. Jude, de Texaanse boeren voor studiebeurzen, en Ezra Frech die ondanks het losraken van zijn prothese de dans afmaakt) zijn stuk voor stuk voorbeelden van redding, herstel of gemeenschapszin als kern en voldoen ruim aan de maatstaf.

### 2026-11-28, 10:44 Europe/Amsterdam

Beoordeeld: 4 artikelen, gepubliceerd tussen 2026-11-27 12:18 en 2026-11-28 00:18. Niets aangetroffen: alle vier voldoen aan de maatstaf (warme, persoonlijke verhalen over gemeenschapszin, hulp en herstel, zonder product-, politiek- of verzameleditie-kenmerken).

### 2026-11-29, 10:47 Europe/Amsterdam

Beoordeeld: 3 artikelen, gepubliceerd tussen 2026-11-28 12:18 en 2026-11-29 00:18.
Niet bright-waardig: 0. Twijfel: 1.

#### Twijfelgeval: Internet steunt 6-jarige Edie na kritiek op schilderij
- **Gepubliceerd:** 2026-11-29 00:18 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een moeder deelt op Twitter dat een kunstdocent het schilderij van haar 6-jarige dochter 'fout' noemde, waarna het kind overstuur raakte. Het internet reageert massaal met steun en eigen verhalen over kritiek.
- **Waarom ik twijfel:** De kern is sympathiek — een gemeenschap die een kind steunt — maar het verhaal is opgebouwd rond een negatieve aanleiding (kritiek, een overstuur kind) en leunt op een los Twitter-moment zonder veel verdere ontwikkeling. Het voelt dicht tegen "te weinig inhoud" en tegen een negatieve framing aan (de kritiek en het verdriet staan voorop, de steun komt pas daarna), waardoor formulering en relevantie mogelijk te laag scoren voor een "ja". Tegelijk is er wel een echte, herkenbare persoonlijke situatie met een warme afloop. Ik zou dit niet hard afkeuren maar aan Erik voorleggen.

De andere twee artikelen van vannacht — over kleurrijk wegasfalt dat kruispunten veiliger maakt, en over een hondentrainer die troost biedt aan een man die zijn hond verloor — voldoen duidelijk aan de maatstaf: maatschappelijk relevant respectievelijk persoonlijk en warm, positief geformuleerd, en geen van beide valt onder een afwijscategorie. Die laat ik zonder meer staan.

### 2026-12-01, 19:32 Europe/Amsterdam

Beoordeeld: 18 artikelen, gepubliceerd tussen 2026-11-29 12:18 en 2026-12-01 12:19.
Niet bright-waardig: 2. Twijfel: 2.

#### Vonneguts envelopverhaal blijft actueel
- **Gepubliceerd:** 2026-12-01 00:18 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een interview uit 2005 waarin Kurt Vonnegut vertelt dat hij liever één envelop per keer koopt dan honderd online, omdat de gang naar de winkel hem sociale contact oplevert.
- **Waarom dit niet goed genoeg is:** Dit is geen nieuws maar een losse, twintig jaar oude anekdote zonder actuele aanleiding of concreet gebeuren. Er wordt niemand geholpen en er valt niets te vieren — het is een levensles verpakt als artikel, vergelijkbaar met de zelfhulp-categorie uit de afwijslijst ("dit moet je weten over..."). Te weinig inhoud om als eigen verhaal te gelden.
- **Link:** (niet opgenomen in brontekst)

#### Blinden en muzikanten horen toonhoogte beter door minder interne ruis
- **Gepubliceerd:** 2026-12-01 12:19 · Science · NiceNews.com
- **Waarom dit niet goed genoeg is:** Het betreft solide wetenschappelijk onderzoek, maar het blijft steken in een vrij technische vergelijking van gehoortaken tussen twee kleine groepen (negen versus achttien deelnemers) zonder dat duidelijk wordt welke toepassing of welk mens hier concreet bij gebaat is. Daarmee ontbreekt zowel de warme kern (gevoel) als de brede maatschappelijke of persoonlijke herkenbaarheid (relevantie) die de criteria vereisen — dit is vaknieuws, geen BrightNews-verhaal.
- **Link:** (niet opgenomen in brontekst)

#### Twijfelgeval: Esther Perel liet overnachtende vriendinnetjes ontbijten aan tafel
- **Gepubliceerd:** 2026-12-01 00:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Psychotherapeute Esther Perel vertelt in een podcast over haar huisregel dat logerende vriendinnetjes van haar zoons 's ochtends mee aan tafel moesten eten, als les in het erkennen van de waardigheid van een partner.
- **Waarom ik twijfel:** Het is een warm, persoonlijk anekdote met een duidelijke les erin, wat het dicht bij zelfhulp-content brengt. Tegelijk is er een concreet, navertelbaar moment (geen losse tip-lijst) en een herkenbare opvoedsituatie. Ik zou hem laten staan, maar met twijfel over de zelfhulp-grens; oordeel van Erik gewenst.

#### Twijfelgeval: Zangeres zingt 'Landslide' nog één keer in hospice
- **Gepubliceerd:** 2026-12-01 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een jarenlange Stevie Nicks-vertolkster zingt een week voor haar dood nog eenmaal 'Landslide' in het hospice; haar schoondochter filmt het en het ontroert veel kijkers online.
- **Waarom ik twijfel:** De kernregel zegt dat redding of overstijging van het nare de doorslag geeft, en hier is dat eerder een viering van een leven dan het sterven zelf dat centraal staat. Maar de dood is wel nadrukkelijk aanwezig in zowel titel als slot van de samenvatting, wat het dichter bij "verlies als kern" brengt dan bij de ijkvoorbeelden van redding/transformatie. Ik zou hem laten staan vanwege het ontroerende, overstijgende moment, maar met twijfel; oordeel van Erik gewenst.

Verder was er geen patroon van herhaalde fouten te zien: de twee afgekeurde artikelen komen van verschillende bronnen en hebben elk een andere reden (gebrek aan actualiteit/inhoud versus te lage relevantie), geen signaal dat op een specifieke bron of categorie wijst.

### 2026-12-03, 00:48 Europe/Amsterdam

Beoordeeld: 15 artikelen, gepubliceerd tussen 2026-12-02 00:18 en 2026-12-02 12:19.
Niet bright-waardig: 0. Twijfel: 1.

#### Twijfelgeval: Songs in the Key of Life viert vijftig jaar hoop en soul
- **Gepubliceerd:** 2026-12-02 12:19 · Lifestyle · BBC.com/culture
- **Waar het over gaat:** Een cultuurartikel over het vijftigjarig jubileum van Stevie Wonders dubbelalbum Songs in the Key of Life, met veel aandacht voor de politiek-maatschappelijke context van 1976 (Watergate, Vietnam, sociale onrechtvaardigheid) waartegen het album ontstond.
- **Waarom ik twijfel:** Het stuk is warm geschreven en gaat over hoop en soul, maar het is in de kern een muziekhistorische terugblik/recensie, geen actueel goednieuwsverhaal met een concrete gebeurtenis, redding of doorbraak. De relevantie leunt sterk op nostalgie en de politieke context van destijds, wat het dichter bij cultuurjournalistiek dan bij BrightNews-materiaal brengt. Ik zou het er voorlopig bij laten staan, met oordeel van Erik gewenst of jubileum-cultuurstukken over dit soort retrospectie passen binnen de selectie.

Alle overige veertien artikelen voldoen aan de maatstaf: persoonlijke, hoopvolle of maatschappelijk relevante verhalen zonder productpromotie, verzameleditie-kenmerken, listicle-opbouw of politieke lading, en waar misdaad of verlies de aanleiding is (de sleeptruck van de overleden opa, de hiv-prik, de financiële nood van Donna Gingrich) ligt de kern steeds bij herstel, hulp of gemeenschapszin, dus terecht doorgelaten volgens de kernregel.

**Patroon:** De artikelen "Veteraan geeft kleinzoon de sleepwagen van zijn overleden opa cadeau" (GoodNewsNetwork.org) en "Verkoper geeft man sleeptruck van overleden opa terug" (Upworthy.com) beschrijven dezelfde gebeurtenis rond Cole Schmidt en Rob Allor, vrijwel gelijktijdig gepubliceerd door twee verschillende bronnen. Inhoudelijk deugen beide artikelen, maar het is het vermelden waard dat dezelfde menselijke verhalen via meerdere bronnen dubbel binnenkomen — geen afkeurreden, maar wel iets om in de gaten te houden voor mogelijke dubbele publicatie op de site zelf.

### 2026-12-04, 03:49 Europe/Amsterdam

Beoordeeld: 23 artikelen, gepubliceerd tussen 2026-12-03 00:18 en 2026-12-04 00:24.
Niet bright-waardig: 0. Twijfel: 2.

#### Twijfelgeval: Gen X blijkt anders oud te worden, zegt 59-jarige Rick Osborn
- **Gepubliceerd:** 2026-12-03 00:18 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een artiest en levenscoach legt in een video uit waarom Generatie X volgens hem anders verouderd, met drie zelfbedachte redenen rond aanpassingsvermogen, innerlijke rust en levenshouding.
- **Waarom ik twijfel:** Het is geen genummerde listicle, maar inhoudelijk leunt het sterk naar zelfhulp- en opiniecontent van één persoon zonder concreet nieuwsfeit of verhaal met een begin en eind. De "goed gevoel"-score voelt eerder vlak en analytisch dan warm. Ik zou hem laten staan omdat er geen harde uitsluitingsgrond is, maar oordeel van Erik is gewenst of dit niet te dicht tegen zelfhulp aanleunt.
- **Link:** (zie artikel-id 1796257121201t5nvyntax)

#### Twijfelgeval: Grootste elektrische veerboten varen 40 knopen en laden op in 30 minuten
- **Gepubliceerd:** 2026-12-04 00:20 · Environment · GoodNewsNetwork.org
- **Waar het over gaat:** Drie catamaran-veerboten tussen Denemarken-regio's worden de grootste elektrische veerboten ter wereld, met details over batterijcapaciteit, snelheid en laadtijd.
- **Waarom ik twijfel:** De tekst leest sterk als productspecificaties (vermogen, knopen, laadtijd, leverancier), wat dicht tegen voertuig-/techproductnieuws aan schuurt. Tegelijk is de kern een milieurelevante doorbraak in groen openbaar vervoer, wat volgens de uitzondering in de afwijslijst juist wél mag. Ik laat hem staan vanwege de maatschappelijke relevantie, maar de toon is zo specificatie-gericht dat ik twijfel of dit niet net over de grens van productnieuws valt.
- **Link:** (zie artikel-id 1796343609760u2iaards2)

Verder waren alle 23 artikelen in lijn met de selectieprompt: geen verzameledities, geen pure productpromotie, geen politiek gekleurde stukken en geen misdaad- of rampverhalen waarvan de kern niet over redding of herstel ging. Opvallend is dat de meeste environment-artikelen (herstelprojecten, luiaardbruggen, moerasherstel, Tsjaadmeer) stevig binnen de kernregel vallen: steeds is herstel of bescherming de kern, ook waar de aanleiding (overstroming, krimp, dreigende infrastructuur) negatief was.

**Patroon:** geen probleempatroon deze nacht — in tegenstelling tot eerdere rondes waarin verzameledities en productnieuws de boventoon voerden, bevatte deze selectie geen enkel duidelijk afgekeurd item. Wel vallen twee grensgevallen op uit twee verschillende categorieën (lifestyle-opinie en voertuig-specificaties), die het waard zijn om in de gaten te houden als vaker terugkerend type.

### 2026-12-05, 11:07 Europe/Amsterdam

Beoordeeld: 7 artikelen, gepubliceerd tussen 2026-12-04 12:18 en 2026-12-05 00:19.
Niet bright-waardig: 1. Twijfel: 0.

#### Bananenschillen beschermen tuinmassieven deze herfst
- **Gepubliceerd:** 2026-12-04 12:18 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een tuintip: bananenschillen begraven in de border zou de planten beschermen tegen de eerste vorst en de bodem verrijken.
- **Waarom dit niet goed genoeg is:** Dit is in de kern een "zo bereid je je tuin voor"-trucje, zonder verhaal, zonder mensen, zonder maatschappelijke lading. Dat valt onder de listicle/zelfhulp-uitsluiting uit de selectieprompt: praktisch advies verpakt als nieuws, maar er wordt niemand mee geholpen in de zin die BrightNews zoekt. Er is geen aanleiding, geen bron met autoriteit en geen gebeurtenis — alleen een huishoudtip.
- **Link:** (niet opgenomen in brontekst)

De overige zes artikelen voldoen aan de maatstaf: de Blair-voornemens en de zonne-energie voor synagogen zijn concrete, verifieerbare gemeenschapsverhalen; de microscoop is een echte wetenschappelijke doorbraak; de rappende eerstegroeper en de Sinterklaasbrief zijn persoonlijke, warme verhalen; en het Syndroom K-verhaal gaat over oorlogsbezetting, maar de kern is redding van mensenlevens, waardoor de kernregel uit de selectieprompt het buiten de afwijslijst "misdaad-of-ramp" houdt.

### 2026-12-06, 10:50 Europe/Amsterdam

Niets nieuws sinds de vorige beoordeling — geen artikelen om te wegen.

### 2026-12-07, 11:56 Europe/Amsterdam

Dit was de wekelijkse volledige controle (maandag): de volledige feed van 136 artikelen is beoordeeld, gepubliceerd tussen 2026-11-23 12:18 en 2026-12-07 00:23.

Beoordeeld: 136 artikelen. Niet bright-waardig: 4. Twijfel: 5.

#### Automatische pardons wissen strafblad om abortus in Engeland en Wales
- **Gepubliceerd:** 2026-11-23 12:18 · Health · OptimistDaily.com
- **Waar het over gaat:** Vrouwen die ooit zijn vervolgd voor het beëindigen van hun eigen zwangerschap krijgen in Engeland en Wales automatisch hun strafblad op dat punt gewist, als gevolg van nieuwe wetgeving.
- **Waarom dit niet goed genoeg is:** Dit is een politiek gekleurd onderwerp: het is alleen "goed nieuws" als je de onderliggende abortuswetgeving een vooruitgang vindt, en dat is precies het soort onderwerp waarvoor de poort "politiek" bedoeld is. De kern gaat bovendien over het rechttrekken van iets wat eerder fout liep in het rechtssysteem, niet over een neutrale maatschappelijke doorbraak.
- **Link:** (zie data/news_nl.json, id 1795436317885ud9kpaqgq)

#### Spinnen in huis weren is deze herfst geen goed idee
- **Gepubliceerd:** 2026-11-24 12:21 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een uitleg waarom spinnen in huis nuttig zijn omdat ze ongedierte opeten, en waarom je ze beter kunt laten zitten.
- **Waarom dit niet goed genoeg is:** Er is geen verhaal, geen persoon, geen gebeurtenis — puur huishoudadvies. Dat valt onder dezelfde categorie als listicles en zelfhulptips: bruikbaar misschien, maar geen BrightNews-materiaal omdat de kern een tip is en geen verhaal.
- **Link:** (id 1795522869433tvrxfmhku)

#### Radiator uitzetten in lege kamer jaagt stookkosten juist omhoog
- **Gepubliceerd:** 2026-11-24 12:21 · Environment · Positivr.fr
- **Waar het over gaat:** Een uitleg van ADEME waarom het uitzetten van de radiator in een ongebruikte kamer energieverspilling juist vergroot.
- **Waarom dit niet goed genoeg is:** Opnieuw zuiver consumptief advies zonder verhaal of personen — vergelijkbaar met een "zo bespaar je"-tip, en dat hoort in de afwijslijst thuis.
- **Link:** (id 1795522898005ps518y65y)

#### Bananenschillen beschermen tuinmassieven deze herfst
- **Gepubliceerd:** 2026-12-04 12:18 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een tuintip: bananenschillen begraven zou massieven beschermen tegen de eerste vorst.
- **Waarom dit niet goed genoeg is:** Hetzelfde patroon als de twee hierboven: een losse huishoud-/tuintip zonder verhaal, zonder personen, puur praktisch advies. Dat is zelfhulp-content, geen nieuws waar iemand blij van wordt.
- **Link:** (id 17963867068061ihg67d1v)

#### Twijfelgeval: AU en EU lanceren routekaart voor landbouw
- **Gepubliceerd:** 2026-11-27 00:20 · Environment · Openaccessgovernment.org
- **Waar het over gaat:** De Afrikaanse Unie en de EU presenteren een tienjarenplan voor samenwerking op onderzoek, voedselzekerheid en duurzame landbouw.
- **Waarom ik twijfel:** Dit is bureaucratisch beleidsnieuws over een aankondiging van samenwerking, zonder concreet resultaat of menselijk verhaal. Relevantie is er wel (voedselzekerheid), maar het "goed gevoel" is minimaal — het voelt meer als een persbericht dan als nieuws waar een lezer warm van wordt. Ik zou het laten vervallen, maar het zit dicht tegen de grens.

#### Twijfelgeval: Fred Astaire danste met een hoedenrek alsof het een partner was
- **Gepubliceerd:** 2026-11-24 12:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een anekdote over een beroemde dansscène uit 1951 waarin Fred Astaire een hoedenrek als danspartner gebruikte.
- **Waarom ik twijfel:** Leuk en goed geschreven, maar het is vooral filmtrivia zonder maatschappelijke relevantie of een persoonlijk herkenbaar element. Dit is representatief voor een hele reeks vergelijkbare nostalgie-anekdotes deze week (zie Patroon hieronder); op zichzelf zou ik hem laten staan omdat hij onschuldig is, maar strikt langs de meetlat scoort relevantie laag.

#### Twijfelgeval: Gen X blijkt anders oud te worden, zegt 59-jarige Rick Osborn
- **Gepubliceerd:** 2026-12-03 00:18 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een levenscoach legt in een video uit waarom Generatie X volgens hem anders ouder wordt dan vorige generaties.
- **Waarom ik twijfel:** Dit leunt sterk naar zelfhulp/generalisatie-content ("zo is jouw generatie") zonder een concreet verhaal of gebeurtenis. Niet hard een listicle, maar wel in die geest. Ik leg hem voor in plaats van af te keuren, want er zit geen kwaadaardige framing in.

#### Twijfelgeval: Warren Buffett schonk bijna heel zijn fortuin aan goede doelen / Buffett laat tientallen miljarden na aan goede doelen
- **Gepubliceerd:** 2026-12-03 00:18 (NiceNews.com) en 2026-12-04 00:20 (GoodNewsNetwork.org)
- **Waar het over gaat:** Beide artikelen melden het overlijden van Warren Buffett en zijn levenslange belofte om vrijwel zijn hele vermogen aan goede doelen na te laten.
- **Waarom ik twijfel:** De kernregel zegt dat transformatie/vrijgevigheid als kern telt, ook als de aanleiding naar is — en filantropie is hier duidelijk de kern, niet de dood zelf. Maar beide stukken openen wel nadrukkelijk met het overlijden, wat de toon dichter bij "in memoriam" dan bij "goed nieuws" brengt. Ik zou ze laten staan, met de kanttekening dat de framing dichter bij het randje zit dan de ijkvoorbeelden in de selectieprompt.

**Patroon:** drie van de vier beoordeelde Positivr.fr-artikelen deze week (spinnen weren, radiator uitzetten, bananenschillen) zijn pure huishoud-/tuintips zonder verhaal of personen — in feite listicle-achtige zelfhulpcontent die niet had moeten doorkomen. Alleen het vierde Positivr.fr-artikel (de eeuwenoude eik die een rechtszaak wint) heeft een echt verhaal. Dit wijst naar een terugkerend probleem bij deze bron specifiek, het is het waard om te bekijken of Positivr.fr structureel dit soort tip-content aanlevert.

### 2026-12-08, 13:46 Europe/Amsterdam

Beoordeeld: 24 artikelen, gepubliceerd tussen 2026-12-07 12:18 en 2026-12-08 12:19.
Niet bright-waardig: 2. Twijfel: 4.

#### Zes concrete manieren om iemand in crisis te helpen
- **Gepubliceerd:** 2026-12-07 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een adviesartikel dat uitlegt dat je mensen in crisis beter actief kunt helpen dan vragen wat ze nodig hebben, met een opsomming van concrete voorbeelden zoals maaltijden brengen.
- **Waarom dit niet goed genoeg is:** Dit is in de kern een lijstje met tips ("zo help je iemand"), precies het listicle/zelfhulp-patroon uit de afwijslijst. Er zit geen verhaal, geen concrete persoon of gebeurtenis achter — het is generiek advies, hoe nuttig ook.
- **Link:** /articles/nl/zes-concrete-manieren-om-iemand-in-crisis-te-helpen-1796646052442jfnukd3iy.html

#### Japanse rechtbank erkent huwelijk van vrouwenstel voor het eerst
- **Gepubliceerd:** 2026-12-08 12:18 · Lifestyle · OptimistDaily.com
- **Waar het over gaat:** Een Japanse familierechtbank heeft de gemeente Amagasaki opgedragen het in Frankrijk gesloten huwelijk van twee vrouwen te registreren, de eerste keer dat een in het buitenland gesloten homohuwelijk in Japan als wettig geldt.
- **Waarom dit niet goed genoeg is:** Dit valt onder "politiek gekleurde onderwerpen" uit de afwijslijst: het is alleen onverdeeld goed nieuws als je een bepaalde opvatting hebt over het homohuwelijk, en de kern van het verhaal is een juridisch/maatschappelijk geschilpunt, geen redding of herstel. Precies het type item waarvoor de selectieprompt het voorbeeld van de teruggedraaide surveillance-financiering als ijkpunt geeft.
- **Link:** /articles/nl/japanse-rechtbank-erkent-huwelijk-van-vrouwenstel-voor-het-eerst-1796732307855asy0g2yb4.html

#### Twijfelgeval: Angelina Jordans unieke 'Bohemian Rhapsody' verrast zelfs Queen
- **Gepubliceerd:** 2026-12-07 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Terugblik op een auditie van de toen 13-jarige Angelina Jordan bij 'America's Got Talent: The Champions' in 2020, waarbij haar versie van Bohemian Rhapsody een reactie van Queen zelf kreeg.
- **Waarom ik twijfel:** Het is oprecht een leuk moment, maar het is oude, vrij naadloze talentshow-content zonder actuele aanleiding of bredere maatschappelijke lading — vooral celebrity-knuffelmateriaal. Ik zou hem laten staan vanwege het echte goede gevoel, maar de relevantiescore is mager; oordeel van Erik gewenst.

#### Twijfelgeval: Beatles helpen Ringo Starr door lastige slotnoot
- **Gepubliceerd:** 2026-12-08 00:21 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Anekdote over de opname van "With a Little Help from My Friends" in 1967, waarbij Lennon, McCartney en Harrison Ringo Starr steunden bij een moeilijke slotnoot.
- **Waarom ik twijfel:** Warme, leuke trivia, maar het is pure nostalgie zonder enige actuele aanleiding of maatschappelijke relevantie — dicht tegen "te weinig inhoud" aan. Ik neig naar afkeuren, maar het voelt niet als overduidelijk fout; oordeel van Erik gewenst.

#### Twijfelgeval: Ray Parker Jr. schreef Ghostbusters-hit dankzij tv-reclame
- **Gepubliceerd:** 2026-12-08 00:22 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Het verhaal hoe Ray Parker Jr. inspiratie voor de Ghostbusters-titelsong opdeed via een tv-reclame, nadat hij er anderhalve dag mee worstelde.
- **Waarom ik twijfel:** Zelfde type nostalgische trivia als het Beatles-stuk hierboven: leuk weetje, geen actueel nieuws, weinig maatschappelijke lading. Ik laat hem met twijfel staan in plaats van hard af te keuren.

#### Twijfelgeval: Michael Caines levensfilosofie in drie woorden
- **Gepubliceerd:** 2026-12-08 12:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Sir Michael Caine vertelt over zijn levensmotto "Use the difficulty", ontstaan tijdens een toneelrepetitie waarin een stoel de deur blokkeerde.
- **Waarom ik twijfel:** Dit leunt tegen motiverend zelfhulp-advies aan ("gebruik tegenslag"), verpakt in een celebrity-anekdote. Geen lijstje, dus niet hard een listicle, maar wel in die geest. Ik zou hem laten staan vanwege het echte verhaal erachter; oordeel van Erik gewenst.

**Patroon:** Alle vier de twijfelgevallen komen van dezelfde bron, Upworthy.com, en delen hetzelfde euvel: het zijn nostalgische weetjes of celebrity-anekdotes zonder actuele aanleiding of bredere maatschappelijke relevantie. Dat zijn vier van de vijf Upworthy-artikelen in deze selectie — het is de moeite waard om te kijken of deze bron structureel dit soort "leuk weetje"-content aanlevert die net niet aan de BrightNews-maatstaf voldoet.

### 2026-12-09, 15:11 Europe/Amsterdam

Beoordeeld: 16 artikelen, gepubliceerd tussen 2026-12-08 23:48 en 2026-12-09 12:19.
Niet bright-waardig: 2. Twijfel: 3.

#### Jennifer Barreto wint als eerste moeder Miss Universe
- **Gepubliceerd:** 2026-12-09 12:02 · Lifestyle · OptimistDaily.com
- **Waar het over gaat:** De 27-jarige Jennifer Barreto uit Puerto Rico wint Miss Universe als eerste getrouwde moeder sinds de regel die dit verbood in 2023 werd geschrapt.
- **Waarom dit niet goed genoeg is:** Dit is in de kern schoonheidswedstrijd- en celebritynieuws. De afwijslijst noemt "roddel- en celebritynieuws" expliciet als categorie die altijd wordt afgewezen, ongeacht hoe positief de toon is. Dat de winnares een moeder is, maakt het sympathiek, maar verandert niets aan de aard van het bericht: een prijsuitreiking in de entertainmentindustrie.
- **Link:** (zie artikel-id 1796817771234pj8462mae)

#### Amélanchier trotseert vorst tot -30°C en droogte moeiteloos
- **Gepubliceerd:** 2026-12-09 12:04 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een beschrijving van de amélanchier, een winterharde en droogtebestendige struik die weinig onderhoud nodig heeft.
- **Waarom dit niet goed genoeg is:** Er zit geen verhaal in, geen mensen, geen gebeurtenis — alleen plantinformatie in de trant van tuinadvies. Dat valt onder "puur consumptieve content zonder verhaal" respectievelijk het listicle-/zelfhulp-type ("dit moet je weten over…") uit de afwijslijst, ook al staat het niet letterlijk in tipvorm.
- **Link:** (zie artikel-id 1796817897874hp9mrlh9i)

#### Twijfelgeval: Tijgers herstellen, maar wereldwijde dierenpopulaties kelderen volgens WWF
- **Gepubliceerd:** 2026-12-08 23:51 · Environment · PBS.org
- **Waar het over gaat:** Het WWF meldt sterk herstel van specifieke soorten als tijgers en zeeschildpadden, maar het artikel vertelt vooral dat dierpopulaties wereldwijd sinds 1970 gemiddeld met 73% zijn gedaald.
- **Waarom ik twijfel:** De titel en de eerste helft zijn hoopgevend (herstel als kern), maar de kern van het stuk verschuift naar een alarmerend totaalbeeld van soorten-ineenstorting — dat is eerder probleem-framing dan positieve formulering. Ik zou geneigd zijn af te keuren op formulering, maar het echte herstel van tijgers is onmiskenbaar BrightNews-materiaal. Oordeel van Erik gewenst.
- **Link:** (zie artikel-id 17967739017970raags20y)

#### Twijfelgeval: Dieptee-slakken blijken kieskeurige decorateurs
- **Gepubliceerd:** 2026-12-09 00:18 · Science · Sciencenews.org
- **Waar het over gaat:** Onderzoekers ontdekken dat een diepzeeslak zorgvuldig voorwerpen als schelpjes en koraal uitkiest om zijn schelp mee te versieren.
- **Waarom ik twijfel:** Leuk en onschuldig wetenschapsnieuws, maar erg niche (een specifieke slakkensoort op de zeebodem) zonder duidelijke maatschappelijke relevantie of persoonlijke herkenbaarheid. Vergelijkbaar met het kaketoe-artikel dat ik wel heb laten staan, dus ik wil het niet hard afkeuren — voorlopig advies: laten staan, met twijfel.
- **Link:** (zie artikel-id 1796775482804yvkv0bfih)

#### Twijfelgeval: Vergeten Lennon-song onthult waarom hij voor zijn zoon koos
- **Gepubliceerd:** 2026-12-09 12:03 · Lifestyle · Upworthy.com
- **Waar het over gaat:** John Lennon trok zich in 1975 terug uit de muziek om zich op zijn gezin te richten; zijn nummer "Watching the Wheels" verwoordt die keuze.
- **Waarom ik twijfel:** Dit leunt tegen celebrity-/muzieknieuws aan, net als het afgekeurde Miss Universe-artikel, maar het is een historisch, reflectief verhaal over een vader die voor zijn gezin koos, niet actuele roddel. Gevoel is mild (nostalgisch, niet per se vrolijkmakend) en relevantie is beperkt tot muziekliefhebbers. Voorlopig advies: twijfelachtig laten staan, maar het scheelt weinig met afkeuren.
- **Link:** (zie artikel-id 17968177947579jc4ct24b)

**Patroon:** Drie van de vijf opvallende artikelen (afgekeurd of twijfel) zitten in de categorie Lifestyle en leunen tegen celebrity- of entertainmentnieuws aan: de Miss Universe-verkiezing (afgekeurd), de Lennon-song (twijfel) en — net niet in deze lijst — het Zach Galifianakis-interview, dat wél standhield omdat de kern over een emotioneel, inclusief moment ging in plaats van over de bekendheid zelf. Het is de moeite waard om scherp te blijven op het verschil tussen "er staat een beroemdheid in" en "het verhaal gaat over de beroemdheid".

### 2026-12-10, 17:19 Europe/Amsterdam

Beoordeeld: 13 artikelen, gepubliceerd tussen 2026-12-10 00:18 en 2026-12-10 12:20.
Niet bright-waardig: 0. Twijfel: 2.

#### Twijfelgeval: Nancy Grace Roman-telescoop onthult verbluffende ruimtebeelden
- **Gepubliceerd:** 2026-12-10 00:20 · Science · Upworthy.com
- **Waar het over gaat:** NASA publiceert zeven eerste beelden van de nieuwe Nancy Grace Roman Space Telescope, waaronder nevels en sterrenstelsels op honderden miljoenen lichtjaren afstand.
- **Waarom ik twijfel:** Dit is in essentie een presentatie van nieuw instrumentarium en resultaten daarvan, wat richting productnieuws/aankondiging kan leunen. Tegelijk is het geen commercieel product maar een wetenschappelijke doorbraak met brede maatschappelijke relevantie en een echt gevoel van verwondering, geen marketing voor een aankoopbare gadget. Ik zou het laten staan, maar de grens met "aankondiging zonder verhaal" is dun; oordeel van Erik gewenst.

#### Twijfelgeval: Bristol verandert daken en straten in wetlands
- **Gepubliceerd:** 2026-12-10 12:20 · Environment · OptimistDaily.com
- **Waar het over gaat:** Bristol test met de Wildfowl & Wetlands Trust een vijfjarig project om regenwater vast te houden in plaats van af te voeren, met regentuinen, drijvende wetlands en hersteld rivierhabitat.
- **Waarom ik twijfel:** Duidelijk maatschappelijk relevant en positief geformuleerd, maar het is ook een lopend overheids-/beleidsproject waarvan het resultaat nog niet vaststaat — het voelt soms meer als aankondiging van een plan dan een afgerond succesverhaal. Ik zou het laten staan vanwege de concrete, al uitgevoerde stappen (drijvende wetlands zijn al verankerd), maar meld het voor de zekerheid.

Verder waren alle artikelen in deze selectie in orde: reddingen, hulp, menselijke vriendelijkheid en medische mijlpalen die precies aansluiten bij de kernregel, ook waar misdaad, armoede of ziekte de aanleiding vormden (de redding uit het kanaal, het hongerige kind, de teruggevonden munten, de transplantatiemijlpaal).

**Patroon:** Geen herhaald probleem deze nacht; de twee twijfelgevallen zitten beide op de grens tussen "wetenschappelijke/beleidsmatige doorbraak" en "aankondiging zonder afgerond verhaal", wat wel iets zegt over hoe lastig die grens in de praktijk te trekken is bij Science/Environment-items.

### 2026-12-11, 18:34 Europe/Amsterdam

Beoordeeld: 18 artikelen, gepubliceerd tussen 2026-12-11 00:18 en 2026-12-11 12:22.
Niet bright-waardig: 1. Twijfel: 4.

#### Franse vrouw prijst Amerikaanse gewoonte van gratis complimenten
- **Gepubliceerd:** 2026-12-11 12:21 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een Française die in de VS woont deelt op Instagram haar observatie dat Amerikanen elkaar spontaan complimenteren, met als voorbeeld een winkelsituatie.
- **Waarom dit niet goed genoeg is:** Dit is een losse culturele anekdote zonder concreet nieuwsfeit, zonder maatschappelijke lading en zonder een verhaal met een echte ontwikkeling — het is een mening/observatie verpakt als nieuws. Dat valt onder "te weinig inhoud om zeker te zijn": leuk om te lezen, maar er gebeurt niets en niemand wordt geholpen.

#### Twijfelgeval: Prue Leith beschrijft verliefdheid op 70-jarige leeftijd
- **Gepubliceerd:** 2026-12-11 00:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Chef en Bake Off-jurylid Prue Leith vertelt op een literatuurfestival over haar verliefdheid op 70-jarige leeftijd op haar latere echtgenoot.
- **Waarom ik twijfel:** Het is warm en herkenbaar, maar leunt dicht tegen celebritynieuws aan — de nieuwswaarde zit vooral in wie het vertelt, niet in wat er gebeurt. Relevantie is beperkt tot de persoonlijke anekdote. Ik zou hem laten staan vanwege de warmte van het verhaal, maar Eriks oordeel is hier welkom.

#### Twijfelgeval: Costco-medewerker verdient $37,90 per uur na zeven jaar trouwe dienst
- **Gepubliceerd:** 2026-12-11 00:19 · Finance · Upworthy.com
- **Waar het over gaat:** Een TikTok-video waarin een Costco-medewerker laat zien hoe haar uurloon in zeven jaar is gestegen van $14 naar $37,90.
- **Waarom ik twijfel:** Herkenbaar en mild positief, maar het is in de kern een viral TikTok-screenshot zonder veel diepgang — geen verhaal over hoe dit tot stand kwam, alleen een cijfer. Grensgeval tussen "herkenbaar persoonlijk" en "te weinig inhoud". Ik zou hem laten staan, met twijfel.

#### Twijfelgeval: Braziliaans hondje Pituco wordt dierenwelzijnsheld van Marília
- **Gepubliceerd:** 2026-12-11 00:20 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** Een straathondje dat een stripheld en stadsicoon werd, overleed in 2024 na een aanrijding; zijn baasje liet ter nagedachtenis 15.000 gratis bumperstickers maken.
- **Waarom ik twijfel:** De kern is deels het overlijden van het hondje na een ongeluk, wat op zichzelf onder "misdaad-of-ramp" zou kunnen vallen. Maar de nasleep — een gemeenschap die het dier blijft eren via dierenwelzijnswerk — overstijgt dat verlies en past bij de kernregel over herstel en gemeenschapszin. Ik zou hem laten staan, maar het is een grensgeval dat Eriks weging verdient.

#### Twijfelgeval: Metalnummer van Megadeth-drummer redt 13.500 acres bos in Californië
- **Gepubliceerd:** 2026-12-11 00:22 · Environment · GoodGoodGood.co
- **Waar het over gaat:** Megadeth-drummer Dirk Verbeuren steekt muziekroyalty's in bosherstel via zijn organisatie Savage Lands en lanceert daarvoor een nieuwe single.
- **Waarom ik twijfel:** De redding van bos als kern is precies het soort verhaal dat de kernregel beschermt, ook al is de aanleiding (en de insteek van het artikel) deels een promotie van een nieuwe single. Het kantelt dicht naar productnieuws/muziekpromotie in nieuwsvorm. Ik zou hem laten staan omdat de milieu-impact reëel en relevant is, maar het muziekpromotie-element is een aandachtspunt.

**Patroon:** Drie van de vier twijfelgevallen (en de afkeuring) komen van Upworthy.com en betreffen lichte, persoonlijke Instagram/TikTok-anekdotes zonder veel journalistieke diepgang — herkenbaar en warm, maar vaak dunner dan de rest van de feed. Dat is het tweede weekend op rij dat deze bron opvalt met dit soort korte "viral moment"-stukjes; het kan de moeite waard zijn om te kijken of de lat voor dit type content in de selectieprompt scherper kan.

### 2026-12-12, 17:26 Europe/Amsterdam

Beoordeeld: 9 artikelen, gepubliceerd tussen 2026-12-12 01:18 en 2026-12-12 13:19.
Niet bright-waardig: 1. Twijfel: 1.

#### Generatie X kiest voor semi-pensioen in plaats van abrupte stop
- **Gepubliceerd:** 2026-12-12 01:18 · Finance · Upworthy.com
- **Waar het over gaat:** Onderzoek van F&G Annuities and Life laat zien dat Generatie X de pensioenleeftijd anders invult dan vorige generaties: liever een geleidelijke afbouw dan in één keer stoppen.
- **Waarom dit niet goed genoeg is:** Dit haalt de poort wel (geen productnieuws, geen verzameleditie, geen politiek of misdaad), maar blijft op de drie criteria te vlak. Het is vooral een droge trendbeschrijving van onderzoeksresultaten, geen verhaal waar een lezer warm van wordt. Bovendien wordt de geleidelijke pensionering deels verklaard uit financiële noodzaak ("Gen X moet zelf pensioen opbouwen"), wat de positieve framing ondermijnt — het is meer "noodgedwongen aanpassen" dan "bewuste, blije keuze". Daarmee komt het niet over de score-drempel van de selectieprompt: te weinig goed gevoel en een deels probleem-georiënteerde formulering.

#### Twijfelgeval: App After The Beep verspreidt troostrijke voicemails van vreemden
- **Gepubliceerd:** 2026-12-12 01:21 · Tech · GoodGoodGood.co
- **Waar het over gaat:** Een Britse ontwikkelaar maakte een gratis app waarin vreemden elkaar anonieme, bemoedigende voicemailberichten sturen, geïnspireerd door een TikTok-video die hemzelf hielp in slaap te vallen.
- **Waarom ik twijfel:** Het staat in de categorie Tech en gaat over een net gelanceerde app, wat qua vorm op productnieuws lijkt — en dat is nu juist een vaste afwijscategorie. Maar de kern is geen commerciële lancering: er is geen betaalmuur, geen verdienmodel, en het verhaal draait om troost en verbondenheid tussen vreemden, niet om de app als product. Dat maakt het meer een menselijk-interesseverhaal met een app als middel dan productmarketing. Ik zou het laten staan, maar leg het voor aan Erik omdat de grens hier dun is.

Verder trof ik geen problemen aan. De overige zeven artikelen — het Uber Eats-filmpje van opa en oma, de GLP-1/landbouwgrond-studie, de gratis kerstbomen in Aude, de visserspatrouilles in Gökova-baai, de bizonredding in Polen, de Facebookpost die tot twee niertransplantaties leidde, en het No Kid Hungry-initiatief — passen allemaal binnen de maatstaf: geen van de afwijscategorieën is van toepassing, en ze scoren ruim voldoende op goed gevoel, positieve formulering en relevantie.

### 2026-12-13, 16:27 Europe/Amsterdam

Beoordeeld: 7 artikelen, gepubliceerd tussen 2026-12-13 00:18 en 2026-12-13 12:19.
Niet bright-waardig: 4. Twijfel: 1.

#### Fietser ontdekt verlangen naar woestijntocht tijdens Orogenesis-trail
- **Gepubliceerd:** 2026-12-13 12:18 · Lifestyle · Adventure-Journal.com
- **Waar het over gaat:** Een persoonlijk reisverslag van een fietser die tijdens een lange mountainbike-tocht door Oregon onverwacht troost vindt in het uitzicht over een dorre woestijnvlakte.
- **Waarom dit niet goed genoeg is:** Dit is een sfeervol reisessay, maar er gebeurt niets — geen redding, geen doorbraak, geen concreet positief feit waar een lezer blij of hoopvol van wordt. De relevantie is beperkt tot een niche van avontuurlijke fietsers en het stuk mist de kern die de selectieprompt vraagt: een verhaal, geen stemmingsbeeld. Dit valt onder "te weinig inhoud om zeker te zijn".

#### Houthakker Al Faussett overleeft als eerste Sunset Falls in uitgeholde boomstam
- **Gepubliceerd:** 2026-12-13 12:19 · Lifestyle · Adventure-Journal.com
- **Waar het over gaat:** Een historisch verhaal uit 1926 over een houthakker die als eerste een waterval in Washington trotseerde in een zelfgebouwde, uitgeholde boomstam.
- **Waarom dit niet goed genoeg is:** Dit is een leuk stukje geschiedenis, maar geen nieuws en niet maatschappelijk relevant voor een hedendaagse lezer — het mist elke actualiteitswaarde en haakt niet aan bij iets waar lezers zich vandaag in herkennen. Geen van de criteria scoort hier boven het minimum.

#### Illume-fotowedstrijd verruilt Red Bull voor Leica en natuurbehoud
- **Gepubliceerd:** 2026-12-13 12:19 · Environment · Adventure-Journal.com
- **Waar het over gaat:** De Illume-fotowedstrijd wisselt van hoofdsponsor: na zeven edities met Red Bull is nu cameramerk Leica de nieuwe partner, met focus op natuurbehoud.
- **Waarom dit niet goed genoeg is:** De kern van dit bericht is een sponsorwissel tussen twee merken — dat is bedrijfs- en productnieuws, ook al wordt het ingepakt met natuurbehoud-taal. Dit past bij de uitsluitingscategorie "productnieuws/commerciële promotie": het echte nieuws is dat Leica zich aan de wedstrijd verbindt, niet dat er iets concreets voor de natuur is bereikt.

#### Tienerband filmt videoclip via Ring-camera van buurman
- **Gepubliceerd:** 2026-12-13 12:18 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een Australische tienerband filmde een videoclip volledig met de beveiligingscamera van een buurman; de clip ging viral met tientallen miljoenen views.
- **Waarom dit niet goed genoeg is:** Dit is vooral een viral-succesverhaal met een product (Ring-camera) er middenin, zonder duidelijke maatschappelijke relevantie of herkenbaarheid buiten de muziekwereld. Het voelt eerder als entertainment-/sociale-mediaberichtgeving dan als het soort warm, betekenisvol nieuws dat de selectieprompt voor ogen heeft.

#### Twijfelgeval: geen aanvullende twijfelgevallen deze nacht
(Geen item vereiste expliciete twijfel-vermelding; de vier afgekeurde items waren voldoende eenduidig af te wijzen op relevantie of commerciële aard.)

**Patroon:** Drie van de vier afgekeurde artikelen kwamen van dezelfde bron, Adventure-Journal.com — een fietstocht-essay, een historisch avonturenverhaal en een sponsorwissel bij een fotowedstrijd. Geen van de drie bevat een concreet, actueel goed-nieuwsmoment; het lijkt erop dat deze bron vooral sfeervolle lifestyle- en merkverhalen levert die niet bij de BrightNews-maatstaf passen.

### 2026-12-14, 17:48 Europe/Amsterdam

Dit was de wekelijkse volledige controle (maandag): de hele feed van `data/news_nl.json` is beoordeeld, niet alleen het nieuwe deel.

Beoordeeld: 139 artikelen, gepubliceerd tussen 2026-12-03 00:18 en 2026-12-14 12:19.
Niet bright-waardig: 4. Twijfel: 5.

#### Bananenschillen beschermen tuinmassieven deze herfst
- **Gepubliceerd:** 2026-12-04 12:18 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een korte tekst die aanraadt bananenschillen in de tuin te begraven om bloemperken te beschermen tegen de eerste winterse vorst.
- **Waarom dit niet goed genoeg is:** Dit is in essentie een losse tuintip zonder verhaal, mens of gebeurtenis — precies het soort zelfhulp-/"zo doe je het"-content dat de afwijslijst benoemt, ook al staat er geen genummerde lijst boven de kop. Er wordt niemand geholpen en er is niets om blij van te worden, alleen een huishoudadviesje.
- **Link:** (artikel-id 17963867068061ihg67d1v)

#### Zes concrete manieren om iemand in crisis te helpen
- **Gepubliceerd:** 2026-12-07 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een adviesartikel met zes concrete acties om iemand in een crisis (zoals rouw) te steunen, in plaats van vrijblijvend "laat het me weten als je iets nodig hebt" te zeggen.
- **Waarom dit niet goed genoeg is:** Dit is een klassieke listicle — genummerde tips zonder een concreet verhaal over een specifiek persoon of gebeurtenis. Hoe bruikbaar het advies ook is, de afwijslijst sluit zelfhulp-opsommingen als deze expliciet uit.
- **Link:** (artikel-id 1796646052442jfnukd3iy)

#### Japanse rechtbank erkent huwelijk van vrouwenstel voor het eerst
- **Gepubliceerd:** 2026-12-08 12:18 · Lifestyle · OptimistDaily.com
- **Waar het over gaat:** Een Japanse familierechtbank verplicht de stad Amagasaki het in Frankrijk gesloten huwelijk van twee vrouwen te erkennen — de eerste uitspraak van dit type in Japan.
- **Waarom dit niet goed genoeg is:** Dit is een politiek gekleurd onderwerp: het voelt alleen als onverdeeld goed nieuws als je er een bepaalde maatschappelijke opvatting over het homohuwelijk op nahoudt, en de kern van het verhaal is een juridisch gevecht tegen een systeem dat het aanvankelijk niet erkende. Dat is precies de categorie die de selectieprompt uitsluit, hoe sympathiek de uitkomst ook is.
- **Link:** (artikel-id 1796732307855asy0g2yb4)

#### Vrouw schrijft eigen grappige overlijdensbericht voor overlijden aan ALS
- **Gepubliceerd:** 2026-12-14 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Linda Murphy schreef voor haar dood aan ALS een humoristisch eigen overlijdensbericht, nadat ze eerder ook borstkanker had overwonnen.
- **Waarom dit niet goed genoeg is:** De kern van dit verhaal is iemands overlijden, ook al is de toon luchtig. Dit is geen redding, herstel of transformatie zoals de kernregel vereist om zo'n item alsnog toe te laten — het draait echt om het sterven zelf. Daarmee valt het onder de uitsluiting "misdaad-of-ramp" (overlijden) uit de afwijslijst.
- **Link:** (artikel-id 1797207597602aw8xk3u6a)

#### Twijfelgeval: Grootste elektrische veerboten varen 40 knopen en laden op in 30 minuten
- **Gepubliceerd:** 2026-12-04 00:20 · Environment · GoodNewsNetwork.org
- **Waar het over gaat:** Drie catamaran-veerboten die vanaf 2028 tussen Denemarken varen, worden de grootste elektrische veerboten ter wereld, met zeer snel oplaadbare batterijen.
- **Waarom ik twijfel:** Dit leest voor een deel als een aankondiging van nog niet gebouwde voertuigen, wat richting "productnieuws" trekt. Maar het gaat om een reële mijlpaal in verduurzaming van openbaar vervoer met echte maatschappelijke relevantie, niet om een consumententeaser. Ik zou het laten staan; oordeel van Erik gewenst.

#### Twijfelgeval: Verlaten vrachtwagen bij Portland draagt vol hoopvolle graffiti
- **Gepubliceerd:** 2026-12-04 00:22 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een met mos begroeide, verlaten vrachtwagen diep in een bos bij Portland is volgeschreven met bemoedigende teksten van voorbijgangers.
- **Waarom ik twijfel:** Sfeervol en mild positief, maar er is geen concreet verhaal, hoofdpersoon of gebeurtenis — vooral sfeerbeschrijving van een bezienswaardigheid. Dat raakt aan "te weinig inhoud". Toch is de boodschap oprecht warm, dus ik zou het laten staan.

#### Twijfelgeval: Tijgers herstellen, maar wereldwijde dierenpopulaties kelderen volgens WWF
- **Gepubliceerd:** 2026-12-08 23:51 · Environment · PBS.org
- **Waar het over gaat:** Het Living Planet Report 2026 van het WWF meldt sterk herstel bij tijgers, zeeschildpadden en blauwvintonijn, maar ook een daling van 73% in wereldwijd gemonitorde dierpopulaties sinds 1970.
- **Waarom ik twijfel:** De successen zijn echt en relevant, maar het stuk plaatst ze zelf nadrukkelijk tegenover een crisiscijfer, wat de positieve formulering ondermijnt. Ik zou het laten staan vanwege de concrete goede cijfers, maar met twijfel over de framing.

#### Twijfelgeval: Gratis kerstbomen voor inwoners van Aude
- **Gepubliceerd:** 2026-12-12 00:20 · Environment · Positivr.fr
- **Waar het over gaat:** Een regionaal natuurpark in Frankrijk deelt duizend gratis dennenbomen uit aan inwoners voor Kerstmis.
- **Waarom ik twijfel:** Het onderwerp is precies BrightNews-materiaal, maar de samenvatting bestaat uit twee droge zinnen zonder mens, cijfer of detail. Dat raakt de ondergrens van "te weinig inhoud" om zeker te zijn. Ik zou het laten staan, maar het stuk verdient meer diepgang.

#### Twijfelgeval: Illume-fotowedstrijd verruilt Red Bull voor Leica en natuurbehoud
- **Gepubliceerd:** 2026-12-13 12:19 · Environment · Adventure-Journal.com
- **Waar het over gaat:** De Illume Photography Contest wisselt na zeven edities van hoofdsponsor Red Bull naar cameramerk Leica en richt zich op natuurbehoud.
- **Waarom ik twijfel:** Dit leunt sterk tegen sponsornieuws aan (welk merk de hoofdsponsor is), wat richting productnieuws/commerciële promotie trekt. Maar de wedstrijd zelf gaat om natuurbehoud en het stuk benadrukt die missie, niet een product. Ik zou het laten staan; oordeel van Erik gewenst.

**Patroon:** Van de negen gesignaleerde items (afgekeurd én twijfel) kwamen er drie van Upworthy.com — twee keer puur sfeerbeeld/listicle-achtige content zonder concreet verhaal, één keer een item dat feitelijk om overlijden draait. Dat is dezelfde bron die ook in eerdere steekproeven al opviel.

### 2026-12-15, 22:08 Europe/Amsterdam

Beoordeeld: 11 artikelen, gepubliceerd tussen 2026-12-15 00:18 en 2026-12-15 12:19.
Niet bright-waardig: 4. Twijfel: 1.

#### Miljonair Fiddes noemt andere vader een betere ouder na gezinswissel
- **Gepubliceerd:** 2026-12-15 00:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een miljonair ruilt voor de Britse realityserie "Rich House, Poor House" een week van leven met een gezin dat van 230 dollar per week moet rondkomen, terwijl hijzelf duizenden dollars per week te besteden heeft.
- **Waarom dit niet goed genoeg is:** De kern van dit verhaal is het contrast tussen rijkdom en armoede, en dat is alleen "goed nieuws" als je er een mening over sociale ongelijkheid op nahoudt — precies de politiek-categorie uit de afwijslijst. Daarnaast is het in feite promotie voor een bestaand tv-format, geen zelfstandig verhaal over redding of herstel.

#### Dolores O'Riordans cover van Fleetwood Mac ontroert fans opnieuw
- **Gepubliceerd:** 2026-12-15 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een oude, opnieuw opgedoken liveclip van de (inmiddels overleden) Cranberries-zangeres die Fleetwood Mac covert, gaat viraal op social media.
- **Waarom dit niet goed genoeg is:** Dit is nostalgische celebritycontent zonder maatschappelijke relevantie en zonder een verhaal van herstel of verandering — er gebeurt niets, er wordt alleen een oude clip gedeeld. De relevantiescore komt daarmee niet boven de drempel uit; dit hoort eerder bij de categorie roddel/celebritynieuws dan bij BrightNews.

#### Herontdekt BBC-fragment uit 1971 toont meisjes die pleiten voor gelijkheid
- **Gepubliceerd:** 2026-12-15 00:21 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een heruitgezonden interview uit 1971 waarin twee scholieren reageren op stellingen over vrouwen op de werkvloer en gelijkheid.
- **Waarom dit niet goed genoeg is:** De kern draait om gender- en rolpatronen op de werkvloer, een onderwerp dat alleen als onverdeeld positief wordt ervaren als je er een bepaalde maatschappelijke opvatting op nahoudt. Dat is exact de politiek-categorie uit de afwijslijst, ook als het fragment zelf oud en ogenschijnlijk onschuldig is.

#### EU trekt 50 miljoen euro uit voor slimme duurzame steden
- **Gepubliceerd:** 2026-12-15 12:19 · Environment · Openaccessgovernment.org
- **Waar het over gaat:** De Europese Unie kondigt een financieringsinitiatief van 50 miljoen euro aan voor start-ups en mkb-bedrijven die technologie voor klimaatneutrale steden ontwikkelen.
- **Waarom dit niet goed genoeg is:** Dit is een droge beleids- en financieringsaankondiging zonder concreet resultaat, zonder mens en zonder verhaal — vergelijkbaar met het ijkvoorbeeld van financieringsnieuws dat alleen voor wie de EU-aanpak toejuicht als positief geldt. Er is niemand geholpen, er is alleen een bedrag toegezegd; dat is te weinig inhoud om "goed gevoel" te scoren.

#### Twijfelgeval: Onderzoek: wat kankerpatiënten echt willen als cadeau
- **Gepubliceerd:** 2026-12-15 12:18 · Health · OptimistDaily.com
- **Waar het over gaat:** Twee sociologen interviewden vijftig jonge vrouwen met kanker over welke cadeaus tijdens hun ziekte wél en niet aansloten bij hun behoeften.
- **Waarom ik twijfel:** De insteek ("wat echt helpt") leunt tegen een listicle aan, en de toon is informatief-neutraal eerder dan warm. Tegelijk is het een serieus onderzoek met maatschappelijke relevantie (zorg, patiëntervaring) en geen productpromotie. Ik zou het laten staan, maar met twijfel over de "goed gevoel"-score; oordeel van Erik gewenst.

**Patroon:** drie van de vier afgekeurde artikelen komen van Upworthy.com, en alle drie leunen tegen politiek gekleurde of polariserende onderwerpen aan (sociale ongelijkheid, genderrollen) in plaats van tegen de gebruikelijke productnieuws- of verzameleditie-fouten. Dat wijst erop dat bij deze bron vooral op de politiek-poort gelet moet worden, niet alleen op productnieuws.

### 2026-12-16, 14:07 Europe/Amsterdam

Beoordeeld: 11 artikelen, gepubliceerd tussen 2026-12-16 00:18 en 2026-12-16 12:20.
Niet bright-waardig: 1. Twijfel: 2.

#### Elektrische auto's verslaan benzineauto's in 12 EU-landen
- **Gepubliceerd:** 2026-12-16 12:19 · Environment · OptimistDaily.com
- **Waar het over gaat:** Cijfers van energie-denktank Ember laten zien dat volledig elektrische auto's voor het eerst een vol jaar lang beter verkopen dan puur benzineauto's in de EU.
- **Waarom dit niet goed genoeg is:** Dit is in de kern marktaandeel-nieuws over de energietransitie, en of je dat als "goed nieuws" ervaart hangt sterk af van hoe je tegenover elektrificatie en klimaatbeleid staat — precies de toets uit de politiek-categorie in de selectieprompt (vergelijk het surveillancecamera-ijkvoorbeeld). Er is geen persoonlijk verhaal, alleen statistiek die één kant van een gepolariseerd debat bevestigt.
- **Link:** (niet in aanlevering vermeld)

#### Twijfelgeval: App Hearing Buddy vertaalt gesprekken voor mensen met gehoorverlies
- **Gepubliceerd:** 2026-12-16 00:20 · Tech · GoodGoodGood.co
- **Waar het over gaat:** Een koppel uit Portland ontwikkelde een app die gesprekken samenvat voor mensen met gehoorverlies, naar aanleiding van eigen ervaring met matig gehoorverlies in drukke vergaderruimtes.
- **Waarom ik twijfel:** Het heeft kenmerken van een productaankondiging (nieuwe app, ontstaan na een Apple-technologieonthulling), wat normaal onder "productnieuws" zou vallen. Maar de kern is een persoonlijk, herkenbaar probleem dat wordt opgelost voor een kwetsbare groep, niet marketing voor marketing's wil. Ik zou hem laten staan; oordeel van Erik gewenst.

#### Twijfelgeval: Amy Poehler bedankt haar nanny's in virale speech
- **Gepubliceerd:** 2026-12-16 00:18 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een oude, opnieuw viraal gegane speech van Amy Poehler waarin ze bij een prestigieuze eer niet zichzelf maar haar twee nanny's bedankt.
- **Waarom ik twijfel:** Het leunt op celebritynieuws, wat in de afwijslijst samen met listicles wordt genoemd. Tegelijk is de kern waardering en erkenning voor onzichtbaar werk, geen roddel over een beroemdheid — dat pleit juist voor plaatsing. Ik zou hem laten staan; oordeel van Erik gewenst.

Geen patroon te melden vannacht; de problemen zaten in drie verschillende categorieën en kwamen van drie verschillende bronnen.

### 2026-12-17, 09:00 Europe/Amsterdam

Beoordeeld: 16 artikelen, gepubliceerd tussen 2026-12-17 00:18 en 2026-12-17 00:25.
Niet bright-waardig: 2. Twijfel: 2.

#### Andie MacDowell reageert op vraag over 'verlies van schoonheid'
- **Gepubliceerd:** 2026-12-17 00:24 · Lifestyle · Upworthy.com
- **Waar het over gaat:** De actrice vertelt in een Instagram-video over een oud interview waarin een journalist haar vroeg hoe het voelt om haar schoonheid te verliezen, en reageert daar nu op.
- **Waarom dit niet goed genoeg is:** Dit is in de kern celebritynieuws: een actrice die commentaar geeft op een oude vraag, zonder dat er iets gebeurt, verandert of wordt opgelost. Er is geen verhaal, alleen een mening over een interview. Dat valt onder de afwijscategorie "te weinig inhoud" en grenst aan roddel-/celebritycontent, die expliciet in de afwijslijst staat.
- **Link:** (zie data/news_nl.json, id 1797467045194l9rz4qr3s)

#### Solo weekend in Boise blijkt onvergetelijke vakantie
- **Gepubliceerd:** 2026-12-17 00:24 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een vrouw beschrijft hoe een solo weekendtrip naar Boise, Idaho, een van haar fijnste vakanties ooit werd, vooral omdat ze even niemand hoefde te verzorgen.
- **Waarom dit niet goed genoeg is:** Dit is in essentie een persoonlijk reisverhaal zonder bredere maatschappelijke lading: geen gemeenschap, geen hulp, geen doorbraak, alleen een individuele vakantie-ervaring. Dat valt onder "reisaanbeveling en andere puur consumptieve content zonder verhaal" uit de afwijslijst, ook al is de toon warm.
- **Link:** (zie data/news_nl.json, id 1797467070162gadkjfwzj)

#### Twijfelgeval: Chemodiversiteit blijkt onmisbare partner van biodiversiteit
- **Gepubliceerd:** 2026-12-17 00:24 · Science · AnthropoceneMagazine.org
- **Waar het over gaat:** Onderzoekers tonen aan dat niet alleen biodiversiteit maar ook de chemische variatie in een ecosysteem bepalend is voor de gezondheid ervan, op basis van laboratoriumproeven met watermonsters.
- **Waarom ik twijfel:** De relevantie is evident (milieu/wetenschap), maar het "goed gevoel" is laag: het stuk is vrij technisch en afstandelijk geformuleerd, zonder een warm of hoopgevend moment voor de gewone lezer. Dat zou op het criterium "gevoel" onder de drempel van 2 kunnen uitkomen. Ik zou hem laten staan vanwege de wetenschappelijke waarde, maar twijfel of hij de toets doorstaat; oordeel van Erik gewenst.

#### Twijfelgeval: NASA-ruimtesonde bekijkt Aarde als buitenaardse planeet
- **Gepubliceerd:** 2026-12-17 00:25 · Science · Sciencenews.org
- **Waar het over gaat:** De asteroïdesonde OSIRIS-APEX wordt ingezet om de Aarde te observeren alsof het een onbekende planeet is, als oefening voor het zoeken naar bewoonbare werelden elders.
- **Waarom ik twijfel:** Interessant en wetenschappelijk relevant, maar het stuk mist een duidelijk emotioneel aangrijpingspunt; het leest neutraal-technisch eerder dan hoopgevend of warm. Dat raakt mogelijk de ondergrens op "goed gevoel". Ik neig naar laten staan omdat het geen kwaad verhaal is, maar het is minder overduidelijk bright dan de meeste andere items vannacht.

#### Patroon
Beide afgekeurde artikelen zijn afkomstig van Upworthy.com en delen hetzelfde euvel: een persoonlijke, reflectieve lifestyle-tekst zonder concreet nieuwsfeit of verhaal met een kern (redding, hulp, doorbraak). Dat is nu twee van de twee Upworthy-items vannacht; het is de moeite waard om te kijken of dit patroon zich bij die bron vaker voordoet.

### 2026-12-18, 08:42 Europe/Amsterdam

Beoordeeld: 10 artikelen, gepubliceerd tussen 2026-12-17 12:18 en 2026-12-18 00:22.
Niet bright-waardig: 0. Twijfel: 1.

#### Twijfelgeval: IKEA Croydon verandert in marathonparcours met zelfbouwmedaille
- **Gepubliceerd:** 2026-12-17 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** 120 lopers renden een marathon van 34 ronden door de showroom, markthal, lift en het magazijn van IKEA Croydon, met rustpunten op naam genoemde IKEA-meubels (Vimle-banken, Poäng-stoelen, Nordli-bedden).
- **Waarom ik twijfel:** Het is een leuk, menselijk verhaal over een ongebruikelijk community-evenement, en dat is op zich precies het soort herkenbare, warme content die bright-waardig is. Maar de tekst noemt opvallend veel specifieke productnamen van één winkelketen, zonder dat er bijvoorbeeld een goed doel of liefdadigheidsdoel aan gekoppeld wordt dat de maatschappelijke relevantie zou onderbouwen. Dat doet denken aan de afwijscategorie "commerciële promotie... zonder bredere maatschappelijke betekenis", terwijl de kern (een grappige, gezamenlijke sportieve prestatie) juist wél in de geest van BrightNews past. Ik zou hem voorlopig laten staan, maar met de kanttekening dat de productnamen het richting marketing trekken; oordeel van Erik gewenst.

Verder trof ik deze nacht geen problemen aan. De overige negen artikelen (paddenstoelmuziek, moedersterfte Libanon/Sierra Leone, Grandma Moses, Lucy Taylor's prom, de BARK Act, Marc Martel en Queen, phacelia voor bijen, het vrijwilligersrecord in Amerika, en de dammenverwijdering door de Yurok-stam) voldoen aan de maatstaf: geen verzamelposts, geen listicles, geen productpromotie, geen politiek gekleurde framing, en waar misdaad of verlies als aanleiding voorkomt (zoals bij de Klamath-rivier) ligt de kern duidelijk bij herstel en gemeenschapszin.

### 2026-12-19, 08:24 Europe/Amsterdam

Beoordeeld: 13 artikelen, gepubliceerd tussen 2026-12-18 13:18 en 2026-12-19 01:22.
Niet bright-waardig: 1. Twijfel: 2.

#### Groepsidentiteit als sleutel tot beter beleid
- **Gepubliceerd:** 2026-12-18 13:19 · Science · Openaccessgovernment.org
- **Waar het over gaat:** Een hoogleraar onderwijspsychologie legt uit hoe gedeelde groepsidentiteiten overheidsbeleid effectiever kunnen maken, met een verschuiving van individueel naar collectief denken.
- **Waarom dit niet goed genoeg is:** Dit is een droge, academische beleidsanalyse zonder verhaal, zonder mensen en zonder gebeurtenis. Er wordt niemand geholpen en er valt niets te vieren; het leest als een vakpublicatie, niet als iets waar een gewone lezer warm of hoopvol van wordt. De kern mist het "goed gevoel"-element volledig, ook al is het onderwerp op zich maatschappelijk relevant.
- **Link:** (geen directe link meegegeven in de brondata)

#### Twijfelgeval: Noorderlicht Photographer of the Year toont adembenemende winnaars 2026
- **Gepubliceerd:** 2026-12-18 13:19 · Lifestyle · NiceNews.com
- **Waar het over gaat:** Een reisfotografieblog kiest de 25 beste noorderlicht- (en zuiderlicht-)foto's van het jaar uit 1.500 inzendingen, met beelden uit negen landen.
- **Waarom ik twijfel:** Het is prettig en positief om naar te kijken, maar het is in de kern een fotowedstrijd-overzicht van een andere publicatie, zonder een echt verhaal over mensen of verandering. Dat ligt dicht tegen "verzameleditie" aan, al gaat het om één onderwerp in plaats van losse nieuwtjes. Relevantie voor een breed publiek is ook beperkt. Ik zou het laten staan vanwege de duidelijk positieve toon, maar leg het voor aan Erik.
- **Link:** (geen directe link meegegeven in de brondata)

#### Twijfelgeval: Arthur C. Clarke voorspelde in 1964 ons digitale leven
- **Gepubliceerd:** 2026-12-19 01:20 · Tech · Upworthy.com
- **Waar het over gaat:** Een terugblik op een BBC-fragment uit 1964 waarin sciencefictionschrijver Arthur C. Clarke opvallend accuraat satellietcommunicatie, thuiswerken en kunstmatige intelligentie voorspelde.
- **Waarom ik twijfel:** Het is een leuke trivia-achtige terugblik, maar de kern is vooral "kijk eens wat deze man ooit voorspelde" zonder actuele gebeurtenis, redding of menselijk verhaal. Het voelt meer als tech-nostalgie dan als een warm of hoopgevend bericht, en de maatschappelijke relevantie van vandaag is beperkt. Niet overduidelijk fout, maar de goed-gevoel- en relevantiescore liggen aan de lage kant; graag een tweede blik van Erik.
- **Link:** (geen directe link meegegeven in de brondata)

De overige acht artikelen (Chauvet-grot, jaguarreservaat Brazilië, Galileo-manuscript, Orinoco-krokodil, kerstverlichting ongediertebestrijder, Robin Williams-brieven aan Charlie Korsmo, cacao-en-regenwoud-onderzoek, gekozen familie na vervreemding, hond Gibson, en Bullis Charter School) voldoen aan de maatstaf: ze hebben een echte kern van herstel, ontdekking, gemeenschapszin of persoonlijke groei, zijn positief geformuleerd en voldoende maatschappelijk relevant of herkenbaar.

### 2026-12-20, 08:32 Europe/Amsterdam

Beoordeeld: 7 artikelen, gepubliceerd tussen 2026-12-19 12:18 en 2026-12-20 00:20.
Niet bright-waardig: 2. Twijfel: 3.

#### Thomas Paine publiceert Common Sense
- **Gepubliceerd:** 2026-12-19 12:18 · Lifestyle · GoodNewsNetwork.org
- **Waar het over gaat:** Een "op deze dag in de geschiedenis"-rubriek die meerdere losse gebeurtenissen aan elkaar rijgt: Thomas Paine's essay uit 1776, de geboorte van Edith Piaf, en nog meer historische weetjes onder één kop.
- **Waarom dit niet goed genoeg is:** Dit is in opzet een verzameleditie: meerdere niet-verwante onderwerpen gebundeld onder één titel, precies het patroon dat de selectieprompt uitsluit ("verzameleditie"), ook al is elk afzonderlijk feitje op zichzelf onschuldig of zelfs positief.
- **Link:** /articles/nl/thomas-paine-publiceert-common-sense-1797682707365z0kz93vgn.html

#### Zo red je een bevroren tuinvogel deze winter
- **Gepubliceerd:** 2026-12-20 00:20 · Environment · Positivr.fr
- **Waar het over gaat:** Praktische uitleg hoe je een verstijfde of bevroren tuinvogel in de winter kunt herkennen, beoordelen en eventueel helpen.
- **Waarom dit niet goed genoeg is:** Ondanks het sympathieke onderwerp is dit qua vorm een instructie-listicle ("zo doe je…"), en dat valt expliciet onder de afwijscategorie listicles en zelfhulp, hoe bruikbaar het advies ook is. Er is geen concreet verhaal van een geholpen vogel of persoon, alleen een handleiding.
- **Link:** /articles/nl/zo-red-je-een-bevroren-tuinvogel-deze-winter-179772600796152kof10ki.html

#### Twijfelgeval: India bouwt grootste museum ter wereld in New Delhi
- **Gepubliceerd:** 2026-12-20 00:18 · Lifestyle · NiceNews.com
- **Waar het over gaat:** India verbouwt een regeringsgebouw tot het grootste museum ter wereld, dat pas vanaf eind 2027 gefaseerd opent en 1,8 miljoen objecten moet gaan tonen.
- **Waarom ik twijfel:** Het is cultureel en maatschappelijk relevant, maar de kern is een aankondiging van een toekomstig bouwproject zonder dat er nu al iets te beleven of te voelen valt — dat doet qua opzet denken aan de productaankondigingen die de selectieprompt afwijst, alleen dan met een museum in plaats van een gadget. Ik zou hem laten staan vanwege de culturele relevantie, maar vind de "goed gevoel"-score mager; oordeel van Erik gewenst.

#### Twijfelgeval: Generatie X herdefinieert pensioen
- **Gepubliceerd:** 2026-12-20 00:18 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een YouTuber beschrijft hoe generatie X, in tegenstelling tot de Boomers, pensioen anders invult: emigreren, in een busje wonen, opnieuw studeren.
- **Waarom ik twijfel:** Er is geen concreet nieuwsfeit of één hoofdpersoon met een afgerond verhaal, eerder een trendbeschrijving op basis van observaties van één influencer. Dat raakt de grens met "te weinig inhoud" en voelt dicht bij lifestyle-filosofie zonder harde kern. Niet overduidelijk fout, dus ik leg hem voor in plaats van af te keuren.

#### Twijfelgeval: INXS weigerde miljoenendeal en schreef rockgeschiedenis met 'Kick'
- **Gepubliceerd:** 2026-12-20 00:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Terugblik op hoe de band INXS in de jaren tachtig een miljoenenbod van hun platenlabel afsloeg om trouw te blijven aan hun eigen geluid, wat uiteindelijk hun doorbraakalbum 'Kick' opleverde.
- **Waarom ik twijfel:** Het is een inspirerend verhaal over artistieke integriteit, maar het is in de kern celebrity- en muziekindustrienieuws met beperkte maatschappelijke relevantie, en leunt dicht tegen de uitgesloten categorie roddel-/celebritynieuws aan zonder er precies in te vallen. Ik zou het voorlopig laten staan vanwege het ontbreken van een hard afwijscriterium, maar de relevantiescore is mager.

**Patroon:** Twee van de drie Upworthy-artikelen vannacht (Generatie X, INXS) zijn achtergrondverhalen of trendbeschrijvingen zonder een concreet, actueel nieuwsfeit of eenduidige hoofdpersoon die geholpen of gered wordt — dat maakt ze lastiger te toetsen aan de kernregel dan de klassieke BrightNews-casus. Het is geen harde overtreding, maar wel een terugkerend type twijfelgeval bij deze bron dat het signaleren waard is.

### 2026-12-21, 09:20 Europe/Amsterdam

Dit is de wekelijkse volledige controle: alle 138 artikelen in de feed zijn beoordeeld, niet alleen het nieuwe deel sinds de vorige ronde.

Beoordeeld: 138 artikelen, gepubliceerd tussen 2026-12-08 23:51 en 2026-12-21 00:19.
Niet bright-waardig: 4. Twijfel: 4.

#### Illume-fotowedstrijd verruilt Red Bull voor Leica en natuurbehoud
- **Gepubliceerd:** 2026-12-13 12:19 · Environment · Adventure-Journal.com
- **Waar het over gaat:** De fotowedstrijd Illume krijgt een nieuwe hoofdsponsor: cameramerk Leica vervangt Red Bull, met een iets andere focus op natuurbehoud.
- **Waarom dit niet goed genoeg is:** De kern van dit stuk is een sponsorwissel tussen twee merken, geen mensenverhaal en geen maatschappelijke doorbraak. Dat maakt het bedrijfs- en productnieuws zonder bredere betekenis, wat expliciet in de afwijslijst staat.
- **Link:** (zie artikel-id 1797164386782t5se401xy)

#### Zo red je een bevroren tuinvogel deze winter
- **Gepubliceerd:** 2026-12-20 00:20 · Environment · Positivr.fr
- **Waar het over gaat:** Praktische stappenuitleg over wat je moet doen als je een verstijfde of bevroren vogel in de tuin aantreft.
- **Waarom dit niet goed genoeg is:** De titel en opzet ("zo doe je...") zijn een zelfhulp-/tipsformat, precies het ijkvoorbeeld van de listicle-uitsluiting uit de selectieprompt, hoe nuttig het advies verder ook is.
- **Link:** (zie artikel-id 179772600796152kof10ki)

#### Thomas Paine publiceert Common Sense
- **Gepubliceerd:** 2026-12-19 12:18 · Lifestyle · GoodNewsNetwork.org
- **Waar het over gaat:** Een terugblik "op deze dag in de geschiedenis" die meerdere losse gebeurtenissen aanstipt: de publicatie van Thomas Paines essay 250 jaar geleden, én de geboorte van Edith Piaf 110 jaar geleden.
- **Waarom dit niet goed genoeg is:** Dit bundelt twee geheel losstaande onderwerpen in één artikel zonder onderling verband, wat precies de omschrijving van een verzameleditie is, ook al is de losse titel maar één onderwerp noemt.
- **Link:** (zie artikel-id 1797682707365z0kz93vgn)

#### Groepsidentiteit als sleutel tot beter beleid
- **Gepubliceerd:** 2026-12-18 12:19 · Science · Openaccessgovernment.org
- **Waar het over gaat:** Een hoogleraar bespreekt in abstracte termen hoe gedeelde groepsidentiteit overheidsbeleid effectiever kan maken.
- **Waarom dit niet goed genoeg is:** Er zit geen concreet verhaal, geen mens en geen waarneembaar positief resultaat in; het blijft bij een theoretische observatie. Daarmee geeft het te weinig inhoud om op gevoel of herkenbaarheid te scoren, en voelt het eerder als beleidsjargon dan als BrightNews-materiaal.
- **Link:** (zie artikel-id 1797596393880qljchjn2o)

#### Twijfelgeval: Braziliaans hondje Pituco wordt dierenwelzijnsheld van Marília
- **Gepubliceerd:** 2026-12-11 00:20 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** Een straathond die een stripheld werd en een stad inspireerde, overleed in 2024 na een aanrijding; zijn eigenaar hield zijn nagedachtenis levend met gratis bumperstickers.
- **Waarom ik twijfel:** De dood van het hondje is nadrukkelijk aanwezig in de samenvatting, wat dicht bij de "overlijden"-uitsluiting komt. Tegelijk is de kern van het stuk de blijvende positieve impact en nagedachtenis, niet het ongeluk zelf — dat pleit voor de kernregel. Ik zou het laten staan, maar met twijfel.

#### Twijfelgeval: Vrouw schrijft eigen grappige overlijdensbericht voor overlijden aan ALS
- **Gepubliceerd:** 2026-12-14 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een vrouw met ALS schreef voor haar dood een humoristisch eigen overlijdensbericht.
- **Waarom ik twijfel:** Overlijden is hier niet alleen aanleiding maar ook onderwerp van het bericht zelf, wat tegen de afwijslijst aanleunt. Toch is de toon en de kern duidelijk veerkracht en humor, geen rouw of ramp-framing — ik zou hem laten staan, maar hij zit op de rand.

#### Twijfelgeval: Rugbyers overleefden vliegtuigcrash in de Andes
- **Gepubliceerd:** 2026-12-16 12:20 · Lifestyle · BBC.com/culture
- **Waar het over gaat:** Het bekende verhaal van de Uruguayaanse rugbyploeg die in 1972 neerstortte in de Andes en waarvan een deel overleefde.
- **Waarom ik twijfel:** De samenvatting legt relatief veel nadruk op de ramp, de kou, honger en verwondingen, en weinig op de redding zelf. De kernregel zou dit als overlevingsverhaal kunnen vrijpleiten, maar de balans in de tekst leunt zwaar naar het rampaspect. Oordeel van Erik gewenst.

#### Twijfelgeval: EU trekt 50 miljoen euro uit voor slimme duurzame steden
- **Gepubliceerd:** 2026-12-15 12:19 · Environment · Openaccessgovernment.org
- **Waar het over gaat:** De EU lanceert een financieringsprogramma van 50 miljoen euro voor start-ups die klimaatneutrale, slimme steden mogelijk maken.
- **Waarom ik twijfel:** Het stuk is extreem kort (twee zinnen), zonder mensenverhaal of concreet resultaat, en voelt daardoor dicht bij "te weinig inhoud". Het onderwerp is op zich relevant genoeg om niet hard af te keuren; ik leg het voor.

#### Patroon
Twee keer dook vrijwel dezelfde "elektrische auto's verslaan benzineauto's in de EU"-berichtgeving van dezelfde bron op (OptimistDaily, 11 en 16 december), en ook het onderwerp "Generatie X herdefinieert pensioen" verscheen tweemaal vanuit Upworthy (12 en 20 december) met nagenoeg dezelfde invalshoek. Dit is geen afkeuringsfout maar wel contentduplicatie die de moeite van het signaleren waard is: dezelfde bronnen lijken onderwerpen met geringe tussenpoos opnieuw te verkopen als nieuws.

### 2026-12-22, 09:25 Europe/Amsterdam

Beoordeeld: 10 artikelen, gepubliceerd tussen 2026-12-21 12:18 en 2026-12-22 00:21.
Niet bright-waardig: 0. Twijfel: 2.

#### Twijfelgeval: Spaanse startup laat chirurgen oefenen op 3D-geprinte lichaamsdelen
- **Gepubliceerd:** 2026-12-21 12:18 · Health · OptimistDaily.com
- **Waar het over gaat:** Het Spaanse bedrijf Additive 3D maakt met 3D-printen en hydrogel anatomische oefenmodellen op basis van echte patiëntscans, te beginnen met modellen voor neuscorrectie en prostaatchirurgie.
- **Waarom ik twijfel:** De kern is een trainingsmiddel dat chirurgen beter maakt, wat een oprecht maatschappelijk voordeel kan zijn. Maar de opbouw van het stuk — één bedrijf, specifieke producten, nog geen concreet verhaal van een geholpen patiënt — leest sterk als productnieuws van een startup. Ik zou hem niet zomaar laten staan; oordeel van Erik gewenst.

#### Twijfelgeval: Familie-erfstukken geven rijkdom een nieuwe betekenis
- **Gepubliceerd:** 2026-12-22 00:21 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Mensen delen online de verhalen achter geërfde sieraden, met één voorbeeld van een broche die herinnert aan een vrouw die vroeger weinig kansen had, aangevuld met cijfers uit een enquête van Jewelers Mutual.
- **Waarom ik twijfel:** Het voelt meer als een verzameling van losse anekdotes rond één thema dan als één doorlopend verhaal, aangevuld met een enquête-statistiek — dat raakt aan de verzameleditie-categorie. Tegelijk is er een herkenbare, warme menselijke kern (het broche-verhaal). Ik leg hem voor in plaats van zelf af te wijzen.

De overige acht artikelen voldoen aan de maatstaf: oprechte menselijke verhalen (recycling voor een goed doel, een kajak-uitdaging voor dementie-onderzoek, een zingende bezorger, kerstverlichting met kindertekeningen, een kleindochter die haar grootouders Uber Eats leert, de Longest Table-potlucks) en twee items waarbij de kernregel van toepassing is: het AI-systeem dat gestolen kunst terugvindt (herstel als kern, niet de diefstal) en de drijvende zonnepanelen die een waterzuivering in Ohio voeden (milieu-innovatie met maatschappelijke relevantie).

### 2026-12-23, 09:16 Europe/Amsterdam

Beoordeeld: 17 artikelen, gepubliceerd tussen 2026-12-22 12:18 en 2026-12-23 00:24.
Niet bright-waardig: 3. Twijfel: 3.

#### Leraar Sam Pickering was inspiratie voor Dead Poets Society
- **Gepubliceerd:** 2026-12-22 12:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een stuk achtergrondtrivia over welke echte leraar deels model stond voor het personage Mr. Keating in Dead Poets Society.
- **Waarom dit niet goed genoeg is:** Er gebeurt niets, er wordt niemand geholpen en er is geen actueel moment — het is een losse culturele weetje over een film uit 1989. De relevantie is niche (filmtrivia) en het goede gevoel blijft vlak; op de criteria gevoel/formulering/relevantie komt dit niet boven de drempel uit.
- **Link:** (zie item 17979419583378lgiirbgu)

#### Freddie Mercury liet 72.000 mensen uniform zingen bij Live Aid
- **Gepubliceerd:** 2026-12-22 12:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een nostalgisch terugblikverhaal over het beroemde "Ay-oh"-moment van Freddie Mercury tijdens Live Aid in 1985.
- **Waarom dit niet goed genoeg is:** Opnieuw een stukje muziekgeschiedenis zonder actuele aanleiding of maatschappelijke lading — leuk om te lezen, maar puur celebrity-nostalgie met beperkte relevantie voor een breed publiek. De warmte van het verhaal haalt de drempel niet omdat de relevantiescore te laag blijft.
- **Link:** (zie item 1797941984885xd9q3ivgm)

#### John Denver schonk kerstlied dat grootste hit van Peter, Paul and Mary werd
- **Gepubliceerd:** 2026-12-23 00:22 · Lifestyle · Upworthy.com
- **Waar het over gaat:** De ontstaansgeschiedenis van "Leaving on a Jet Plane", dat John Denver in 1967 als kerstcadeau weggaf en dat later een hit werd voor Peter, Paul and Mary.
- **Waarom dit niet goed genoeg is:** Wederom losse muziektrivia zonder nieuwswaarde of maatschappelijke relevantie; het is aardig om te weten maar mist de kern van een echt goednieuwsverhaal — er wordt niemand geholpen, er verandert niets, en de relevantie is niche.
- **Link:** (zie item 17979853553308aqc0gsp1)

#### Twijfelgeval: Hawaiiaanse hula-meester legt diepere betekenis van aloha uit
- **Gepubliceerd:** 2026-12-22 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een hula-instructeur legt uit dat 'aloha' meer betekent dan 'hallo', namelijk het waarnemen van iemands aura, liefde en mededogen.
- **Waarom ik twijfel:** Het heeft een cultureel-educatieve waarde en een persoonlijke, warme toon, wat het onderscheidt van de pure trivia-stukken hierboven. Maar het mist net als die stukken een actuele aanleiding en blijft dicht tegen "interessant weetje" aan. Ik zou hem laten staan, oordeel van Erik gewenst.
- **Link:** (zie item 1797942010431ybxdiav04)

#### Twijfelgeval: Seattle-kunstenaar verwijdert deadnames van kerstsokken
- **Gepubliceerd:** 2026-12-23 00:24 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** Een borduurkunstenaar uit Seattle biedt gratis aan om deadnames op kerstsokken van trans personen te vervangen door hun gekozen naam.
- **Waarom ik twijfel:** De kern is persoonlijke vriendelijkheid en vakmanschap, wat op zich prima BrightNews-materiaal is. Maar het onderwerp (deadnames, transgenderidentiteit) is politiek beladen terrein waar niet iedere lezer hetzelfde "goede gevoel" bij zal hebben, wat precies de politiek-toets uit de selectieprompt raakt. Ik zou het voorlopig laten staan vanwege de persoonlijke, niet-polemische insteek, maar leg het bij Erik neer.
- **Link:** (zie item 179798546521988zqurxyd)

#### Twijfelgeval: Tatas for Toys haalt recordbedrag van 70.000 dollar op voor zieke kinderen
- **Gepubliceerd:** 2026-12-23 00:24 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** Een jaarlijks liefdadigheidsevenement met burlesque-achtige entertainers in Portland haalt geld op voor speelgoed en therapiebenodigdheden voor een kinderziekenhuis.
- **Waarom ik twijfel:** Het resultaat — geld voor zieke kinderen — is onmiskenbaar goed nieuws en gemeenschapszin. Maar de insteek en naam van het evenement leunen op volwassen entertainment, wat wringt met het "warme, voor iedereen prettige gevoel" dat BrightNews nastreeft. Ik zou toelaten vanwege het concrete, meetbare goede doel, maar vraag Eriks oordeel over de toonzetting.
- **Link:** (zie item 1797985490905qoycxic0r)

**Patroon:** Drie van de drie afgekeurde artikelen kwamen van Upworthy.com en waren alle drie losse historische/culturele trivia-stukjes zonder actuele aanleiding (Sam Pickering, Freddie Mercury, John Denver) — geen nieuwsgebeurtenis, geen hulp of verandering, puur "leuk weetje". Dat is een vast patroon bij deze bron deze nacht en verdient aandacht in de selectieprompt of bij de inkoopfilter voor Upworthy-content.

### 2026-12-24, 09:15 Europe/Amsterdam

Beoordeeld: 12 artikelen, gepubliceerd tussen 2026-12-23 12:18 en 2026-12-24 00:20.
Niet bright-waardig: 0. Twijfel: 3.

#### Twijfelgeval: Voyager vliegt veertig jaar geleden non-stop rond de wereld
- **Gepubliceerd:** 2026-12-23 12:18 · Tech · GoodNewsNetwork.org
- **Waar het over gaat:** Een terugblik op het vliegtuig Voyager, dat in 1986 als eerste non-stop en zonder bijtanken de wereld rondvloog, met achtergrond over het ontwerp door de broers Rutan.
- **Waarom ik twijfel:** Er zit geen mens in nood, geen hulp en geen actuele ontwikkeling in — het is een historisch weetje. Dat maakt "goed gevoel" en "relevantie" volgens de maatstaf eerder laag (afstandelijk, niche voor luchtvaartliefhebbers), maar het is ook geen productpromotie of iets uit de afwijslijst. Ik zou het laten staan, maar met twijfel of het de score haalt.

#### Twijfelgeval: Beatles verrassen fans met geheime kerstplaat
- **Gepubliceerd:** 2026-12-23 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Terugblik op een exclusieve flexi-disc die The Beatles in 1963 naar hun fanclubleden stuurden, met details over de opnamesessie in Abbey Road.
- **Waarom ik twijfel:** Leuk en warm kerstverhaal, maar puur muziekgeschiedenis-trivia zonder een actueel mensen-verhaal, redding of hulp. Relevantie en gevoel voelen mild aan in plaats van "oprecht blij of hoopvol". Geen afwijscategorie van toepassing, dus ik keur niet hard af, maar ik twijfel of dit de drempel haalt.

#### Twijfelgeval: Judy Garland weigerde droevige tekst van kerstlied
- **Gepubliceerd:** 2026-12-24 00:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Achtergrondverhaal over hoe Judy Garland de oorspronkelijke, sombere tekst van "Have Yourself a Merry Little Christmas" liet aanpassen omdat ze bang was dat kijkers haar personage te hardvochtig zouden vinden.
- **Waarom ik twijfel:** Net als bij de twee bovenstaande: aardig weetje, geen actuele kern van hulp of herstel, vooral entertainmentgeschiedenis. Niet duidelijk uit te sluiten volgens de afwijslijst, maar relevantie en "goed gevoel" lijken me laag. Ik laat het staan met twijfel.

#### Patroon

Drie van de twaalf artikelen (Voyager, de Beatles-kerstplaat en Judy Garland) zijn in de kern nostalgische geschiedenis- of muziektrivia zonder een actueel mensen-verhaal, redding of hulp — twee daarvan van Upworthy.com. Geen van drieën valt onder een harde afwijscategorie, maar ze lijken me zwak op "goed gevoel" en "relevantie" zoals de selectieprompt die omschrijft. Het is het overwegen waard of dit soort kersttrivia bewust bedoeld is als lichte lifestyle-content, of dat de selectie hier te soepel is.

### 2026-12-25, 09:31 Europe/Amsterdam

Beoordeeld: 13 artikelen, gepubliceerd tussen 2026-12-24 12:18 en 2026-12-25 00:20.
Niet bright-waardig: 2. Twijfel: 2.

#### Ethan Hawke prijst honden om hun levenswijsheid
- **Gepubliceerd:** 2026-12-24 12:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Acteur Ethan Hawke vertelt in een interview hoe zijn (overleden en huidige) honden hem leren in het moment te leven, los van recensies op zijn werk.
- **Waarom dit niet goed genoeg is:** Dit is in de kern een celebrity-interviewstukje zonder maatschappelijke lading of herkenbaar verhaal buiten de persoon van de acteur zelf. Het voelt mild aardig aan, maar er gebeurt niets — niemand wordt geholpen, er is geen doorbraak, geen gemeenschap. Dat is precies het soort vlakke, afstandelijke content dat op gevoel en relevantie laag scoort en bij roddel-/celebritynieuws hoort, ook al is de toon vriendelijk.
- **Link:** /articles/nl/ethan-hawke-prijst-honden-om-hun-levenswijsheid-1798114748692h14scnp5o.html

#### Nemo's kleine vin heeft persoonlijke betekenis voor regisseur
- **Gepubliceerd:** 2026-12-24 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Pixar-regisseur Andrew Stanton legt in een oude dvd-commentaar uit dat Nemo's vinnetje verwijst naar zijn eigen angst om zijn zoon los te laten.
- **Waarom dit niet goed genoeg is:** Dit is filmtrivia over een achttien jaar oude animatiefilm, verpakt als nieuws. Er is geen actueel verhaal, geen bredere relevantie en geen herkenbare situatie voor een breed publiek buiten "leuk weetje over een bekende film" — het leunt tegen productpromotie van een Pixar-titel aan en mist de maatschappelijke of persoonlijke kern die de criteria vragen.
- **Link:** /articles/nl/nemo-s-kleine-vin-heeft-persoonlijke-betekenis-voor-regisseur-179811483455865q2pckpq.html

#### Twijfelgeval: Frankfurter keuken gaf elk voorwerp zijn eigen plek
- **Gepubliceerd:** 2026-12-24 12:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Geschiedenis van de Frankfurter Keuken uit 1926, ontworpen om de huishoudelijke last van vrouwen te verlichten.
- **Waarom ik twijfel:** Het is een puur historisch weetje zonder actuele aanleiding en zonder mensen die nu geholpen worden — gevoel en relevantie zijn vlak volgens de criteria. Tegelijk heeft het wel een oprecht maatschappelijk thema (ontwerp dat vrouwenemancipatie diende), dus helemaal "te weinig inhoud" is het niet. Mijn voorzichtige advies is afkeuren, maar ik leg het aan Erik voor.

#### Twijfelgeval: Jonge moeder Sage Pasch wint harten met haar viral verhaal over haar tienerzoon
- **Gepubliceerd:** 2026-12-25 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een jonge moeder deelt een viral video waarin een arts op de SEH twijfelt of zij werkelijk de moeder is van haar (geadopteerde) tienerzoon.
- **Waarom ik twijfel:** De kern is warm — een gezin dat ondanks wantrouwen van buitenaf bij elkaar hoort — en dat past bij de kernregel die zulke verhalen juist toelaat. Maar de aanleiding (een arts die haar moederschap in twijfel trekt, mogelijk om afkomst of leeftijd) heeft een gevoelige, haast maatschappijkritische ondertoon die dicht tegen "politiek gekleurd" aan kan liggen. Ik zou het laten staan omdat de kern herstel/erkenning is, maar wil dat Erik mee weegt.

**Patroon:** drie van de vier besproken items komen van Upworthy.com en zijn stuk voor stuk lichte entertainment- of trivia-content (celebrity-interview, filmtrivia, historisch weetje) zonder echte actualiteit of brede maatschappelijke relevantie. Dat is geen incident meer maar een terugkerend patroon bij deze bron en verdient aandacht in de selectieprompt of bij de inkoop van Upworthy-items.

### 2026-12-26, 09:06 Europe/Amsterdam

Beoordeeld: 3 artikelen, gepubliceerd tussen 2026-12-26 00:18 en 2026-12-26 00:19.
Niet bright-waardig: 0. Twijfel: 1.

#### Twijfelgeval: Techbedrijf bouwt oude Ford-ambulance om tot kerstslee voor speelgoedactie
- **Gepubliceerd:** 2026-12-26 00:18 · Lifestyle · GoodNewsNetwork.org
- **Waar het over gaat:** Het bedrijf Lease End bouwt een oude Ford-ambulance om tot een kerstslee voor een speelgoedactie, geïnspireerd op Top Gear.
- **Waarom ik twijfel:** De kern is een leuke, warme actie rond een goed doel (speelgoedinzameling), maar de samenvatting besteedt veel aandacht aan het bedrijf zelf en de technische verbouwing van het voertuig, wat het richting productnieuws/merkverhaal trekt. Het goede-doel-element en de gemeenschapszin overheersen volgens mij net, dus ik zou het laten staan, maar met twijfel over de commerciële ondertoon.

Verder niets aan te merken: de inzameling van Aiden Silverton ("Sock Kid") en het verhaal over Paul McCarthy zijn allebei duidelijk persoonlijke, hartverwarmende verhalen met gemeenschapszin en herstel als kern, zonder uitsluitingsgronden.

### 2026-12-27, 09:07 Europe/Amsterdam

Beoordeeld: 7 artikelen, gepubliceerd tussen 2026-12-27 00:18 en 2026-12-27 00:20.
Niet bright-waardig: 0. Twijfel: 1.

#### Twijfelgeval: Lottowinnaar Neil wordt wereldkampioen poolbiljart
- **Gepubliceerd:** 2026-12-27 00:18 · Lifestyle · GoodNewsNetwork.org
- **Waar het over gaat:** Iemand die zestien jaar geleden de loterij won, kocht een poolbiljarttafel, ging daarna serieus oefenen en werd uiteindelijk wereldkampioen met het Engelse team.
- **Waarom ik twijfel:** De lotto-winst is puur de aanleiding, geen kern, dus dat sluit het niet uit op "te-weinig-inhoud" of iets dergelijks. De kern is een persoonlijk succesverhaal door doorzetten, wat op zich prima bij relevantie/gevoel scoort. Mijn twijfel zit vooral bij de vraag of dit niet te dicht tegen sportprestatienieuws/celebrity-achtig aanleunt zonder bredere maatschappelijke lading — het is vooral leuk, niet per se betekenisvol. Ik zou het laten staan, met gevoel 2, formulering 3, relevantie 2, maar leg het voor aan Erik.

De overige zes artikelen (gratis collegegeld UW-Madison, de vaderrecensie van het speelgoedrestaurant, de kleuter bij de talentenjacht, de verrassing voor juf Pearson, de fotografe die meisjes niet dwingt te glimlachen, en de buren die hond Stevie mogen lenen) voldoen allemaal duidelijk aan de criteria: geen van de afwijscategorieën is van toepassing, de kern is overal warm, persoonlijk en positief geformuleerd, en ze scoren ruim boven de drempel.

Geen Patroon te signaleren vannacht — geen enkel artikel viel af en er is geen opvallende herhaling van een probleem of bron.

### 2026-12-29, 10:03 Europe/Amsterdam

Beoordeeld: 13 artikelen, gepubliceerd tussen 2026-12-28 00:18 en 2026-12-29 00:22.
Niet bright-waardig: 3. Twijfel: 1.

#### Man raakt overweldigd door schattigheid van zijn nieuwe kitten
- **Gepubliceerd:** 2026-12-29 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een viral TikTok-filmpje waarin een man overdreven enthousiast reageert op zijn nieuwe kitten, met wat quotes en geijsbeer.
- **Waarom dit niet goed genoeg is:** Dit is een beschrijving van een leuk filmpje, geen verhaal. Er wordt niemand geholpen, er is geen ontwikkeling en geen maatschappelijke of persoonlijke herkenbaarheid die verder gaat dan "schattig kattenfilmpje". Te weinig inhoud om op de criteria te scoren — vergelijkbaar met de afwijscategorie "te-weinig-inhoud" uit de selectieprompt.
- **Link:** /articles/nl/man-raakt-overweldigd-door-schattigheid-van-zijn-nieuwe-kitten-1798503633147.html

#### Man wordt bekend om bijzondere namen voor kittens
- **Gepubliceerd:** 2026-12-29 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een TikTokker die zijn kittens grappige namen geeft (Hersberry, Blackaroni and Cheese) en daardoor viral gaat.
- **Waarom dit niet goed genoeg is:** Opnieuw een los TikTok-moment zonder verhaal met kern of ontwikkeling — leuk, maar geen nieuws met maatschappelijke relevantie of een persoonlijk verhaal waarin een lezer zich herkent. Dit valt onder "te-weinig-inhoud": er is niet genoeg om een oordeel aan op te hangen behalve "grappige namen".
- **Link:** /articles/nl/man-wordt-bekend-om-bijzondere-namen-voor-kittens-1798503657250.html

#### Bee Gees zingen 'How Deep Is Your Love' a capella in herontdekte beelden uit 1998
- **Gepubliceerd:** 2026-12-29 00:21 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Herontdekte tv-beelden uit 1998 waarin Barry Gibb spontaan a capella begint te zingen tijdens een optreden ter promotie van een album.
- **Waarom dit niet goed genoeg is:** Dit is nostalgische entertainmentberichtgeving over een beroemdheidsmoment, zonder bredere maatschappelijke lading of persoonlijk verhaal — het is leuk om te zien, maar mist de kern die BrightNews vraagt. Grenst aan celebritynieuws en heeft te weinig inhoud om de relevantiescore te halen.
- **Link:** /articles/nl/bee-gees-zingen-how-deep-is-your-love-a-capella-in-herontdekte-beelden-uit-1998-1798503681360.html

#### Twijfelgeval: Nieuwe CT-scanner verlaagt stralingsblootstelling met 90%
- **Gepubliceerd:** 2026-12-29 00:18 · Health · GoodNewsNetwork.org
- **Waar het over gaat:** Chinese ziekenhuizen gebruiken de NeuViz P10, een nieuw type CT-scanner van fabrikant Neusoft Medical Systems, die de stralingsblootstelling voor patiënten met 90% vermindert.
- **Waarom ik twijfel:** Het is in de kern een productaankondiging van een specifiek apparaat van een specifiek bedrijf, met modelnaam en fabrikant — dat trekt richting "productnieuws". Tegelijk is het effect een concrete, meetbare verbetering voor patiëntveiligheid in de gezondheidszorg, wat de uitzondering "maatschappelijke doorbraak die levens verbetert" raakt. Ik zou het laten staan, maar met Eriks oordeel erbij, want de grens met productmarketing is dun.

**Patroon:** alle drie de afgekeurde artikelen van vannacht komen van Upworthy.com en zijn beschrijvingen van losse, korte viral TikTok-momenten zonder verhaal met kern — geen nieuwsfeiten, geen ontwikkeling, geen maatschappelijke lading. Dat is drie op drie bij deze bron vannacht; het lijkt erop dat Upworthy structureel dit soort "kijk dit leuke filmpje"-items aanlevert die niet door de poort zouden moeten komen.

### 2026-12-30, 09:57 Europe/Amsterdam

Beoordeeld: 7 artikelen, gepubliceerd tussen 2026-12-29 12:18 en 2026-12-30 00:21.
Niet bright-waardig: 0. Twijfel: 0.

Alle zeven artikelen zijn in orde: historische prestaties, reddingen, filantropie en wetenschappelijk onderbouwd geluksonderzoek, allemaal met een duidelijke menselijke kern en positieve framing. Geen productnieuws, geen verzameleditie, geen politiek geladen onderwerpen en geen listicles aangetroffen. Het ferrydrama gaat over moedige reddingsacties van de kustwacht, niet over de ramp zelf, dus dat valt onder de kernregel en hoort hier terecht.

### 2026-12-31, 09:55 Europe/Amsterdam

Beoordeeld: 6 artikelen, gepubliceerd tussen 2026-12-30 12:18 en 2026-12-31 00:19.
Niet bright-waardig: 1. Twijfel: 0.

#### Framboisiers planten in de winter geeft meer zomerfruit
- **Gepubliceerd:** 2026-12-30 12:19 · Lifestyle · Positivr.fr
- **Waar het over gaat:** Een tuintip die uitlegt dat frambozenstruiken met kale wortels het best in de winter geplant worden, zodat ze bij de eerste lenteregen krachtig kunnen doorgroeien.
- **Waarom dit niet goed genoeg is:** Dit is praktisch tuinadvies zonder verhaal, mens of gebeurtenis — vergelijkbaar met de "zo doe je…"-zelfhulpcategorie uit de afwijslijst. Er wordt niemand geholpen en er gebeurt niets, het is enkel een instructie. Ook los daarvan is de relevantie beperkt tot wie toevallig frambozen kweekt, waardoor het sowieso niet aan de brede herkenbaarheid voldoet die de selectieprompt vraagt.
- **Link:** (zie data/news_nl.json, id 17986331591384otpzc0g1)

De overige vijf artikelen — Yale's collegegeldregeling, de hardloper die 365 halve marathons voltooide voor het hospice, de terugkeer van de caracal in Saoedi-Arabië, het jubileum van de Magic Potty-voedselinzameling en de pleeghondjes die een verzorgingshuis bezoeken — voldoen allemaal aan de criteria: ze hebben een duidelijke menselijke of maatschappelijke kern, zijn positief geformuleerd en bevatten geen verborgen productpromotie, politiek of misdaad-als-kern.

### 2027-01-01, 10:15 Europe/Amsterdam

Beoordeeld: 8 artikelen, gepubliceerd tussen 2026-12-31 12:18 en 2027-01-01 00:19.
Niet bright-waardig: 0. Twijfel: 1.

#### Twijfelgeval: Baltimore zet 400 miljoen dollar in voor nieuwe aanpak van 911
- **Gepubliceerd:** 2026-12-31 12:19 · Health · OptimistDaily.com
- **Waar het over gaat:** Baltimore gebruikt geld uit opioïde-schikkingen om 911 anders te laten werken: mobiele crisisteams met een clinicus en een peercounselor moeten voorkomen dat mensen die geen politie, brandweer of ambulance nodig hebben, alsnog gearresteerd worden.
- **Waarom ik twijfel:** De kern is hulp en herstel — precies het soort verhaal dat volgens de kernregel juist wél beoordeeld moet worden, ook al ligt er een naar probleem (verkeerde afhandeling van hulpvragen, arrestatie in plaats van zorg) aan ten grondslag. Tegelijk raakt dit aan een onderwerp dat in de Amerikaanse context politiek geladen is: de herinrichting van politietaken en crisiszorg ligt gevoelig en wordt niet door iedereen als onverdeeld positief gezien, vergelijkbaar met het ijkvoorbeeld over surveillancecamera's in de selectieprompt. Ik zou het artikel laten staan omdat de nadruk ligt op concrete hulp aan mensen in crisis, maar leg het oordeel aan Erik voor omdat de politieke lading reëel is.
- **Link:** (zie data/news_nl.json, id 17987195659240sjpyqz5f)

Verder niets aan te merken: de overige zeven artikelen — over gierzwaluwstenen in Schotse nieuwbouw, de zingende 85-jarige Carole Wade, de stille jaarwisseling van AutismCertified, de vrijwillige natuurbescherming in Zuid-Afrika's Bloemenrijk, het onderzoek naar toegenomen CO2-opname door bomen, de zelfgebouwde boodschappen-app van Jess Yin en het portret van de 107-jarige Willard Harris — voldoen ruim aan de maatstaf: geen productpromotie, geen verzameleditie, geen listicle, geen politiek geladen kern, en waar er een naar aanknopingspunt is (zoals bij Willard Harris' jeugd als plukker op een sharecropper-boerderij) ligt de kern duidelijk bij herstel, groei of gemeenschapszin.

### 2027-01-02, 09:45 Europe/Amsterdam

Beoordeeld: 9 artikelen, gepubliceerd tussen 2027-01-01 12:18 en 2027-01-02 00:21.
Niet bright-waardig: 1. Twijfel: 2.

#### GoFundMe meldt 84 miljoen donaties in jaaroverzicht
- **Gepubliceerd:** 2027-01-02 00:21 · Lifestyle · GoodGoodGood.co
- **Waar het over gaat:** GoFundMe publiceert zijn jaarlijkse "Year in Help"-rapport over 2026, met cijfers over aantal donaties, gedeelde fundraisers en de snelst groeiende categorieën zoals huur en boodschappen.
- **Waarom dit niet goed genoeg is:** Dit is in de kern een bedrijfsrapport van het platform zelf, opgebouwd uit statistieken zonder één concreet, gevolgd verhaal van een persoon of gemeenschap. Dat maakt het bedrijfsnieuws in positieve verpakking — precies de categorie "commerciële promotie, bedrijfs- of beursnieuws zonder bredere maatschappelijke betekenis" uit de afwijslijst. De cijfers zijn sympathiek, maar er is niemand die je volgt en niets dat is opgelost.

#### Twijfelgeval: Peuter Remi drumt en zingt 'Pocketful of Sunshine' met verbluffende precisie
- **Gepubliceerd:** 2027-01-02 00:19 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een driejarige gaat viraal met een video waarin hij tegelijk twee ritmes drumt en een liedje "gibberish"-zingt met perfecte melodie en toon.
- **Waarom ik twijfel:** Het gevoel is onmiskenbaar positief en de formulering ook, maar de relevantie is mager: het is een leuke virale curiositeit zonder maatschappelijke lading en zonder dat een breed publiek zich er echt in herkent (niet iedereen heeft een muzikaal wonderkind). Dat duwt de relevantiescore richting 0-1, waardoor het besluit volgens de rekensom eigenlijk "nee" zou worden. Ik zou het laten staan voor Eriks oordeel, want het voelt niet als misleidend of schadelijk, slechts als dun.

#### Twijfelgeval: Verloren album van The Glass Cage duikt op na vondst in kringloopwinkel
- **Gepubliceerd:** 2027-01-02 00:20 · Lifestyle · Upworthy.com
- **Waar het over gaat:** Een onuitgebracht liveoptreden van een Canadese garagerockband uit de jaren zestig wordt na jaren zoekwerk teruggevonden op een acetaatplaat die voor vier dollar in een kringloopwinkel werd gekocht.
- **Waarom ik twijfel:** Een charmant verhaal van doorzettingsvermogen en toeval, maar de relevantie is smal: het is vooral interessant voor muziekliefhebbers van een vrij onbekende band, zonder bredere maatschappelijke lading en met beperkte herkenbaarheid voor een breed publiek. Daardoor landt het op de grens van criterium relevantie. Ik zou het met lichte twijfel laten staan; het is geen productpromotie of misdaad, slechts een niche-verhaal.

Verder geen bijzonderheden: de artikelen over de wilde katten, het kerkorgel, het kunstmatige rif bij Grenada, de tienercassière bij Walmart en de ingezamelde tourdonaties van Evanescence voldoen duidelijk aan de maatstaf — stuk voor stuk verhalen met herstel, hulp of gemeenschapszin als kern.

**Patroon:** twee van de drie twijfelachtige/afgekeurde items komen van Upworthy.com en draaien om hetzelfde euvel: een op zich leuk, viraal verhaal met weinig maatschappelijke relevantie. Nog geen harde trend, maar het is de tweede nacht op rij dat relevantie het knelpunt is bij overigens onschuldige content.
