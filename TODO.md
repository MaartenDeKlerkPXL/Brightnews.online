# TODO BrightNews

> 🧭 **Nieuw plan (2026-12-23): punt 91.** Elke provincie krijgt een eigen
> pagina, te beginnen met Nederlands Limburg, plus een wekelijkse Limburgse
> nieuwsbrief. De gewone site en de vijf talen blijven zoals ze zijn.
>
> 👥 **Werkverdeling (Maarten, 2026-12-23):** punten met Eriks naam pakken
> Maarten en Claude vanaf nu ook op.

> 🚨 **ZEER HOGE PRIORITEIT (2026-10-30): punt 67** — een skill "Is mijn
> website goed beschermd" maken aan de hand van de pdf en een foto, en Oh My
> Claude met al zijn agents over de site laten lopen om te zien of er nog
> problemen opduiken. Staat bovenaan "Blokkeert de lancering".
>
> **Nieuw op 2026-11-03: punt 68 t/m 73**, uit een eerste ronde langs twee
> controlelijstjes. Punt 68 (inlogmails) bleek op 2026-11-11 een vals
> alarm: er stond al een eigen SMTP via Strato. Alleen de limiet nakijken.

> **Stand 2026-09-28, avond.** Vijf pull requests in één dag: #11 t/m #14 zijn
> gemerged, #15 staat open. Daarmee zijn **punt 3, 46, 47, 50, 51, 53.1, 54
> (techniek), 55, 57, 60 en 61 afgehandeld.** De welkomstreeks draait live —
> vijf mails verstuurd, nul mislukt, en in de inbox in plaats van de spam.
> Punt 59 (de metered paywall) is gebouwd en de Supabase-kant staat er al;
> alleen de review ontbreekt nog. Wat op Maartens naam staat is nog steeds
> één ding: wachten op de bedrijfsverificatie van LinkedIn (punt 45).
>
> **Nieuw op 28 september: punt 64** — de site loopt niet helemaal goed op
> iPhone in Safari. Het grootste deel van het publiek komt via een telefoon,
> dus dit hoort vóór de lancering recht.

Werklijst, opgesteld 2026-09-10 na een ronde langs de projectdocumenten, de
open pull requests en een paar eigen metingen op de site. Gesorteerd op
urgentie, niet op moeite.

**Nummers blijven staan waar ze staan.** Is een punt af, dan verhuist het naar
het blok onderaan en blijft zijn nummer ongebruikt. Er zitten dus gaten in de
reeks, en dat is de bedoeling: in commitberichten en op de pull requests wordt
naar puntnummers verwezen, en die verwijzingen moeten blijven kloppen.

Afspraken over hóé we werken staan in `CLAUDE.md` (branch per klus, eslint op
0 errors, `CACHE_NAME` bumpen, vertaalkeys in 5 talen). Vink af door `[ ]` te
vervangen door `[x]` en zet er kort bij wat er gebeurd is.

---

## Voor Erik — je instap (bijgewerkt 2026-09-28, avond)

**Begin bij [PR #15](https://github.com/MaartenDeKlerkPXL/Brightnews.online/pull/15).**
Dat is het enige dat nog openstaat. Punt 59: de metered paywall. **Maarten
heeft `supabase/metered-paywall-2026-09-28.sql` al gedraaid**, dus zodra jij
mergt gaat hij meteen aan.

De helft die ogen verdient is de SQL, want die kon hier niet getest worden —
er staat geen Postgres of Docker op deze machine. Twee dingen in het
bijzonder: of `lees_artikel()` als `security definer` niets teruggeeft wat een
ánder aangaat, en of `count(distinct artikel_id)` per maand doet wat het moet.
De front-end is wel getest, inclusief het geval dat de RPC ontbreekt.

Daarna, op jouw naam:

| | Wat | Sinds |
|---|---|---|
| **45** | **Meta-app bouwen — dit kan nu** | 26 sept |
| **43** | De privacyregel over feedback nalezen | 24 sept |
| **26** | Anthropic auto-reload + wie de key houdt *(samen met Maarten)* | 19 sept |
| **48** | Het referral-systeem afmaken | 27 sept |
| **49** | De nieuwsbrief *(de verzenddienst staat er nu, zie punt 60)* | 27 sept |
| **56** | Search Console-termen terug in de selectieprompt | 27 sept |

### Je vier review-fixes van 28 september — allemaal terecht

Ze staan hier omdat ze precies het soort fout waren dat een auteur zelf niet
ziet, en omdat de eerste twee een patroon blootleggen.

1. **`verberg-uitgesloten.js` testte op een wíllekeurige robots-meta.** PR #11
   gaf het artikelsjabloon een eigen robots-regel (`max-image-preview`), dus
   na die merge zag mijn script die regel staan en sloeg hij de noindex over.
   **Twee PR's die los van elkaar zijn gebouwd en elkaar pas bij de merge in
   de weg lopen** — precies wat een reviewer wel ziet en een auteur niet.
2. **`generate-articles.js` hergenereert 2×/dag** en haalde de noindex er
   stilletjes weer af. Ik had aangenomen dat de vijf missers allemaal
   gearchiveerd waren; dat was toevallig zo, maar het is geen garantie.
3. **Node 20 → 22 in `welkomstreeks.yml`.** `supabase-js` heeft native
   WebSocket nodig; `createClient` crasht op 20 zodra de service-key er is. De
   mailrun zou dus precies gebroken zijn op het moment dat hij écht iets ging
   doen. Dit stond gedocumenteerd in `update-news.yml` en ik heb het gemist.
4. **`fetch-depth: 0` in `nachtelijke-beoordeling.yml`**, anders strandt de
   `git pull --rebase` in de push-lus zodra master is opgeschoven.

En je hebt de nieuwssitemap de uitsluitlijst laten honoreren — een artikel met
noindex dat tegelijk bij Google News wordt aangemeld is een tegenstrijdig
signaal.

**Nagetrokken op 28 september, avond** (want een fix die niemand controleert
is een aanname): 25 pagina's staan op noindex, 0 zonder. Nul uitgesloten
artikelen in `sitemap.xml` (3.213 URL's) én in `news-sitemap.xml` (25 URL's).
`generate-articles.js` opnieuw gedraaid en de noindex bleef staan — jouw fix
doet wat hij belooft. `verberg-uitgesloten.js` is nog idempotent (0 gewijzigd,
25 stonden er al op). `npx eslint .` → 0 errors.

Bij diezelfde controleronde bleek dat **de 750 actuele artikelpagina's het
sjabloon uit punt 51 nog niet hadden** — geen Discover-tag, geen
RSS-autodiscovery. Ze zijn nu hergenereerd; de nachtelijke Action had dat
vanzelf gedaan, maar dan pas om 0:00 UTC.

### Punt 45: de Meta-kant is vrij

De Facebook-Pagina bestaat (`facebook.com/people/BrightNews/61594888799297/`)
en Instagram is omgezet naar Business en eraan gekoppeld. Daarmee kun je
bouwen: één app dekt allebei, en **omdat we alleen naar onze eigen accounts
posten is er géén App Review nodig** — een app in development-mode met het
eigen account als Tester mag publiceren. Die review van 2–4 weken geldt pas
als dérden hun account koppelen.

**Vraag Maarten om het Pagina-token via GitHub Secrets, niet om
Paginatoegang.** Dat is bewust: zo blijft Meta op zijn naam staan, en
herhalen we punt 26 niet — daar bleek de Anthropic-sleutel achteraf op jouw
account te staan en moet dat nu rechtgezet worden.

Wat er gebouwd moet worden staat verderop bij punt 45 uitgeschreven. Eén ding
daaruit is niet optioneel: **een publicatielog**, anders plaatst de Action bij
elke run dezelfde post opnieuw.

**Nieuw sinds 28 september:** de cockpit maakt nu beeldkaarten voor Instagram
(punt 53.1). Zodra jij de publicatielus bouwt kan dezelfde tekenfunctie naar
een server-side canvas — dan hoeft er niemand meer handmatig te downloaden.

### Punt 45: LinkedIn loopt, niets te doen

De bedrijfspagina staat er (`linkedin.com/company/brightnewsonline`) en de
Community Management API is aangevraagd als Direct Advertiser. Nu wacht het op
een bedrijfsverificatie van Microsoft Vetting Services bij Maarten. Pas als
`w_organization_social` in de scopes verschijnt, valt er iets te bouwen.

Twee dingen die tijd kostten en die je moet weten als je zelf aan die app
komt: het product moet het **enige** product op een app zijn, en de
paginakoppeling moet **per app** geverifieerd worden.

### Wat er op 28 september op master is geland

Vijf PR's. Kort, met het puntnummer erbij zodat je weet waar je moet kijken:

| PR | Punten | Wat |
|---|---|---|
| #11 | 47, 50, 51, 54, 55 | RSS-feeds, IndexNow, Discover-tag, nieuwssitemap, 30 categoriepagina's |
| #12 | 46 | de nachtelijke beoordeling als GitHub Action |
| #13 | 3 | koopjesfilter op de bron-URL + vijf missers op noindex |
| #14 | 53.1, 60, 61 | Instagram-beeldkaarten en de welkomstreeks |
| #15 | 59 | metered paywall — **staat open, wacht op jou** |

De welkomstreeks draait sindsdien elke ochtend om 09:10. Resend is ingericht
op `brightnews.online` in de EU-regio; de DNS staat bij Strato.

---

## Blokkeert de lancering

> **Lanceringsweek, stand donderdag 19 november (avond).** Zondag 22 november
> gaat de site live én moet de inzending voor de award erin (vóór 23:59).
>
> **Maarten:**
> - [ ] **Vrijdag 20 november: Erik herinneren** aan Anthropic auto-reload en
>   een tegoedalarm (TODO 26 en 69.2). Erik zet het zelf aan.
> - [x] Posts 1 tot 4 staan online op Instagram, Facebook en LinkedIn
>   (19 t/m 22 november).
> - [x] Award: video gemaakt en de inschrijving ingediend met het canvas als
>   PDF (22 november). Op 2 december bericht of BrightNews in de finale zit
>   (TODO 84).
> - [x] **Live op zaterdag 21 november**, een dag eerder dan gepland (PR #43,
>   TODO 2). Nagekeken in een schone browser: echte home, geen consolefouten.
> - [x] In Search Console indexering aangevraagd voor `/` (22 november; de
>   home stond al geïndexeerd, nu in de prioriteitswachtrij).
> - [ ] Stripe: bij beide betaallinks "na betaling doorsturen" op
>   `https://brightnews.online/bedankt.html` (niet dringend: `thanks.html`
>   stuurt al door).
> - [x] Supabase-geheimen nagekeken (19 november): alleen `SERVICE_ROLE_KEY`
>   en `STRIPE_WEBHOOK_SECRET`. `STRIPE_ALLOW_TEST` en
>   `STRIPE_WEBHOOK_SECRET_TEST` staan er niet; een testbetaling geeft dus
>   geen Premium.
> - [x] Sociale media (19 november): één Engelstalig account op Facebook,
>   Instagram en LinkedIn (besluit Maarten; Threads later). Profielfoto,
>   banners en bio's staan erop (TODO 80.3).
> - [x] De site nagelopen via `/?team=1` (19 november). Gevonden: geen
>   terugknop op artikelen en het dagoverzicht had geen beeld; beide
>   opgelost (PR #53).
> - [x] Token `github_actions_token` in de Supabase Vault (19 november; de
>   eerste run vanuit Supabase slaagde om 13:46).
> - [x] Back-up (19 november, 1,8 MB, 59 tabellen) met `pg_dump` (naar
>   `~/Backups/brightnews/`, nooit in de repo); later vervangen door Supabase
>   Pro (TODO 70).
> - [x] Ingelogd een Premium-artikel openen (TODO 31), Mijn account en
>   opzeggen nagelopen (19 november).
> - [x] Search Console (19 november): sitemap ingediend, validatie gestart
>   (TODO 78).
> - [x] Award: het formulier ingevuld (19 november).
>
> **Claude:**
> - [x] PR #43 gemerged en live nagelopen (21 november).
> - [ ] De nieuwe bronnen volgen (PR #52). Na drie gewone runs (20 en 21
>   november): 22 verhalen goedgekeurd, eerder ±5 per dag. Upworthy 7/13,
>   Positivr 2/8. My Modern Met 0 van 18 over twee metingen: weghalen.
>   Goodnews-magazin levert weinig aan (1 bericht), nog even volgen.
> - [x] De eerste Engelse concepten nagekeken (20 en 21 november): Engels,
>   goede toon, links met meetcode (PR #57).
> - [x] Beveiligingscontrole en de bevindingen (TODO 67, PR #45).
> - [x] Lighthouse op home, artikel en archief; LCP van de home verbeterd
>   (PR #47). CLS overal 0.
> - [x] Lanceringsbranch lokaal getest (PR #43).
> - [x] De eerste run vanuit Supabase nagekeken (204, run geslaagd).
> - [x] Award: de antwoorden op het formulier (`pxl-award/formulier-antwoorden.md`).
>
> **Al gedaan op 19 november:** terugknop op elk artikel en een echte omslag
> voor het dagoverzicht (PR #53), twee kapotte bronnen hersteld en zes nieuwe
> erbij, 19 actief (PR #52; testrun: 23 verhalen goedgekeurd), sociale media
> in het Engels met banners, postsjabloon en fotosjabloon voor Illustrator
> (PR #54 en #59), de beeldkaart in de cockpit in de nieuwe stijl en ook bij
> Facebook (PR #55 en #58), de cockpit in de v5-stijl met donkere modus
> (PR #56), en de postfabriek schrijft voortaan in het Engels (PR #57).
>
> **Al gedaan op 18 november:** nieuwsrun via Supabase (PR #39), Stripe-
> portaalmail getest (komt aan), mails van de keten getest, banners en posts
> (PR #40), Business Model Canvas en videoscript (TODO 84), promocodes uit
> (PR #42), lancering klaargezet (PR #43), `MISTRAL_API_KEY` was al weg, en
> `binnenkort.html` wordt een doorstuurpagina (besluit 18 november).
>
> **Elke dag na de lancering (Maarten, ± 15 minuten):**
> 1. In de cockpit (`marketing.html`) de drie concepten van de dag lezen,
>    goedkeuren of afwijzen mét reden, de beeldkaart downloaden en plaatsen op
>    Instagram, Facebook en LinkedIn.
> 2. Even over de home scrollen na de nieuwsruns (rond 01:17 en 13:17): staan
>    er nieuwe verhalen en ziet niets er raar uit?
> 3. Reageren op berichten en reacties op de drie kanalen.
>
> **Elke week:** het weekrapport onderaan de cockpit, bezoekers per taal in
> Google Analytics, Search Console, en nieuwe abonnees in Stripe. Tot Supabase
> Pro er is ook een back-up met `pg_dump`.
> **Vanzelf:** de nieuwsruns (2× per dag), de dagoverzichten, de
> postconcepten, de nachtelijke controle en de mails.

- [ ] **85. Meer artikelen per dag (week van 23 november).** *(Maarten en
  Claude, 2026-11-22)* Maarten: vroeger stonden er veel meer verhalen op de
  site. Wat we al weten:
  - Half september werden er ±11 verhalen per dag goedgekeurd, half november
    nog ±5. Oorzaken: twee kapotte feeds (Positive News blokkeert ons, de feed
    van Environmentuk bestaat niet meer), minder aanvoer bij de bronnen, en
    de nieuwe home toont alleen Vandaag en Gisteren (de oude home toonde 150
    artikelen, dus het voelde ook voller).
  - Na PR #52 (zes nieuwe bronnen) en #63 (My Modern Met eruit): 22 verhalen
    in de eerste drie runs, dus ±15 per dag. Beter, maar nog niet "veel".
  - Gespecialiseerde goednieuwsbronnen worden voor 50–75% goedgekeurd,
    algemene wetenschapsbronnen voor 5–7%. Meer goednieuwsbronnen levert dus
    het meest op per AI-call.
  Uitzoeken en doen:
  1. Een week tellen: goedgekeurd per dag en per bron (`data/selectie-log.json`),
     en welke bronnen veel kosten en niets opleveren.
  2. Meer goednieuwsbronnen zoeken, ook in het Nederlands, Duits, Frans en
     Spaans, met een werkende RSS-feed (testen met hetzelfde script als bij
     PR #52). Geen botblokkades omzeilen.
  3. Nagaan of de drempel (som ≥ 8, minima 2/2/2) of de selectieprompt te
     streng is. Let op: `backend/selectie-prompt-analyse.md` staat nog open
     voor Erik, dus de prompt niet wijzigen zonder hem.
  4. Per feed worden nu de eerste 30 items bekeken (`backend/processor.js`).
     Nagaan of er bij drukke bronnen verhalen tussen twee runs wegvallen.
  5. Nagaan of de home meer kan tonen dan Vandaag en Gisteren, zodat de site
     voller oogt (bijv. een rij "Eerder deze week").

  **Stand 23 november (Maarten en Claude).** Maarten herinnerde zich 50+
  artikelen in twee dagen; dat klopt alleen voor 2 en 3 september (37 en 76),
  vóór de drempel naar 8 ging (6 september) en vóór het schrappen van de
  nulbronnen. Besluit Maarten: de drempel blijft 8; wel meer bronnen en een
  vollere home.
  - **2. ✅ PR #69, wacht op Erik:** The Better India (50 per week) en Sunny
    Skyz (6 per week). Van 25 geteste feeds in vijf talen de enige twee die
    werken, actief zijn en zelf goed nieuws maken; Nederlands en Spaans
    leverden niets bruikbaars op. Na een week de opbrengst per bron nakijken.
  - **4. ✅ Geen rem.** De meeste feeds geven zelf maar 10 berichten, ruim
    binnen de 30. Alleen Upworthy: zijn 10 dekken ±26 uur, dus bij een
    uitgevallen run missen we daar verhalen.
  - **5. ✅ Live (PR #70):** "Eerder deze week" onder Gisteren, met de vijf
    dagen daarvoor. De home toont nu ±65 verhalen.

  **Telling voor onderdeel 1 (Erik en Claude, 2026-11-22).** Uit
  `data/selectie-archief.jsonl` (beoordeeld, besluit) en `data/seen_links.json`
  (status `ok` = echt gepubliceerd), dagen in Nederlandse tijd.

  | Periode | Beoordeeld per dag | Gepubliceerd per dag |
  |---|---|---|
  | 16–30 september | 27 | 9,0 |
  | 15–31 oktober (na de storing) | 10 | 3,6 |
  | 1–11 november | 12 | 4,8 |
  | 12–18 november | 10 | 4,6 |
  | 19 november (de eerste runs met de nieuwe bronnen) | 106 | 28 |
  | 20–22 november | 29 | 9,7 (11, 9 en 9) |

  - **Het gewone niveau na PR #52 is ±10 per dag, niet ±15.** De 28 van
    19 november waren een inhaalslag: zes nieuwe feeds met elk hun hele
    voorraad. Van die ±10 zijn er 4 in vier dagen een dubbel verhaal (punt 86)
    en 4 een rubriek "Good News in History" (zie hieronder).
  - **De ±11 van half september was ook te hoog geteld.** Een goedgekeurd
    verhaal waarvan het schrijven mislukt, wordt de volgende run opnieuw
    beoordeeld en staat dan nog een keer in het archief (61 extra regels in
    september, 11 in november). Echt gepubliceerd waren het er 9 per dag.
  - **De aanvoer is de rem, niet de selectie.** In oktober en begin november
    kwamen er maar 10 à 12 nieuwe berichten per dag binnen, en daarvan werd
    40–54% goedgekeurd.
  - **Per bron, 19–22 november** (beoordeeld → goedgekeurd): GoodNewsNetwork
    20 → 15, Upworthy 26 → 12, Anthropocene 29 → 10, Positivr 41 → 7,
    GoodGoodGood 7 → 6, NiceNews 13 → 2, Sciencenews 14 → 1,
    Goodnews-magazin 4 → 0, My Modern Met 18 → 0 (al weg).
  - **Veel beoordelingen, weinig opbrengst** (sinds 23 oktober): Sciencenews
    44 → 2, Positivr 41 → 7 (13 keer een lijstje, veel tuintips), The
    Ecologist 14 → 1, BBC Culture 18 → 3, YES! Magazine 8 → 1 (7 keer
    politiek). Schrappen bespaart weinig: de selectie gaat per tien berichten
    in één goedkope aanroep. Het geld zit in het schrijven en vertalen van wat
    wél doorkomt.
  - **"Good News in History" komt als nieuws door.** Sinds PR #52 leest de
    pipeline de hele feed van GoodNewsNetwork, dus ook de dagelijkse rubriek
    "op deze dag in …" (adressen met `/events06…/`). Op 19 november zijn er
    vier gepubliceerd (UNESCO 81 jaar, het patent op de computermuis, See It
    Now, Reagan en Gorbatsjov); die van 15 en 22 november zijn afgewezen. Het
    model is hier dus niet vast in. Voorstel: op het adres tegenhouden, net
    als het koopjesfilter. *(Erik, via een PR.)*
  - **Voor onderdeel 3: de streep ligt precies bij 7.** Sinds 23 oktober zijn
    72 berichten afgewezen met som 7 en zonder uitsluiting, altijd als 2/2/3
    of 2/3/2; nul keer haalde een bericht 8 en strandde het op de minima. De
    helft daarvan (36) viel in 19–22 november: Anthropocene 9, Sciencenews 8,
    Positivr 7, NiceNews 4. De drempel naar 7 zetten laat de tuintips van
    Positivr en "hallo in 25 talen" binnen, maar het model geeft ook
    oplossingsverhalen een 7 terwijl de reden als een goedkeuring leest
    ("innovatieve doorbraak met concrete milieuvoordelen"). Dat wijst op de
    as *gevoel* in de prompt, niet op de drempel. Erik neemt dit mee in
    `backend/selectie-prompt-analyse.md`.

- [ ] **86. Hetzelfde verhaal via twee bronnen staat er twee keer.** *(Erik,
  2026-11-22)* Op 21 november kwam de chef uit Toronto die elke dinsdag voor
  de voedselbank kookt binnen via GoodGoodGood én via GoodNewsNetwork. Beide
  zijn gepubliceerd (score 10 en 9) en beide stonden in de top 6 van het
  dagoverzicht. `backend/processor.js` herkent een verhaal alleen aan de link
  (`seenLinks`), niet aan de inhoud. Met meer goednieuwsbronnen (PR #52, punt
  85.2) gaat dit vaker gebeuren, en het telt mee in "verhalen per dag".
  Uitzoeken: hoe vaak komt het voor in `data/selectie-archief.jsonl`, en dan
  de goedkoopste poort kiezen (bijv. de selectiestap de titels van de laatste
  twee dagen meegeven, of `kiesTop()` in `backend/digest.js` één verhaal per
  onderwerp laten kiezen). Gaat als PR langs Maarten.

  **Telling (Erik en Claude, 2026-11-22).** Paren gezocht op overlap in titel
  en samenvatting en daarna met de hand nagelopen; een paar met heel andere
  woorden kan gemist zijn.
  - **Vóór PR #52** (5 september t/m 18 november, ±390 verhalen): één dubbel
    verhaal via twee bronnen (de tilcayo, GoodNewsNetwork 18 september en
    Optimist Daily 24 september). Minder dan 1%.
  - **Sinds PR #52** (19–22 november, 57 verhalen): vier dubbele, dus 7%.
    - de chef uit Toronto: GoodGoodGood en GoodNewsNetwork, 21 november;
    - het walvisgenoom via een drone: NPR en GoodNewsNetwork, 22 november;
    - Ada Le Poidevin op Guernsey: GoodNewsNetwork 14 november en NiceNews
      20 november (zes dagen ertussen);
    - de troostbrieven aan de Vietnamveteraan: twee keer GoodNewsNetwork, 21
      en 22 november. De bron zette het bericht opnieuw online op een ander
      adres (het eerste was `/__trashed-70/`), en een ander adres is voor
      `seenLinks` een nieuw verhaal.
  - Wat dit zegt over de poort: twee dagen terugkijken is te kort (Guernsey
    zat er zes dagen tussen), en alleen tussen bronnen vergelijken mist het
    geval van dezelfde bron op een nieuw adres. De titels van de laatste week
    aan de selectie meegeven dekt alle vier.

- [ ] **84. PXL Ambassador Award: in de finale komen en winnen.** *(Maarten en
  Claude, 2026-11-18)* Bron:
  pxl.be/toekomstige-studenten/studeren/studentstartup/ambassador-award/.
  Ambassador Club Hasselt en Voka Limburg. Prijs: €2.000, coaching, een bronzen
  beeld en je naam op de sokkel op het Molenpoortplein. **Maarten doet alleen
  mee** (besluit 2026-11-18). De werkbestanden staan lokaal in `pxl-award/`,
  niet in de repo (die is openbaar).
  **Tijdlijn:** inzenden vóór **zondag 22 november 23:59**; op 2 december
  bericht of je bij de 3 finalisten zit; pitchcoaching op 7 en 8 december;
  finale op **woensdag 9 december vanaf 15:00** in Skybar De Dialoog, Hasselt.
  **Ronde 1, voorselectie.** De jury kijkt naar originaliteit, innovatie en of
  het canvas volledig is.
  1. ✅ Business Model Canvas als PDF, eigen ontwerp in de indeling van
     Strategyzer (`pxl-award/BrightNews-Business-Model-Canvas.pdf`, 2026-11-18).
  2. **Video van 1 minuut** (wat, voor wie, waarom het werkt). ✅ Script en
     shotlijst staan in `pxl-award/video-script.md` (2026-11-18). Claude schreef
     het script en de shotlijst. **Maarten maakt de video zelf** (besluit
     2026-11-19): filmen, schermopnames en montage; de stappen staan in het
     script.
  3. ✅ **De vragen in het formulier**: ingevuld door Maarten op 19 november
     (antwoorden in `pxl-award/formulier-antwoorden.md`, doel 2.500 betalende
     abonnees in drie jaar).
  4. ✅ **Ingediend** op zondag 22 november, met de video (door Maarten
     gemaakt) en het canvas als PDF. **2 december: bericht of we in de
     finale zitten.**
  **Tussen 22 november en 2 december: bewijs verzamelen.**
  5. Een overzicht met echte cijfers: bezoekers, accounts, betalende abonnees,
     talen.
  6. De eerste lezers werven: de tester-mail met ZONNETJE30, PXL-studenten en
     de posts uit `assets/sociale-media/teksten.md`.
  **Finale: 10 minuten pitch en 10 minuten vragen.** Wat de jury beoordeelt:
  de pitch, probleem en oplossing en wat er innovatief aan is, go-to-market en
  concurrentie, de cijfers, de ondernemer en de haalbaarheid.
  7. Een pitchdeck langs die zes punten, met een live demo op de telefoon en
     een video als reserve.
  8. Concurrentieonderzoek met bronnen: Good News Network, Positive News, The
     Optimist Daily, en wat er in Nederland en België bestaat. Let op: een paar
     daarvan zijn ook onze bronnen. Het verhaal is dat wij samenvatten en
     terugsturen.
  9. 30 vragen die de jury kan stellen, met antwoorden (betrouwbaarheid van
     AI, waarom betalen, auteursrecht, wat als Google dit doet).
  10. Oefenen: op tijd, de vragen oefenen met Claude als jury, en de coaching
      van 7 en 8 december gebruiken.
  Cijfers voor het verhaal: 4 op 10 mensen mijden het nieuws soms of vaak
  (Reuters Digital News Report 2025); 1.151 berichten beoordeeld, 41% door de
  selectie; 16 bronnen; 867 artikelen; 4.300+ pagina's; kosten €50–75 per
  maand; break-even bij 20–28 betalende abonnees.

- [x] **83. Feedback uit de UX-review (2026-11-12), in vier fases.** *(Maarten
  en Claude)* Elke fase heeft een eigen branch en PR, wordt lokaal getest
  (computer, mobiel, licht en donker) en pas na een live controle afgesloten;
  fase 4 krijgt ook een review-ronde.
  **Besluiten van Maarten:**
  - de groene lijn onder het actieve menu-item blijft;
  - het dagoverzicht gaat naar het blok "Gisteren";
  - een dagoverzicht kost geen gratis artikel meer (Supabase, `lees_artikel`).
  1. **Schil en navigatie:**
     - menu-lijntjes alleen bij hover;
     - header blijft zichtbaar bij scrollen;
     - overal "Onderwerpen" (de zes rubrieken) en "Weekthema's" (de weekpagina's), in vijf talen;
     - op categoriepagina's bovenaan ook een onderwerpkeuze;
     - nakijken of Contact de knoppen in de header niet onnodig verbergt.
  2. **Home:**
     - een korte introzin bovenaan die meescrollt (niet vast);
     - foto's bij de verhalen van gisteren;
     - een zonnetje bij "Je bent helemaal bij";
     - het dagoverzicht in het blok "Gisteren".
  3. **Artikel, paywall en teksten:**
     - een vaste plek voor de paywall (geen verspringen);
     - op Premium precies zeggen wat gratis is;
     - de tekst bij het vinkje verduidelijken;
     - de koppen in het archief worden links;
     - "1 bron" in plaats van "1 bronnen";
     - het mailadres onder het contactformulier;
     - het dagoverzicht kost geen tegoed meer.
     - **Meldingen naar info@brightnews.online** (besluit Maarten): een
       contactbericht komt direct als mail, met de afzender als antwoordadres
       (Supabase-trigger, Edge Function en Resend, met een maximum per uur
       tegen spam). De feedback op artikelen komt in één verzamelmail per
       ochtend (GitHub Action, met de sleutels die er al zijn). Maarten zet
       daarvoor één keer `RESEND_API_KEY` als secret bij de Edge Functions in
       Supabase. Tot dan staat alles alleen in de tabellen
       `contactberichten` en `artikel_feedback`.
  4. **Pipeline:**
     - het dagoverzicht alleen met verhalen van die dag, en de daggrens in Nederlandse tijd (nu 3 dagen en UTC);
     - één dagoverzicht per dag;
     - geen datum in de lopende tekst (`digest-prompt.md`);
     - Nederlandse titels in zinsstijl (selectie- en vertaalprompt);
     - directe links naar de artikelpagina's (TODO 78).
  5. **Alles opnieuw testen (dubbel controleren, besluit Maarten
     2026-11-16):** de hele site live doorlopen op computer en mobiel, licht en
     donker, in alle vijf talen: alle pagina's, het menu, het taalmenu, de
     paywall, inloggen, Premium, Contact en Feedback, het archief, de
     onderwerpen en weekthema's, en de console op fouten. Daarna een
     review-ronde over alle wijzigingen van fase 1 t/m 4 samen.
     **Mee te nemen in fase 5 (gevonden op 2026-11-16):**
     - **Dubbele foto's.** Vier soorten, gemeten op 2026-11-16:
       1. *Dagoverzicht en verhaal:* alle 23 dagoverzichten gebruiken de foto
          van een van hun eigen verhalen (`digest.js` neemt de foto van een
          bron). Op de home staan ze sinds fase 2 in verschillende blokken,
          maar op een onderwerppagina staan ze naast elkaar. Mogelijke oplossing:
          dagoverzichten van de onderwerppagina's weglaten (ze hebben een
          eigen plek), of het dagoverzicht een eigen merkbeeld geven.
       2. *Onderwerppagina's:* 20 van de 30 tonen dezelfde foto meer dan eens,
          tot 12 keer op `de/lifestyle.html`. Oorzaak: punt 1 (dagoverzicht en
          zijn verhalen op dezelfde pagina).
       3. *Reservefoto's in de feed:* 3 foto's
          (`science-1/2/4.jpg`) staan bij meerdere artikelen die geen eigen
          foto hadden. Klein, maar zichtbaar als ze naast elkaar komen.
       4. *Archief:* 113 foto's komen op meer dan één artikelpagina voor,
          samen op 375 van de 852 Nederlandse pagina's. Vooral de oude
          Unsplash-reservefoto's (één tot 19 keer). Per pagina niet storend,
          wel op een onderwerppagina of in "Meer goed nieuws". Oplossing pas
          na de lancering: meer reservefoto's, of een merkbeeld in plaats
          van een herhaalde stockfoto.
     - **Dagoverzicht te laat:** het dagoverzicht van dag X komt pas de avond
       van X+1 (rond 19:30), en op 13 en 15 november kwam er geen. Sinds
       fase 2 staat het in het blok Gisteren, dus overdag ontbreekt het daar.
       Hoort bij fase 4 (`digest.js`: maken in de eerste run na middernacht,
       Nederlandse tijd).
     - **HTML en JS kunnen even uit de pas lopen:** GitHub Pages laat
       bestanden tot 10 minuten cachen. Een terugkerende bezoeker kan vlak na
       een deploy nieuwe HTML met de oude JS krijgen, en dan geeft de pagina
       een laadfout (lokaal gezien bij fase 2). Oplossing: een versie in de
       scriptadressen (`?v=…`, door stempel-schil.js), of scripts die een
       ontbrekend element overslaan.
  - ✅ *Fase 1 klaar op 2026-11-16:*
    - menu-lijntjes alleen bij hover (de groene lijn blijft);
    - de header blijft staan, een lang mobiel menu scrolt binnen zichzelf;
    - overal "Onderwerpen" en "Weekthema's" (vijf talen; `schil_categorieen` is weg);
    - een onderwerpkeuze bovenaan elke onderwerppagina;
    - "Probeer Premium" op Contact, Feedback en 404 secundair in plaats van verborgen.
  - ✅ *Fase 2 klaar op 2026-11-16:*
    - een introzin bovenaan de home (scrolt mee weg);
    - Vandaag bovenaan;
    - Gisteren met foto's en het dagoverzicht als kop;
    - het zonnetje uit het logo bij "Je bent helemaal bij".
  - ✅ *Fase 3 gebouwd op 2026-11-16 (PR `maarten/ux-fase3-artikel-teksten`):*
    - een vaste plek voor de paywall in de HTML ("Even kijken hoe je verder
      kunt lezen…"), even hoog als de paywall; niet ingelogd vraagt de pagina
      Supabase niets meer;
    - Premium en de paywall zeggen precies wat gratis is (het begin van elk
      verhaal; met een account 5 per maand en elk dagoverzicht);
    - het vinkje: "Ik wil dat mijn gratis proefmaand van Premium meteen begint…";
    - koppen in het archief zijn links; "1 bron"; het mailadres onder Contact;
    - `supabase/fase3-meldingen-2026-11-16.sql`: dagoverzicht kost geen tegoed
      (status `dagoverzicht`), contactbericht direct als mail (trigger, pg_net,
      Resend; hooguit 20 per uur), `gemeld_op` op beide tabellen;
    - `backend/meld-formulieren.js` + Action "Meldingen van de formulieren"
      (06:30 UTC): de verzamelmail met feedback en niet-gemailde contactberichten.
    - **Maarten, één keer:** in Supabase → Project Settings → Vault een secret
      `resend_api_key` met de Resend-sleutel. Tot dan gaan contactberichten mee
      in de verzamelmail van de ochtend.
  - ✅ *Fase 4 gebouwd op 2026-11-16 (branch `maarten/ux-fase4-pipeline`):*
    - één dagoverzicht per dag over alle onderwerpen (`dg-YYYYMMDD-dag`,
      zonder categorie, dus niet op de onderwerppagina's), alleen met de
      verhalen van die dag, daggrens Nederlandse tijd; gemaakt in de nachtrun
      (0:00 UTC = 01:00/02:00 in Nederland), minimaal 2 verhalen, bij 2–3
      verhalen een korter overzicht;
    - `digest-prompt.md` v2: geen datum of weekdag in de tekst, titel in zinsstijl;
    - Nederlandse titels in zinsstijl (artikel-, thema- en dagoverzichtprompt),
      en de vertaalregel geldt nu voor alle talen;
    - directe links naar de artikelpagina's (TODO 78): `generate-articles.js`
      zet de slug in `data/news_<taal>.json`, `B.url.artikel(id, slug)`.
    - Eerste echte dagoverzicht: de nachtrun van 17 november (over 16 november).
  - ✅ *Fase 5 op 2026-11-16:*
    - **Live doorgelopen:** 30 pagina's × 5 talen × (computer licht +
      mobiel donker) = 300 weergaven: geen consolefouten, geen ruwe
      vertaalsleutels, niets te breed, geen kapotte foto's, geen Nederlands op
      anderstalige pagina's; 819 interne links allemaal 200. Daarnaast met de
      hand: menu, taalwissel, thema, Esc, vaste header, Premium-vinkje,
      Contact- en Feedbackfouten, Feedback-link na taalwissel, paywall.
    - **Review fase 1–4** (aparte reviewer) verwerkt: focus verdwijnt niet meer
      achter het open menu; paywall-plek klein voor wie ingelogd is;
      `data-nosnippet` op de plek; de/es: "Rubriken"/"Secciones" voor de
      onderwerpen (los van "Wochenthemen"/"Temas de la semana"); fr "vous";
      koppen in oudere edities zijn links; slug pas na het schrijven van de
      pagina's; verzamelmail logt alleen de status; `permissions: contents: read`.
    - **Dubbele foto's:** dagoverzichten krijgen overal het merkbeeld en staan
      niet meer op de onderwerppagina's; de processor gebruikt nu alle
      reservefoto's (Wetenschap 11 i.p.v. 4, Lifestyle 9, Milieu 10).
      Het archief (oude Unsplash-foto's) blijft voor na de lancering.
    - **Cache na een deploy:** sw.js v41 vraagt elk bestand na bij de server
      (`cache: 'no-cache'`), dus HTML en JS lopen niet meer uit de pas.
    - **Contactmail af (2026-11-18):** de Vault-sleutel staat erin en een
      testbericht kwam aan; `supabase/fase5-contactmail-zeker-2026-11-16.sql`
      is toegepast (pg_cron-taak `contactmail-bevestigen`, elke 5 minuten).

- [ ] **80. Branding vóór de lancering: favicon, deelafbeelding en sociale
  media in de v5-stijl.** *(Maarten, 2026-11-12)* De site is v5, maar wat
  eromheen hangt nog niet overal:
  1. **Favicon en app-icoon:** `assets/brightnews-logo-faviconv5.png` nalopen
     op het nieuwe beeldmerk (zon met lijn), plus `icon-192.png` en
     `icon-512.png` (voor wie de site op het beginscherm zet) en een
     `apple-touch-icon`. In `assets/` staan nog vijf oude varianten
     (favicon v1 t/m v3, `favicon-brightnews.png`): niet verwijderen zolang
     iets ernaar linkt.
  2. **Deelafbeelding (og:image):** de home deelt
     `brightnews-logo-vierkant.png`, en de categorie-, thema- en
     artikelpagina's zonder eigen foto delen `brightnews-logo.png` (het oude
     logo; `backend/schil.js` en `backend/generate-articles.js`). Eén nieuwe
     deelafbeelding van 1200×630 in de v5-stijl, en die overal gebruiken.
  3. **Sociale media:** profielfoto en banner op Facebook, Instagram en
     LinkedIn naar het nieuwe logo en de nieuwe kleuren (`#186F49`), en de
     bio en de link naar brightnews.online nalopen.
  4. Het logo in de mails is nu tekst (`backend/mailopmaak.js`); dat mag zo
     blijven.

  **Punt 1 en 2 af (2026-11-18)**, uit Maartens SVG's (beeldmerk en woordmerk).
  De bestandsnamen bleven gelijk, zodat alle 4.400 pagina's zonder ombouw
  meegingen: `brightnews-logo-faviconv5.png`, `icon-192.png` en `icon-512.png`
  (beeldmerk op `#fff1c7`, binnen de veilige zone voor maskable),
  `brightnews-logo.png` (woordmerk, zelfde verhouding als het oude 463×94) en
  `brightnews-logo-vierkant.png`. Nieuw: `/apple-touch-icon.png` in de hoofdmap
  (iOS vindt die zelf) en `assets/deelafbeelding.png` (1200×630), de
  deelafbeelding van de home, de categorie- en themapagina's en de
  dagoverzichten. Open blijft punt 3 (sociale media).
  **Punt 3 klaar om te plaatsen (2026-11-18):** de banners voor Facebook en
  LinkedIn, de bio's en vier posts staan in `assets/sociale-media/`
  (`teksten.md`). Plaatsen doet Maarten.
  **Punt 3 af (2026-11-19):** profielfoto, banners en bio's staan op Facebook,
  Instagram en LinkedIn, in het Engels (één account per kanaal).

- [x] **81. Vóór de lancering al iets op sociale media plaatsen.**
  *(Maarten, 2026-11-12)* Zodat de kanalen niet leeg zijn als de eerste
  bezoekers komen kijken, en als opwarming voor de lancering en de inzending
  bij PXL StudentStartUP (Ambassador Award, vóór 22 november 23.59 uur).
  Bijvoorbeeld drie à vier posts vóór de 22e: een teaser van het nieuwe
  ontwerp, een paar goede-nieuwsverhalen van die week (de postfabriek maakt
  daar al concepten voor, punt 30 en 45), en de lanceringspost zelf. Plaatsen
  doet Maarten met de hand zolang punt 45 (automatisch plaatsen) niet af is.
  **Af (2026-11-22):** posts 1 tot 4 staan online op de drie kanalen. Vanaf nu
  komen de posts uit de cockpit (zie de dagroutine bovenaan).

- [ ] **67. 🚨 ZEER HOGE PRIORITEIT: is de site goed beschermd? Skill maken
  en een volledige controle met alle agents.** *Stand 2026-11-18:* de controle
  is gestart. Supabase is nagelopen: RLS staat overal aan, de functies met
  extra rechten controleren Premium goed, en de webhook controleert de
  handtekening. Klaargezet: `supabase/rechten-aanscherpen-2026-11-18.sql`
  (overbodige tabelrechten intrekken, als tweede slot naast RLS). De code en
  de live site worden nog nagelopen door een security-agent; zijn bevindingen
  gaan in één PR met review. De skill zelf (stap 1) wacht op Maartens pdf en
  foto en kan na de lancering.
  *Update 2026-12-06:* de pdf is gevonden ("Pre-Launch Security Toolkit",
  27 checks). Wat eruit voor ons geldt staat in **punt 89**.
  **Oorspronkelijke tekst: is de site goed beschermd? Skill maken
  en een volledige controle met alle agents.**
  *(Maarten, 2026-10-30. Gaat vóór al het andere werk op deze lijst.)*

  1. **Een skill "Is mijn website goed beschermd" maken**, aan de hand van
     de pdf en een foto die Maarten heeft. Die twee staan nog niet in de repo:
     geef ze mee aan de sessie die de skill bouwt (of zet ze in
     `assets/documents/`). De skill moet een vaste controlelijst worden die
     elke Claude-sessie, bij Maarten en bij Erik, opnieuw kan draaien.
  2. **Oh My Claude met al zijn agents laten draaien** over de hele site en
     de repo, om te zien of er nog problemen opduiken. Die plugin moet daarvoor
     in de sessie geïnstalleerd zijn.
  3. **Wat eruit komt** als genummerde punten op deze lijst zetten, met naam.
     Raakt het Supabase, betalingen, `backend/`, `sw.js` of secrets, dan is het
     werk voor Erik (PR met review-verzoek, zie CLAUDE.md).

  Aandachtspunten die er in elk geval in horen, omdat ze in deze repo al eens
  misgingen of gevoelig zijn: de meta-CSP op alle pagina's en in het
  artikelsjabloon, de Supabase-regels (RLS) en `security definer`-functies
  zoals `lees_artikel()` (PR #15), dat er geen secrets in de repo staan, de
  Stripe-webhooks, de service worker, en dat AI-tekst nergens via
  `innerHTML` in een pagina komt.

  #### Eerste ronde, 2026-11-03: twee controlelijstjes van Instagram

  Maarten kwam twee lijstjes tegen ("20 things to tell Claude so your app
  doesn't get hacked" en "Ready for 1,000 users?"). Ze zijn nagelopen tegen
  de repo, de live site en Supabase (security-advisor). Ze horen bij de skill
  uit stap 1. Wat al goed zit:

  - **Geen secrets in de repo of de git-geschiedenis.** De hele geschiedenis is
    doorzocht op sleutels van Stripe, Anthropic, Resend, AWS en Supabase
    service_role: niets gevonden. `.env` staat in `.gitignore` en geeft 404
    op de site. Dat is belangrijk, want **de repo is publiek**.
  - **Gebruikersrechten (RLS):** RLS staat aan op alle 13 tabellen. De
    zeven tabellen zonder policies zijn daardoor dicht, en dat is de
    bedoeling. Wachtwoorden hasht Supabase zelf.
  - **XSS:** AI-tekst komt overal via tekstknopen in de pagina. `innerHTML`
    wordt alleen gebruikt voor onze eigen vertaalteksten, en elke pagina heeft
    een meta-CSP.
  - **Stripe-webhook:** controleert de handtekening over de rauwe body en
    schrijft met `upsert`, dus een tweede aflevering van hetzelfde event doet
    geen kwaad.
  - **Race conditions in de Actions:** alle drie de geplande workflows hebben
    een `concurrency`-groep.
  - **Terugdraaien:** GitHub Pages is `git revert` plus `CACHE_NAME` bumpen.
    Komt in het draaiboek voor 22 november (punt 2).

  Wat niet van toepassing is: CORS (we hebben geen eigen API naast Supabase en
  de webhook, die Stripe server-naar-server aanroept) en N+1-queries (de site
  is statisch, één RPC per artikel).

  Wat **wel** openstaat, staat als eigen punt hieronder: 68 (inlogmails),
  69 (alarm bij storing en uitgaven), 70 (back-ups), 71 (packages), 72
  (meldingen van de Supabase-advisor) en 73 (voorbeeldstaten uit bij de
  lancering).

  Bewust **niet** opgepakt: de **security headers**. GitHub Pages laat geen
  eigen headers toe, en `frame-ancestors` (tegen clickjacking) werkt niet in
  een meta-CSP. Dat kan alleen met een proxy zoals Cloudflare ervoor. Het
  risico is klein, want er is geen knop die met één klik iets onherroepelijks
  doet. Daarom staat het pas ná de lancering. Ook bewust zo: de map
  `supabase/` (SQL), de prompts en `data/selectie-archief.jsonl` zijn te lezen
  op brightnews.online. Er staat niets geheims in, en de repo is toch al
  publiek.

- [x] **68. De inlogmails van Supabase: limiet nakijken.** ✅ 2026-11-12: limiet staat op 30 per uur (Maarten), en de mail "wachtwoord opnieuw instellen" kwam aan in de inbox. Nog open en elders belegd: het plan bij Resend (punt 69.2) en de huisstijl van de mails (punt 74).
  *(Maarten, 2026-11-03, gecorrigeerd 2026-11-11)*
  Op 3 november stond hier dat er geen eigen SMTP was en dat Supabase dus
  maar 2 inlogmails per uur stuurt. **Dat klopte niet.** De overdracht (fase
  N, 5 september) was verouderd. In Supabase staat sinds een eerdere datum
  **custom SMTP aan via Strato**: `smtp.strato.com`, poort 465, afzender
  `info@brightnews.online`. **Laten staan.**
  Nog te doen:
  1. **Nagekeken 2026-11-11: de mail-limiet stond nog op 2 per uur**, ook
     met eigen SMTP. Het oorspronkelijke probleem was dus toch echt. Ophogen
     naar 30 per uur (Authentication → Rate Limits → Save changes), en op de
     lanceringsdag eventueel tijdelijk hoger. De overige limieten staan op de
     standaardwaarden; laten staan.
  2. Eén keer een inloglink en een "wachtwoord vergeten" testen met een
     wegwerpadres, en in de spammap kijken.
  3. Overstappen naar Resend is niet nodig. Het kan later, als Strato een
     verzendlimiet blijkt te hebben of mails in de spam belanden. Resend
     verstuurt nu alleen de welkomstreeks (punt 60). Het gratis plan haalt
     100 mails per dag: kijk welk plan er staat vóór de lancering.

- [ ] **69. Een alarm als het nieuws stilvalt, en uitgavenalarmen.**
  *(Maarten, 2026-11-03)* Het nieuws lag van 2 oktober tot vandaag stil
  zonder dat iemand het merkte: het Anthropic-tegoed was op (punt 26). Dat is
  precies "error tracking" en "spend alerts" uit het lijstje.
  1. ✅ **2026-11-12:** de controle bestond al (`backend/controleer-run.js`,
     sinds september) en de drempel staat nu op 24 uur in plaats van 3
     dagen. **De echte oorzaak van oktober:** de controle werkte wél, 55
     runs waren rood, maar GitHub mailt een mislukte geplande run naar het
     account dat de cron-regel het laatst wijzigde (Maarten, 10 augustus),
     en dat mailadres is het studentenadres. **Nog door Maarten:** op
     GitHub → Settings → Notifications → Custom routing de repo
     Brightnews.online naar je Gmail laten gaan, en onder System → Actions
     "Only notify for failed workflows" aan. Zie ook TODO 77.
     ✅ Gedaan door Maarten (2026-11-12): meldingen gaan naar Gmail.
     *Gecorrigeerd 2026-11-12:* Custom routing bestaat alleen voor
     organisaties. Voor deze repo (van een persoonlijk account) gaan
     meldingen naar het "Default notifications email" onder
     github.com/settings/notifications; dat is een accountinstelling, niet
     een instelling van de repo.
     Oorspronkelijke tekst: **Gezondheidscontrole in de nieuws-Action:** een stap aan het eind die
     faalt als er al 24 uur geen nieuw artikel is bijgekomen, of als de
     AI-call een fout over tegoed of rate limit gaf. Een mislukte geplande
     run mailt GitHub naar wie de cron het laatst wijzigde, dus controleer dat
     dat Maarten is. Raakt `.github/` en `backend/`, dus via een PR.
  2. **Uitgavenalarmen:** in console.anthropic.com een melding bij laag
     tegoed naast de auto-reload (punt 26). Bekijk ook het gebruik bij
     Supabase (gratis plan: 5 GB uitgaand verkeer, 50.000 maandelijks
     actieve gebruikers) en bij Resend (punt 68).
  3. **Fouten in de browser:** geen Sentry, want dat is een extern script
     (CSP). Na de lancering eventueel een eigen klein foutlogje naar een
     Supabase-tabel met alleen insert-rechten, zoals bij Feedback.
  4. **Het token van de nieuwsrun verloopt** (2026-11-18, PR #39). Supabase
     start de nieuwsrun met de Vault-secret `github_actions_token`, een
     fine-grained token met een vervaldatum. Is het verlopen, dan geeft GitHub
     stil een 401 en draait alleen nog de reserve-cron van GitHub (traag, soms
     overgeslagen). Op tijd een nieuw token maken en de secret vervangen.
     Nakijken: `select status_code, created from net._http_response order by
     created desc limit 5;` (204 is goed).

- [ ] **70. Back-ups van Supabase: het gratis plan heeft er geen die we
  kunnen terugzetten.** *(Maarten, 2026-11-03)* De volledige artikelteksten
  (`articles_full`, 3.990 rijen) staan **alleen** in Supabase, dus niet in de
  repo. Daarnaast de profielen en Premium-status, promocodes en
  mailvoorkeuren. Gaat er iets mis met een migratie of een verkeerde
  `delete`, dan is het weg. Opties:
  - **Supabase Pro ($25 per maand):** dagelijkse back-ups, 7 dagen terug.
    Daar zit ook de bescherming tegen gelekte wachtwoorden bij (punt 72).
  - **Zelf een dump:** een Action met `pg_dump` naar een privéplek. **Niet**
    in deze repo, want die is publiek en de dump bevat e-mailadressen.
  Advies: Pro nemen vlak vóór de lancering. Dat is de minste moeite, en er
  komen dan echte betalende lezers in de database.
  Daarnaast: er is geen aparte testdatabase. Tests met Stripe-testmodus
  schrijven naar de echte tabel `profiles`. Gebruik daarvoor een
  wegwerpaccount en ruim het daarna op.

- [x] **71. Packages opruimen en bijwerken.** ✅ 2026-11-12: PR #17 gemerged (axios, nodemailer en pdfkit weg, `npm audit fix`; 0 kwetsbaarheden in de pakketten van de Actions). *(Maarten, 2026-11-03)*
  `npm audit` geeft **5 hoge en 1 gemiddelde kwetsbaarheid** (axios,
  form-data, follow-redirects, nodemailer, zod, ws). Die draaien alleen in de
  GitHub Actions, niet in de browser, maar daar staan wel de secrets.
  - **Ongebruikt, kan weg:** `axios`, `nodemailer` en `pdfkit` (nergens
    meer aangeroepen in `backend/`). Daarmee verdwijnen de meeste meldingen
    al. `@mistralai/mistralai` gaat weg samen met de Mistral-sleuf (punt
    26).
  - Daarna `npm audit fix` voor de rest, en de Action één keer handmatig
    draaien als controle. Raakt `package.json` van de pijplijn, dus via een
    PR.

- [x] **72. Meldingen van de Supabase-advisor (2026-11-03).** ✅ 2026-11-12: `advisor-2026-11-11.sql` gedraaid; de advisor meldt de twee triggerfuncties en de `search_path` niet meer. Ook `opruimen-2026-11-11.sql` gedraaid: `pg_cron` staat aan met twee nachtelijke opruimtaken (TODO 75). Wat de advisor nog meldt is bedoeld (`lees_artikel`, `leestegoed`, `meld_af`, `get_full_article`, `redeem_promo_code`) of wacht op Supabase Pro (gelekte wachtwoorden, 72.4).
  *(Maarten, PR met SQL-bestand in `supabase/`)*
  1. `cleanup_profile_after_user_delete()` en `feedback_volumerem()` zijn
     triggerfuncties, maar iedereen kan ze als RPC aanroepen
     (`security definer`, `anon`). `revoke execute … from anon,
     authenticated, public`. De triggers blijven gewoon werken.
  2. `gratis_artikelen_per_maand` heeft geen vaste `search_path`: zet
     `set search_path = public, pg_temp`.
  3. `lees_artikel`, `leestegoed`, `meld_af`, `get_full_article` en
     `redeem_promo_code` zijn wél bedoeld om aan te roepen. Laat ze staan,
     maar loop bij de review van PR #15 na dat het tellen van het tegoed
     tegen dubbelklikken kan: twee tabbladen tegelijk mogen niet zes gratis
     artikelen opleveren. Een unieke sleutel op (lezer, artikel) in
     `gelezen_artikelen` regelt dat.
  4. **Bescherming tegen gelekte wachtwoorden** (controle tegen
     HaveIBeenPwned) staat uit. Dat kan alleen op Pro, zie punt 70.

- [x] **79. Categorie- en themapagina's nog in het oude ontwerp.** ✅ 2026-11-12: v5-schil via `v5Pagina()` in backend/schil.js; themapagina's omgezet met backend/migreer-themas-v5.js. Na de lancering nog: een eigen ontwerp, en een overzichtspagina voor Thema's en Categorieën (de links in de header en footer hebben nog geen adres).
  *(Claude, 2026-11-12)* De artikelpagina's en het archief zijn v5, maar
  `backend/generate-categorieen.js` (30 pagina's, `categories/{taal}/…`) en
  `backend/generate-evergreen.js` (`themas/…`) maken nog pagina's met de oude
  schil en de oude CSS. De v5-artikelen linken onder "Meer goed nieuws" naar
  de categoriepagina van hun categorie (die link houdt die pagina's voor
  Google bereikbaar). In Figma ontbreken de categoriepagina (met de oude
  chips) en het thema-overzicht nog (zie punt 66). Besluit nodig: vóór de
  lancering omzetten (dan eerst ontwerpen), of na de lancering en tot dan
  de oude opmaak laten staan.
  **Besluit (Maarten, 2026-11-12):** vóór de lancering de v5-schil: header,
  footer en CSS van v5, de artikelen als de bestaande v5-kaarten, zonder eigen
  Figma-ontwerp. Gepland op donderdag 19 november. Het eigen ontwerp van de
  categoriepagina en het thema-overzicht volgt na de lancering.

- [ ] **78. Search Console: "Dubbele pagina zonder door de gebruiker
  geselecteerde canonieke versie".** *(Maarten, mail van 2026-11-12)*
  ✅ *2026-11-12:* elke indexeerbare pagina heeft nu één canonical, de rest
  staat op noindex, en de sitemap noemt alleen de indexeerbare adressen. Nog:
  op 20 november de sitemap opnieuw indienen en de melding laten valideren. Eén
  pagina, nieuw sinds deze week. Niet nu repareren: op 18 november krijgen
  alle pagina's nieuwe adressen (de v5-pagina's worden de echte), en dan
  verandert wat dubbel is. Dan elke pagina een eigen `<link rel="canonical">`
  geven, de sitemap alleen de echte adressen laten noemen, en op 20 november
  in Search Console de sitemap opnieuw indienen en de melding laten
  valideren. Ter info uit hetzelfde rapport: 1.180 pagina's geïndexeerd,
  2.870 "gevonden, nog niet geïndexeerd". Dat laatste is normaal voor een
  site die geparkeerd staat achter `binnenkort.html`; het hoort na de
  lancering te dalen.
  **Nog open uit de review van 2026-11-12:** de kaarten op de home, de editie
  en het dagoverzicht linken naar `artikel.html?id=` (noindex), dat met JS
  doorstuurt naar de statische pagina. Google krijgt zo geen interne links
  naar de artikelpagina's, alleen de sitemap en "Meer goed nieuws". Oplossing:
  `generate-articles.js` zet per artikel de slug in `data/news_<taal>.json`,
  en `B.url.artikel` linkt dan meteen naar `/articles/<taal>/<slug>-<id>.html`.
  Het manifest (670 kB) is te zwaar om daarvoor op elke pagina te laden.
  Na de overstap van 20 november oppakken. Wat ook nog openstaat: tijdens de
  parkeerstand zijn het archief en zo-kiezen-we openbaar en staan ze in de
  sitemap. Dat is bewust zo gelaten, omdat de site twee dagen later live gaat.
  En de welkomstmail linkt naar `/`, dus naar het parkeerbericht. Ook dat
  blijft zo tot de lancering.

- [x] **73. Bij de lancering: de voorbeeldstaten uitzetten.** ✅ 2026-11-12: `?staat=`, `?vandaag=` en `?gelezen=` werken alleen nog op localhost (`B.param()` in js/v5/gedeeld.js). `?team=1` en het wachtwoord blijven bij punt 2 (de lanceringsdag).
  *(Maarten, 2026-11-03)* De v5-pagina's tonen nu elke staat via `?staat=`
  (artikel, Bedankt, Contact, Feedback, Afmelden en andere). Live is dat
  verwarrend: `v5-bedankt.html?staat=gelukt` zegt dat Premium aanstaat zonder
  dat iemand betaald heeft. De echte tekst lekt niet, want die komt uit
  `lees_artikel()`, maar het hoort er niet. Bij het koppelen (punt 66) moet
  de echte staat het overnemen, en `?staat=` alleen nog werken op
  `localhost`. Neem `?team=1` en het wachtwoord `happytester` mee in punt 2.

- [ ] **74. Alle mails naar de v5-huisstijl, in de taal van de lezer.**
  ✅ *Gebouwd 2026-11-12 (planning 18 november).* Eén opmaak voor alle mails
  (`backend/mailopmaak.js`): woordmerk als tekst, v5-groen, Figtree met een
  systeemletter als terugval, altijd licht. De welkomstreeks gebruikt hem (al
  per taal; nu ook met een List-Unsubscribe-header en de afmeldlink naar de
  v5-pagina). De vijf Supabase-sjablonen staan in `supabase/templates/`,
  gemaakt door `backend/maak-mailsjablonen.js`, en kiezen hun taal op
  `user_metadata.preferred_lang` (Engels zonder taal). De site houdt
  `preferred_lang` gelijk aan de taal die de lezer kiest (js/v5/schil.js; bij
  een nieuw account de taal van de site). `--zet` maakt eerst een backup,
  `--terug` zet die terug. **Nog door
  Maarten:** ~~de sjablonen in Supabase zetten~~ (✅ 2026-11-12, met
  `--zet`), ~~Stripe-branding~~ ✅. De inloglink is in en en nl ontvangen in
  Gmail en werkt. Nog: één keer op de iPhone bekijken. De sjablonen zijn niet met Go getest
  (geen Go op deze Mac); de structuur wel.
  *(Maarten, 2026-11-11. Pas doen als de rebranding live gaat, maar niet
  vergeten: het hoort bij de lancering.)*
  Aanleiding: de testmail "wachtwoord opnieuw instellen" kwam op 11 november
  goed aan, maar ziet er nog uit als de oude site. Wat eraan moet:
  - **Oude huisstijl:** het oude logo moet eruit (het woord "News" in
    `#32CD32`), de knop is nog het oude felgroen, en de rest volgt v5 nog
    niet. Wordt het v5-groen `#186F49`, de v5-woordmerk en Figtree, met een
    systeemletter als terugval in mailprogramma's.
  - **Twee talen door elkaar:** de tekst staat in het Nederlands en het
    Engels tegelijk. Een Duitse, Franse of Spaanse lezer snapt er weinig van.
    Eén mail in de taal van de lezer. Dat kan in de mailsjablonen van Supabase
    zelf met een voorwaarde op de metadata van de gebruiker
    (`{{ if eq .Data.taal "de" }}…{{ end }}`). Dan moet de taal wel bij het
    aanmaken van het account in `user_metadata` komen (meenemen in TODO 66
    punt 9). Zonder taal: Engels.

  **Alle mails die BrightNews verstuurt, op één rij:**
  1. **Supabase-sjablonen** (Authentication → Emails → Templates; staan
     alleen in het dashboard, niet in de repo): inloglink, account
     bevestigen, wachtwoord opnieuw instellen, e-mailadres wijzigen en
     uitnodigen. Bewaar de nieuwe versies ook in `supabase/templates/`,
     zodat ze niet nog eens alleen in het dashboard staan.
  2. **De welkomstreeks** via Resend (`backend/mailteksten.js` en
     `backend/stuur-mails.js`, punt 60): vijf mails. Zijn ze al per taal?
     Nakijken. Ook de afmeldlink moet naar de v5-pagina Afmelden.
  3. **De mails van Stripe** (bon, proefperiode bijna voorbij, betaling
     mislukt; punt 61): Stripe vertaalt die zelf. Alleen de branding instellen
     in Stripe → Settings → Branding (logo, kleur `#186F49`).
  Afzender overal hetzelfde: `BrightNews`. Na de wijziging elke mail één keer
  echt versturen, in licht en donker in Gmail en op de iPhone.

- [ ] **75. De juridische teksten: er komt geen jurist, dus wij beslissen.**
  *(Maarten, 2026-11-11)* Maarten, Erik en Claude zijn samen de controle.
  De vragen die voor een jurist bedoeld waren, zijn besluiten geworden. De
  meeste zijn al genomen en staan in de teksten; wat nog een keuze van
  Maarten vraagt, staat onder "Nog te beslissen".

  **Rechtgezet op 11 november** (drie rondes, alles in vijf talen):
  - wat de site echt doet: geen "anoniem meten" meer, welke artikelen je las
    en wanneer, de gegevens van Contact, Feedback, promocodes en mails, de
    IP-adressen bij GitHub, Supabase en de foto's van bronnen, en drie
    welkomstmails met afmelden;
  - Stripe als officiële verkoper (merchant of record), ook bij het
    afrekenen; prijzen inclusief btw;
  - de leveranciers: Supabase (Ierland), Stripe, Google, Strato, Resend en
    GitHub;
  - alle [haken] zijn ingevuld en de jurist-opmerkingen zijn weg. De datum
    van de drie documenten staat op 11 november.

  **Besluiten die in de teksten staan** (voorstel van Claude; Maarten en
  Erik bevestigen of veranderen ze):
  1. **Grondslagen** (`v5_pv_s3_p2`, `v5_pv_s3_l1` t/m `l5`): uitvoering van
     de overeenkomst voor inloggen, tegoed en abonnement; gerechtvaardigd
     belang voor de welkomstmails, het beantwoorden van berichten, misbruik
     van promocodes en de logboeken; toestemming voor Google Analytics.
  2. **Bewaartermijnen** (`v5_pv_s5_p`): zie het feitenblad hieronder.
  3. **Doorgifte buiten de EU** (`v5_pv_s4_p2`): Google, Stripe, GitHub,
     Supabase en Resend zijn (onderdeel van) Amerikaanse bedrijven; de tekst
     zegt dat dat gaat via het EU-VS-gegevensprivacykader of de
     standaardcontractbepalingen. ✅ Nagekeken 2026-11-11: Resend staat op
     de lijst van het EU-VS-kader en heeft daarnaast standaardcontract-
     bepalingen in zijn DPA; Supabase gebruikt de standaardcontract-
     bepalingen uit zijn DPA. Google, Stripe en GitHub (Microsoft) vallen
     onder het EU-VS-kader. De tekst klopt dus.
  4. **Rechten en privacy-adres** (`v5_pv_s7_p`): de volledige lijst rechten
     uit de AVG, info@brightnews.online als adres, antwoord binnen een maand.
  5. **Geen uitsluiting van aansprakelijkheid meer** (`v5_av_s2_p`). Een
     algemene uitsluiting tegenover consumenten houdt waarschijnlijk geen
     stand; zonder zo'n zin geldt gewoon de wet. In de plaats: "neem
     belangrijke beslissingen niet alleen op basis van een samenvatting" en
     fouten melden via Feedback.
  6. **Auteursrecht** (`v5_av_s5_p`): de artikelen en foto's blijven van hun
     makers, en een rechthebbende kan via Contact vragen iets weg te halen;
     dat doen we zo snel mogelijk. Het risico zelf blijft (samenvattingen
     van andermans artikelen, foto's van de bron); dit beperkt het.
  7. **Wijzigingen en prijs** (`v5_av_s6_p`, `v5_av_s4_l5`): minstens 30
     dagen vooraf per mail, en opzeggen kan vóór de wijziging ingaat.
  8. **Nieuwe sectie "Overige afspraken"** (`v5_av_s7`, `l1` t/m `l5`):
     minimumleeftijd 16 (de site controleert dat niet), wanneer we een
     account mogen afsluiten (na een waarschuwing, met terugbetaling van
     het ongebruikte deel), de Nederlandse tekst is leidend, Nederlands
     recht met behoud van het consumentenrecht van het eigen EU-land, en
     contact via info@brightnews.online.
  9. **Herroepingsrecht** (`v5_rf_s3_p`): uitgelegd zonder "digitale
     diensten" of "digitale inhoud" te noemen: je ziet bij het afrekenen af
     van de 14 dagen, maar merkt daar niets van door de gratis proefperiode
     en de 14 dagen geld terug na de eerste betaling.
  10. **AI-verordening (art. 50):** elk artikel zegt "AI-samengevat" en de
      footer ook. Dat vinden we genoeg; er verandert niets.

  **Feitenblad: wat we bewaren, waar en hoe lang.** De kolom "Nu" zegt wat
  er echt gebeurt; waar die afwijkt van de tekst, is er werk (Maarten, met
  Claude). Nagekeken in de live database op 2026-11-11.

  | Gegeven | Waar | De tekst belooft | Nu |
  |---|---|---|---|
  | Account: e-mailadres, inlogmanier, inlogtijden | Supabase Auth (Ierland) | zolang het account bestaat; na een verzoek binnen 30 dagen gewist | verwijderen gaat met de hand in het Supabase-dashboard |
  | Plan en status (`profiles`) | Supabase | idem | gaat mee met het account |
  | Gelezen artikelen (`gelezen_artikelen`, PR #15) | Supabase | idem | `on delete cascade`: gaat mee |
  | Mails (`mail_log`, `mail_voorkeuren`) | Supabase | idem | `on delete cascade`: gaat mee |
  | Gebruikte promocodes (`promo_redemptions`) | Supabase | idem | `on delete cascade`: gaat mee |
  | Mislukte promocodepogingen (`promo_attempts`) | Supabase | "alleen het tijdstip, hooguit een dag" | dagelijkse opruiming met `pg_cron` in `supabase/opruimen-2026-11-11.sql` (PR #17); **nog draaien** |
  | Feedback (`feedback`) | Supabase | hooguit twee jaar | idem, alles ouder dan twee jaar; **nog draaien**. Een e-mailadres dat iemand zelf invulde, hangt niet aan het account en blijft dus ook na verwijderen staan, tot die twee jaar om zijn |
  | Contactberichten | nog niet gekoppeld | hooguit twee jaar | **bij het koppelen (TODO 66 punt 13) de tabel toevoegen aan dezelfde opruiming** |
  | IP-adressen in logboeken | GitHub, Supabase | (geen termijn genoemd) | termijn van de leverancier |
  | Google Analytics | Google | hooguit 14 maanden per bezoek | ✅ nagekeken 2026-11-11: gebeurtenisgegevens 2 maanden, gebruikersgegevens 14 maanden, Google-signalen uit, gegevens delen helemaal uit |
  | Betaalgegevens | Stripe | zo lang als de wet van een verkoper vraagt | regelt Stripe |
  | Mailadres bij het versturen | Strato, Resend | (geen termijn genoemd) | termijn van de leverancier |

  **Werkwijze bij een verzoek om je account te verwijderen** (de tekst
  belooft binnen 30 dagen): heeft de lezer Premium, eerst opzeggen in
  Stripe. Daarna in Supabase → Authentication → Users de gebruiker
  verwijderen. Alles in het feitenblad met "gaat mee" verdwijnt dan vanzelf.
  Antwoord de lezer dat het gedaan is.

  **Nog te beslissen of na te kijken (Maarten):**
  1. ✅ **Jaarabonnement (Shine): optie a gekozen** (Maarten, 2026-11-11).
     Shine verlengt nog steeds per jaar, maar is na de eerste verlenging op
     elk moment opzegbaar: Premium loopt tot het einde van de lopende maand
     en de lezer krijgt de volle maanden daarna terug (voorbeeld in de
     tekst: opzeggen in de vijfde maand van het tweede jaar = 7/12 van
     €24,95 = €14,55). Zo voldoet het aan art. 6:236 onder j BW. Aangepast
     in vijf talen: `v5_av_s4_l3`, `v5_av_s4_l4`, `v5_rf_kort3`,
     `v5_rf_s5_p`, `v5_abo_shine_noot` en `v5_abo_faq2_a`.
     **Werkwijze (Maarten), nodig vanaf de eerste verlenging (december
     2027):** zegt iemand Shine op na een verlenging, dan in het
     Stripe-dashboard het abonnement laten stoppen op de laatste dag van de
     lopende maand ("Opzeggen" → "Op een aangepaste datum") en het
     ongebruikte deel van de laatste factuur terugbetalen ("Terugbetalen" →
     gedeeltelijk bedrag), binnen een paar werkdagen. Het klantportaal van
     Stripe toont na het opzeggen eerst nog het einde van het jáár; stuur de
     lezer daarom na het aanpassen een korte mail met de echte einddatum en
     het bedrag dat terugkomt. **Maarten, vóór december 2027 (PR met
     review-agent):** de Stripe-webhook laat een mail naar info@brightnews.online
     sturen zodra een Shine-abonnement dat al eens verlengd is, wordt
     opgezegd, zodat niemand het mist.
  2. ✅ **De prijzen in Stripe staan op inclusief btw** (nagekeken door
     Maarten, 2026-11-11). Oorspronkelijke vraag: de teksten zeggen "inclusief
     btw". Bij beide prijzen staat "Belasting in prijs opnemen" nu op
     "Automatisch". Dan volgt Stripe de standaardinstelling van het account;
     staat die ook op automatisch, dan kiest Stripe zelf op basis van de
     munt, en bij euro is dat inclusief. **Voorstel:** zet het bij Glow en
     Shine expliciet op "Ja" (inclusief), zodat het niet afhangt van een
     andere instelling. Weigert Stripe dat bij een bestaande prijs, laat het
     dan staan en controleer het zo: open beide Payment Links in een
     privévenster, kies bij het adres Duitsland en daarna Frankrijk, en kijk
     of het bedrag na de proefperiode €2,95 en €24,95 blijft. Blijft het
     gelijk, dan klopt "inclusief btw". Maak geen nieuwe Payment Links: dan
     staat Managed Payments niet meer vanzelf aan (TODO 58).
  3. ✅ **Het vinkje voor het herroepingsrecht blijft** (Maarten,
     2026-11-11). `v5_abo_toestemming` en `v5_rf_s3_p` blijven zoals ze zijn.
  4. ✅ **De welkomstreeks: de lezer hoort het bij het aanmaken** (Maarten,
     2026-11-11). Op `v5-inloggen.html?tab=account` staat achter de
     akkoordzin: "Je krijgt drie welkomstmails. Afmelden kan met één klik
     onder elke mail." (`v5_in_welkomstmails`, vijf talen). Geldt alleen
     voor Account maken, niet voor inloggen.
     **Aangevuld 2026-11-11 (besluit Maarten):** mail 3 legt Premium uit en
     is dus reclame. Voor reclame per mail moet de lezer bij het aanmelden
     meteen nee kunnen zeggen (Telecommunicatiewet art. 11.7). Daarom staat
     er nu een vinkje "Stuur me geen welkomstmails" (`v5_in_geen_mails`,
     standaard uit, `name="geen_welkomstmails"`), en de zin is "Zonder vinkje
     krijg je drie welkomstmails. Afmelden kan ook later, met één klik onder
     elke mail." **Bij het koppelen (TODO 66 punt 9):** staat het vinkje
     aan, zet dan direct na het aanmaken `mail_voorkeuren.afgemeld = true`
     voor die lezer (of geef het mee in `user_metadata` en laat
     `stuur-mails.js` dat lezen). Het ontwerp in Figma heeft het vinkje en
     de zin nog niet.

  **De proefperiode begint bij Stripe bij het afrekenen**, niet als Premium
  aanstaat. De teksten op Bedankt passen daar sinds 11 november bij; er is
  niets meer te beslissen.

  **Zelf je account verwijderen bestaat nog niet.** De teksten zeggen nu
  "vraag het via Contact" of per mail. Wordt die functie gebouwd (TODO 66
  punt 10), pas dan `v5_pv_kort4`, `v5_pv_s7_p` en `v5_av_s3_p` aan.

- [ ] **76. Resend: de API-sleutel kleiner maken en het account op een blijvend adres.**
  *(Maarten, 2026-11-12)* Resend blijft nodig: het verstuurt de drie
  welkomstmails (`welkomstreeks.yml`, secret `RESEND_API_KEY`). Het gratis
  plan is genoeg (100 per dag ≈ 33 aanmeldingen; een mail die op de limiet
  stuit, wordt de volgende dag opnieuw geprobeerd). Twee dingen wel:
  1. **De sleutel "Brightnews" heeft Full access** (alle domeinen, ook
     instellingen wijzigen). Maak een nieuwe sleutel met **Sending access**,
     alleen voor `brightnews.online`, zet die als `RESEND_API_KEY` in GitHub
     (Settings → Secrets and variables → Actions → potloodje), draai
     `welkomstreeks.yml` één keer handmatig, en verwijder daarna de oude
     sleutel in Resend.
  2. **Het account staat op een studentenadres** (team "pxl", factuuradres
     en land UK). Verloopt dat adres na je studie, dan kom je er niet meer
     in. Voeg info@brightnews.online of een eigen adres toe onder Settings →
     Team en zet het factuuradres goed.

- [ ] **82. Ná de lancering: een zoekfunctie.** *(Maarten, 2026-11-12, uit
  de UX-review)* Er staan 4.000+ artikelen op de site, maar wie "dat verhaal
  over die bever" zoekt, kan alleen per datum bladeren. Eenvoudigste vorm: een
  zoekveld dat zoekt in de titels uit `articles/manifest.json` (al per taal
  aanwezig, geen server nodig), met de resultaten als koppenlijst. Eerst met
  een paar lezers testen of ze er echt om vragen, en waar ze het verwachten
  (in de header of op Archief).

- [ ] **77. Ná de lancering: welke accounts hangen nog aan het studentenadres?**
  *(Maarten, 2026-11-12)* Resend staat op 12401091@student.pxl.be (punt
  76). Loop alle diensten van BrightNews na en zet ze op een blijvend adres
  (info@brightnews.online of een eigen adres), zodat je er na je studie nog
  in kunt: GitHub, Supabase, Stripe, Anthropic, Resend, Google (Analytics,
  Search Console), Figma, Strato, en de sociale kanalen. Kijk per dienst
  ook naar het factuuradres en wie er nog meer toegang heeft.

- [x] **1. De twee open pull requests vlottrekken.** ✅ 2026-09-16 (Fable-review): #5 gemerged + og:image-absoluutfix erachteraan; #1 lokaal gemerged (bronwerk integraal overgenomen, sw-conflict → v23) en pagina's geregenereerd. Oorspronkelijke tekst: Allebei hebben ze
  merge-conflicten (`mergeable=CONFLICTING`) en lopen achter op master:
  [#1](https://github.com/MaartenDeKlerkPXL/Brightnews.online/pull/1)
  (cookiebanner, herroepingsvinkje, nav-bug, Stripe Climate) staat 42 commits
  achter en raakt 770 bestanden;
  [#5](https://github.com/MaartenDeKlerkPXL/Brightnews.online/pull/5)
  (reservefoto's per categorie) staat 15 commits achter en raakt er 30.
  Keuze per PR: opnieuw opbouwen op de huidige master, of de conflicten
  uitvechten. Begin bij #5 — die is klein, en hoe langer hij blijft staan hoe
  erger het conflict wordt. *(Maarten)*

- [ ] **2. Parkeer-gate verwijderen bij livegang.** ✅ *Klaargezet op
  2026-11-18 als concept-PR #43 (branch `maarten/lancering`):* alle zes stappen
  hieronder, met `binnenkort.html` als doorstuurpagina naar `/`. Zondag 22
  november op het sein van Maarten mergen, live nakijken en in Search Console
  indexering aanvragen voor `/`. Terugdraaien: `git revert -m 1` van de merge.
  Opnieuw nagelopen op
  2026-09-20, met regelnummers erbij. Het zijn zes ingrepen, niet drie.

  **In `index.html` — drie blokken weg:**
  1. regel 2: de klasse `geparkeerd` op `<html>`;
  2. regels 18–99: het commentaar, het gate-script en het style-blok in de
     `<head>`;
  3. regels 133–149: de `<div id="parkeerbericht">` bovenaan de `<body>`.

  **Op drie andere plekken:**
  4. `sw.js`: **`CACHE_NAME` bumpen.** `index.html` staat in de precache-lijst.
     HTML is network-first, dus online ziet iedereen direct de echte site, maar
     de offline-terugval blijft anders het parkeerbericht — een terugkerende
     bezoeker zonder verbinding krijgt dan "Binnenkort" te zien terwijl de site
     live is.
  5. `marketing.html` regel 125: een ingelogde gebruiker die géén teamlid is
     wordt naar `/binnenkort.html` gestuurd. Na de lancering is dat een
     doodlopende pagina; dat moet `/` worden.
  6. `binnenkort.html` zelf: **beslissen wat ermee gebeurt.** Hij staat op
     `noindex` en niet in de sitemap, dus Google heeft hem niet — maar wij
     hebben hem maandenlang rondgestuurd, dus er zijn bookmarks. Mijn voorstel:
     het bestand laten staan en er een doorverwijzing naar `/` van maken, zodat
     zo'n bookmark niet op een verouderd "Binnenkort" uitkomt. De teamlogin
     (naam + wachtwoord `happytester`) kan daarbij weg.

  **Daarna, niet vergeten:** de homepage wordt op dat moment een compleet
  andere pagina dan wat Google nu geïndexeerd heeft (nu staat het
  parkeerbericht in de index). In Search Console opnieuw laten indexeren
  aanvragen voor `/`.

  Vergeten = bezoekers blijven het binnenkort-bericht zien terwijl de site live
  is. Zet dit bovenaan de lanceerchecklist. Punt 1 tot en met 5 kan ik doen
  zodra jullie het sein geven; punt 6 is een keuze die jullie maken en de
  Search Console is voor Maarten. *(Maarten + Erik beslissen, ik voer uit)*

- [x] **3. Misser-artikelen: opgeruimd, en de sluis dichtgezet (2026-09-28).**
  De tien gedocumenteerde missers staan sinds 2026-09-10 uitgewerkt in
  `backend/selectie-prompt-analyse.md` (bijlage), met per artikel de reden.
  Twee dingen zijn nu gebeurd.

  **1. Een voorfilter op de bron-URL, vóór de AI-call.** De bijlage stelde het
  voor bij de tiende misser ("15% korting op Athleta", met `promo-code`
  letterlijk in de bron-URL): herken koopjes aan het adres in plaats van te
  hopen dat het model ze onderweg wegstreept. Staat nu in
  `backend/processor.js` als `isKoopjesUrl()`, direct achter de
  `!item.link`-check — nog vóór het ophalen van de tekst en vóór de
  sentimentfilter, dus het scheelt ook een betaalde call. De teller
  `koopjeGeweigerd` komt mee in `data/last_run.json`.

  Het onderscheid dat de functie maakt is de hele truc, en daarom staat het
  hier: losse woorden als *deal*, *sale* en *discount* tellen **alleen als heel
  padstuk** (`/deals/…`), want anders sneuvelt een kop als "a big deal for
  turtles" of "whale sale ban lifted in Iceland". Samengestelde termen
  (*promo-code*, *black-friday*) mogen overal in de URL staan. *Korting* zelf is
  bewust géén afwijsreden: "NHS looft dagelijkse wandelaars met kortingen"
  staat gewoon in het archief en is een echt BrightNews-verhaal. Nagemeten op
  23 gevallen, waarvan elf die er juist dóór moesten.

  **2. De missers zelf uit Google gehaald.** Het archief nagelopen met diezelfde
  functie leverde **vijf** artikelen op, niet één: naast Athleta ook een
  Patagonia-korting, korting op reisspullen bij Away, en twee keer dezelfde
  verkooptrucs-listicle van `addicted2success.com/sales/`. Ze staan alle vijf
  in vijf talen — 25 pagina's. Geen ervan stond nog op de homepage, maar
  **alle 25 stonden wel in `sitemap.xml`**, en dat is precies wat Google leest
  bij de aanmelding voor Publisher Center (punt 54).

  Verwijderen mag niet (CLAUDE.md: geindexeerde URL's mogen niet sterven), dus
  ze krijgen `noindex, follow` en vallen uit de sitemap. De lijst staat in
  `data/uitgesloten-artikelen.json` met per artikel de reden;
  `backend/verberg-uitgesloten.js` zet de meta erop (idempotent) en
  `backend/generate-sitemap.js` slaat ze over. Sitemap: 3208 → 3183 URL's.

  **Review door Erik, 2026-09-28 — twee fouten die ik zelf niet zag:**

  1. `verberg-uitgesloten.js` testte op een *willekeurige* robots-meta.
     PR #11 (punt 51) gaf het artikelsjabloon zelf een robots-regel met
     `max-image-preview`, dus na die merge zag mijn script die staan en sloeg
     hij de noindex over. **Twee PR's die los van elkaar gebouwd zijn en
     elkaar pas bij de merge in de weg lopen.** Nu wordt specifiek op
     `noindex` getest; twee robots-meta's naast elkaar zijn geldig en Google
     combineert ze.
  2. `generate-articles.js` hergenereert 2×/dag en haalde de noindex er
     stilletjes weer af. Die honoreert nu de uitsluitlijst zelf. Ik was
     ervan uitgegaan dat de vijf missers allemaal gearchiveerd waren — dat
     was toevallig zo, maar het is geen garantie.

  Erik liet daarnaast de **nieuwssitemap** de lijst honoreren: een artikel met
  noindex dat tegelijk bij Google News wordt aangemeld is een tegenstrijdig
  signaal.

  **Nagetrokken 2026-09-28:** 25 pagina's op noindex, 0 zonder; 0 uitgesloten
  artikelen in `sitemap.xml` én `news-sitemap.xml`; `generate-articles.js`
  opnieuw gedraaid en de noindex bleef staan.

  **Wat bewust niet is gebeurd:** een nieuw uitsluitingslabel in
  `backend/selectie-prompt.md`. De afwijslijst noemt kortingsacties al
  (regel 52), en een nieuw label verandert de prompt-hash — dan krijgt élk
  eerder afgewezen item een herkansing, voor een categorie die de voorfilter
  nu al tegenhoudt vóórdat het model hem ziet. *(Erik: kijk hier overheen als
  je het anders ziet; de rest van de promptbijstelling uit de bijlage blijft
  jouw punt.)*
- [x] **4. Lemon Squeezy: alleen nog buiten de repo.** ✅ 2026-09-20 — winkel
  gesloten en Eriks Supabase-token ingetrokken, in die volgorde. Betalingen lopen sinds
  2026-09-05 volledig via **Stripe Managed Payments**; Lemon Squeezy wordt
  nergens meer gebruikt. In de code staat alleen nog dood materiaal: een paar
  toelichtende regels, de ongebruikte klassenaam `btn-lemon-checkout` op twee
  knoppen (zonder opmaak) en `LemonSqueezy` als globale variabele in
  `eslint.config.js` (nergens aangeroepen). Opruimen mag, maar heeft geen haast.

  Het dode materiaal in de code (`btn-lemon-checkout` op twee knoppen,
  `LemonSqueezy` in `eslint.config.js`) staat er nog en mag bij gelegenheid
  weg — dat is opruimwerk zonder haast.

## Techniek en onderhoud

- [ ] **89. Beveiligingsronde vóór de lancering, met de "Pre-Launch Security
  Toolkit".** *(Maarten en Erik. Alleen bekeken op 2026-12-06, nog niets
  uitgevoerd.)* **Dit is de pdf waar stap 1 van punt 67 op wachtte**; dit
  punt is de uitwerking ervan. Niet in de repo zetten: die is openbaar en
  de pdf is van iemand anders. Lokaal bewaren en meegeven aan de sessie die
  de skill bouwt. Een PDF van 67 pagina's met 27 checks, elk met een
  Claude-prompt en een zelftest van twee minuten, voor apps die met AI
  gebouwd zijn. Hieronder per check wat voor BrightNews geldt. Wij zijn een
  statische site op GitHub Pages, met Supabase, Stripe, Resend en de
  pipeline in GitHub Actions.

  **Al in orde (nagekeken op 2026-12-06):**
  - 23 *Blootgestelde bestanden:* `/.env`, `/.git/config` en
    `/backend/.env` geven op de live site allemaal 404.
  - 24 *Git-geschiedenis:* alleen `.env.example` is ooit gecommit, en
    `sk-ant-` komt op geen enkele branch voor.
  - 21/22 *Packages:* opgeruimd en bijgewerkt in punt 71.
  - 03 *Database:* RLS geregeld (`supabase/hardening-2026-09-03.sql`) en
    de advisor-meldingen weggewerkt (punt 72).
  - 05/17 *Wachtwoorden en resetlinks:* doet Supabase Auth.
  - 10/20 *Parameterized queries en debugmodus:* niet van toepassing, want
    we gebruiken supabase-js en hebben geen eigen server.
  - B1 *AI-functies:* de AI draait alleen in Actions, er is geen open
    AI-endpoint dat iemand kan leegtrekken.

  **Wel van toepassing, in volgorde van belang:**
  1. **B4 Accounts op slot (CRITICAL).** Tweestapsverificatie op GitHub,
     Supabase, Stripe, Anthropic, Resend, Strato (domein + mail) en Google.
     De storing van vandaag (ongeldige Anthropic-sleutel, PR #76) laat zien
     hoe afhankelijk alles van die accounts is. *Maarten en Erik, elk voor
     de eigen accounts.*
  2. **19 Prijzen en betalingen (CRITICAL).** Controleren dat premium
     alleen via de `stripe-webhook` wordt vrijgegeven (handtekening
     gecontroleerd) en niet via de succespagina, en dat de prijs nooit uit
     de browser komt. Hoort bij punt 31. *Erik.*
  3. **12 Rate limiting op de nieuwsbrief-aanmelding (HIGH).** Zonder limiet
     kan een bot willekeurige adressen aanmelden, en dan stuurt Resend
     bevestigingsmails naar mensen die niets vroegen. Dat kost
     domeinreputatie. Meenemen in PR #74. *Erik.*
  4. **07 XSS (HIGH).** De artikelen komen uit externe feeds via AI. Nagaan
     of `backend/generate-articles.js` alle tekst escapet, en de
     `innerHTML`-plekken in `js/v5/gedeeld.js`, `js/v5/schil.js` en
     `js/v5/dagoverzicht.js` nalopen. Extra belangrijk omdat Supabase de
     sessie in localStorage bewaart: een XSS-lek kan die sessie stelen.
     *Maarten (front-end) en Erik (generator).*
  5. **09 Adminroutes (CRITICAL als het misgaat).** De cockpit
     (`marketing.html`) en de teampoort (`/?team=1`) zijn client-side.
     Prima zolang er alleen openbare repo-data achter zit. Nagaan dat de
     cockpit niets uit Supabase leest of schrijft wat niet via RLS
     afgeschermd is.
  6. **B5 Uitgavenlimieten (HIGH, staat al als punt 69.2).** Een maximum bij Anthropic (zie punt
     26), de spend cap bij Supabase aan, en een alarm bij Resend.
  7. **B7 E-maildomein (MEDIUM).** DMARC staat al op `p=reject`, maar
     zonder `rua=`-adres, dus we zien nooit wie er namens ons probeert te
     mailen. Een rapportadres toevoegen. Belangrijk vóór de outreach van
     punt 87.
  8. **14 Security headers (MEDIUM).** GitHub Pages kan geen headers
     zetten. De meta-CSP dekt veel, maar HSTS en `frame-ancestors`
     (clickjacking) werken niet via een meta-tag. Dat kan alleen met een
     proxy zoals Cloudflare ervoor. Bewust afwegen, niet per se doen.
  9. **04 HTTPS.** Nagaan of "Enforce HTTPS" in de GitHub Pages-instellingen
     aanstaat.

  **Werkwijze:** eerst prompt 00 uit de PDF (een kaart van de app) laten
  draaien, dan de punten hierboven, op een branch en met een PR aan de
  ander. Eindigen met check 26 (volledige review) en 27 (de beschermingen
  testen). De PDF zegt het zelf: AI-reviews missen dingen. Met betalingen
  erbij is een menselijke blik op 2 en 3 geen luxe.

  **Klaar als:** 1 t/m 7 afgevinkt of bewust afgewezen zijn, met datum.

- [x] **11. Referral-systeem is nooit afgemaakt.** ✅ 2026-09-26 nagekeken in
  Supabase: `add_premium_reward` bestaat inderdaad níet (het public-schema
  kent alleen `cleanup_profile_after_user_delete`, `delete_user_immediately`,
  `get_full_article` en `redeem_promo_code`). De code roept hem ook nergens
  aan — `processReferralReward` logt alleen en verwijst naar dit punt. Er is
  dus geen kapotte aanroep; het TODO-commentaar in `js/main.js` klopt. Bouwen
  (RPC met security definer + audit-trail) pas als het referral-systeem
  prioriteit krijgt.

- [x] **14. Taalkiezer op mobiel.** ✅ 2026-09-20 — de knop toont onder 768px
  de ISO-code ("NL") in plaats van de volle taalnaam: 116px → 57px. De naam
  blijft als weggeclipte tekst staan voor schermlezers. Onderweg bleek dit
  onderdeel van een groter probleem: de hamburgerknop begon op een scherm van
  360px pas op 376px en stond dus volledig buiten beeld — op alle tien de
  pagina's én de artikelpagina's was het menu op een telefoon niet te openen.
  Ook de `margin-right: 3rem` van de hamburger en het niet-krimpende logo zijn
  aangepakt, en de homepagina bleek op mobiel 825px breed in plaats van 360px
  (flex-kolom + `width: auto` = max-content). Alles nagemeten op 320/375/414/
  768px. *(Maarten)*

- [ ] **26. Anthropic: auto-reload aanzetten en key-eigendom beslissen.**

  > 🚨 **STORING SINDS 2026-10-03 — het tegoed is opnieuw op.** Ontdekt op
  > 2026-10-14, na elf dagen. Elke nieuws-run faalt: `aiCalls 0`,
  > `geaccepteerd 0`, en het nieuwste artikel op de site is van **2 oktober**.
  > De nachtelijke beoordeling faalt elke nacht met *"Your credit balance is
  > too low"*, en de postfabriek schrijft geen nieuwe concepten meer. Dat is
  > precies de storing van 10–13 september, maar dan vier keer zo lang.
  >
  > **Het alarm werkte wél** (alle runs staan rood), maar GitHub mailt een
  > mislukte geplande workflow alleen naar wie de planning het laatst wijzigde,
  > en niemand zag het. Een rood kruisje dat niemand ziet is geen alarm.
  >
  > **Snelste herstel:** wie bij de console kan waar de sleutel aan hangt,
  > laadt tegoed bij en zet auto-reload aan; daarna de nieuws-Action handmatig
  > draaien. De sleutel staat op Eriks account. Alternatief zonder Erik: Maarten
  > maakt een eigen organisatie in `console.anthropic.com`, zet er een
  > betaalmethode met auto-reload op, maakt een nieuwe sleutel en zet die als
  > GitHub-secret `ANTHROPIC_API_KEY`. Daarmee is meteen onderdeel (b) van dit
  > punt beslist.
  De storing van 10–13 september was een lege kredietbalans; de key blijkt op
  Eriks account te staan (Maartens console heeft geen organisatie). Erik:
  (a) zet auto-reload aan in console.anthropic.com → Billing, en (b) beslis
  samen: key migreren naar een account van Maarten (zoals bij Stripe) of
  bewust bij Erik laten en de break-even-som aanpassen. *(Erik + Maarten)*

- [x] **27. Stripe Climate verifiëren vóór lancering.** ✅ 2026-09-20 —
  Maarten heeft in het Stripe-dashboard bevestigd dat Climate aanstaat met een
  ingesteld percentage. De claim op de over-ons-pagina (PR #1), dat een vast
  deel van elk abonnement naar CO₂-verwijdering gaat, is dus waar en mag blijven
  staan bij de lancering.

- [x] **28. De voorraad reservefoto's.** ✅ 2026-09-20 — zestien foto's
  toegevoegd van Pexels: zeven bij Science, vier bij Lifestyle, vijf bij
  Environment. `RESERVE_PER_CATEGORIE` in `index.js` mee opgehoogd naar 11, 8
  en 10.

  Nagemeten in de browser op alle 150 kaarten: **28 reservefoto's in gebruik,
  alle 28 uit de eigen categorie, geen enkele dubbel.** Daarvoor werden er acht
  uit een andere categorie geleend.

  Bij de keuze is op onderwerp gelet, niet alleen op aantal: Science bestond
  uit vier laboratoriumbeelden en heeft er nu sterrenkunde, ruimtevaart,
  veldwerk en onderwijs bij; Environment bestond uit symbolen en heeft er nu
  echte natuur bij; Lifestyle was vooral eten en fitness en heeft er nu mensen
  bij.

  De bewaking staat er sinds dezelfde dag: `backend/controleer-reservefotos.js`
  draait elke nacht mee (stap 7 van `backend/nachtelijke-beoordeling-prompt.md`)
  en meldt alleen iets als er iets verandert. Logboek:
  `backend/reservefotos-log.md`.

  Later die dag kwam `lifestyle-9.jpg` erbij: de gelicentieerde Adobe-foto
  (id `1986278256`) die Maarten zelf downloadde. Lifestyle staat daarmee op 9
  en het totaal op 43 reservefoto's bij 26 nodig.

- [x] **29. Pull request #6 wacht op Erik.** ✅ 2026-09-26 — gereviewd en
  gemerged. Bij de review bleek de nieuwe stapnaam ("🚨 Controle: …") het
  complete workflow-YAML ongeldig te maken (dubbele punt in een ongequote
  scalar — GitHub weigerde zelfs de handmatige trigger); naam gequote in
  `16bcac9`. Alarm-scenario's lokaal nagespeeld (tegoed-op-signatuur,
  feeds-kapot, rustige dag) en de eerste echte run draaide de controle groen
  mee. Oorspronkelijke tekst hieronder.

  Het alarm dat een nieuwsrun laat
  falen als hij stilletjes niets oplevert
  ([#6](https://github.com/MaartenDeKlerkPXL/Brightnews.online/pull/6)) staat
  open sinds 2026-09-16 en is nog niet bekeken. Het is het enige werk van onze
  kant waar niets mee gebeurd is. Zonder dit alarm herhaalt de storing van
  10–13 september zich geruisloos: de Action meldde toen "success" terwijl er
  drie dagen niets gepubliceerd werd, dus er ging ook geen mail uit.
  `backend/controleer-run.js` slaat alleen aan bij nul kandidaten, bij tekst
  zonder AI-aanroepen, of als het nieuwste artikel ouder is dan drie dagen — op
  rustige dagen blijft hij stil. Getest op zes scenario's, inclusief de echte
  cijfers van 13 september.

  **Waarom het acht dagen stilstond, nagekeken op 2026-09-24: er was nooit een
  reviewer aangevraagd.** `CLAUDE.md` schrijft voor dat nieuw werk voor de
  ander een PR *met review-verzoek* krijgt, en dat is hier niet gebeurd — bij
  #7 evenmin. Zonder dat verzoek stuurt GitHub geen mail, dus Erik kón het niet
  weten. Dit was dus niet "Erik reageert niet", maar "Erik is nooit gevraagd".
  Beide PR's hebben nu een review-verzoek aan `erikdeklerk-rehab`, en de
  sessiestart-checklist in `CLAUDE.md` is aangescherpt zodat dit niet opnieuw
  gebeurt. *(Erik: reviewen en mergen)*

- [ ] **30. De marketing-agent: nog twee onderdelen open.** *(Maarten)*

  **Bijgewerkt 2026-09-20.** Drie van de vier onderdelen uit
  `MARKETING-PLAN.md` draaiden al mee; sindsdien zijn ook de twee laatste
  stappen gezet die nu konden:

  | Onderdeel uit het plan | Staat er? |
  |---|---|
  | 1. Input: `data/marketing-feed.json` per taal | ✅ draait elke run mee |
  | 2. Generatie per taal en kanaal, itereerbare prompt | ✅ `backend/generate-posts.js` + `backend/marketing-prompt.md` |
  | 3. Draft-first met goedkeuring door een mens | ✅ de cockpit op `marketing.html` |
  | 4. Meetlus: bereik, kliks, registraties naast elkaar | ✅ live sinds 2026-09-26 (PR #7 gemerged; Search Console levert al cijfers) |

  Maarten heeft `GOOGLE_SERVICE_ACCOUNT` en `GA4_PROPERTY_ID` als GitHub-secret
  gezet en het serviceaccount toegang gegeven in GA4 én Search Console. De
  cockpit is gevoed (punt 24). PR #7 is op 2026-09-26 gemerged; de bewijsrun
  schreef meteen echte Search Console-cijfers in het W39-rapport.

  **De GA4-klik is gedaan (Maarten, 2026-09-27).** De Google Analytics Data
  API stond niet aan in het Google Cloud-project (`brightnews-meetlus`) —
  vandaar de 403, terwijl de Search Console-kant wél meteen cijfers gaf.
  Status staat nu op Enabled.

  **Bewijs volgt pas bij W40.** `backend/generate-rapport.js` is idempotent per
  ISO-week: bestaat het rapport van die week al, dan slaat de run hem over.
  W39 wordt dus niet alsnog bijgewerkt. De eerste run van maandag 28 september
  schrijft W40, en daar horen de GA4-regels in te staan. **Blijven ze leeg, dan
  is dit punt niet af** — kijk dan of het projectnummer uit de oude tekst
  (`498462657230`) wel bij `brightnews-meetlus` hoort en niet bij een tweede
  project.

  **Wat er nog open staat, allebei bewust later:**
  1. **Beslissen over directe koppelingen** (Meta, LinkedIn, Buffer). Het plan
     zegt: pas later, en ook dan met goedkeuring per post. Nu plaats je zelf.
     **Uitgezocht op 2026-09-26 en verhuisd naar punt 45**, inclusief wat elk
     kanaal precies vraagt, wat het kost en waarom het nu nog niet kan.
  2. **Twee weken vóór de lancering vers ingeregeld**, zoals in het plan staat
     — op echte content, niet op de concepten van nu.

  Zolang de site geparkeerd staat heeft plaatsen weinig zin: een bezoeker
  komt dan op één artikel en kan verder nergens heen.

- [x] **43. De privacyregel over feedback nalezen.** ✅ 2026-11-12: de v5-tekst (`v5_pv_s2_p4`) noemt nu wat `artikel_feedback` echt bewaart (keuze, toelichting, artikel, taal, e-mail); het oude formulier met toestel bestaat niet meer. *(Erik)* Op 2026-09-24
  is er een bullet bijgekomen onder "Jouw Privacy" op `Privacy.html`, in vijf
  talen (`privacy_list_feedback`). Hij beschrijft wat het feedbackformulier
  bewaart: de antwoorden, de toelichting, een zelf ingevuld e-mailadres, plus
  taal, herkomstpagina en soort toestel — en dat er géén IP-adres of
  browsergegevens bij ons worden bewaard.

  **Die tekst is door mij geschreven en door Maarten geaccordeerd, maar niet
  juridisch getoetst. Erik: lees na en corrigeer wat niet klopt.** Eén punt om
  scherp naar te kijken: "een IP-adres bewaren we niet" slaat op ónze tabel —
  Supabase ziet op infrastructuurniveau uiteraard wel verkeer. Als dat
  preciezer moet, is dat jouw terrein. De tabel zelf staat sinds 2026-09-24 in
  Supabase met alleen een insert-policy.

- [ ] **45. De marketing-agent koppelen aan Instagram, Facebook en LinkedIn.**
  *(Onderzocht 2026-09-25/26. **Geblokkeerd — Maarten eerst, dan Erik.**)*

  De agent zelf is af: de feed draait, de postfabriek schrijft elke nacht
  concepten in vijf talen over vier kanalen, de cockpit keurt goed en de
  afwijzingen voeden de volgende generatie. Wat ontbreekt is de laatste stap —
  een goedgekeurde post ook daadwerkelijk laten plaatsen.

  ### De rem zit niet in de code

  Twee van de drie hoofdkanalen wijzen nu naar **persoonlijke profielen**, en
  daar kan geen enkele API naartoe posten:

  | Kanaal | Wat er in de footer staat | Probleem |
  |---|---|---|
  | Facebook | `facebook.com/people/Maarten-De-Klerk/…` | persoonlijk profiel; Meta's API kan daar principieel niet naartoe posten |
  | LinkedIn | `linkedin.com/in/brightnews-online-…` | persoonlijk profiel, geen bedrijfspagina |
  | Instagram | `instagram.com/brightnews.online` | moet **Business** zijn; Creator werkt niet voor publiceren via de API |

  ### Stap 1 t/m 3 — Maarten, en dit moet éérst

  **Stand 2026-09-27: twee van de drie staan er. Meta is daarmee vrij; Erik
  kan aan stap 4 beginnen zonder op LinkedIn te wachten.**

  - [x] Facebook-**Pagina** aanmaken voor BrightNews, en het Instagram-account
        eraan koppelen. ✅ 2026-09-27. Onderweg bleek "professionele modus" op
        een persoonlijk profiel géén Pagina te zijn — het geeft makersfuncties,
        maar Meta's publicatie-API kan er niet naartoe posten en Instagram
        Business laat zich er niet aan koppelen. Er is daarna een echte Pagina
        gemaakt.
  - [x] Instagram omzetten naar een **Business**-account. ✅ 2026-09-27,
        gekoppeld aan de Pagina.
  - [x] **LinkedIn-bedrijfspagina aangemaakt** ✅ 2026-09-27 —
        `linkedin.com/company/brightnewsonline`, met beschrijving, locatie en
        omslagfoto. Lukte niet vanaf het BrightNews-account (LinkedIn weigert
        dat bij te weinig connecties), wél vanaf Maartens eigen profiel — en
        dat mag: LinkedIn koppelt een pagina aan zijn beheerders, niet aan wie
        hem aanmaakte. Erik hoefde er dus niet aan te pas te komen.
  - [x] **Community Management API aangevraagd** ✅ 2026-09-27, in de app
        `BrightNews Publiceren` (id `266539195`).

        **Twee dingen zaten onderweg in de weg, voor wie dit ooit overdoet.**
        Ten eerste: dit product moet het **enige** product op een app zijn, om
        juridische redenen. Op de eerste app stond per ongeluk de Events
        Management API, en daardoor bleef de knop grijs — vandaar een tweede
        app. Ten tweede moet de koppeling met de bedrijfspagina **per app**
        geverifieerd zijn (Settings → Verify, link openen als paginabeheerder);
        een verificatie op de ene app telt niet voor de andere.

        **Het formulier is ingediend**, als *Direct Advertiser* (alleen eigen
        kanalen) met Page management en Page analytics. Die keuze is bewust:
        het stond eerst op *Platform*, en dat betekent LinkedIn inbouwen in een
        product waar dérden hun account aan koppelen — een veel zwaardere
        toets, voor iets wat we niet doen.

        - [ ] **⏳ Wachten op de mail van "Microsoft Vetting Services"** op
              `info@brightnews.online`. LinkedIn verifieert daarmee het
              bedrijf; zonder bevestiging loopt de beoordeling niet door. **Kijk
              ook in spam** — die afzendernaam is precies wat een filter
              tegenhoudt. Ze kunnen om extra documentatie vragen.
              **Niets gehoord op 2026-10-18? Dan navragen bij developer
              support.** *(Maarten)*

        Toegekend is het pas als bij Auth → OAuth 2.0 scopes
        `w_organization_social` staat. Tot die tijd staat daar
        `No permissions added`.
  - [x] **Besluit over X: eruit** (Maarten, 2026-09-27). De postfabriek
        genereerde er elke nacht voor terwijl X niet eens als hoofdkanaal in
        `MARKETING-PLAN.md` staat, en een post mét link kost sinds 06-02-2026
        $0,20 — ~$73 per jaar voor een kanaal zonder plan. `KANALEN` in
        `backend/generate-posts.js` staat nu op drie en `marketing-prompt.md`
        is v2. Vanaf de eerstvolgende nieuwe dag krijgt de cockpit dus drie
        kaarten per dag in plaats van vier; bestaande dagen houden hun
        X-kaart tot ze na 30 dagen vervallen. Terugdraaien is `'x'` op twee
        plekken terugzetten.
  - [x] **Footerlinks omgezet** ✅ 2026-09-27, alle drie, in 2.248 bestanden.
        Bij Facebook én LinkedIn stonden er twee verschillende adressen in de
        repo, en in beide gevallen was dat in het archief kapot: 935 pagina's
        wezen naar het profiel van een onbekende die "Bright New" heet, en 385
        naar een LinkedIn-bedrijfspagina die 404 gaf.
  - [ ] **Het Pagina-token aanleveren** zodra Erik de Meta-app heeft staan —
        via GitHub Secrets, net als `ANTHROPIC_API_KEY`. **Bewust géén
        Paginatoegang voor Erik**: dan blijft Meta op Maartens naam staan en
        herhalen we punt 26 niet, waar de Anthropic-sleutel op Eriks account
        bleek te staan. *(Maarten)*

  ### Stap 4 — Erik. **Meta is vrij sinds 2026-09-27**, LinkedIn nog niet

  **Meta (Instagram + Facebook) is de makkelijkste en de eerste die ik zou
  doen.** Eén app dekt allebei, want Instagram hangt onder de Pagina. En er
  is een meevaller die makkelijk over het hoofd wordt gezien: **omdat we
  alleen naar onze eigen accounts posten is er géén App Review nodig.** Een
  app in development-mode met het eigen account als Tester mag publiceren.
  Die review van 2–4 weken geldt pas als dérden hun account koppelen.
  Permissies: `instagram_business_basic` + `instagram_business_content_publish`
  (de oude `instagram_basic`/`instagram_content_publish` zijn per 27-01-2025
  vervallen), en voor de Pagina `pages_manage_posts` c.s.

  **LinkedIn is de langste.** Posten naar een bedrijfspagina vereist
  `w_organization_social` via de Community Management API, en die is alleen
  beschikbaar voor geregistreerde rechtspersonen via het partnerprogramma —
  KvK-naam, adres, website en privacybeleid worden gevraagd. Er is een
  Development- en een Standard-tier; je bouwt eerst tegen testpagina's.
  *Alternatief dat vandaag al kan:* posten naar een persoonlijk profiel via
  `w_member_social` is een dag werk, maar minder representatief.

  **X: technisch simpel, maar reken mee.** Sinds 06-02-2026 zijn de tiers weg
  en is het betalen per gebruik: $0,015 per post, maar **$0,20 zodra er een
  link in staat** — en onze posts bevatten altijd een link. Eén post per dag
  per taal is ~$73 per jaar. Let op: **X staat niet eens als hoofdkanaal in
  `MARKETING-PLAN.md`** (dat zijn Instagram, Facebook en LinkedIn), terwijl de
  postfabriek er wel elke nacht voor genereert. Uitzetten is een reële optie.

  ### Hoe het aanhaakt

  De helft staat er al: de cockpit schrijft bij elke beoordeling
  `besluit: 'goed' | 'afgewezen'` per `post_key` naar `marketing_feedback`.
  Dat is het haakje.

  Wat niet kan is publiceren vanuit de cockpit zelf — dat is een statische
  pagina in de browser, en daar kunnen geen API-sleutels in.

  ```
  cockpit (Maarten keurt goed)  ->  Supabase: besluit = 'goed'
                                            |
                        GitHub Action, los van de nieuwsrun
                                            |
                  backend/plaats-posts.js  ->  Meta / LinkedIn API
                                            |
                      Supabase: gepubliceerd, waar en wanneer
  ```

  Die laatste regel is niet optioneel: **zonder publicatielog plaatst hij bij
  elke run opnieuw.** Sleutels in GitHub Secrets, net als `ANTHROPIC_API_KEY`.
  Draft-first blijft intact — niets gaat de deur uit zonder een
  goedkeuringsregel van Maarten, en dat was zijn eigen voorwaarde in het plan.

  Eén stuk hiervan is kanaalonafhankelijk en zou dus vooruit kunnen: de
  wachtrijlezer plus die publicatielog, met een proefstand die alleen afdrukt
  wat hij zou plaatsen. **Toch niet doen zolang stap 1 t/m 3 openstaan** — er
  liggen vijf andere punten die wél af kunnen, en dit krijgt pas waarde als de
  kanalen bestaan.

  **Bronnen** (nagekeken 2026-09-25/26, deze API's wijzigen vaak — controleer
  ze opnieuw voordat je begint):
  [Instagram API 2026](https://www.getphyllo.com/post/instagram-api-integration-101-for-developers-of-the-creator-economy) ·
  [Instagram publiceren](https://postproxy.dev/blog/post-to-instagram-via-api/) ·
  [LinkedIn Community Management](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-overview?view=li-lms-2026-09) ·
  [Facebook Pages API](https://developers.facebook.com/docs/pages-api/getting-started/) ·
  [X API-tarieven 2026](https://postproxy.dev/blog/x-api-pricing-2026/)

- [x] **46. De nachtelijke beoordeling draait weer — nu als GitHub Action.**
  ✅ **2026-09-28.** Eigenaar bleek Maarten; hij hing aan een planning buiten
  de repo en viel daarmee geruisloos stil. Nu
  `.github/workflows/nachtelijke-beoordeling.yml`, elke nacht om **02:00 UTC**
  (04:00 Amsterdam in de zomer, 03:00 in de winter — ruim ná de nieuwsrun van
  00:00 UTC, dus hij beoordeelt altijd de artikelen van diezelfde nacht).

  **Wat er anders is dan de agent-versie.** Git pullen, committen en pushen
  doet de workflow, inclusief een retry als de nieuws-Action de branch
  intussen heeft opgeschoven. Daarmee vervalt de wachtrij uit stap 9 van de
  prompt: een Action die niet kan pushen faalt zichtbaar, en dát was het hele
  probleem. Welke artikelen nieuw zijn, houdt
  `data/beoordeling-stand.json` bij in plaats van dat het uit de vorige tekst
  gelezen moet worden.

  **Het model doet alleen het oordeel** — stap 3, 4, 5 en de beoordeling in
  stap 6. Twee AI-calls per nacht, rol `beoordelen` (Sonnet; dit is een
  oordeel met een motivering eronder, geen scoretaak).

  **Wat het kost.** Op een gewone nacht 5 tot 20 artikelen; op maandag de hele
  feed (nu 123). Dat is ruwweg **een paar euro per maand** op dezelfde
  `ANTHROPIC_API_KEY` als de nieuwsrun — relevant voor punt 26, waar nog
  besloten moet worden wie die sleutel houdt. Wordt het te veel, dan is de
  maandagcontrole de knop om aan te draaien (stap 2 in de prompt).

  **Nagemeten met een nagebootst antwoord**, zodat de plumbing bewezen is
  zonder AI-kosten: 123 artikelen geselecteerd, de opdracht en de
  selectieprompt zitten in het bericht, beide blokken belanden onder de juiste
  kop, de negen bestaande blokken blijven intact, en de stand wordt
  weggeschreven. Onderweg één echte fout gevonden en hersteld: de kop
  "Dagelijkse beoordeling" staat in het bestand als `#` en niet als `##`,
  waardoor de eerste versie er een tweede kop bij maakte los van de bestaande
  blokken.

  **Gedrag wijzigen doe je in `backend/nachtelijke-beoordeling-prompt.md`**,
  niet in het script. Dat leest de prompt in plaats van hem over te schrijven.

  *Oorspronkelijke tekst hieronder.*

- [ ] ~~**46. De nachtelijke beoordeling draait niet meer sinds 18 september.**~~
  *(Vastgesteld 2026-09-27. Eigenaar onbekend — dat is juist het punt.)*

  `CLAUDE.md` beschrijft een agent die elke nacht om 04:00 Amsterdamse tijd de
  verse artikelen nakijkt op bright-waardigheid, met zijn opdracht in
  `backend/nachtelijke-beoordeling-prompt.md` en zijn bevindingen onderaan
  `backend/selectie-prompt-analyse.md`. Dat is negen nachten netjes gebeurd:
  10, 11, 12, 13, 14, 15, 16, 17 en 18 september, elke keer rond 04:00.
  **Daarna niets meer.**

  Nagekeken waar hij vandaan kwam, en het antwoord is: nergens uit de repo.
  Er is **geen GitHub Action** (`.github/workflows/` bevat alleen
  `update-news.yml` en `bewaak-cache-bump.yml`) en **geen geplande taak op
  Maartens machine** (geen crontab-regel, geen LaunchAgent). Iemand heeft hem
  dus met de hand of via een eigen planning gedraaid, en die is gestopt.

  **Waarom dit ertoe doet.** Het is de enige controle die achteraf kijkt of de
  selectie klopt — de tien missers uit punt 3 zijn er zo uitgekomen. Zolang
  hij stilstaat draait de pipeline zonder terugkoppeling, en dat is precies de
  periode waarin we naar de lancering toewerken. Negen dagen aan bevindingen
  liet zien dat hij zijn werk deed.

  **Eigenaar bekend sinds 2026-09-27: hij is van Maarten.** Daarmee is ook
  verklaard waarom hij stilviel — hij hing aan een handmatige of lokale
  planning, en die is gestopt. Wat er nu moet gebeuren:

  1. **Beslissen of hij hervat wordt.** Negen nachten bevindingen laten zien
     dat hij zijn werk deed; de tien missers van punt 3 komen eruit.
  2. **Zo ja: als GitHub Action in de repo**, niet op een laptop. Dan valt hij
     niet geruisloos stil, ziet Erik het ook, en draait hij door als Maartens
     machine uitstaat. De opdracht staat al in
     `backend/nachtelijke-beoordeling-prompt.md`; er is een cron-regel en een
     schrijfstap nodig. Let op: hij roept Claude aan, dus dit kost tokens per
     nacht — dat is dezelfde sleutel als de nieuwsrun.
  3. **Zo nee: haal hem uit `CLAUDE.md`**, want daar staat nu dat hij elke
     nacht om 04:00 draait. Documentatie die iets beschrijft wat niet bestaat
     is erger dan geen documentatie.

  *(Maarten beslist; als het een Action wordt is het bouwwerk voor Erik of mij.)*

- [x] **47. RSS-feeds gebouwd.** ✅ **2026-09-27** — vijf feeds,
  `/feed-nl.xml` t/m `/feed-es.xml`, via `backend/generate-rss.js` in de
  Action. Elke feed de laatste 30 artikelen met titel, samenvatting, link,
  datum en de afbeelding als enclosure; kanaaltitel en -omschrijving zijn
  dezelfde als op de homepage.

  **Autodiscovery staat erbij**, anders vindt een lezer-app de feed niet: alle
  vijf de feeds staan als `<link rel="alternate">` in de elf indexeerbare
  losse pagina's, in het artikelsjabloon en op de categoriepagina's. Op een
  pagina die zelf een taal heeft, staat die taal bovenaan — een lezer-app
  pakt standaard de eerste.

  Nagemeten: alle vijf geldige XML, 30 items elk. De XML-escaping dekt ook `'`
  en `"` en haalt stuurtekens weg; één zo'n teken uit een bron maakt een hele
  feed ongeldig en dan laat een lezer-app niet dat ene item maar de héle feed
  vallen. *(Die `eslint-disable` bij de regex staat er bewust, met reden.)*

  *Oorspronkelijke tekst hieronder.*

  Nagekeken op 2026-09-27: geen feedbestand, geen `application/rss+xml` in
  enige `<head>`, nergens een verwijzing. Voor een nieuwssite is dat
  ongebruikelijk — RSS is hoe aggregators, lezers-apps en andere sites nieuwe
  artikelen automatisch oppikken. Het is bereik dat vanzelf doorloopt zodra
  het er staat, zonder verdere moeite en zonder kosten.

  **Wat het wordt:** een `backend/generate-rss.js` naast de bestaande
  `generate-sitemap.js`, die vijf feeds schrijft — één per taal —
  bijvoorbeeld `/feed-nl.xml` t/m `/feed-es.xml`. Elke feed de laatste 20 tot
  50 artikelen van die taal, met titel, samenvatting, link, datum en de
  afbeelding. Meedraaien in de nieuws-Action, direct na de sitemap.

  **Niet vergeten:** een `<link rel="alternate" type="application/rss+xml">`
  in de `<head>` van elke pagina én in het artikelsjabloon, anders vinden
  lezers-apps de feed niet automatisch. Dat raakt het sjabloon, dus 740
  pagina's opnieuw genereren. En `CACHE_NAME` bumpen.

  **Volgorde:** dit mag vóór de lancering gebouwd worden, maar het levert pas
  iets op als de site open is — een aggregator die nu langskomt vindt het
  parkeerbericht. *(Ik bouw het; het raakt `backend/`, dus via een PR met Erik
  als reviewer.)*

- [ ] **48. Het referral-systeem alsnog afmaken.** *(Besluit Maarten
  2026-09-27: doen. Vervolg op punt 11.)*

  Punt 11 stelde in september vast wat er níét is: de database-functie
  `add_premium_reward` bestaat niet en `processReferralReward` in `js/main.js`
  logt alleen. Er is dus geen kapotte aanroep, maar ook geen werkend systeem.
  Dit punt is het bouwen zelf.

  **Wat het is:** de enige echte groeilus in het plan — een bestaande lezer
  brengt een nieuwe aan en krijgt daar iets voor terug. Anders dan elk ander
  idee op deze lijst schaalt dit met het aantal lezers in plaats van met de
  moeite die wij erin steken.

  **Wat het vraagt:** een RPC met `security definer` die de beloning toekent,
  een audit-trail zodat niet dezelfde verwijzing twee keer telt, en een
  besluit over wát de beloning is (gratis maanden? een langere proefperiode?).
  Dat laatste is een keuze van Maarten en Erik samen, geen code.

  **Mijn kanttekening, en die staat hier zodat niemand hem later hoeft te
  herontdekken: een verwijslus met één abonnee levert nul op.** De waarde
  ontstaat ergens rond de 50 lezers. Bouwen mag, maar zet het achter punt 2
  (de lancering), punt 3 (de selectieprompt) en de nieuwsbrief — anders staat
  het maanden te wachten op mensen die er nog niet zijn. *(Erik: het raakt
  Supabase en de betaallogica.)*

  **Besluit Maarten 25 november: beide een maand gratis.** Ontwerp (Claude),
  nog niet gebouwd, omdat het van één Stripe-vraag afhangt:
  - **De vriend** komt via `?ref=<code>` binnen en krijgt een proefperiode
    van 60 dagen in plaats van 30. Dat is geen code maar een tweede Payment
    Link met 60 dagen proef (Maarten maakt hem in het Stripe-dashboard); de
    site kiest die link als er een ref bewaard is. Zo loopt er geen geld
    anders dan nu.
  - **De verwijzer** krijgt zijn maand pas als de vriend écht betaalt (de
    proef omgezet, eerste factuur betaald). Dat houdt nepaccounts buiten de
    deur. Betaalt de verwijzer zelf nog niet: `premium_until` + 30 dagen,
    zoals ZONNETJE30. **Betaalt hij al via Stripe, dan heeft een maand in
    onze database geen zin**: Stripe factureert gewoon door. Dan moet het
    een Stripe-tegoed of een eenmalige 100%-coupon op zijn abonnement zijn.
  - Bijhouden: een tabel `verwijzingen` (verwijzer, vriend, status,
    beloond_op), uniek per vriend, gevuld bij registratie (ref uit de
    user-metadata) en afgerond door de stripe-webhook.
  - **Open vraag voor Erik:** staat Stripe Managed Payments een
    customer-balance-tegoed of een coupon op een lopend abonnement toe? De
    documentatie zegt het niet duidelijk (nagezocht 25 november). Zo ja:
    bouwen zoals hierboven. Zo nee: de verwijzer die al betaalt, krijgt een
    terugbetaling van één maand, of alleen niet-betalende verwijzers doen
    mee.

- [ ] **49. Een nieuwsbrief.** *(Besluit Maarten 2026-09-27: bouwen.)*

  Nagekeken: er is geen enkele nieuwsbriefcode in de repo, alleen een
  vertaalsleutel in het privacybeleid. Voor een nieuwssite is dit hét kanaal
  dat ontbreekt.

  **Waarom het het sterkste idee van de lijst is.** Iemand die je via Google
  vindt, komt niet terug. Een nieuwsbriefabonnee komt elke dag terug, en
  terugkerende lezers zijn de mensen die betalen. De nieuwsbrief is daarmee
  geen apart product maar de opstap naar het abonnement: wie dertig dagen
  achter elkaar de mail opent, is een kandidaat.

  **Wat er al ligt:** Supabase-accounts, en `data/marketing-feed.json` wordt
  elke nacht gevuld met precies de inhoud die in zo'n mail hoort — per taal,
  met dagoverzichten en de best scorende artikelen.

  **Wat erbij moet:**
  - een tabel `nieuwsbrief_inschrijvingen` in Supabase, met een
    bevestigingsstap (double opt-in) en een uitschrijflink met token; zonder
    die twee is het in strijd met de AVG
  - een verzenddienst — Resend of Postmark, gratis tot een paar duizend mails
    per maand. Server-side in de Action, dus de CSP hoeft niet open
  - een sjabloon per taal, gevoed uit de feed
  - inschrijfvelden: onder elk artikel, in de footer, op de homepage, en een
    vinkje bij registratie. **Geen pop-up** — huisregel
  - een regel in `Privacy.html`, in vijf talen

  **Verwachting eerlijk houden:** bij 97 vertoningen per 28 dagen levert dit
  nu één of twee inschrijvingen op. Het wordt pas iets ná de lancering
  (punt 2). Bouwen mag eerder, rekenen erop niet.
  *(Erik: het raakt Supabase en een externe dienst. Ik doe de front-end.)*

  **Stand 25 november (Maarten en Claude): gebouwd, wacht op Erik.**
  Besluit Maarten: **wekelijks**, op zaterdag. De PR bevat alles:
  - `supabase/nieuwsbrief-2026-11-25.sql`: tabellen, dubbele opt-in (de
    bevestigingsmail gaat via pg_net en de Vault-sleutel, zoals de
    contactmails), bevestigen en afmelden met een token, de limiet per IP,
    en opruimen na 30 dagen. Lokaal getest op Postgres 17 met nagebootste
    Vault, pg_net en pg_cron: twee keer draaien kan, en de limieten werken
    (3 mails per adres, 40 per uur, 5 pogingen per IP per uur).
  - `backend/stuur-nieuwsbrief.js` + `.github/workflows/nieuwsbrief.yml`:
    elke ochtend 07:40 UTC, hooguit 80 per run (Resend: 100 per dag gratis),
    de vijf best scorende verhalen van de week per taal.
  - Het inschrijfveld in de footer (dus op elke pagina), `nieuwsbrief.html`
    voor de links uit de mails, en het privacybeleid (versie 1.1).
  Nog niet: een veld onder elk artikel en een vinkje bij registratie. Eerst
  kijken of de footer iets oplevert.
  **Volgorde:** Erik draait de SQL, daarna mergen. Andersom toont het
  footerveld een foutmelding, omdat de functies dan nog niet bestaan.

- [x] **50. IndexNow aangezet.** ✅ **2026-09-27** — `backend/indexnow.js`
  draait mee in de Action, ná de sitemap. Hij leest `news-sitemap.xml` uit
  (dat is precies "alles van de afgelopen 48 uur") en meldt die URL's plus de
  homepage. **Eerste melding is geaccepteerd: 36 URL's, status 202.**

  De sleutel `b022d2ba1243089fbcdd85248b11145c` staat als tekstbestand in de
  root. **Dat is geen vergissing en geen secret:** IndexNow eist dat de
  sleutel publiek te downloaden is, anders weigert de dienst de melding met
  een 403. Het script controleert zelf of dat bestand er staat en klopt.

  De stap heeft `continue-on-error: true`. Dit is een extraatje, geen
  publicatiestap — valt de dienst uit, dan mag de nieuwsrun daar niet op
  stuklopen.

  **Verwachting eerlijk houden**, zoals hieronder al stond: dit maakt je
  sneller ópgehaald, niet beter gevonden. En Google doet niet mee.

  *Oorspronkelijke tekst hieronder.*

  Van de 2.927 URL's in de sitemap staan er 2.341 op "gevonden – momenteel
  niet geïndexeerd" (punt 23). Een zoekmachine komt langs wanneer het hem
  uitkomt, en bij een domein zonder geschiedenis is dat zelden. Met IndexNow
  stuur je bij elke run zelf een seintje met de nieuwe URL's.

  **Wat het wél en níét doet.** Het maakt je sneller ópgehaald, niet beter
  gevonden. Of je hoog eindigt hangt af van je inhoud en van links van
  buitenaf; daar verandert dit niets aan.

  **En Google doet niet mee** — die heeft zijn eigen sitemap-ping in 2023
  afgeschaft en ondersteunt IndexNow niet. Dit werkt voor Bing, Yandex en een
  paar kleinere. Bing is klein in Nederland, maar het verkeer dat er nu is
  komt vooral uit de Verenigde Staten, waar Bing groter is.

  **Wat het kost:** een sleutelbestand in de root (`<sleutel>.txt`) en één
  HTTP-aanroep per run met de nieuwe URL's, na `generate-sitemap.js`. Twintig
  regels, geen kosten, geen account. *(Ik bouw het; het raakt `backend/`, dus
  via een PR met Erik als reviewer.)*

- [x] **51. `max-image-preview:large` toegevoegd — nodig voor Google Discover.**
  ✅ **2026-09-27.** De regel staat nu in het artikelsjabloon en op de elf
  indexeerbare losse pagina's. **Niet** op `404.html`, `binnenkort.html` en
  `marketing.html`: die staan op `noindex`, daar heeft het geen betekenis.
  Het archief is zoals afgesproken niet opnieuw gegenereerd — nieuwe artikelen
  hebben de regel vanaf de eerstvolgende run. `CACHE_NAME` naar v37, want
  `index.html` zit in de precache.

  *Oorspronkelijke tekst hieronder.*

  Nagekeken op 2026-09-27: die robots-instructie staat **nergens** — niet in
  `backend/generate-articles.js`, niet op één van de losse pagina's. Zonder
  hem mag Google alleen een postzegelformaat tonen, en een Discover-kaart is
  juist een beeldkaart die de hele telefoonbreedte vult. Een kaart met een
  minifoto komt daar praktisch niet voorbij.

  ```html
  <meta name="robots" content="max-image-preview:large">
  ```

  **Besluit over de aanpak (Maarten):** de regel gaat in het artikelsjabloon
  en in de twaalf losse pagina's, en de 2.900 bestaande artikelen worden
  **niet** opnieuw gegenereerd. Nieuwe artikelen hebben hem vanaf dag één, en
  binnen twee dagen is de voorraad verse artikelen vervangen.

  **Dat klopt voor Discover**, want die toont vrijwel uitsluitend recent
  nieuws — het archief zou er toch niet in komen. De prijs is wel dat het
  archief die regel nooit krijgt; wil je dat later alsnog, dan is het één
  zoek-en-vervang zoals bij de footerlinks.

  Het sjabloon wijzigen betekent `node backend/generate-articles.js` draaien,
  en de twaalf pagina's raken `index.html`, dus **`CACHE_NAME` bumpen.**

  Zonder dit heeft aanmelden bij Publisher Center weinig zin, dus dit hoort
  vóór die aanmelding. *(Ik bouw het; het raakt `backend/`, dus via een PR.)*

- [ ] **52. Links van buitenaf: het enige dat geen script oplost.**
  *(Besluit Maarten 2026-09-27: aanpakken.)*

  Uit punt 23: 444 pagina's geïndexeerd, **2.341 op "gevonden – momenteel niet
  geïndexeerd"**. De techniek is nagelopen en ligt goed: robots open, sitemap
  compleet, canonical en hreflang overal, structuurdata correct. De oorzaak
  is dat **niemand van buitenaf naar brightnews.online linkt.** Een domein
  zonder één verwijzing krijgt van Google het voordeel van de twijfel niet, en
  dan blijft een sitemap een suggestie die licht weegt.

  Alle andere punten op deze lijst maken je vindbaarder voor wie al weet dat
  je bestaat. Dit is het enige dat dat plafond doorbreekt, en er is **geen
  automatisering voor** — het is handwerk.

  **Wat er concreet kan, na de lancering:**
  - **De bronnen zelf.** GoodGoodGood.co en GoodNewsNetwork.org leveren 72%
    van wat we publiceren en zijn inhoudelijk verwant. Een nette mail dat we
    hun werk in vijf talen ontsluiten is geen spam maar een reëel aanbod.
  - **Nederlandse nieuwsbrieven en blogs** over duurzaamheid, wetenschap en
    welzijn — de niche waar positief nieuws thuishoort.
  - **PXL.** Een studentenondernemersproject dat draait is iets waar een
    hogeschool graag over schrijft, en een `.be`-onderwijsdomein weegt zwaar.
  - **Vermelding in overzichten** van positief-nieuwsinitiatieven; die
    lijstjes bestaan en nemen nieuwe bronnen op.

  **Reserveer hier bewust tijd voor na punt 2**, anders gebeurt het nooit —
  het is het soort werk dat altijd wijkt voor code. Eén verwijzing van een
  site met gezag doet meer dan alle punten 47 tot en met 50 samen.
  *(Maarten — dit is contact leggen, geen bouwen.)*

- [ ] **53. De publicatielus slimmer maken — vier verbeteringen.**
  *(Besluit Maarten 2026-09-27. **Onderdeel 1 is af, 2026-09-28. Onderdeel 2,
  3 en 4 wachten op stap 4 van punt 45**: die gaan over wat er ná het plaatsen
  gebeurt, dus zolang er niets geplaatst wordt valt er niets te verbeteren.)*

  De postfabriek schrijft teksten; deze vier gaan over wat er daarná mee
  gebeurt. Geordend op wat ze opleveren.

  **1. Beeldkaarten voor Instagram.** Instagram staat geen links toe in
  bijschriften — de prompt weet dat en schrijft "link in bio". Het gevolg is
  dat de post volledig van het beeld afhangt, en dat is nu de persfoto bij het
  artikel: vaak generieke stock die niets zegt. Wat bij nieuwsaccounts werkt is
  een **kaart met de kop erop**: grote tekst, het merkgroen, het logo klein in
  de hoek. Te maken met een HTML-sjabloon dat naar PNG wordt gerenderd; het
  merklettertype en de tokens liggen er al, dus het ziet er meteen uit als
  BrightNews. **Dit is van de vier de grootste winst.**

  **2. De link in de eerste reactie op LinkedIn.** LinkedIn drukt berichten
  met een externe link naar beneden — het platform wil bezoekers niet zien
  vertrekken. Post daarom de tekst zonder link en plaats de link direct erna
  als eerste reactie. Twee API-aanroepen in plaats van één; verder verandert
  er niets.

  **3. Spreiden in plaats van alles tegelijk.** De Action draait om 0:00 en
  12:00 UTC. Dat zijn niet de momenten waarop mensen kijken, en drie posts
  tegelijk vanuit één account ziet er bovendien geautomatiseerd uit. Geef elk
  kanaal een tijdvenster en plaats de wachtrij daarop. Wélk venster hoef je
  niet te gokken: dat staat na een paar weken in Page analytics, die we voor
  het weekrapport toch al ophalen.

  **4. De meetlus doortrekken naar de prompt.** Dit is het slimste en het is
  half af. De cockpit schrijft je oordelen weg en afwijzingen voeden de
  volgende generatie via `{FEEDBACK}`. Wat er niet in zit is **welke posts het
  in het echt goed deden.** Voeg bereik en kliks per post terug in de prompt
  en de fabriek leert van het publiek in plaats van alleen van Maartens
  oordeel. Dat is het verschil tussen een generator en iets dat beter wordt.

  *(Erik bouwt 2, 3 en 4 mee met de publicatielus; onderdeel 1 is beeldwerk en
  kan ik doen.)*

  ### ✅ Onderdeel 1 — beeldkaarten (2026-09-28)

  `js/beeldkaart.js` tekent de kaart, de cockpit (`marketing.html`) toont hem
  onder elke Instagram-post met een knop **🖼 Beeldkaart** en een download naar
  PNG van 1080 × 1080. De kaart volgt de taalknoppen: kop én chip wisselen mee.
  Daarvoor schrijft `backend/generate-posts.js` nu ook `titelPerTaal` weg —
  die stond al vertaald in de feed, dus dat kost geen AI-call.

  **Het ontwerp is bewust niet het standaardrecept** (volvlak groen, witte
  tekst, gecentreerd). De kaart is licht, met een dikke groene baan langs de
  linkerrand en de kop links uitgelijnd in Schibsted Grotesk ExtraBold. In een
  Instagram-feed vol schreeuwerige kaarten valt een rustige, redactionele kaart
  juist óp, en die groene baan is dezelfde streep als de dagkop in de cockpit
  en de accenten op de site — je ziet aan de vórm dat het BrightNews is. De kop
  hangt aan de ónderkant van zijn vlak, zodat een kop van drie woorden op
  dezelfde optische plek staat als een kop van twintig en de reeks als één
  serie oogt. De lettergrootte zoekt zichzelf tussen 104px en 48px.

  **Waarom een `<canvas>` in de browser en geen PNG uit de Action:** een PNG
  server-side renderen vraagt `sharp` of een headless browser, en dat is een
  nieuwe native afhankelijkheid voor iets wat de browser gratis doet. Een SVG
  in een `<img>` was het alternatief, maar die laadt geen paginalettertypen —
  dan valt de kop terug op een systeemletter, precies het merkkenmerk dat je
  wilt houden. En de cockpit is toch waar de posts nagekeken en gekopieerd
  worden. Zodra de publicatielus er is kan dezelfde tekenfunctie naar een
  server-side canvas.

  **Twee dingen die de eerste versie fout deden en nu goed staan:**
  `assets/brightnews-logo-vierkant.png` is niet het vierkante icoon dat de naam
  suggereert maar dezelfde wordmark op een vierkant doek vol witruimte — op
  voetmaat volstrekt onleesbaar. Het is nu de horizontale wordmark, en de losse
  regel "brightnews.online" eronder is weg omdat die al ín het logo staat.

  Getest in de cockpit met een nagebootste sessie: de knop verschijnt alléén
  bij Instagram (niet bij Facebook of LinkedIn), het voorbeeld tekent, de
  taalknop NL → FR herrekent kop én chip, en de download geeft een PNG.

- [ ] **54. Aanmelden bij Google Publisher Center.** *(De nieuwssitemap is
  af; de aanmelding is voor Maarten, ná de lancering.)*

  ✅ **De nieuwssitemap staat er sinds 2026-09-27**: `/news-sitemap.xml`,
  gegenereerd in `backend/generate-sitemap.js` en opgenomen in `robots.txt`
  naast de gewone sitemap. Alleen artikelen van de **afgelopen 48 uur**, in
  het `news:`-formaat met publicatiedatum, taal en titel — precies zoals
  Google News het wil, inclusief de grens van maximaal 1.000 URL's. Bij de
  eerste draai: 35 verse URL's, geldige XML. Artikelen zonder titel worden
  overgeslagen; één ongeldig item laat Google de hele sitemap afwijzen.

  ⏳ **Wat nog moet: de aanmelding zelf.** Die is voor Maarten en hoort **ná
  de lancering** — Google beoordeelt wat het ziet, en dat is nu nog het
  parkeerbericht. Punt 51 (grote beeldvoorbeelden) is inmiddels ook af, dus
  technisch is alles klaar.

  *Oorspronkelijke tekst hieronder.*

  `STAPPENPLAN-MAARTEN.md` zette Publisher Center weg als "niet nodig — Search
  Console dekt dit". Voor een gewone site klopt dat; voor een nieuwssite niet.
  Google News en Discover zijn waar nieuwsverkeer vandaan komt, en die lopen
  via Publisher Center. Aanmelden is geen bouwwerk, maar er hoort één stuk
  techniek bij dat ontbreekt.

  **De nieuwssitemap.** De huidige sitemap is één lijst van 3.193 URL's.
  Google News wil daarnaast een **aparte sitemap met alleen de artikelen van
  de afgelopen 48 uur**, in het `news:`-formaat met publicatiedatum en taal.
  Dat is het verschil tussen "komt ooit langs" en "binnen een uur opgehaald",
  en bij nieuws is een dag te laat hetzelfde als niet gepubliceerd.
  `generate-sitemap.js` weet al welke artikelen vers zijn; er hoeft alleen een
  tweede bestand uit te rollen, plus een regel in `robots.txt`.

  **Volgorde:** eerst punt 51 (grote beeldvoorbeelden), dan deze sitemap, dan
  pas aanmelden — Google beoordeelt wat het ziet, en wat het nu ziet is het
  parkeerbericht. Dus ook: na punt 2. *(Ik bouw de sitemap via een PR;
  Maarten doet de aanmelding.)*

- [x] **55. Categoriepagina's gebouwd.** ✅ **2026-09-27** — 30 pagina's,
  `backend/generate-categorieen.js`, draait mee in de Action.

  **Wat er staat:** `/categories/{taal}/{categorie}.html`, met een vertaalde
  slug (`/categories/nl/milieu.html`, niet `environment`). Per pagina de
  laatste 60 artikelen van die categorie **in de HTML**, niet via JavaScript —
  dat was het hele punt. Canonical, hreflang naar de vier andere talen plus
  x-default, en onderaan links naar de vijf andere categorieën.

  **De route naar binnen.** Alleen in de sitemap zetten zou niets oplossen:
  daar staan al 2.341 URL's die Google wel kent en niet ophaalt. Daarom linkt
  nu **elke artikelpagina** naar de categoriepagina van zijn eigen categorie,
  onderaan bij "meer nieuws". Nagemeten in een proefdraai buiten de repo: 745
  van de 750 artikelen kregen die link, en de vijf zonder zijn één artikel in
  de categorie *General* — dat heeft geen pagina, en dat klopt.

  **Nagemeten:** 720 artikellinks vanaf de categoriepagina's gecontroleerd,
  nul kapot. Alle 30 doelen bestaan. Sitemap van 3.193 naar 3.223 URL's,
  geldige XML. Op 375px geen horizontale overloop.

  **Twee dingen om te weten.** De navigatiebalk en de footer worden bij het
  genereren **uit `index.html` gelicht** in plaats van overgeschreven, zodat
  ze niet achterlopen zodra iemand de footer wijzigt; de relatieve paden
  worden daarbij absoluut gemaakt. En een bronfoto die niet meer laadt geeft
  hier een leeg vak — de homepage valt via JavaScript terug op een
  reservefoto, deze statische pagina's doen dat niet. Bij 8 van de 581
  artikelen (punt 25) is dat nu te verwaarlozen; groeit dat getal, dan hoort
  de terugval in de generator.

  *Oorspronkelijke tekst hieronder.*

  Nagekeken op 2026-09-27: de site heeft vijf categorieën, maar het filteren
  gebeurt met JavaScript op de homepage. **Er bestaat dus geen enkele URL voor
  "milieunieuws" of "wetenschapsnieuws"** die Google kan indexeren.

  Dat zijn **25 ontbrekende pagina's** — vijf categorieën maal vijf talen.
  Elk zou een eigen ingang zijn met een eigen zoekwoord, en een plek waar
  artikelen naartoe kunnen linken in plaats van alleen naar elkaar. Bij 2.341
  URL's die op "gevonden – niet opgehaald" staan is dat precies wat ontbreekt:
  routes naar binnen.

  Te genereren uit dezelfde data als de artikelpagina's, dus het draait daarna
  vanzelf mee. Denk aan: canonical, hreflang naar de vier andere talen,
  opname in de sitemap, en een link vanuit de navigatie of de footer — een
  pagina waar niets naartoe wijst helpt niet.
  *(Ik bouw het; het raakt `backend/`, dus via een PR.)*

- [ ] **56. Laat Search Console de selectie sturen.** *(Besluit Maarten
  2026-09-27: doen. Wacht op echte cijfers.)*

  De meetlus haalt sinds 2026-09-26 zoektermen uit Search Console, en die
  belanden nu alleen in het weekrapport. Daar staat letterlijk in **waar
  mensen op zoeken en waar we net niet op gevonden worden** — in W39
  bijvoorbeeld "eu horizon 2030" op positie 64 met 7 vertoningen.

  Voer die termen terug in `backend/selectie-prompt.md` en de selectie weet
  welke onderwerpen publiek hebben. **Niet om achter trends aan te rennen** —
  dat zou tegen het hele idee van de site ingaan — maar om bij twee
  gelijkwaardige artikelen het onderwerp te kiezen waar iemand naar zoekt.

  Dezelfde lus als punt 53.4, maar voor de site in plaats van de socials. De
  data ligt er al; wat ontbreekt is de terugkoppeling.

  **Wachten heeft zin:** met 25 vertoningen per week is er nog niets te
  sturen. Dit wordt pas zinvol als er na de lancering echt verkeer is.
  *(Erik — het raakt de selectieprompt, net als punt 3.)*

- [x] **57. "Laad meer artikelen" bleef staan op de artikeldetailpagina.**
  ✅ **2026-09-27** — één regel in `toonDetail()`, op dezelfde plek waar de
  lijst en de filterbalk verdwijnen. Terugverbergen hoefde niet:
  `renderLijst()` gooit de wikkel weg en `werkLaadMeerKnopBij()` bouwt hem
  opnieuw op zodra je terug bent. Nagemeten op drie routes: homepage knop
  zichtbaar (54px), artikel geopend knop weg, terug naar de lijst knop terug
  en werkend (24 → 48 kaarten). Bij een directe link naar een artikel wordt
  hij niet eens aangemaakt.

  **Géén `CACHE_NAME`-bump**, en dat is een correctie op de gewoonte. Ik had
  er eerst een gezet; Eriks cachebump-bewaker wees uit dat `index.js`
  **helemaal niet in de precachelijst staat** — daar staat `js/main.js`. De
  service worker cachet niet-HTML-bestanden ook nergens zelf, hij leest er
  alleen uit, dus `index.js` komt altijd vers van het netwerk. Handig om te
  onthouden: een wijziging aan `index.js` vraagt géén bump.

  *Oorspronkelijke melding hieronder.*

  Open je een artikel vanaf de homepage, dan staat de knop "Laad meer
  artikelen" onder het artikel — terwijl er niets te laden valt. Op de
  homepage hoort hij te blijven.

  **Oorzaak gevonden in `index.js`:** bij het openen van het detailvenster
  worden `#news-container` en `.filter-wrapper` op `display: none` gezet, maar
  `#laad-meer-wikkel` niet. Die knop staat bewust bùiten de container (het
  raster zou hem als kaartvak behandelen) en wordt daardoor vergeten.

  **Fix:** verbergen op dezelfde plek waar de container verborgen wordt, en
  weer tonen bij terugkeer naar de lijst — let op, dat gebeurt op twee
  plekken in het bestand. `CACHE_NAME` bumpen, want `index.js` staat in de
  precache. *(Ik doe het.)*

- [ ] **58. Stripe wijzigt vanaf 29-09-2026 de standaard voor nieuwe
  Payment Links.** *(Mail van Stripe, 21-09-2026.)*

  Managed Payments staat vanaf die datum **niet meer automatisch aan** bij een
  nieuwe Payment Link die je in het dashboard maakt; je moet het dan zelf
  aanvinken.

  **Voor nu is er niets aan de hand.** Onze twee links zijn op 2026-09-04
  gemaakt en Stripe schrijft expliciet dat bestaande links met Managed
  Payments ongemoeid blijven. Nagekeken in `js/betaal-config.js`: het gaat om
  `maandelijks` en `jaarlijks`, allebei met 30 dagen proefperiode.

  **Waar het wél gaat bijten:** zodra iemand een níéuwe Payment Link maakt —
  een ander tarief, een actie, een jaarplan erbij — en vergeet Managed
  Payments aan te zetten. Dan loopt die ene link buiten de opzet om, en dat
  merk je pas bij de eerste betaling. Dit punt staat hier zodat dat niet
  gebeurt; het is een waarschuwing, geen taak. *(Maarten, bij de eerstvolgende
  nieuwe link.)*

- [x] **59. De paywall is hard — overweeg een metered model.** ✅ 2026-11-12:
  PR #15 gemerged (een gratis account leest 5 volledige artikelen per maand).
  Na de review ook live in Supabase: een slot per lezer in `lees_artikel()`
  (twee tabbladen tegelijk leveren geen zesde artikel op), de maand begint om
  00:00 Nederlandse tijd, en `search_path = public, pg_temp` op de drie
  functies. Live en `supabase/metered-paywall-2026-09-28.sql` zijn gelijk.
  Bewust niet opgepakt (oude site, wordt vervangen door v5): bij het opnieuw
  openen van een al gelezen artikel toont de melding het maandtotaal, en een
  oud artikel zonder volledige tekst toont bij tegoed op toch de "op"-melding.
  Neem die twee mee bij het koppelen van de v5-paywall (TODO 66 punt 6).
  PR #16 (de scraper, punt 65) is dezelfde dag gemerged, met een strengere
  lijst menuzinnen uit de review.
  *(Besluit Maarten 2026-09-27: doen, aantal later bepalen — 5 of 10.)*

  Een premium-artikel was volledig dicht tenzij je betaalde. Geen gratis
  artikelen, geen teller. Vrijwel geen nieuwssite doet dat, en met reden:
  niemand betaalt voor iets wat hij nooit gelezen heeft.

  **Nu: een gratis account leest 5 volledige artikelen per kalendermaand.**

  ### Waarom het tegoed niet in de browser kon

  Het oorspronkelijke punt zei: "een teller in `localStorage` is met één
  privévenster omzeild, dat is bewust acceptabel". Bij het bouwen bleek die
  afweging niet eens aan de orde. **De volledige tekst staat in
  `articles_full` en komt nooit in de publieke JSON** — een teller in de
  browser heeft dus niets om te ontgrendelen. Het tegoed moest naar dezelfde
  plek waar de tekst vandaan komt. Bijvangst: een privévenster omzeilt hem
  nu niet, want het tegoed hangt aan het account.

  ### Wat dat betekent voor niet-ingelogde bezoekers

  Die houden wat ze hadden: de samenvatting van ~60 woorden. Wat verandert is
  de **vraag** eronder. Waar iedereen eerst "Premium Content ✨ — Nu Upgraden"
  kreeg, krijgt een anonieme bezoeker nu *"Lees dit artikel gratis — maak een
  gratis account en lees elke maand 5 volledige artikelen. Geen
  betaalgegevens nodig."*

  **Dat is het echte werk van dit punt.** De trap is nu heel: lezer wordt
  account (kleine stap, geen kaart), account wordt abonnee (na vijf artikelen
  waarvan hij de waarde kent). Eerst stond er één hoge drempel waar nu twee
  lage staan.

  | Wie | Ziet |
  |---|---|
  | Premium | het volledige artikel, verder niets |
  | Gratis account, tegoed over | het volledige artikel + een rustige regel: "Dit was artikel 3 van je 5 gratis artikelen deze maand" |
  | Gratis account, tegoed op | samenvatting + "Je gratis artikelen zijn op" met de proefperiode als haak |
  | Niet ingelogd | samenvatting + "Lees dit artikel gratis" met de accountknop |

  ### Wat er ligt

  | Bestand | Wat |
  |---|---|
  | `supabase/metered-paywall-2026-09-28.sql` | tabel `gelezen_artikelen`, en de functies `lees_artikel()`, `leestegoed()` en `gratis_artikelen_per_maand()` |
  | `index.js` | roept `lees_artikel()` aan en vertakt op de status |
  | `profiel.html` | toont de stand van deze maand bij een gratis account |
  | `css/pages/artikel.css` | de leesmeter |
  | `data/translations.js` | 9 nieuwe sleutels × 5 talen (326 → 335) |

  ### Drie besluiten om te onthouden

  1. **Hetzelfde artikel twee keer openen kost geen tweede tegoed.**
     `(uid, artikel_id, maand)` is de primaire sleutel. Dat is geen coulance
     maar noodzaak: anders raakt iemand die terugscrollt naar een artikel van
     vanmorgen zijn maand kwijt.
  2. **Een artikel zonder tekst in `articles_full` kost geen tegoed.** Bij het
     archief van vóór de paywall valt niets te ontgrendelen, dus daar mag ook
     niets voor worden afgeschreven.
  3. **Valt `lees_artikel()` weg, dan zakt alles terug op het oude gedrag.**
     Getest met een premiumlezer terwijl de RPC ontbreekt: die krijgt zijn
     volledige artikel gewoon via `get_full_article()`. De site hoort niet
     stuk te gaan omdat één functie in Supabase ontbreekt — en dat is precies
     de toestand tussen het mergen en het draaien van de SQL.

  ### Wat Maarten nog moet doen

  **De SQL draaien.** Supabase → SQL Editor → inhoud van
  `supabase/metered-paywall-2026-09-28.sql` → Run. Tot dat moment gedraagt de
  site zich exact als voorheen.

  **Het getal staat op 5.** Jouw keuze was "5 of 10, later bepalen". Ik heb 5
  genomen omdat omhoog bijstellen als een cadeau voelt en omlaag bijstellen
  als iets afnemen. Wijzigen is één cijfer in
  `gratis_artikelen_per_maand()` en dat opnieuw draaien.

  **Wat ik niet kon testen:** de SQL zelf — er staat geen Postgres op deze
  machine. Getest zijn alle vijf de statussen in de front-end met een
  nagebootste RPC, de terugval als de RPC ontbreekt (óók voor een
  premiumlezer), en de profielregel bij zowel een gratis als een premium
  account. *(Erik: de SQL is de helft die nog een paar ogen verdient.)*

- [x] **60. Een welkomstreeks na registratie — draait live (2026-09-28).**
  *(Besluit Maarten 2026-09-27: doen.)*

  **Review + droogloop geslaagd (Erik, 2026-09-28 avond):** de Supabase-kant
  staat live (tabellen dicht voor anon — geverifieerd; `meld_af` lekt niets en
  de afmeldpagina werkt op de site), en de eerste droogloop vond 5 accounts
  die elk correct op "dag zeven" in hun eigen taal uitkwamen — er vertrok
  niets. Let op vóór het zetten van `RESEND_API_KEY`: die 5 bestaande
  (team/test)accounts krijgen dan meteen hun Premium-mail — dat is de
  bedoelde inhaal-logica, maar wees er niet verrast over. Node-versie in de
  workflow is bij de review op 22 gezet (de service-key-crash op Node 20).

  Na aanmelding volgde alleen de bevestigingsmail. Daarna niets, terwijl juist
  die eerste week de meeste conversie oplevert. Drie mails staan er nu:
  bij aanmelding wat BrightNews doet en hoe de selectie werkt, na drie dagen
  het best gelezen artikel, na een week wat Premium erbij geeft met de
  proefperiode van 30 dagen als haak.

  **Wat er ligt, alles in vijf talen:**

  | Bestand | Wat |
  |---|---|
  | `backend/mailteksten.js` | de drie mails × 5 talen, apart van de code zodat je de toon kunt bijstellen zonder door een script te hoeven |
  | `backend/stuur-mails.js` | bepaalt wie vandaag welke mail toekomt, verstuurt via Resend, logt in `mail_log` |
  | `.github/workflows/welkomstreeks.yml` | dagelijks 07:10 UTC, plus een handmatige droogloop |
  | `supabase/welkomstreeks-2026-09-28.sql` | de twee tabellen en de afmeld-RPC |
  | `afmelden.html` | uitschrijfpagina, in vijf talen, zonder inloggen |

  **Meevaller:** `js/auth.js` slaat bij registratie al `preferred_lang` en
  `full_name` op in de user-metadata. De reeks kan dus meteen in de juiste taal
  en op voornaam, zonder dat daar iets voor hoefde te veranderen.

  **Drie ontwerpbesluiten die het waard zijn om te onthouden:**

  1. **Wie vier dagen te laat wordt opgepikt krijgt niet ineens drie mails.**
     Het script kiest de laatste mail die iemand verdient en nog niet had. Lag
     de Action een week stil, dan krijgt een nieuwe lezer alsnog één mail, niet
     de hele reeks achter elkaar. Nagemeten op negen gevallen.
  2. **`(uid, soort)` is de primaire sleutel van `mail_log`.** Dubbel verzenden
     is daarmee niet iets wat het script moet onthouden maar iets wat de
     database weigert — ook als de Action twee keer draait of halverwege
     struikelt.
  3. **De uitschrijflink vraagt niet om inloggen.** Een uitschrijflink die
     eerst een wachtwoord wil is geen uitschrijflink. Het token in de URL gaat
     naar een `security definer`-functie die precies één ding kan: die ene rij
     op afgemeld zetten. Hij geeft niets terug waaruit je kunt afleiden of een
     token bestaat, dus je kunt er geen accounts mee aftasten.

  ### ✅ Live sinds 2026-09-28, 21:21

  Resend staat op `brightnews.online` in de EU-regio (Ireland). De DNS bij
  **Strato** kostte de meeste tijd; voor de volgende keer, want dit komt terug:

  - Resend vroeg **geen MX-record** ("Enable Receiving" staat uit), alleen één
    TXT en twee CNAME's. De mailbox `info@brightnews.online` hoefde dus niet
    te worden aangeraakt — en dat is maar goed ook, want die draait op
    Strato's eigen MX (`smtp.rzone.de`).
  - Strato plakt het domein zelf achter het **voorvoegsel**. Dus
    `resend._domainkey`, niet `resend._domainkey.brightnews.online`.
  - De DKIM-sleutel staat in Resend **afgekapt** op het scherm, met een
    letterlijke `[...]` in het midden. Alleen de kopieerknop geeft de
    volledige 218 tekens. Overtypen werkt gegarandeerd niet.
  - Strato's `STRATO SPF-regel` en `STRATO DMARC` blijven staan zoals ze
    stonden. Resend regelt SPF via de `send`-CNAME; zet je de Strato-SPF uit,
    dan breek je de gewone mail.

  **Uitkomst:** `📬 5 verstuurd, 0 overgeslagen, 0 mislukt` — en de mail kwam
  in de **inbox** terecht, niet in de spam. Bij een domein van een uur oud is
  dat niet vanzelfsprekend.

  **Wat jij nog moet doen, Maarten — en dit vraagt geen Erik:**

  1. **De SQL draaien.** Supabase → SQL Editor → inhoud van
     `supabase/welkomstreeks-2026-09-28.sql` plakken → Run. Het script is
     idempotent, dus nog eens draaien kan geen kwaad.
  2. **Resend inrichten.** `resend.com`, gratis tot 3.000 mails per maand.
     Domein `brightnews.online` toevoegen en de drie DNS-regels zetten die ze
     geven (SPF, DKIM, en een return-path) — zonder die regels komt alles in
     de spam. Daarna een API-sleutel maken en die als **GitHub Secret**
     `RESEND_API_KEY` zetten, net zoals je met `GA4_PROPERTY_ID` deed.
  3. **Eerst droog draaien.** Actions → Welkomstreeks → Run workflow, met
     "droog" aangevinkt. Dan zie je in het log wie er een mail zou krijgen,
     zonder dat er iets vertrekt. Klopt dat, dan vink je het uit.

  Zolang `RESEND_API_KEY` ontbreekt doet de Action niets en stopt hij groen —
  hij mag dus al bestaan voordat Resend er is.

  **Wat ik niet kon testen:** het daadwerkelijk versturen, want daar is de
  sleutel en een geverifieerd domein voor nodig. Getest zijn de teksten (alle
  drie compleet in alle vijf talen, geen onvervulde plaatshouders), de keuze
  welke mail wanneer vertrekt (negen gevallen), en de opmaak van de mail zelf
  in de browser.

  *(Was gemarkeerd als Erik. Dat hoeft niet: de Supabase-kant is één keer SQL
  plakken en de verzenddienst is een DNS-instelling plus een secret — allebei
  dingen die Maarten zelf heeft.)*

- [x] **61. Levenscyclusmails — ingesteld in Stripe (2026-10-06).**
  *(Besluit Maarten 2026-09-27: doen.)*

  Dit punt stond op "Erik: het raakt Stripe en Supabase". **Nagekeken, en dat
  klopt niet: Stripe doet alle drie de momenten zelf, met schakelaars in het
  dashboard.** Er hoeft niets gebouwd te worden, en er hoeft niemand aan de
  webhook te komen.

  | Moment | Waar | Wat |
  |---|---|---|
  | **Mislukte betaling** | Settings → Billing → Subscriptions and emails | "Send emails about failed payments" aan, plus Smart Retries. Dit is verreweg de belangrijkste: een verlopen kaart is een abonnee die je verliest zonder dat hij dat wilde |
  | **Proefperiode loopt af** | dezelfde pagina | "Send trial ending notifications" — Stripe mailt 7 dagen vooraf. Bij 30 dagen proef is dat precies waar het moet |
  | **Iemand zegt op** | Settings → Billing → Customer portal → Cancellations | "Ask for a cancellation reason" aan. De antwoorden komen in Stripe zelf te staan |

  ### Stand 2026-10-06 — grotendeels ingesteld, drie dingen nog te bevestigen

  Maarten heeft het dashboard doorgelopen. **Gecontroleerd op screenshots:**

  - *Revenue recovery → Emails*: mail bij mislukte kaartbetaling aan, met een
    Stripe-pagina om de kaart te vervangen. Mail bij verlopende kaarten aan.
  - *Revenue recovery → Retries*: voor kaarten staat een retrybeleid. Na een
    mislukte verlenging blijft het abonnement *overdue* (de klant houdt toegang
    zolang Stripe het opnieuw probeert). Als alle pogingen mislukken: **cancel
    the subscription**. Dat is bewust zo gekozen, want de webhook leidt
    `is_premium` af uit de status, en een abonnement dat eeuwig onbetaald
    openstaat geeft een halve toestand.
  - *Customer portal → Cancellations*: opzeggen kan, **aan het einde van de
    betaalperiode**, de opzegreden wordt gevraagd en er is bewust **geen**
    retention coupon. Eerst wil je weten waarom mensen weggaan.

  **Nog niet bevestigd:**

  1. Bij *Expiring cards email* stond **"Use custom link: BrightNews.online"**.
     Daarmee komt een klant op de homepage, waar hij niets kan bijwerken, en
     zonder `https://` is het niet eens een geldige link. Dat moet **Link to a
     Stripe hosted page** worden.
  2. De **herinnering 7 dagen voor het einde van de proefperiode** staat niet
     onder Revenue recovery maar onder *Settings → Billing → Subscriptions and
     emails* (`dashboard.stripe.com/settings/billing/automatic`).
  3. **Welke betaalmethodes er op de Payment Links staan.** *Local payment
     methods* heeft geen retries, en de mail bij een mislukte *bank debit*
     staat uit. Bij alleen kaarten is dat irrelevant. Staat iDEAL of SEPA aan,
     dan moeten beide aan, want elke vervolgbetaling na een iDEAL-start is een
     SEPA-incasso. In de code wordt iDEAL nergens genoemd; dat regel je in
     Stripe zelf.

  ### ✅ Afgerond 2026-10-06

  De drie open checks hierboven zijn opgelost. De link bij verlopende kaarten
  gaat naar een Stripe-pagina, de mail bij een mislukte *bank debit* staat
  aan, en de herinnering 7 dagen vóór het einde van de proefperiode staat aan.

  **Dezelfde homepage-link zat op een tweede plek**: op *Subscriptions and
  emails* stond *Payment method updates* op "Use a mix of both (Legacy)", en
  daarmee wees de trial-herinnering naar `BrightNews.online`. Die staat nu op
  een Stripe-pagina. Ook staat *"Include a link for customers to manage their
  subscriptions"* aan, zodat in elke mail een opzeglink staat. Dat scheelt
  terugboekingen van mensen die niet weten hoe ze moeten opzeggen.

  De proefperiode en de betaalmethodes op de Payment Links zijn door Maarten
  nagelopen, maar niet op een screenshot bekeken. De producten zelf tonen
  "No trials"; dat klopt, want de trial staat op de Payment Link en niet op
  het product. Het echte bewijs volgt bij punt 31, als de keten één keer in
  het echt wordt doorlopen.

  **Dit is dus een kwartiertje in het dashboard, Maarten, en het is van jou.**
  Ik kan het niet voor je doen: ik klik niet in je Stripe-account.

  Wat hierna nog open zou staan is een eigen mail met BrightNews-opmaak in
  plaats van Stripe's standaardmail. Dat is een luxe-versie van iets wat dan al
  werkt, en het kan later mee met de verzenddienst uit punt 60 — niet nu.

- [x] **65. De scraper las het menu in plaats van het artikel (2026-09-29).**

  Het W40-rapport adviseerde zeven bronnen met 0% acceptatie te schrappen.
  **Dat advies was voor de helft fout**, en dat is de moeite waard om te
  bewaren: het las één week met steekproeven van drie of vier items.
  `data/selectie-log.json` (300 beoordelingen) zegt iets anders.

  | Bron | W40 | Over 300 beoordelingen |
  |---|---|---|
  | ReasonsToBeCheerful | 0% | **8 van 17 = 47%** |
  | Theecologist | 0% | 4 van 13 = 31% |
  | Openaccessgovernment | 0% | 2 van 23 = 9% |
  | Sciencenews | 0% | 0 van 13 |
  | Squirrel-News | 0% | 0 van 8 |

  ReasonsToBeCheerful is over de hele periode een van de **beste** bronnen.
  Het advies opvolgen zou hem hebben weggegooid op drie ongelukkige items.

  ### De echte vondst

  Bij Sciencenews waren **12 van de 13 afwijzingen "te-weinig-inhoud"**, bij
  NPR 9 van de 32. Dat is geen redactioneel oordeel maar een technisch
  gebrek, en nameten liet zien wat er misging:

  ```
  Sciencenews → "Skip to content Subscribe today Every print subscription…"
  NPR         → "Accessibility links Skip to main content Keyboard shortcuts…"
  ```

  **De scraper haalde 1.200 tekens navigatiemenu op en gaf dát aan het
  selectiemodel.** Dat model deed precies wat het moest: het zag geen verhaal
  en wees af. De schuld lag drie stappen eerder.

  Dit is de rest van bevinding 4 uit `backend/selectie-prompt-analyse.md`. De
  reparatie van 2026-09-10 haalde scripts en styles weg — echt, maar niet
  genoeg, en het log liep dóór na die datum zonder verbetering.

  ### Wat er veranderd is in `haalArtikelTekst()`

  1. `<header>`, `<nav>`, `<footer>`, `<aside>` en `<form>` gaan eruit vóór
     er naar alinea's wordt gezocht.
  2. Staat er een `<article>` of `<main>`, dan wordt alléén daarin gekeken —
     maar **de inhoudrijkste, niet de eerste.** NPR opent met een `<article>`
     dat enkel de auteursnaam bevat; op "de eerste" zou je precies het
     verkeerde blok kiezen. Er wordt gemeten op de som van de alinea's, want
     een blok kan lang zijn van de opmaak en leeg van de tekst.
  3. Een zwarte lijst van regels die nooit uit een artikel komen
     ("skip to content", "subscribe today", "keyboard shortcuts"…).

  **Nagemeten:** Sciencenews van menutekst naar 661 tekens echt artikel, NPR
  naar 1.200. Daarnaast acht bronnen met de oude én de nieuwe functie naast
  elkaar gezet op hun nieuwste artikel — Positive.News, GoodNewsNetwork,
  GoodGoodGood, OptimistDaily, ReasonsToBeCheerful, Theecologist, BBC Culture
  en Openaccessgovernment. **Alle acht identiek** (1200 tekens, bij
  Positive.News 1199 tegen 1200). Er is dus niets gesneuveld dat het al deed.

  ### En één bron is er wél uit

  **Squirrel-News.net**: 8 van de 8 afgewezen, állemaal als "verzameleditie".
  Dat is geen pech maar bouw — die site ís een linklijst-nieuwsbrief, en
  BrightNews maakt eigen dagoverzichten. Hij kon dus nooit iets opleveren
  terwijl hij elke run wel werd opgehaald en beoordeeld. Uitgecommentarieerd
  met de reden erbij, niet verwijderd.

  ### Wat dit voor de categoriescheefheid betekent

  W40 telde **Environment 22 van de 44** tegenover Finance 1 en Tech 1. Die
  scheefheid volgde uit de bronmix: GoodGoodGood en GoodNewsNetwork leverden
  41 van de 44 en leunen allebei op milieu — juist omdat de
  wetenschapsbronnen stelselmatig op een technisch gebrek uitvielen.
  **Of dit de verdeling echt rechttrekt is een voorspelling, geen meting.**
  Kijk bij W41 of Science en Tech omhoog gaan; zo niet, dan is het alsnog
  redactioneel en hoort het in de prompt.

  *(Erik: dit raakt `backend/processor.js`, dus het gaat als PR langs je. De
  bronkeuze zelf — welke feeds erin horen — blijft een gezamenlijk besluit.)*

- [x] **64. De site loopt niet helemaal goed op iPhone in Safari — drie fixes, daarna niets meer gevonden (2026-10-06).**
  *(Gemeld door Maarten, 2026-09-28.)*

  Maarten ziet op zijn iPhone dat de weergave niet klopt. **Wat er precies
  misgaat staat hier nog niet** — dat is het eerste dat erbij moet, want de
  verdachten hieronder geven verschillende symptomen en de juiste diagnose
  scheelt een halve dag gokken.

  **Zeg er dus bij: welke pagina, staand of liggend, en wát er misgaat** —
  loopt er iets over de rand, zit er een strook wit onderaan, springt de
  navigatiebalk bij het scrollen, of zoomt het scherm in als je een veld
  aantikt?

  ### Vijf verdachten, gevonden door de CSS na te lopen (2026-09-28)

  1. **`min-height: 100vh` staat op zes plekken** (`components.css` 284 en
     891, `pages/index.css` 14, `pages/profiel.css` 5 en 173). Dit is dé
     klassieke iOS-Safari-bug: `100vh` is daar de hoogte **zonder** de
     adresbalk, dus een vol-scherm-blok is altijd een stuk hoger dan wat je
     ziet. Gevolg: een extra scroll van 60–100px en inhoud die onder de
     onderbalk verdwijnt. Oplossing is `100dvh` met `100vh` als terugval —
     `dvh` wordt nergens in de codebase gebruikt.
  2. **`backdrop-filter: blur()` op drie plekken** (`pages/artikel.css` 38 en
     350, `pages/profiel.css` 191). Op iOS is dat duur, en in combinatie met
     `position: fixed` geeft het flikkering bij het scrollen.
  3. **De vaste navigatiebalk.** `position: fixed` en `sticky` staan door
     elkaar in `global.css` en `components.css`. Op iOS verschuift de
     viewport wanneer de adresbalk in- en uitklapt, en dat is precies het
     moment waarop een vaste balk lijkt te springen.
  4. **`env(safe-area-inset-bottom)` wordt maar één keer gebruikt**, in de
     cookiebalk (`components.css` 1146). Alle ándere vaste elementen — het
     deelmenu, de modals op `profiel.html` — houden geen rekening met de
     homebar van een iPhone zonder thuisknop.
  5. **Invoervelden onder 16px.** iOS zoomt automatisch in zodra je een veld
     aantikt dat kleiner is dan 16px, en zoomt daarna niet terug. De
     inlogvelden gebruiken `--text-md` (precies 16px, dus goed), maar
     `--text-base` is 15,2px en `--text-sm` 13,6px. Elk veld met die tokens
     is verdacht.

  ### ✅ Twee van de vijf gerepareerd (2026-10-02)

  **Verdachte 1 — `100vh`.** Onder elk van de acht échte `100vh`-regels
  (`components.css` ×2, `pages/index.css`, `pages/profiel.css` ×2, en inline
  in `index.html`, `binnenkort.html` en `thanks.html`) staat nu een
  `100dvh`-tweeling. Een browser die `dvh` niet kent negeert die regel en
  houdt `vh`, dus er kan niets achteruitgaan. Gemeten op 375×812: `dvh`
  ondersteund, toegepast op het parkeerbericht, `body` en het artikelraster,
  minimumhoogte exact de schermhoogte, geen horizontale scroll.

  **Verdachte 5 — invoervelden onder 16px.** Eerst gemeten in plaats van
  aangenomen: de zeven velden op `profiel.html` zaten al op precies 16px.
  **De twee op `feedback.html` niet** — het tekstvak op 14,72px en het
  e-mailveld op 13,12px. Die erfden hun grootte via `font: inherit`. Nu
  `font-size: max(16px, 1em)`; daarna alle negen velden op 16px. Plus een
  vangnet in `global.css` voor toekomstige velden, met lage specificiteit
  zodat het niets aan bestaande velden verandert.

  `CACHE_NAME` → v38 (`global.css`, `components.css` en `index.html` staan in
  de precache).

  **Verdachte 2 — `backdrop-filter` (2026-10-06).** Stond op vier plekken
  zónder `-webkit-backdrop-filter`. Safari kent de versie zonder voorvoegsel
  pas sinds iOS 18; op oudere iPhones werd het wazige glasvlak dus niet
  getekend. Nu staat de `-webkit-`-variant ernaast in `pages/artikel.css`
  (×2), `pages/profiel.css` en de verwijdermodal in `profiel.html`. Geen van
  die bestanden staat in de precache, dus geen bump.

  **Maarten heeft daarna op telefoon én Mac Mini getest, in Chrome én Safari,
  en niets meer gevonden.** Wat hij op 28 september zag is niet meer terug te
  halen; het kan zijn dat de fixes van 2 oktober het al oplosten. Dat
  verklaart ook waarom het `backdrop-filter`-gat op zijn toestel niet
  opviel: dat heeft een recente iOS-versie.

  **Niet aangepakt, bewust:** verdachte 3 (de vaste navigatiebalk) en 4
  (`safe-area-inset`). Zonder symptoom is dat gokken, en de viewport-meta
  heeft geen `viewport-fit=cover`, dus `env(safe-area-inset-*)` is overal
  0 en Safari houdt zelf de homebar vrij. **Komt er weer iets boven, heropen
  dit punt met de pagina en wat er misgaat.**

  ### Waarom dit vóór de lancering moet

  Het grootste deel van je publiek komt via een telefoon binnen, en op een
  positief-nieuwssite is de eerste indruk het product. Een pagina die
  onderaan een lege strook heeft of waar de balk bij elke scroll verspringt,
  leest als slordig — ook als de inhoud goed is.

  Bovendien is de meting elders al gedaan: punt 41 stelde vast dat de site
  nergens overloopt, óók niet op 320px. Maar dat is gemeten in een
  bureaublad-browser op smal formaat, en **dat is niet hetzelfde als iOS
  Safari** — precies de aanname die dit punt onderuithaalt.

  *(Maarten meldt wat hij ziet; ik doe de diagnose en de fix. Puur visueel,
  dus geen PR nodig — wel testen op het echte toestel, want een
  bureaublad-browser op telefoonformaat bootst deze bugs niet na.)*

- [ ] **66. Redesign v3: ontwerpbesluiten en wat er technisch van klopt.**
  *(Maarten, 2026-10-29. Bron: Figma "UI Kit — BrightNews.online", pagina
  "Webdesign", frame "v3 · Besluiten". v1 valt af, v3 bouwt voort op v2.
  **Volgende stap: v4, eerst alleen desktop, ontworpen binnen de grenzen
  hieronder.**)*

  Per besluit staat erbij of het zo gebouwd kan worden. **Drie besluiten
  botsen met de werkelijkheid** (de edities, de anonieme gratis artikelen en
  de foto-regel); die moeten opnieuw bekeken worden vóór er gebouwd wordt.

  ### Besloten — en kan zo

  - **Eén groen: `#186F49`** vervangt `#32CD32`. Wit op het oude groen haalt
    maar 2,12:1, op het nieuwe 6,16:1. Geel `#FFC933` blijft merkaccent;
    nooit wit op geel (1,54:1), donkere tekst mag (10,9:1). Success-meldingen
    gebruiken dezelfde groenreeks. Dit vervangt het eerdere besluit "één
    groen, `#32CD32`".
    *Technisch: groter dan het lijkt.* `#32CD32` staat ook hard in de
    `theme-color` van 14 rootpagina's en van **1.410 archiefpagina's**, in 3
    CSS-bestanden, `manifest.json` (PWA), `js/beeldkaart.js`,
    `backend/stuur-mails.js`, en in het logo zelf (`brightnews-logo.png`, het
    woord "News") plus de favicons en PWA-iconen. Het archief vraagt een
    eenmalig vervangscript, net als bij de footerlinks in september.
  - **Categorieën = de zes uit de pijplijn.** Tech, Gezondheid, Wetenschap,
    Lifestyle, Milieu, Financiën. *Technisch: dat zijn nu al precies de
    Nederlandse labels*, dus er verandert niets. Wel een valkuil: de slug van
    een categoriepagina wordt afgeleid van het label
    (`generate-categorieen.js:59`, `generate-articles.js:139`). Wie ooit een
    label aanpast, verandert ongemerkt 30 URL's. Advies: de slugs vastzetten
    in een vaste tabel.
  - **Tekst op foto:** token `--text-on-image` (altijd wit, ook in dark
    mode) op vaste scrim-tokens. Geen bruikbare foto → merkbeeld. Kan zo.
  - **Letters:** Bricolage Grotesque (koppen) en Figtree (tekst), zelf
    gehost als woff2 met latin-ext. Beide OFL. Bricolage heeft drie
    variabele assen en is groot; alleen de gewichtsas meenemen. Mails
    vallen in de meeste mailprogramma's terug op een systeemletter.
  - **Mobiel eerst:** elke nieuwe pagina eerst op 390 px.
  - **Nieuwe pagina's:** Archief (`archief.html`), Thema-overzicht
    (`themas/{taal}/index.html`), Zo kiezen we (`zo-kiezen-we.html`).
    *Technisch:* het archief kan statisch uit `articles/manifest.json`,
    maar dat bevat alleen titels, slugs en datums, **geen foto's of
    samenvattingen**. Een archief met beelden vraagt een uitgebreider
    manifest, en dat werkt alleen vooruit.

  ### Besloten — maar botst met de data

  - **Edities op 02:00 en 14:00, en de homepage is één editie.** Gemeten
    over 64 runs (5 september t/m 2 oktober):
    - **gemiddeld 3,7 artikelen per run**; 40 van de 64 runs leverden er 3
      of minder op, 13 runs nul. Het ontwerp rekent met 14.
    - de runs **starten uren te laat**: GitHub vertraagt geplande runs onder
      drukte. De nachtrun begon 28× rond **06:00**, de middagrun tussen
      **17:00 en 21:00**. Sinds 25 oktober (wintertijd) valt `0 0,12 * * *`
      UTC bovendien op 01:00 en 13:00.
    Een "dunne editie" is dus geen uitzondering maar de normale toestand, en
    "02:00" of "14:00" op de site klopt vrijwel nooit. Opties: een editie
    per **dag** (beide runs samen, gemiddeld ±7 verhalen), de **echte
    bijwerktijd** tonen uit de data in plaats van een vaste tijd, of de
    pijplijn meer laten opleveren (dat is een besluit over de
    selectiedrempel, met Erik). *Technisch kan groeperen per run al:*
    `artikel.date` is het moment van verwerken, niet de brondatum.
  - **Foto-regel in de pijplijn** (beeld onder 800 px, logo of effen vlak →
    geen foto). Breedte meten kan zonder nieuwe afhankelijkheid, door de
    eerste bytes van het bestand te lezen. "Logo of effen vlak" herkennen
    vraagt pixelanalyse, en daarmee een native bibliotheek als `sharp`, of
    een benadering (`logo` in de URL, extreme verhouding). Backendwerk, dus
    een PR langs Erik.

  ### Voorstel — nog af te stemmen met backend

  - **Metered paywall: anoniem 3 → gratis account 5 → Premium.** De stap
    "anoniem 3" kan niet met de huidige opzet. De volledige tekst zit
    server-side achter `lees_artikel()`, en zonder account is er niets om
    een teller aan te hangen. Dat kan alleen met Supabase *anonymous
    sign-ins*, en Supabase raadt daarbij een captcha aan tegen misbruik. Die
    captcha is een extern script, en dat botst met de CSP-regel. Advies:
    lanceren met het model uit PR #15 (anoniem → samenvatting met "maak een
    gratis account", account → 5 per maand) en "anoniem 3" pas toevoegen als
    blijkt dat die drempel lezers kost.

  ### Wat het redesign echt kost

  - Navigatie en footer staan los gekopieerd in 13 pagina's, het
    artikelsjabloon en drie generators. **Eerst een klein script bouwen dat
    ze vanuit één bron in alle pagina's zet**, anders wordt elke
    v3-aanpassing vijftien keer hetzelfde werk.
  - Het archief (3.470 pagina's) heeft één uniforme opbouw (steekproef:
    `detail-container`, `detail-header`, `article-body`). Een re-skin met
    alleen CSS komt er dus vanzelf aan. Verandert de HTML van het artikel,
    dan is een migratiescript nodig, want regenereren uit data kan niet: het
    manifest heeft geen samenvattingen of beelden.
  - `CACHE_NAME` bumpen, en alle nieuwe teksten in vijf talen.
  - **Eerst moet het nieuws weer draaien** (punt 26). Zonder nieuwe
    artikelen is het editiemodel niet met echte data te testen.

  ### Donkere modus

  **Besluit Maarten (2026-10-29):** standaard het systeem volgen; gebruikers
  kunnen het aanpassen in de instellingen van de site. Die instellingen moeten
  dus ook zonder account bereikbaar zijn (zie hieronder), en mogen geen pop-up
  zijn. Ontwerp volgt in v4.

  Oorspronkelijk advies, staat nog:
  - **Standaard het systeem volgen** (`prefers-color-scheme`). Dan hoeft de
    meeste mensen nooit iets in te stellen.
  - **Een keuze Systeem / Licht / Donker in hetzelfde menu als de taal**, zodat
    óók bezoekers zonder account erbij kunnen. Opslaan in de browser; voor
    ingelogde lezers later eventueel ook in het profiel.
  - **Niet vragen bij het registreren**: dat is een extra stap in de
    belangrijkste conversiestap, en de meeste bezoekers registreren nooit.
    Alleen in de accountinstellingen zetten heeft hetzelfde probleem.
  - Een klein script in de `<head>` zet het thema vóór de eerste weergave,
    zodat het scherm niet eerst wit flitst (de CSP staat inline scripts
    toe). Mails en Instagram-kaarten blijven licht.
  - **Volgorde:** de tokens meteen in v3 meenemen (goedkoop), de donkere
    modus zelf pas na de lancering. Dat verdubbelt anders het testwerk op
    elke pagina.

  ### v4 nagelopen (2026-10-29) — op naar v5

  v4 (alleen desktop) is grotendeels te bouwen. Gemeten in de data:
  - **De feed beslaat 17 dagen** (149 artikelen), het archief 28 dagen
    (694 artikelen sinds 1 september). Vandaag én gisteren zijn er dus altijd.
  - **Een dagoverzicht is er op 16 van de 17 dagen**, maar het wordt aan het
    eind van de dag gemaakt (meestal rond 20:00) of de volgende ochtend.
    Overdag is het nieuwste overzicht dus dat van gisteren.
  - **Het dagoverzicht heeft `refs`** (id en titel van elk artikel erin). Die
    id's zijn terug te vinden in de feed, dus kop, categorie, samenvatting,
    bron en link per verhaal zijn wél te tonen. Een fotobijschrift bestaat
    niet.
  - **Het archief kent van oudere dagen alleen titels, slugs en datums**
    (`articles/manifest.json`). *Gecorrigeerd 2026-10-29:* de git-geschiedenis
    van `data/news_nl.json` (231 versies sinds februari) bevat wél categorie,
    foto en samenvatting. In een steekproef (elke 6e versie) waren 581 van de
    694 artikelen terug te vinden. Een eenmalig script kan het manifest
    daarmee aanvullen; daarna schrijft `generate-articles.js` die velden zelf
    weg. De oude artikelpagina's zelf helpen niet: maar 207 van de 694 linken
    naar hun categorie.

  Besluiten van Maarten voor v5: altijd de editie van vandaag **en**
  gisteren tonen, geen bron en tijd op de fotokaarten van de homepage, het
  dagoverzicht groot bovenaan, en eerdere edities via het archief.

  ### v5 nagelopen (2026-10-29)

  Grotendeels te bouwen. **Eén aanname in het ontwerp klopt niet:** het
  dagoverzicht gaat altijd over **gisteren** (26 van de 26), en wordt pas de
  dag erna gemaakt, rond 06:00 of rond 20:00. Tot dat moment is het nieuwste
  overzicht dat van eergisteren. Nodig:
  - **ontwerp:** het blok "Gisteren" in twee staten (compact als het
    overzicht van gisteren er al is, met foto's als dat niet zo is), en het
    label boven het overzicht naar zijn eigen `digest_date`;
  - **backend (Erik):** het overzicht van gisteren altijd in de eerste run
    van de dag maken, en dubbele overzichten voor één dag weggooien (29 en
    30 september hebben er elk twee).

  Verder open in Figma: Thema van de week / Thema-overzicht, de
  categoriepagina met de oude chips, de knop "Lees het origineel" die buiten
  het artikelframe valt, en de eindtekst "Morgenochtend…" (er komt 's middags
  nog een run, dus neutraler formuleren).

  ### Fase 3: de pagina's als voorbeeld (2026-10-29, branch `redesign/v5-paginas`)

  Af, als noindex-voorbeeld naast de live pagina's (de live pagina's zijn niet
  aangeraakt): `v5-home.html`, `v5-dagoverzicht.html?datum=…`,
  `v5-archief.html`, `v5-editie.html?datum=…` en `v5-artikel.html?id=…`.
  Pagina-JS in `js/v5/<pagina>.js` met gedeelde bouwstenen in
  `js/v5/gedeeld.js`; paginaopbouw in `css/v5/paginas.css`. Nieuwe
  componenten (Digest card, Archive day, Month heading, Page head, Note,
  Source item, Share bar, Source attribution, Story card lg en "Show meta",
  en een Melding voor `showNotification()`) staan in `componenten.css` en op
  `stijlgids.html`. Acht nieuwe iconen in `assets/iconen.svg`. 63 nieuwe
  vertaalsleutels (`v5_…`) in alle vijf talen. Getest in licht en donker, op
  1440 en 375 px, met toetsenbord, in alle vijf talen.

  **Testen zolang de data stilstaat:** `?vandaag=2026-10-02` laat elke
  v5-pagina doen alsof het die dag is (blijft bewaard bij doorklikken).
  Zonder parameter geldt de echte dag, en dan zijn Vandaag en Gisteren leeg
  (punt 26).

  Afwijkingen van Figma, met reden:
  - **Het dagoverzicht is er per categorie, niet per dag** (2 à 3 per dag).
    De homepage toont daarom "Het goede nieuws van {weekdag}" met de
    samenvatting van het rijkste overzicht en de bronnen van alle
    overzichten samen. De dagoverzichtpagina zet ze onder elkaar met elk een
    eigen tussenkop, en maakt één genummerde bronnenlijst; [1]-verwijzingen
    in de tekst linken naar dat nummer. De h1 is daarom zonder dubbele punt
    en ondertitel, en de meta toont alleen de dag, geen tijd (het overzicht
    wordt pas de dag erna gemaakt).
  - **Eindtekst:** "In de loop van de dag kunnen er nieuwe bij komen" in
    plaats van "Morgenochtend…" (er komt 's middags nog een run).
  - **Gisteren zonder verhalen** heeft geen frame; daar staat de Day empty
    met de tekst van de lege archiefdag.
  - **Archief:** per keer een week (7 dagen) in plaats van 5.
  - **Oudere editie:** koppen zonder categorie, want het manifest kent die
    niet (zie hieronder).
  - **Artikel:** de header toont "Inloggen" in plaats van "Mijn account";
    het voorbeeld kent geen ingelogde staat.
  - **Geen foto of foto laadt niet → merkbeeld** (zoals Figma), niet de
    reservefoto's van de huidige site.
  - Deelknoppen gebruiken de officiële logo's (Figma vraagt dat in de
    componentbeschrijving); WhatsApp en X komen uit Simple Icons (CC0).
  - Mobiel is niet ontworpen: de rasters vallen terug op 2 en 1 kolom.

  **Abonnementen (2026-10-29):** `v5-abonnementen.html` volgt de frames
  "Abonnementen · Desktop" en de foutstaat "vinkje vergeten", met de
  besluiten: Shine voorgeselecteerd, samenvatting vóór de knop (vandaag €0,00
  en de datum vandaag + 30 dagen), verplicht vinkje voor het
  herroepingsrecht met Field error zonder pop-up, de vergelijking als echte
  tabel, de FAQ als `<details>`, en "Probeer Premium" in de header verborgen.
  `?plan=maandelijks` kiest Glow voor; de paywall in het artikel geeft het
  gekozen plan zo mee. Nieuwe tokens uit Figma: `--feedback-success-*`,
  `--feedback-error-fg` (licht en donker) en `--section-md`.
  Afwijkingen: de antwoorden op FAQ 2 t/m 4 staan niet in Figma (alleen de
  vragen) en zijn geschreven uit wat de site nu doet; **Erik: klopt
  "wisselen via Abonnement beheren"?** "Log in", "algemene voorwaarden" en
  "refundbeleid" hebben nog geen v5-pagina en dus geen link.

  **Inloggen en registreren (2026-10-30):** `v5-inloggen.html` volgt de
  frames "Inloggen · Desktop" (inloglink, wachtwoord, fout, inloglink
  verstuurd) en "Account maken · Desktop", met de besluiten: één pagina met
  twee tabbladen, elk met een eigen adres (`?tab=account`), de inloglink als
  standaard, het wachtwoordveld pas na die keuze, "Wachtwoord tonen" als
  gewoon vinkje, de juiste `autocomplete` per veld, de foutmelding bovenaan
  de kaart zonder te verklappen wat er mis is (met de uitweg "Stuur me een
  inloglink"), en geen "Inloggen" of "Probeer Premium" in de header.
  `?next=` blijft bij het wisselen van tabblad bewaard. Inloggen zelf is
  niet gekoppeld; de staten bekijk je met `?staat=fout` en
  `?staat=verstuurd&email=…`. Nieuwe tokens uit Figma:
  `--feedback-error-bg`, `--layout-form-width` en `--form-label-offset`.
  Nog zonder link (pagina bestaat in v5 nog niet): algemene voorwaarden en
  privacyverklaring ("Wachtwoord vergeten?" linkt sinds 2026-11-02). Het wachtwoordveld bij "Account
  maken" met een wachtwoord is niet apart ontworpen; het volgt het voorstel
  uit de besluiten (hulptekst "Minstens 8 tekens").

  **Mijn account (2026-10-30):** `v5-profiel.html` volgt de frames "Mijn
  account · Desktop" (Gratis, Premium (proefperiode), Promocode onbekend),
  met de besluiten: de status als badge naast "Je abonnement", het
  leestegoed in tekst met de Credit meter alleen als beeld, één primaire knop
  (alleen bij een gratis account: "Probeer Premium 30 dagen gratis"),
  "Abonnement beheren" secundair met het icoon voor een andere site, de
  promocodefout als Field error zonder pop-up, en weergave en taal met
  dezelfde keuzeknoppen als het instellingenpaneel (die twee lopen nu
  gelijk; `js/v5/schil.js` koppelt elke radiogroep met `data-instelling`).
  De header toont "Mijn account" in plaats van "Inloggen" zodra `<body>`
  `data-ingelogd` heeft; in het voorbeeld zet alleen deze pagina dat.
  Nieuwe componenten (ook op de stijlgids): Toggle, Credit meter, Badge md
  Neutral en Button Tertiary. Het account is niet gekoppeld: e-mailadres,
  leestegoed en abonnement zijn voorbeeldwaarden uit het adres
  (`?staat=premium`, `?staat=promofout`, `?gelezen=0` t/m `5`, `?email=`);
  de datums zijn echt (tegoed weer bij 0 op de 1e van de volgende maand,
  proefperiode vandaag + 30 dagen). Toepassen, Uitloggen, Abonnement beheren
  en de mails-toggle melden dat het voorbeeld niet gekoppeld is.
  Afwijkingen en open punten:
  - `.type-heading-md` stond op 500; Figma (Heading/md) zegt SemiBold
    (600, −0,5%). Rechtgezet in `css/v5/basis.css`; de klasse werd alleen
    op de stijlgids gebruikt.
  - Nog zonder link: "Wijzigen" (e-mailadres), "Wachtwoord instellen" en
    "Account verwijderen". De bevestigingsstap voor verwijderen is nog niet
    ontworpen (Maarten, Figma).
  - De andere statussen uit de besluiten (Premium actief, Opgezegd,
    Betaling mislukt) hebben geen frame en zijn dus niet gebouwd. Daarvoor
    is ook een Badge Warning nodig, met tokens die nog niet bestaan.
  - Mobiel valt terug op één kolom; de knop "Mijn account" in de header
    verdwijnt onder 600 px, net als "Inloggen".

  **Wachtwoord vergeten (2026-11-02):** `v5-wachtwoord-vergeten.html` volgt
  de vier frames "Wachtwoord vergeten · Desktop" (Formulier, Fout:
  e-mailadres onvolledig, Mail verstuurd, Nieuw wachtwoord kiezen) met de
  besluiten: zelfde opbouw als inloggen, header zonder "Inloggen" en
  "Probeer Premium", "Terug naar inloggen" bovenaan als tertiaire knop met
  pijl, en onder de knop de uitweg "Log in met een inloglink". De fout komt
  alleen bij een onvolledig e-mailadres, als Field error met aria-invalid en
  de focus terug naar het veld; de controle gebeurt in de browser (een punt
  in het domein is verplicht, want `jan@voorbeeld` laat de browser zelf
  door). "Kijk in je mail" zegt "Hoort … bij een account?", zodat de pagina
  niet verklapt of een account bestaat. Staten bekijken: `?staat=fout`,
  `?staat=verstuurd&email=…` en `?type=recovery&email=…` (nieuw wachtwoord
  kiezen). "Wachtwoord vergeten?" op `v5-inloggen.html` linkt er nu naartoe.
  Stuur link, Stuur opnieuw en Wachtwoord opslaan controleren de velden en
  melden dan dat het voorbeeld niet gekoppeld is. Niet gebouwd: de staat
  "link verlopen". Die staat alleen als tekst in de besluiten (formulier met
  een Alert Warning) en de Alert heeft nog geen variant Warning; daarvoor
  ontbreken de tokens (zelfde punt als de Badge Warning hierboven).

  #### Back-end voor v5 (Claude, sessie Maarten)

  1. **Eerst moet het nieuws weer draaien (punt 26).** Zonder nieuwe
     artikelen tonen de homepage en het archief vooral lege staten.
  2. **Eén dagoverzicht per dag**, of een vast veld waarmee de front-end de
     overzichten van één dag als één geheel kan tonen (titel voor de dag,
     samenvatting van de dag). Nu zijn het er 2 à 3, per categorie.
  3. **De tekst van een dagoverzicht in de publieke data is afgekapt**
     (eindigt op "…"). Op de dagoverzichtpagina staat dus een afgebroken
     tekst. Besluiten: is het dagoverzicht gratis (dan de volledige tekst in
     `news_<taal>.json`), of komt het achter dezelfde paywall?
  4. **Het manifest aanvullen met categorie** (en liefst foto en
     samenvatting), zodat oudere edities de categorie tonen zoals Figma. Het
     eenmalige script uit de git-geschiedenis staat hierboven al beschreven.
  5. **Een storing is niet te onderscheiden van een lege dag.** 3 t/m 28
     oktober staan in het archief als "Op deze dag haalde geen enkel verhaal
     onze lat", terwijl de pijplijn stillag. Nodig: per dag of de runs
     gelukt zijn (bijvoorbeeld een klein runlog naast het manifest), zodat
     de front-end "storing" anders kan tonen dan "niets goed genoeg".
  6. ✅ **Gekoppeld op 2026-11-12** (vervroegd van 14 november). De staat en de
     volledige tekst komen uit `lees_artikel()`; bij een storing de
     samenvatting zonder paywall en een melding, nooit onterecht "op". De
     paywallknoppen geven het artikel mee als `?next=`. In de PR met
     `supabase/account-koppeling-2026-11-12.sql` geeft `lees_artikel()` nu
     `geen_tekst` vóór "op" (het tweede punt uit TODO 59). Het eerste punt
     uit 59 (maandtotaal bij een al gelezen artikel) is in v5 geen probleem:
     de regel zegt "nog {x} van {n}", en dat klopt ook dan.
     Oorspronkelijke tekst: **De echte paywallstaat** uit `lees_artikel()` (PR #15): niet ingelogd,
     tegoed over, tegoed op, Premium. Het voorbeeld toont nu altijd staat 3.
     Daarvoor moeten de v5-pagina's Supabase en `js/auth.js` laden; dan wint
     ook de oude `showNotification()` van de nieuwe Melding, en die moet dan
     naar de v5-opmaak. In Figma ontbreken de paywalltypes Account en Credit
     nog als frame (Maarten).
  7. ✅ **Gekoppeld op 2026-11-12** (vervroegd van 15 november). Met vinkje naar
     de Stripe-betaallink uit `js/betaal-config.js` met `client_reference_id`,
     `prefilled_email` en `locale`. Niet ingelogd: eerst een gratis account
     (`?tab=account`), daarna terug met het plan en het artikel bewaard. Al
     Premium: naar Mijn account, zodat niemand twee abonnementen afsluit.
     Terug met de terugknop: de melding "Je bent terug van Stripe" en het
     vinkje weer leeg (`?staat=terug` om te bekijken).
      **Nog door Maarten in Stripe (dashboard, live):** bij beide
      betaallinks "Na betaling: doorsturen naar je website" op
      `https://brightnews.online/v5-bedankt.html` (vanaf 18 november
      `bedankt.html`, met de echte adressen), en in het klantportaal de
      terugkeerlink naar Mijn account. Testen in de testmodus vraagt
      testbetaallinks en tijdelijk `STRIPE_ALLOW_TEST=true` plus
      `STRIPE_WEBHOOK_SECRET_TEST` op de webhook; daarna weer uit.
     Oorspronkelijke tekst: **De afrekening op `v5-abonnementen.html` koppelen** (betalingen, dus PR
     langs Erik). De knop controleert nu alleen het vinkje en meldt dan dat de
     betaling in het voorbeeld nog niet gekoppeld is. Het gekozen plan staat
     in `input[name=plan]` (`jaarlijks` of `maandelijks`), en de paywall geeft
     het al mee als `?plan=`. Open vraag uit Figma: moet je ingelogd zijn vóór
     Stripe Checkout? Zo ja: niet ingelogd → naar de inlogpagina met
     `?next=abonnementen` en daarna terug, met het plan bewaard. Juridische
     tekst bij het vinkje nog laten controleren.
  8. ✅ **Gedaan op 2026-11-12** (planning 18 november); zie de planning.
     Oorspronkelijke tekst: **Bij de lancering:** de v5-pagina's hernoemen naar de echte adressen
     (`index.html`, `archief.html`, het artikelsjabloon) en die adressen in
     `partials/v5/` en `js/v5/gedeeld.js` (`url`) zetten. Sinds 2026-10-29
     linken de v5-pagina's alleen naar elkaar; een pagina die in v5 nog niet
     bestaat (Thema's, de categorieën, artikelen van vóór de feed) staat er
     zonder link. `v5-404.html` wordt dan `404.html` (GitHub Pages toont die
     vanzelf). Ook
     de koppen van een oudere editie zijn daardoor nog geen links, terwijl
     de uitlegnotitie zegt dat elke kop het artikel opent.
  9. ✅ **Gekoppeld op 2026-11-13** (Maarten, met Claude). Supabase laadt nu
     op elke v5-pagina (via `partials/v5/footer.html`, CSP met `connect-src`
     naar Supabase); `js/v5/schil.js` zet `data-ingelogd` en `data-premium`.
     Inloglink (`signInWithOtp`), wachtwoord (`signInWithPassword`), account
     maken (`signUp` of inloglink) met `preferred_lang` en
     `geen_welkomstmails` in `user_metadata`, terug naar `?next=`, "Stuur
     opnieuw" na 60 seconden, uitloggen in Mijn account. Al ingelogd op de
     inlogpagina: meteen door. Getest met een nepversie van Supabase in de
     browser (alle routes), en de echte verbinding met een leesaanroep.
     **Nog door Maarten:** in Supabase → Authentication → URL Configuration
     bij Redirect URLs `https://brightnews.online/**` laten staan of
     toevoegen, en voor lokaal testen `http://localhost:8945/**`. Anders
     stuurt de inloglink je naar de Site URL in plaats van terug naar de
     pagina. ✅ Redirect URLs staan goed (2026-11-12, Maarten). Daarna één
     keer echt testen met een wegwerpadres.
     **Uit de review (2026-11-12), verwerkt:** een open redirect via
     `?next=/%09/evil.com` (nu `B.eigenPad()`, ook op Bedankt); "te vaak"
     bij het versturen van een mail toont nu ook "Kijk in je mail", omdat
     Supabase alleen bestaande adressen remt. **Blijft bestaan, en is
     inherent aan Supabase:** wie zelf de API aanroept met de publieke
     anon-key, ziet aan `shouldCreateUser: false` of een adres een account
     heeft. De pagina verklapt het niet. **Te overwegen (Maarten):**
     Authentication → Providers → Email → "Secure password change" aan,
     zodat een ingelogde sessie niet zonder het oude wachtwoord een nieuw
     kan kiezen.
     Oorspronkelijke tekst: **Inloggen koppelen op `v5-inloggen.html`** (Supabase, Erik): inloglink
     per mail (magic link), inloggen met wachtwoord, account maken met of
     zonder wachtwoord, en daarna terug naar `?next=` (anders Mijn account).
     Af te stemmen: de wachtwoordregel (voorstel: minstens 8 tekens) en
     "Stuur opnieuw" pas na 60 seconden, met de knop zolang uitgeschakeld.
     De foutmelding mag nooit verklappen of een e-mailadres bestaat.
     Bij Account maken ook de taal van de lezer en het vinkje "Stuur me geen
     welkomstmails" (`geen_welkomstmails`) opslaan; zie TODO 74 en 75.
  10. ✅ **Gekoppeld op 2026-11-12** (vervroegd van 14 november). Niet ingelogd →
      Inloggen. Staten: gratis (met tegoed), proefperiode, Premium, opgezegd,
      betaling mislukt en Premium via een promocode; te bekijken met
      `?staat=`. De mails-schakelaar via `mails_aan()`/`zet_mails()`,
      promocodes via `redeem_promo_code()` met een melding per reden,
      Abonnement beheren opent het klantportaal met het adres ingevuld.
      Wachtwoord instellen of wijzigen gaat via een herstelmail (zo kan een
      open sessie alleen het wachtwoord niet veranderen). **Besluiten
      genomen:** Account verwijderen gaat via Contact (onderwerp "Mijn
      account of gegevens verwijderen"), zoals de privacyverklaring al zegt;
      E-mailadres wijzigen staat er niet meer (nog niet ontworpen; tot dan
      via Contact); weergave en taal per apparaat, niet per account (na de
      lancering). ✅ **Back-end live sinds 2026-11-12** (PR #19: beide
      SQL-bestanden gedraaid, webhook versie 8).
      Zonder die PR toont Mijn account Premium zonder onderscheid en staat
      de mails-schakelaar uit. Bestaande Premium-lezers krijgen hun
      `abo_status` pas bij het volgende Stripe-event; tot dan "Premium" met
      "Volgende betaling".
      **Uit de review (2026-11-12), verwerkt:** geen tweede abonnement
      (Abonnementen haalt het profiel vers op en blokkeert ook bij een
      lopend abonnement met een mislukte betaling; de webhook koppelt een
      tweede klant niet als er al een abonnement loopt), late of herhaalde
      Stripe-events zetten Premium niet meer terug aan (`stripe_event_op`,
      en `premium_until` op nu in plaats van null bij opzeggen; getest in
      `supabase/functions/stripe-webhook/volgorde.test.mjs`), en een paar
      kleinere punten. **Besloten (Maarten, 2026-11-12): alle vijf zoals
      hieronder geadviseerd, dus niets bouwen.** (1) zo laten en na een paar
      maanden kijken of mensen het doen; (2) geen respijt, Mijn account legt
      het uit; (3) handmatig terugbetalen in Stripe; (4) zo laten, promocodes
      zijn voor testers; (5) alleen onthouden. De punten:
      1. Wie opzegt, kan meteen opnieuw 30 dagen gratis proberen (Stripe
         beperkt de proef niet tot één keer). Eventueel een aparte betaallink
         zonder proef voor wie al eens een abonnement had.
      2. Bij een mislukte betaling gaat Premium meteen uit, terwijl Stripe
         nog dagen opnieuw probeert. Een paar dagen respijt kan.
      3. Wie toch twee keer afrekent (twee tabbladen tegelijk), krijgt het
         tweede abonnement niet gekoppeld; dat staat als 🚨 in het log van
         de webhook en moet in Stripe worden terugbetaald.
      4. Een lopende promocode-termijn en een abonnement delen één
         `premium_until`: wie met een promocode abonneert of later opzegt,
         verliest de rest van de promotermijn. Bewust zo laten, of de
         promocode een eigen einddatum geven?
      5. Een betaallink zonder proefperiode: de webhook vangt de volgorde in
         dezelfde seconde nu af (getest), maar test zo'n link apart in de
         testmodus voor je hem gebruikt.
      Oorspronkelijke tekst: **Mijn account koppelen op `v5-profiel.html`** (Supabase en Stripe,
      dus PR langs Erik). Nodig per lezer: e-mailadres, inlogmanier (heeft
      hij een wachtwoord? dan "Wachtwoord wijzigen"), status (gratis,
      proefperiode, Premium actief, opgezegd met einddatum, betaling
      mislukt), plan en einddatum van de proefperiode, en het aantal
      gelezen artikelen deze maand (het tegoed begint opnieuw op de 1e om
      00:00 Nederlandse tijd). Verder: `<body data-ingelogd>` zetten op elke
      v5-pagina zodra iemand ingelogd is, "Abonnement beheren" laten
      doorsturen naar het Stripe-klantportaal, Uitloggen, de mails-toggle
      bewaren, en weergave en taal bij het account opslaan zodat ze op elk
      apparaat gelden. Open vragen uit Figma: wat doet een promocode
      (gratis Premium-periode of korting), en hoe gaat Account verwijderen
      bij Premium (eerst opzeggen in het klantportaal)?
  11. ✅ **Gekoppeld op 2026-11-13**, samen met punt 9: `resetPasswordForEmail`
      terug naar `?type=recovery`, `updateUser` met aparte meldingen voor te
      kort en "zelfde als nu", een verlopen link toont het formulier met de
      waarschuwing. Voorbeeldstaten nu `?staat=nieuw` en `?staat=verlopen`.
      Oorspronkelijke tekst: **Wachtwoord herstellen koppelen op `v5-wachtwoord-vergeten.html`**
      (Supabase, Erik). "Stuur link" vraagt de herstelmail aan
      (`resetPasswordForEmail`) met als terugadres deze pagina met
      `?type=recovery`; "Kijk in je mail" verschijnt altijd, ook bij een
      onbekend adres. Op `?type=recovery` het nieuwe wachtwoord opslaan
      (`updateUser`), daarna ingelogd door naar Mijn account. Af te stemmen
      (staat in de besluiten): minimale lengte (voorstel 8, zoals bij
      account maken), hoe lang de link geldig is, en "Stuur opnieuw" pas na
      60 seconden. Een verlopen link toont het formulier met een Alert
      Warning "Deze link is verlopen. Vraag een nieuwe aan."; die variant
      bestaat sinds 2026-11-02 (`.alert--waarschuwing`).
  12. ✅ **Gekoppeld op 2026-11-12** (vervroegd van 15 november). Vraagt elke 2
      seconden het profiel op tot Premium aanstaat; plan, eerste betaling
      (`proef_tot`) en e-mailadres uit profiel en sessie; "Verder lezen" naar
      het artikel uit `?next=` of uit wat Abonnementen bewaarde. Niet
      ingelogd in deze browser: eerst inloggen, dan terug. Besluit: Stripe
      stuurt de bevestigingsmail (Managed Payments), niet wij.
      Oorspronkelijke tekst: **Bedankt koppelen op `v5-bedankt.html`** (Stripe en Supabase, dus PR
      langs Erik). Stripe Checkout stuurt na de aanmelding hierheen, met
      `?next=` als de lezer van een artikel kwam. Nodig: een vraag "staat
      Premium aan voor deze sessie?" die de pagina elke 2 seconden stelt
      (`premiumStaatAan()` in `js/v5/bedankt.js`), plus plan, datum en
      bedrag van de eerste betaling en het e-mailadres van de bevestiging.
      Na 30 seconden zonder Premium toont de pagina "duurt langer dan
      normaal". Af te stemmen (staat in de besluiten): stuurt Stripe de
      bevestigingsmail of wij, en gaat de proefperiode in bij de aanmelding
      of pas als Premium aanstaat? De waarschuwing gaat uit van het tweede.
  13. ✅ **Gekoppeld op 2026-11-12** (vervroegd van 16 november). Contact schrijft
      in `contactberichten`, Feedback in `artikel_feedback`: alleen
      insert-rechten, de database controleert alles opnieuw (lengtes 2000 en
      1000, vaste onderwerpen en keuzes, e-mailadres), per IP hooguit 5
      berichten en 20 meldingen per uur plus 200 per uur in totaal. Het IP
      zelf wordt niet bewaard, alleen een hash die elke dag verandert en na
      een dag weg is; de privacyverklaring zegt dat nu ook. Honeypot gevuld:
      de pagina doet alsof het gelukt is. Na twee jaar ruimt pg_cron alles
      op. SQL: `supabase/formulieren-2026-11-12.sql` (in dezelfde PR als
      punt 10). Contact heeft er een onderwerp "Mijn account of gegevens
      verwijderen" bij. **Lezen** doe je in Supabase → Table Editor; er gaat
      (nog) geen mail uit bij een nieuw bericht, dus kijk er geregeld in.
      **Na het draaien van de SQL:** één testbericht via elke pagina sturen,
      en in Supabase → Logs nakijken of de header `cf-connecting-ip`
      binnenkomt (anders valt de limiet per IP terug op `x-forwarded-for`,
      dat een bezoeker zelf kan meesturen; de totaallimiet van 200 per uur
      blijft dan het vangnet, met een eigen melding die het mailadres noemt).
      Oorspronkelijke tekst: **Contact en Feedback laten versturen** (`v5-contact.html`,
      `v5-feedback.html`). Nu controleert het formulier de velden en toont
      het daarna de bevestiging, maar er gaat niets weg. Nodig: waar komen
      berichten binnen (voorstel Figma: een Supabase-tabel; voor Feedback
      met artikel-id, keuze, tekst en taal), en tegen spam een verborgen
      honeypot-veld (`website`, staat al in beide formulieren: gevuld =
      weggooien) plus een limiet per IP, geen captcha. Contact noemt
      bewust geen reactietermijn, e-mailadres of telefoonnummer; vul die
      in als ze er zijn.
  14. ✅ **Gekoppeld op 2026-11-12** aan `meld_af()` (token in de link); "Toch
      weer aanmelden" gaat naar Mijn account. List-Unsubscribe staat in de
      welkomstmails (zonder één-klik: GitHub Pages kan geen POST).
      Oorspronkelijke tekst: **Afmelden voor mails koppelen op `v5-afmelden.html`**. De link uit de
      mail moet zonder inloggen werken (token in de link), en de mails
      krijgen een List-Unsubscribe-header (één klik in het mailprogramma).
      Open: kan de link verlopen? "Toch weer aanmelden" zet de mails weer
      aan; nu meldt de knop dat het voorbeeld niet gekoppeld is.
  15. ✅ *2026-11-12: GA4 laadt na toestemming (js/v5/schil.js), CSP aangepast.* **Cookiebalk en Google Analytics** (sinds 2026-11-02 op elke
      v5-pagina, onderaan `partials/v5/footer.html`). De keuze staat in
      dezelfde sleutel als de live site (`brightNews_cookies`: `accepted` of
      `essential`) plus `brightNews_cookies_datum`; na 12 maanden vraagt de
      balk opnieuw. GA4 laden gebeurt nog niet: de CSP van de v5-pagina's
      laat `googletagmanager.com` en `google-analytics.com` (nog) niet toe.
      Bij de lancering: die hosts in de CSP zetten en `activateAnalytics()`
      uit `index.js` aanroepen op de gebeurtenis `bn:cookies`
      (`detail.statistieken`) en bij het laden als de keuze `accepted` is.
  16. **Juridische teksten** (`v5-privacy.html`, `v5-voorwaarden.html`,
      `v5-refundbeleid.html`, één sjabloon in `js/v5/juridisch.js`). ✅ Alle
      [haken] ingevuld op 2026-11-11. Er komt geen jurist; wat nog een
      besluit vraagt, staat in TODO 75.

  ### Opruimen in Figma als v3 gekozen is

  - Variabelecollectie Brand: modus "v1 Editorial" (Newsreader) verwijderen,
    "v2 Modern" als enige houden.
  - Foundations-documentatie (01.4 Colour, 01.5 Typography) bijwerken; de
    hexcodes daar zijn losse tekst.
  - De donkere v2 op de foto-kaarten repareren met `--text-on-image`.

- [ ] **41. Lagere prioriteit uit de UI-doorlichting — nog één over.**
  *(2026-09-23; vier van de vijf afgewerkt op 2026-09-24.)*

  1. **De CSS is desktop-first gebouwd.** 12 media-queries, allemaal
     `max-width`, nul `min-width`. De theorie wil het omgekeerd: klein scherm
     eerst, dan naar boven verrijken. **Eerlijk oordeel: dit is netheid, geen
     winst** — nagemeten loopt de site nergens over, ook niet op 320px (dat
     is 400% zoom). Alleen aanpakken als de CSS toch op de schop gaat.

  Onderdeel 2 (aanraakvlakken), 3 (lettertype), 4 (koppenstructuur) en 5
  (dode CSS) zijn gedaan; zie het afgeronde blok onderaan.

## Buiten de code — alleen Maarten kan dit

- [ ] **87. Zelf outreach doen in plaats van Explee: klein en met de hand,
  niet met een scraper.** *(Maarten, besproken 2026-12-06.)*

  **Wat Explee ons leerde.** De tool mailde zelf, onder verzonnen namen
  ("Dave", "Christie"), en beloofde dingen die BrightNews niet doet: een
  wekelijks stuk, een eigen pagina, betaalde aandacht. Het kostte negen
  rechtzettingsmails en leverde nul abonnees op. Het probleem was niet
  het mailen zelf, maar dat er zonder controle verstuurd werd.

  **Een eigen scraper met bulkmail: nee.** Twee redenen.
  1. *Wetgeving.* Ongevraagde mail aan personen mag in België en Nederland
     niet zonder toestemming. Algemene bedrijfsadressen (info@, pers@) mogen
     wel, met een afmeldoptie. Persoonsgegevens scrapen vraagt een
     belangenafweging en dat je mensen informeert (AVG art. 14). De reels
     die volume beloven (10.000 mails per dag) gaan over de VS.
  2. *Het domein.* `brightnews.online` verstuurt ook de nieuwsbrief (Resend)
     en de inlogmails. Bulk cold mail vanaf dat domein zet die reputatie op
     het spel. De reels raden "lookalike"-domeinen aan, maar voor een merk
     dat op vertrouwen draait is dat precies verkeerd.
  *(Gecorrigeerd 2026-12-07: hier stond dat de site nog geparkeerd was. Dat
  klopt niet, de parkeerpagina is bij de lancering weggehaald. Outreach kan
  dus nu al.)*

  **Wat wél werkt: 20 à 30 echte mails per week, met een eerlijke reden.**
  - *Beste bron: wie al in een BrightNews-artikel staat.* De pipeline weet
    welke organisaties in onze artikelen voorkomen. "We schreven over jullie"
    is eerlijk, kost de ontvanger niets en ze delen het graag. Zo'n lijst is
    uit `articles/manifest.json` en de artikelen te halen, zonder te scrapen.
  - Daarnaast punt 62 (bedrijven, gratis toegang) en punt 63 (pers, PXL).
  - *Draft-first, zoals de hele backend.* Claude zoekt het adres op en
    schrijft een concept, Maarten keurt en verstuurt. Op antwoorden schrijft
    Claude ook een concept, maar verstuurt niets zelf.
  - *Vanaf `info@brightnews.online`.* Die mailbox staat bij Strato (MX
    `smtp.rzone.de`), dus versturen vanaf dat adres kan al. Afzender is een
    echt mens (Maarten), geen persona.
  - *Bijhouden.* Een simpele lijst (wie, wanneer, antwoord) zodat niemand
    twee keer gemaild wordt en afmeldingen gerespecteerd worden.

  **Klaar als:** er een lijst van ±50 organisaties uit
  eigen artikelen ligt, en de eerste 20 conceptmails door Maarten verstuurd
  zijn.

- [ ] **88. Reels, Hooky en Fiverr: wat we overnemen en wat niet.**
  *(Maarten, bekeken 2026-12-06.)* Vijf Instagram-reels, usehooky.com en
  Fiverr bekeken. Alle vijf de reels zijn zelf reclame voor een product,
  met de truc "comment X en ik stuur het je". Die truc verklaart het
  aantal reacties: 1.300 keer "Email" onder één reel.

  | Wat | Wat het is | Voor BrightNews |
  | --- | --- | --- |
  | cooked_dev | Open-source tool voor cold mail ("312 sent") | Zie 87: niet in bulk. Uit de reacties: gebruik nooit je hoofddomein |
  | dimitarangg | 10.000 mails per dag via lookalike-domeinen | Nee, zie 87 |
  | vincent.growss | Reclame voor Hooky | Zie hieronder |
  | getripping | 3D-figuurtjes in een sketch, "Claude got me 2,000 users" | Het format is leuk, de belofte niet te controleren |
  | reelfactory.dev | Claude Code-plugin: problemen → scripts → reels met voice-over, als code gerenderd, 10 per dag | **Ja, dit idee.** Zie hieronder |

  **Het overnemen waard: zelf korte video's maken uit het dagoverzicht.**
  ReelFactory doet wat wij al grotendeels hebben. De postfabriek schrijft
  elke dag teksten, het dagoverzicht kiest de beste verhalen, en de
  HyperFrames-plugin (staat al bij Maarten) rendert video uit HTML. Eén
  verticale video van 20 à 30 seconden per dag, "3 goede berichten van
  vandaag", kost dan alleen Claude-tijd. Het marketingplan noemde
  TikTok/Shorts al als "later optioneel". Dit maakt het goedkoop genoeg om
  het na de lancering te testen. Wel draft-first: video's komen als concept
  in de cockpit, een mens plaatst.

  **Hooky ($29, $49 of $149 per maand): nu niet.** Het maakt "AI UGC" en
  slideshows voor TikTok, gericht op apps die op betalende gebruikers
  sturen (koppeling met Stripe/RevenueCat). Drie bezwaren. "AI UGC" zijn
  nep-personen die een product aanprijzen, en dat schuurt met een
  nieuwsmerk dat op vertrouwen draait. We hebben nog geen TikTok-account.
  En het eigen video-idee hierboven doet hetzelfde zonder abonnement.
  Eventueel na de lancering één maand Starter testen, als vergelijking.

  **Fiverr "website promotion": nee.** Goedkope promotiegigs leveren
  bijna altijd bots of spam-backlinks. Bots vervuilen GA4 en leveren geen
  abonnees op. Spamlinks vallen onder Google's link-spambeleid, terwijl
  ons echte probleem al is dat Google 2.341 pagina's "momenteel niet
  indexeert" (punt 23). Fiverr kan wel zinvol zijn voor één concreet
  vakklusje, zoals een native speaker die de Duitse of Franse teksten
  naleest, of een monteur voor een lanceervideo.

  **Klaar als:** na de lancering één week lang dagelijks een dagoverzicht-
  video als concept gemaakt is, met de UTM-meting uit het marketingplan
  erbij.


- [ ] **91. Een pagina per provincie, te beginnen met Limburg, plus een
  Limburgse nieuwsbrief.** *(Maarten, 2026-12-23. Gebouwd op
  branches, nog niets live.)*

  **De provinciepagina (besloten door Maarten, 2026-12-23)**
  - Elke provincie krijgt een eigen pagina. Nederlands Limburg is de eerste.
  - Bovenaan staan alleen artikelen uit die provincie, daaronder een sectie
    met de rest van Nederland.
  - De gewone homepage blijft bestaan, met het wereldnieuws in vijf talen.

  **Voorstellen van Claude, nog te bevestigen**
  - Het adres wordt `brightnews.online/limburg`, geen subdomein. GitHub Pages
    kan maar één domein per repo aan, dus elk subdomein vraagt een eigen repo
    of andere hosting. Ook gelden inloggen en instellingen niet vanzelf op een
    subdomein.
  - De provinciepagina is alleen in het Nederlands.
  - Een volgende provincie gaat pas open als er genoeg verhalen voor zijn.
    Geen lege pagina's.
  - De Limburgse nieuwsbrief hieronder blijft: de pagina is dan de plek waar
    de verhalen staan, de nieuwsbrief brengt mensen er elke week naartoe.

  - De pagina toont het nieuws van één week. De plaats en de datum staan aan
    het begin van elk bericht.
  - Dezelfde stijl als BrightNews nu. De Limburgse vlag met leeuw wappert in
    het getekende landschap bovenaan. Afgevallen: de vlag bij de titel en een
    band in de vlagkleuren.
  - Eerst bouwen, dan pas L1 en Nature Today om toestemming vragen, zodat ze
    kunnen zien waar hun nieuws terechtkomt. Maarten vraagt dat zelf.

  **Eerste versie gebouwd (branch `maarten/limburg`, 2026-12-23).**
  `limburg.html`, `js/v5/limburg.js` en `data/limburg.json` met echt nieuws van
  17 t/m 23 december. De pagina staat op noindex en niet in het menu tot er
  genoeg nieuws is.

  **De Limburg-robot (gebouwd 2026-12-23, `backend/limburg.js`).** Hij draait
  elke vrijdagochtend via `.github/workflows/limburg.yml`, leest de week van
  vrijdag tot en met donderdag, kiest hooguit 8 Limburgse en 4 landelijke
  berichten en opent een GitHub-melding voor Maarten met een voorbeeldpagina
  (`/limburg?voorstel`). **Niets komt online tot Maarten het goedkeurt**
  (besluit Maarten): workflow starten, "goedkeuren" kiezen en eventueel de
  nummers invullen die weg moeten. De regels voor het kiezen en schrijven
  staan in `backend/limburg-prompt.md`.
  - Twee proefruns over 11 t/m 17 december: 68 berichten gelezen, 8 en 4
    gekozen. De samenvattingen zijn naast de bron gelegd. Daarna aangepast:
    kanttekeningen mogen niet wegvallen, mensen staan voorop, geen
    raadsbesluiten.
  - Bronnen staan met hun reden in `BRONNEN` in het script. Een bron erbij is
    één regel. L1 en Nature Today komen erin zodra ze ja zeggen.
  - Nog te testen na de merge: de echte vrijdagrun, de melding en het
    goedkeuren op GitHub. Dat kan niet vanaf een branch.

  **Goed nieuws insturen (gebouwd 2026-12-23).** De knop op de pagina opent het
  contactformulier met het onderwerp "Goed nieuws insturen". Daarbij hoort een
  verplicht vinkje: we mogen de tekst inkorten en herschrijven, ook met AI, en
  met de foto's plaatsen op de site en in de nieuwsbrief. De tip komt als mail
  binnen op info@. Foto's sturen mensen per mail na, een uploadveld is er
  bewust niet.
  - **Vóór de merge `supabase/tips-2026-12-23.sql` draaien.** Zonder die stap
    geeft alleen een tip een foutmelding, gewone berichten blijven werken.
    Getest in een lokale Postgres, nog niet in Supabase gezet.
  - Een tip komt niet vanzelf op de pagina. Dat blijft handwerk, zodat er
    altijd iemand naar kijkt.

  **De Limburgse nieuwsbrief (gebouwd 2026-12-24, branch
  `maarten/limburg-nieuwsbrief`).** Bouwt op PR #74 en PR #78, dus pas mergen
  als die er allebei in zitten.
  - Inschrijven kan op de Limburg-pagina of met een vinkje in de footer (alleen
    als de site op Nederlands staat). Elke nieuwsbrief heeft een eigen
    bevestiging en een eigen afmeldlink.
  - Keurt Maarten de week goed, dan start `nieuwsbrief.yml` vanzelf. De bovenste
    5 Limburgse berichten gaan mee. Zijn het er minder dan 3, dan vult de rest
    van Nederland aan tot 3; lukt dat ook niet, dan gaat er die week geen mail.
  - Alle nieuwsbrieven samen sturen hooguit 80 mails per dag (Resend: 100).
  - Eerdere weken staan in de tabel `limburg_edities`. De database geeft ze
    alleen aan leden met Premium; anderen zien hoeveel weken er zijn.
    De repo is openbaar, dus in de geschiedenis van `data/limburg.json` blijven
    oude weken wel te vinden voor wie daar zoekt.
  - **Vóór de merge `supabase/limburg-nieuwsbrief-2026-12-24.sql` draaien**, en
    `nieuwsbrief-2026-11-25.sql` daarna niet meer. Zonder die stap werkt geen
    enkele nieuwsbriefaanmelding. Getest in een lokale Postgres, nog niet in
    Supabase gezet.
  - Nog te testen na de merge: een echte bevestigingsmail, een echte editie en
    of het goedkeuren de nieuwsbrief start.

  **Voorwaarden gelezen op 2026-12-23**
  - Teksten mogen: provincie Limburg en Peel en Maas (alleen de beelden zijn
    voorbehouden), Eijsden-Margraten (geen voorbehoud), CBS (CC BY 4.0).
  - Ook goed: Beesel, Brunssum en Valkenburg (proclaimer zonder voorbehoud),
    Weert (alleen de beelden zijn voorbehouden), Gulpen-Wittem en Zuid-Holland
    (nergens voorwaarden of een voorbehoud gevonden).
  - Mag niet zonder afspraak: Stein en het RIVM.
  - Eerst vragen: Maastricht en Waterschap Limburg. Er staat een © onder hun
    site, dat kan een voorbehoud zijn.
  - Horst aan de Maas, Echt-Susteren, Roermond en Venray weigeren automatische
    toegang (403). Voerendaal heeft geen werkende feed.

  **De rest van Nederland, bronnen getest op 2026-12-23**
  - Er is nog te weinig dat zonder te vragen mag. Provincie Zuid-Holland
    (`zuid-holland.nl/actueel/nieuws/?rss=true`) en het CBS
    (`cbs.nl/nl-nl/rss-feeds/alle-nieuwsberichten`, CC BY 4.0) geven samen een
    paar geschikte berichten per twee weken.
  - Nature Today past het best (56 berichten in twee weken, veel natuurnieuws
    uit heel Nederland), maar vraagt toestemming.
  - Rijksoverheid.nl is grotendeels CC0, maar er is nog geen werkende feed
    gevonden. Van de andere provincies en grote steden ook niet.

  **Waarom.** De hardste kritiek van Student Startup (punt 90) was dat er geen
  reden is om juist bij ons te komen. Lokaal nieuws is dat wel, en mensen
  delen het als het over hun eigen dorp of club gaat.

  **Waarom Limburg niet de hele site vervangt.** Dat was het eerste plan. Het
  valt af: ook met L1 erbij komen er te weinig verhalen voor een site waar
  mensen elke dag terugkomen. Een pagina naast de gewone site kan wel, met de
  rest van Nederland als aanvulling. Noord-Brabant bij Limburg voegen valt ook
  af, dan is het niet meer lokaal.

  **De nieuwsbrief, besloten door Maarten**
  - De huidige site blijft de hoofdzaak. De vijf talen blijven aan.
  - Bezoekers kunnen de Limburgse nieuwsbrief aanvinken en krijgen dan elke
    week het goede nieuws van die week.
  - Dezelfde editie is ook op de site te lezen.
  - Alleen Nederlands Limburg. Belgisch Limburg wordt later eventueel een
    eigen nieuwsbrief, nooit samen in één.
  - Grensnieuws uit België en Duitsland mag ertussen staan.
  - Lezers kunnen tips insturen en vinken aan dat tekst en foto gebruikt mogen
    worden. Niets gaat online zonder controle. Raakt persoonsgegevens, dus
    samen met Erik.
  - Een editie heeft een duidelijk einde.
  - Later contact met positief-nieuws.nl over naar elkaar verwijzen, zodra er
    iets te laten zien is.

  - **De nieuwsbrief is gratis en heeft 3 tot 5 verhalen per week.** Betalende
    leden kunnen daarnaast alle oude edities op de site lezen.
  - Het werk dat voor Erik op de lijst stond, doen Maarten en Claude ook.

  **Voorstellen van Claude, nog te bevestigen**
  - Bij elk verhaal staat de plaatsnaam.
  - Hooguit 1 op de 5 verhalen is grensnieuws, en alleen als een Limburger er
    makkelijk heen kan, er Limburgers aan meedoen, of het iets gedeelds is (de
    Maas, natuur, carnaval, het Drielandenpunt).
  - Elke week één eigen verhaal.
  - Eerst twee weken de geschikte verhalen verzamelen zonder iets te
    versturen, na de kerstvakantie. Lukken 3 goede verhalen per week, dan
    bouwen we.

  **De bronnenregel (besloten 2026-12-23).** De Limburgse nieuwsbrief
  gebruikt alleen bronnen waarvan vastligt waarom het mag. Elke bron krijgt een
  reden en een datum; zonder reden wordt hij overgeslagen. Of dezelfde regel
  voor de hele site gaat gelden, bespreken Maarten en Erik.

  | Reden | Voorwaarde |
  | --- | --- |
  | Overheid | mag (Auteurswet art. 15b), **tenzij de site een voorbehoud maakt**; per gemeente nakijken |
  | Toestemming | schriftelijk, ook voor herschrijven met AI en gebruik op een betaalde site |
  | Ingestuurd of persbericht | de afzender geeft zelf akkoord |
  | Eigen verhaal | akkoord van wie erin staat |

  Foto's: alleen eigen foto's, foto's met toestemming of onze reservefoto's.
  Nooit automatisch de foto van de bronsite.

  **Bronnen, getest op 2026-12-23**
  - L1 (`l1nieuws.nl/rss/index.xml`): zo'n 8 van de laatste 40 berichten passen
    bij ons, in ruim twee dagen en in de kerstweek. Reken op een paar per dag.
  - De Limburger (`limburger.nl/rss`) en WeertdeGekste
    (`weertdegekste.nl/feed/`) werken ook.
  - Het Limburgs Landschap (`limburgs-landschap.nl/feed/`): een paar per maand,
    past goed.
  - **Gemeten 2026-12-23: 18 officiële feeds** (16 gemeenten, de provincie en
    het waterschap) gaven samen 169 berichten in twee weken. Ruim de helft is
    vuilnis, vuurwerk en openingstijden; zo'n 40 passen bij ons, waarvan 5 uit
    Meerssen en Vaals, die een voorbehoud maken. Dat is **2 à 3 per dag vóór
    de strenge selectie, dus reken op 1 à 2**.
    - Feed: Beesel, Brunssum, Eijsden-Margraten, Gennep, Gulpen-Wittem, Horst
      aan de Maas, Maastricht, Meerssen, Peel en Maas, Roermond, Stein, Vaals,
      Valkenburg, Venray, Voerendaal, Weert, provincie
      (`limburg.nl/actueel/nieuws/?rss=true`) en Waterschap Limburg. Landgraaf
      heeft er ook een, nog niet gemeten. Heerlen, Venlo, Kerkrade en
      Sittard-Geleen hebben een nieuwspagina, maar geen feed gevonden.
    - Mag: Echt-Susteren (CC0) en Horst aan de Maas (met bron en datum).
    - Eerst vragen: Meerssen en Leudal (niet commercieel), Roerdalen (spreekt
      zichzelf tegen), Vaals, Gennep en Mook en Middelaar (copyright). Bij de
      rest is nog geen tekst over auteursrecht gevonden.
  - Visit Zuid-Limburg biedt evenementenfeeds aan om op je eigen site te
    zetten. Goed voor een agenda, maar de voorwaarden van de site zelf vragen
    toestemming: even bevestigen.
  - Blik op Nieuws: mag niet, elk gebruik vraagt schriftelijke toestemming.
  - Politie.nl weigert automatische toegang (403), dus niet te beoordelen.
  - Belgisch Limburg is nog niet gemeten. De feed van Het Belang van Limburg
    werkte niet.
  - **Een bron vermelden is niet genoeg (voorwaarden gelezen 2026-12-23).**
    L1 staat zijn feed alleen toe zonder commercieel doel of betaalde dienst,
    en zonder de inhoud te bewerken. De Limburger behoudt alle rechten voor en
    sluit AI-verwerking uit. WeertdeGekste en Het Limburgs Landschap vragen
    schriftelijke toestemming. Nature Today: titel en inleiding mogen met bron
    en link, regelmatig overnemen en foto's alleen met toestemming.
    De persexceptie (Auteurswet art. 15) geldt niet als de rechten
    uitdrukkelijk zijn voorbehouden.
  - Dus: **eerst schriftelijke toestemming, dan pas gebruiken.** Zonder
    toestemming wel: persberichten, eigen verhalen, en nieuws dat
    verenigingen, scholen en gemeenten ons zelf sturen.

  **Werk voor Maarten**
  1. L1, Nature Today en de gemeenten met een voorbehoud om toestemming vragen.
  2. Organisaties zoeken voor eigen verhalen.

  **Techniek, nog te doen**
  1. ~~Het privacybeleid aanvullen met de voorkeur en de ingestuurde tips.~~
     ✅ 2026-12-24, versie 1.2, in vijf talen. Ook toegevoegd: de grondslag van
     de nieuwsbrief (toestemming), Anthropic als ontvanger en Strato als
     beheerder van de mailbox. Zet de datum in `js/v5/juridisch.js` op de dag
     van livegang. **Let op:** de database wist berichten na twee jaar, de
     mailbox info@ niet. Dat moet met de hand of met een regel bij Strato.
  2. ~~Alles samen testen (PR #74, #77, #78 en #79).~~ ✅ 2026-12-24, op een
     lokale samenvoeging met master: geen conflicten, alle pagina's op mobiel,
     tablet en desktop in licht en donker, de formulieren met een nagebootste
     verbinding, alle SQL op volgorde en de bewaartermijnen in een lokale
     Postgres. Pas na livegang te testen: echte mails en de goedkeurknop.
  3. ~~Een aparte eindcontrole voordat Erik kijkt.~~ ✅ 2026-12-24, door een
     agent die niet had meegebouwd. Niets blokkerends. Hersteld: een mailadres
     kon in het openbare log komen, een mail kon dubbel weggaan als het loggen
     mislukte, een schermlezer las verborgen meldingen voor en het beleid
     noemde de code tegen spam niet bij de nieuwsbrief. Bewust zo gelaten:
     - Bij Resend gratis gaan er hooguit 80 nieuwsbrieven per dag weg. Boven
       zo'n 560 verzendingen per week krijgt een deel de editie niet. Neem vóór
       die tijd een betaald plan.
     - Op een drukke verzenddag kan Resend een bevestigingsmail weigeren,
       terwijl de site "kijk in je mail" zegt. Lost hetzelfde plan op.
     - Keur je een week pas na zeven dagen goed, dan komt hij online, maar gaat
       er geen mail weg en komt hij niet bij de oude weken.
     - Het voorstel is vóór de goedkeuring te openen voor wie het adres kent
       (`/limburg?voorstel`). Google neemt het niet op.
  4. Na het mergen: de nieuwsrun maakt de artikel-, categorie- en
     themapagina's opnieuw, pas dan staat het inschrijfveld ook daar.

  **Open vragen voor Maarten en Erik**
  - Zijn er in een week meer dan 5 goede verhalen: krijgen leden die extra, of
    schuiven ze door naar de volgende week?
  - Wie zoekt het eigen verhaal? (De dag is vrijdag en Maarten keurt goed:
    besloten 2026-12-23.)

  **Klaar als:** `brightnews.online/limburg` elke week nieuwe Limburgse
  verhalen toont met de rest van Nederland eronder, iemand zich voor de Limburgse nieuwsbrief kan aanmelden, er
  vier edities op rij verstuurd zijn, en van elke bron vastligt waarom we hem
  mogen gebruiken.

- [ ] **90. Feedback van Student Startup: wat we overnemen en wat niet.**
  *(Maarten, gesprek 2026-12-15. BrightNews haalde de finale niet: 3 van de
  15 kandidaten mochten pitchen.)*

  **Meteen doen**
  - *De vragenlijst invullen zodra die binnenkomt.* Student Startup maakt
    een Instagram-post en een artikel op hun site, met een link naar
    brightnews.online. Dat is een echte backlink van een Belgische site, en
    die kunnen we goed gebruiken.
  - *De kalender van pitchplease.be bekijken.* Gratis activiteiten voor
    ondernemende studenten: netwerken en een sessie over communicatie.

  **Overnemen**
  1. *Eigen verhalen.* De hardste kritiek was dat we alleen nieuws
     overschrijven dat al online staat, en dat er dus geen reden is om juist
     bij ons te komen. Het idee uit het gesprek past bij punt 87: stuur
     organisaties uit onze artikelen een paar vragen, en maak van hun
     antwoorden een eigen vervolgstuk ("BrightNews sprak met …"). Dat is
     nieuws dat nergens anders staat, en wie erin staat deelt het.
  2. *Lokaler.* De Nederlandse versie toont nu vooral internationaal nieuws.
     Meer goed nieuws uit Nederland en Vlaanderen maakt die versie
     herkenbaarder. Dat begint bij bronnen.
     **Gemeten 2026-12-22:** van de 138 artikelen in `news_nl.json` (10 t/m
     22 december) gaat er geen enkel over Nederland of België, en `FEEDS`
     heeft geen enkele Nederlandstalige bron. PR #69 verandert dat niet (The
     Better India en Sunny Skyz). 25 NL/BE-sites getest; deze feeds werken
     en zijn actief: Nature Today (`naturetoday.com/intl/nl/rss`, meerdere per
     dag, beste eerste proef), NU.nl Goed nieuws (`nu.nl/rss/goed-nieuws`,
     1 tot 3 per maand), Natuurmonumenten (`natuurmonumenten.nl/rss.xml`) en
     VRT NWS (veel ruis). Voorwaarden: zie punt 91, eerst toestemming vragen.
  3. *Lezers sturen goed nieuws in.* Het voorbeeld uit het gesprek: lokaal
     nieuws van verenigingen scoort in de krant, omdat mensen zichzelf
     erin zien en het doorsturen. Voor ons: een formulier, wij of de AI
     maken er een stuk van, en niets gaat online zonder controle. Dat raakt
     Supabase en persoonsgegevens, dus samen met Erik, en pas na punt 89.
  4. *Pakkendere titels.* Nieuwsgierig maken zonder clickbait. De titels
     zijn nu vooral beschrijvend. Dat zit in de schrijfprompt in
     `backend/processor.js`, dus via een PR met Erik.
  5. *De naam.* Er bestaan meer sites die BrightNews heten. Omdopen is nu
     te duur, maar Google moet wel snappen welke BrightNews wij zijn. De
     homepage had nog geen gestructureerde gegevens (JSON-LD) met de naam,
     het logo en de links naar Instagram en LinkedIn. **Af (2026-12-22):**
     staat in de `<head>` van `index.html`.

  **Niet overnemen, of niet nu**
  - *Advertenties via Google.* Met de huidige bezoekersaantallen levert dat
    centen op, en het vraagt een cookiebanner. De tip dat adverteren bij
    Google je hoger in de zoekresultaten zet, klopt niet: betaalde
    advertenties en de gewone ranglijst staan los van elkaar.
  - *Bedrijven die betalen om hun goede nieuws te laten plaatsen.* Dat botst
    met wat we de Explee-ontvangers schreven: BrightNews verkoopt geen
    aandacht. Als het ooit komt, dan alleen met een duidelijk label
    "gesponsord". Punt 62 (bedrijven geven hun mensen toegang) blijft de
    betere route naar bedrijven.

  **Klaar als:** de vragenlijst is ingevuld en de post van Student Startup
  staat online, en er een eerste eigen vervolgstuk op basis van antwoorden
  van een organisatie gepubliceerd is.

- [x] **23. Search Console teruggekeken (2026-09-21).** Maarten stuurde de
  schermen; hieronder wat eruit te halen valt.

  **De homepage is geïndexeerd.** Dat was de openstaande vraag van punt 23 en
  het antwoord is ja: `https://brightnews.online/` staat in Prestaties bij
  "jouw content" mét een klik. De ingreep van 2026-09-10 (parkeerbericht op de
  homepage zelf in plaats van een doorverwijzing naar een noindex-pagina)
  heeft dus gewerkt.

  **De cijfers, 28 dagen:** 6 klikken, 97 vertoningen. De enige zoekterm met
  een klik is "bright news" — dat is iemand die ons al zocht, geen vondst. Van
  de vijf best bekeken pagina's zijn er vier Engelstalig en één Spaans; de
  Verenigde Staten leveren de helft van de klikken. De Nederlandse kant doet
  nog niets.

  **Het echte getal staat bij Indexering: 444 geïndexeerd, 2.442 niet.** En
  van die 2.442 valt **2.341 onder "Gevonden – momenteel niet geïndexeerd"**.
  Dat is geen fout en geen straf: Google kent die URL's uit de sitemap, maar
  heeft besloten ze voorlopig niet op te halen. Dat doet hij wanneer een site
  hem méér URL's aanbiedt dan hij de moeite waard vindt om te crawlen.

  De techniek is niet de oorzaak — dat is nagelopen en het ligt er goed bij:
  `robots.txt` staat open, de sitemap heeft 2.927 URL's, elke artikelpagina
  heeft een `canonical` en volledige `hreflang` naar alle vijf de talen plus
  `x-default`. Daar valt niets te repareren.

  **Wat er wél aan de hand is, zijn twee dingen, en ze versterken elkaar:**

  1. **De homepage zegt letterlijk één woord tegen Google: "Binnenkort".** Dat
     is de hele leesbare inhoud van de belangrijkste URL van de site. De
     nieuwslijst wordt door JavaScript uit JSON opgebouwd en staat niet in de
     HTML.
  2. **Geen enkele artikelpagina linkt naar een andere artikelpagina.**
     Nagemeten: nul `<a>`-links tussen artikelen onderling (de zes links die
     erop lijken zijn de `hreflang`-varianten van hetzelfde artikel). Elke
     artikelpagina is dus een eiland dat alleen via de sitemap te vinden is.

  Samen betekent dat: een sitemap met 2.927 URL's, en geen enkele crawlbare
  route die naar ook maar één daarvan wijst. Een sitemap is een suggestie, een
  link is een aanbeveling. Op een domein zonder geschiedenis en zonder
  verwijzingen van buitenaf weegt die suggestie licht — vandaar 2.341 keer
  "wel gezien, nog niet opgehaald".

  **Wat dit betekent voor de volgorde van het werk:** dit lost zichzelf voor
  een deel op bij de lancering, want dan verdwijnt het parkeerbericht (punt 2)
  en krijgt de homepage echte inhoud. Het tweede deel niet: zolang artikelen
  niet naar elkaar linken blijft het archief slecht bereikbaar. Een blok
  "meer uit deze categorie" onderaan het artikelsjabloon zou dat in één keer
  oplossen — dat is dezelfde plek als punt 16 en de reservefoto-terugval, dus
  het loont om die drie samen te doen. **Nieuw punt daarvoor: 36.**

  Verder uit de schermen, klein grut: 2 pagina's met een omleiding, 1
  alternatieve pagina met een correcte canonical, 98 "gecrawld – niet
  geïndexeerd" (dat is Google die wél keek en niet overtuigd raakte) en 1
  niet-HTTPS-pagina tegenover 2 met HTTPS. Site-vitaliteit staat op "geen
  gegevens": daar is simpelweg te weinig bezoek voor. Geen van deze vieren is
  nu de moeite waard om achteraan te gaan.


- [x] **25. Deel-previews.** ✅ 2026-09-20 — getest in WhatsApp én LinkedIn,
  met vier artikelen die ik vooraf had doorgemeten. Van alle 581 artikelen is
  het `og:image` opgehaald zoals een sociale crawler dat doet (371 unieke
  foto's, want artikelen delen ze onderling).

  **Mijn aanname over webp was fout.** Ik had gelezen dat LinkedIn alleen jpg,
  png en gif toont; hun eigen documentatie zegt dat. In het echt toont LinkedIn
  webp gewoon. Dat scheelt: die **100 artikelen zijn in orde**, niet stuk.

  Wat de test wél bevestigde, precies zoals voorspeld:

  | Geval | Voorspeld | LinkedIn in het echt |
  |---|---|---|
  | gewone jpeg (470 artikelen) | plaatje | ✅ plaatje |
  | webp (100 artikelen) | géén plaatje | ✅ **wél** plaatje — aanname fout |
  | bron geeft 403 (3 artikelen) | géén plaatje | ✅ geen plaatje |
  | foto van 7,4MB (4 artikelen) | géén plaatje | ✅ geen plaatje |

  **De echte omvang is dus klein:** 8 van de 581 artikelen (1,4%) laten geen
  deelplaatje zien — 3 waarvan de bronfoto niet laadt, 4 die te groot zijn en
  1 svg. Zonder plaatje toont LinkedIn wel netjes titel, domein en
  omschrijving, dus het is lelijk maar niet kapot.

  **Wat dit op termijn wél wordt.** 578 van de 581 artikelen halen hun
  deelplaatje bij de bron vandaan. Dat werkt zolang die bron blijft bestaan.
  Linkrot komt eraan: hoe ouder het archief, hoe meer bronfoto's verdwijnen, en
  dan wordt die 1,4% vanzelf groter. De oplossing ligt klaar en is dezelfde als
  destijds: in `backend/generate-articles.js` terugvallen op onze eigen
  reservefoto uit dezelfde categorie zodra de bronfoto niet laadt of te groot
  is. Onze foto's zijn rechtenvrij; de bronfoto kopiëren naar onze server mag
  niet. Geen haast bij 8 artikelen — oppakken zodra dat getal loopt, of
  meenemen als het artikelsjabloon toch open ligt (punt 16). *(Erik, via een PR
  — het raakt het artikelsjabloon)*

---

- [ ] **31. De keten aanmelden → betalen → premium lezen is nooit in het echt
  doorlopen.** *(Maarten + Erik samen)* Bij de doorlichting van 2026-09-20 kon
  ik alles testen wat zonder inloggegevens kan: elke pagina laadt zonder
  console-fouten, alle interne links en afbeeldingen bestaan, de 404 geeft een
  echte 404, de sitemap staat op 2.927 URL's en de service worker draait. Wat
  ik **niet** kan testen is de keten waar geld en accounts in zitten:

  1. registreren met een echt e-mailadres en de bevestigingsmail ontvangen;
  2. inloggen, uitloggen, wachtwoord vergeten (komt die mail aan?);
  3. een abonnement afsluiten via Stripe met een echte kaart;
  4. daarna controleren of `is_premium` echt aan gaat en of een premium-artikel
     volledig zichtbaar wordt;
  5. opzeggen, en of de toegang dan op de juiste dag stopt;
  6. een promocode inwisselen.

  **Stand 2026-11-18:**
  - ✅ Stap 1 en 2 (mails): een nieuw account met inloglink en "Wachtwoord
    vergeten" getest met een Gmail-aliasadres. Beide mails stonden binnen
    seconden in de inbox, niet in de spam, in de v5-huisstijl. Het testaccount
    is daarna verwijderd.
  - ✅ Stap 3 (betalen): Maarten sloot op 17 november de proefmaand af met zijn
    eigen kaart. De bon komt van **Link** (notifications@link.com), want
    Managed Payments verkoopt via Link. `is_premium` staat aan.
  - ✅ Abonnement beheren: de inlogmail van het Stripe-portaal komt aan (getest
    18 november).
  - Stap 6 (promocode) vervalt: er zijn geen promocodes meer (BRIGHT3 en
    ZONNETJE30 verlopen, het veld in Mijn account is verborgen, PR #42).
  - ✅ Stap 5 (opzeggen, 19 november): Mijn account toont "Premium · opgezegd",
    Premium tot 17 december 2026, daarna een gratis account. Klopt.
  - ✅ Stap 4 (19 november): ingelogd staat een Premium-artikel volledig
    zichtbaar, zonder betaalmuur. **De hele keten is daarmee in het echt
    doorlopen.** Dit punt kan naar het blok "Afgerond" na de lancering.

  Dat is de kern van het verdienmodel en hij is nog nooit van begin tot eind
  gelopen. Doe dit samen vóór de lancering, met één echte kaart en één
  wegwerp-e-mailadres, en schrijf op wat er misgaat. Dit is het soort ding dat
  je niet wilt ontdekken wanneer de eerste betalende bezoeker het ontdekt.

- [ ] **62. Bedrijven benaderen voor gratis toegang voor hun mensen.**
  *(Idee van Maarten, 2026-09-27. Goed idee — met drie aanpassingen.)*

  Het idee: bedrijven met een positieve inslag aanschrijven en hun medewerkers
  een tijd gratis BrightNews geven, in de hoop dat ze blijven.

  **Waarom het kan werken.** Het brengt in één klap echte lezers binnen in
  plaats van één voor één, en positief nieuws sluit aan bij waar bedrijven al
  geld aan uitgeven: het welzijn van hun mensen. En het mechanisme ligt er al
  — `redeem_promo_code` bestaat in Supabase (bevestigd bij punt 11).

  **Drie dingen zou ik anders doen dan het idee zoals het er nu ligt:**

  1. **Geen jaar, maar drie maanden.** Bij een jaar weet niemand aan het eind
     nog dat hij zich ooit heeft aangemeld, en je leert een jaar lang niets.
     Drie maanden is lang genoeg om een gewoonte te vormen en kort genoeg om
     te meten.
  2. **Niet iedereen automatisch, maar een code die je zelf activeert.** Wat
     je cadeau krijgt zonder erom te vragen, waardeer je niet — en dan is de
     conversie aan het eind bijna nul. Met een opt-in link activeren alleen de
     mensen die het wíllen, en dat zijn precies de mensen die daarna kunnen
     blijven. Bijkomend voordeel: je leert hoevéél procent het wilde, en dat
     getal is op zichzelf waardevol.
  3. **Vraag iets terug dat het bedrijf niets kost:** een vermelding in hun
     interne nieuwsbrief, en een link op hun site. Dat tweede is het echte
     rendement — zie punt 52, waar links van buitenaf het plafond onder alles
     vormen.

  **Wie:** B Corps, duurzaamheidsbedrijven, HR- en welzijnsplatforms, en
  organisaties die jullie zelf kennen. Begin klein, met vijf tot tien, en kijk
  wat de reacties zeggen voordat je honderd mails stuurt.

  **Eén waarschuwing.** Dit werkt pas als de site open is (punt 2) en als je
  weet dat mensen terugkomen. Weggeven wat nog niet bewezen is, kost je je
  beste kans op een eerste indruk bij precies het publiek dat je wilt. Zet dit
  dus ná de lancering en ná de nieuwsbrief. *(Maarten — dit is contact leggen;
  Erik hoeft alleen de codes te regelen.)*

- [ ] **63. Gratis aandacht offline: PXL, startersprijzen en regionale pers.**
  *(Besluit Maarten 2026-09-27: alle drie proberen.)*

  **Flyers, stickers en posters staan hier bewust niet tussen.** Je vraagt
  iemand een adres over te typen voor iets waar hij nog niets van wil; dat
  levert vrijwel niets op. Wat hieronder staat kost ook niets en heeft een
  tweede opbrengst: **elk stuk aandacht komt met een link**, en dat is exact
  wat punt 52 mist.

  1. **PXL.** Een draaiende, geautomatiseerde nieuwssite in vijf talen,
     gebouwd door twee studenten, is precies waar een hogeschool over
     publiceert. Het levert een artikel op een `.be`-onderwijsdomein op — een
     van de zwaarstwegende links die bestaan. Benader de communicatiedienst en
     je docenten. **Hier zou ik beginnen.**
  2. **Startersprijzen.** Bryo, StartUp Limburg, studentondernemer-
     verkiezingen. Meedoen is gratis, en ook zonder winnen levert het
     persaandacht, een netwerk, een scherpere pitch en meestal een vermelding
     op hun site op.
  3. **Regionale pers.** Het Belang van Limburg, een lokaal weekblad, een
     streekradio. Het verhaal schrijft zichzelf: twee Limburgers bouwen een
     nieuwssite die alleen goed nieuws brengt. Hoogste opbrengst per bestede
     minuut van de hele lijst.

  Podcasts als gast is het vierde idee uit dat gesprek; Maarten wil dat
  bewaren voor later. *(Maarten — alle drie zijn gesprekken, geen bouwwerk.)*

## Afgerond

- [x] **44. Tekst op een groen vlak is wit (besluit Maarten, 2026-09-24).**
  De code deed allebei: elf plekken wit, zes donker. De kleurafspraak bovenin
  `global.css` zei sinds 2026-09-02 dat een groen vlak **donkere** tekst
  draagt, terwijl `.btn-primary` er elf regels verderop wit op zette — twee
  besluiten van dezelfde dag die elkaar tegenspraken.

  **Maarten heeft gekozen: wit.** Dat is nu overal doorgevoerd, zodat er één
  regel is in plaats van twee. Zeventien groene vlakken, allemaal wit, geen
  uitzonderingen meer. De afspraak in `global.css` is herschreven zodat hij
  de werkelijkheid beschrijft en dit niet over een half jaar "gerepareerd"
  wordt door iemand die de oude tekst leest.

  **Eerlijk over wat het kost, en dat staat ook in die notitie:** wit op
  `#32CD32` is 2,12:1, donker zou 8,22:1 geven, en de WCAG-ondergrens is
  4,5:1. Dit is dus een bewuste merkkeuze en geen vergissing. Wat nog open
  ligt als het ooit tóch moet kloppen: een donkerder groen speciaal voor
  knopvlakken, zodat witte tekst erop wél haalt. Dat is een aparte token en
  raakt het merkgroen zelf niet.

  Bij het teruggezetten kwam een echte fout boven water die niets met kleur te
  maken had. **Een `<button>` erft het lettertype niet** — de browser geeft
  hem zijn eigen systeemletter. Zolang de site op de systeemstack draaide viel
  dat niet op, want dat wás ongeveer dezelfde letter; sinds Schibsted Grotesk
  stond élke knop op de site in Arial terwijl de tekst eromheen klopte. Eén
  regel in de reset (`button, input, select, textarea, optgroup {
  font-family: inherit }`) en het is overal goed.

- [x] **41.3 + de laatste tokenlekken: Schibsted Grotesk, en vijf pagina's die
  hun eigen palet hadden (2026-09-24).**

  **De letter.** Maarten koos uit drie richtingen voor **Schibsted Grotesk**,
  één familie in twee rollen: kop op 800, tekst op 400. Gemaakt in opdracht
  van Schibsted, een Noors nieuwsconcern, en getekend voor koppen én lopende
  tekst tegelijk. Daarmee is de systeemstack weg, die op elk toestel iets
  anders liet zien en per definitie geen merk droeg.

  **Zelf gehost, bewust niet via Google.** De CSP van elke pagina staat op
  `font-src 'self'`; via Google zouden `fonts.googleapis.com` en
  `fonts.gstatic.com` op twaalf pagina's én in het artikelsjabloon bij moeten,
  en dat laatste zet 740 pagina's opnieuw op schijf. Zelf hosten scheelt dat
  werk, houdt het bezoekers-IP bij ons vandaan en scheelt een verbinding.
  Twee bestanden in `assets/fonts/`, **66 KB samen**, variabel over het hele
  bereik 400–800 — elke dikte daartussen kost niets extra. De licentie (SIL
  OFL, zelf hosten expliciet toegestaan) staat ernaast.

  Géén cursief meegenomen: die wordt op de hele site één keer gebruikt, de
  AI-melding onder een artikel. Daar maakt de browser zelf een schuine van.
  Dat is 66 KB bespaard voor één regel kleine grijze tekst.

  Nagemeten: de latin-subset laadt, latin-ext blijft ongeladen tot een pagina
  hem nodig heeft. Koppen 800 met een haartje negatieve letterafstand, tekst
  400.

  **De tokenlekken.** De systeemstack stond op acht plekken: één keer in
  `global.css` en zeven keer inline. Die zeven zijn nu `var(--font-tekst)`.
  Belangrijker: **vijf pagina's herdefinieerden in een eigen `:root` het
  merkgroen als `#32cc32`** — één punt naast het echte `#32CD32`, volstrekt
  onzichtbaar, maar die blokken stonden ná `global.css` en wonnen dus. Een
  toekomstige wijziging aan `--bright-green` zou daar stilletjes niets doen.
  Idem `--dark-text: #222`. Alle vijf weg; `binnenkort.html` houdt zijn eigen
  waarden, want die pagina staat bewust op zichzelf. `thanks.html` had eigen
  námen (`--bright-bg`, `--soft-gray`) voor kleuren die al een token hadden;
  die wijzen nu naar de echte. Het artikelsjabloon had nog twee losse hex-
  waarden, ook weg — 740 pagina's opnieuw gegenereerd.

  **En een contrastfout die hieronder verstopt zat.** Dezelfde vijf pagina's
  zetten op elf plekken hun koppen in groene tekst op een lichte grond,
  meerdere met `!important` — dáárom overleefden ze de contrastronde van fase
  5. Nagemeten: **2,03:1**, terwijl de ondergrens voor grote tekst 3,0:1 is.
  Het spreekt bovendien letterlijk tegen wat bovenin `global.css` staat
  ("groen als tekstkleur op een lichte ondergrond bestaat niet meer"). Nu
  `--dark-text`, 16,70:1. Groen blijft waar het hoort: het logo, de vlakken
  en de knoppen.

- [x] **De 404, de homepage-ondertitel en de Engelse Climate-link
  (2026-09-24).** Drie losse wensen van Maarten, in één ronde.

  **De 404-pagina.** Hij stond bewust op zichzelf: eigen stijlblok, geen
  externe CSS of JS, zodat hij ook zou werken als er iets mis was met de site
  zelf. Daar stond tegenover dat een bezoeker die erop belandde alleen "terug
  naar de voorpagina" kon, en dat er vijf vertalingen ónder elkaar stonden in
  plaats van de taal van de bezoeker. Nu dezelfde navigatiebalk, footer en
  vertaalopzet als elke andere pagina, en het getal 404 als decor van
  120–240px in `--neutral-200`, met `aria-hidden` omdat de kop eronder het
  werk al doet. **Die zelfstandigheid is dus ingeleverd** — valt
  `css/global.css` weg, dan valt de 404 mee. Alle paden zijn absoluut
  (`/assets/…`, `/index.html`): een 404 kan op elke diepte ontstaan,
  bijvoorbeeld op `/articles/nl/verlopen-slug.html`. Nagemeten dat er geen
  enkel relatief pad meer in staat.

  **De ondertitel op de homepage** gaat van "…in vijf talen." naar "…veel
  leesplezier!", in vijf talen. Maarten schreef "lees plezier"; dat is in het
  Nederlands één woord, dus het staat er als "leesplezier".

  **De Engelse Stripe Climate-link.** De link wées al naar
  `stripe.com/climate` — **Stripe stuurt zelf door op basis van locatie**, en
  vanuit Nederland kwam je dus op `stripe.com/nl/climate` in het Nederlands.
  Nagemeten: `/climate` en `/us/climate` gaan allebei naar `/nl/climate`,
  `/en/climate` bestaat niet (404). Alleen `/en-nl/climate` en `/gb/climate`
  blijven staan. Gekozen voor **`https://stripe.com/en-nl/climate`**: dat is
  de vorm die de táál vastzet, en de regio klopt met een Nederlands bedrijf.

- [x] **35. Feedbackvraag in de footer — af (2026-09-24).**
  *(Idee van Maarten, 2026-09-20. Gebouwd 2026-09-21.)*

  **Wat er staat.** Onderaan elke pagina staat één stil lijntje, "Wat vind je
  van BrightNews?", in hetzelfde grijs als de copyrightregel. Dat opent een
  `<dialog>` met drie schalen van 1 t/m 5 (hoe positief en leuk, werkt alles,
  hoe ziet het eruit), twee extra schalen achter "nog twee korte vragen"
  (vind je je weg, lezen de teksten prettig), de open droomvraag met een ruim
  veld, en een optioneel e-mailadres. Alles in vijf talen: 20 nieuwe sleutels,
  278 → 298 per taal.

  **Ontwerpkeuzes die openstonden, nu gemaakt:** drie vragen meteen zichtbaar
  en twee achter een klik, want vijf schalen ineens is te veel gevraagd van
  iemand die even iets invult. Anoniem, met een optioneel adres voor wie
  doorgevraagd wil worden. Geen user agent en geen IP; alleen het toestel als
  één woord (mobiel/tablet/desktop), genoeg voor "werkt het op mijn telefoon"
  en te grof om iemand aan te herkennen.

  Het lijntje én het venster worden door `index.js` in de DOM gezet in plaats
  van in de HTML. Dat scheelt: de footer staat op twaalf losse pagina's **en**
  in het artikelsjabloon, en dat sjabloon aanpassen zou betekenen dat alle
  2910 artikelpagina's opnieuw gegenereerd moeten worden. Nagemeten dat de
  link en het venster het ook op een artikelpagina doen.

  **Bijgewerkt 2026-09-23 na Maartens doorloop.** Zeven wijzigingen: de
  uitklapper "nog twee korte vragen" is eruit (die verstopte juist de vragen
  die niemand invulde), er kwamen drie vragen bij (onderwerpen, snelheid,
  aanbeveling — acht in totaal), elke schaal heeft nu een **geen idee**-knop
  ernaast, het venster is breder op desktop (520 → 640px), er is nog maar één
  schuifbalk, "prima" lijnt nu uit onder de 5 in plaats van tegen de rand, en
  de knoppen staan gecentreerd.

  Twee dingen daarvan zaten dieper dan ze leken. De dubbele schuifbalk kwam
  doordat zowel het venster als het formulier een `max-height` had; het venster
  is nu een flex-kolom en het formulier het enige dat schuift. En "geen idee"
  is bewust **0** en niet `NULL` — dat is een antwoord, geen overslaan, en zo
  blijft die twee uit elkaar te houden. **Daardoor is het SQL-bestand
  gewijzigd**: drie kolommen erbij en de check van `1 and 5` naar `0 and 5`.
  De tabel bestond nog niet, dus dat kon zonder migratie.

  **Bijgewerkt 2026-09-24: het is geen venster meer maar een pagina.** Zie
  punt 42 hieronder in het afgeronde blok. Het lijntje in de footer wijst nu
  naar `/feedback.html`; de acht vragen, de droomvraag en het e-mailveld zijn
  ongewijzigd meeverhuisd.

  **Wat er nog moet gebeuren:**
  1. ~~De tabel aanmaken.~~ ✅ **2026-09-24 — Maarten heeft de SQL gedraaid en
     het formulier werkt.** Van buitenaf nagemeten: `PGRST205` is weg, en een
     verzoek met de anon-sleutel krijgt `[]` terug terwijl er wél een rij in
     staat. De insert-only policy doet dus wat hij moet doen — bezoekers
     kunnen antwoorden achterlaten maar niet elkaars antwoorden lezen.
     Meelezen gaat via **Table Editor → feedback** in het dashboard.
  2. ~~Eén regel in het privacybeleid.~~ ✅ **2026-09-24 — voorzet geschreven
     en geplaatst.** Staat als vierde bullet onder "Jouw Privacy", in vijf
     talen. Hij benoemt wat er bewaard wordt (antwoorden, toelichting, en
     alleen een zelf ingevuld e-mailadres), wat er dáárnaast bij komt (taal,
     herkomstpagina, soort toestel), wat er níét bewaard wordt (IP, browser),
     en waar het e-mailadres voor dient. **Maarten: dit is mijn tekst, niet
     die van een jurist — lees hem na en pas aan wat niet klopt.**

  Er is bewust alleen een insert-policy: bezoekers kunnen niet elkaars
  antwoorden lezen. Meelezen doe je in het Supabase-dashboard.

- [x] **42. Het feedbackvenster is een eigen pagina geworden (2026-09-24).**
  Het was een `<dialog>`, en dat botste met de huisregel in de uiux-design-skill:
  geen pop-ups of modals behalve een cookiebalk, en als een modal tóch de
  juiste oplossing lijkt eerst overleggen. Bij het bouwen van punt 35 heb ik
  dat niet gevraagd. Maarten koos voor de eigen pagina.

  **Wat er staat.** `/feedback.html` — een gewone pagina met dezelfde
  navigatiebalk en footer als de rest. De acht vragen staan nu **in de HTML**
  met `data-i18n` erop, precies zoals op elke andere pagina, in plaats van
  door JavaScript opgebouwd te worden. De verzendlogica is verhuisd naar
  `js/feedback.js`, dat alleen op die ene pagina geladen wordt; `index.js`
  ging daarmee van 1.489 naar 1.298 regels en zet nu alleen nog het lijntje
  in de footer. Dat lijntje wordt nog steeds door JavaScript geplaatst — de
  footer staat op twaalf losse pagina's én in het artikelsjabloon, en dat
  sjabloon aanpassen zou alle artikelpagina's opnieuw laten genereren.

  **Wat er onderweg veranderde.** "Sluiten" is "Terug naar het nieuws"
  geworden: op een pagina valt er niets te sluiten, dus je moet ergens heen
  kunnen. Na een geslaagde verzending blijven het bedankje én die link staan;
  alleen de verstuurknop verdwijnt. Het kruisje rechtsboven en de
  achtergrondlaag zijn weg, en het formulier heeft geen eigen schuifbalk meer
  — de pagina schuift. Twee nieuwe vertaalsleutels (`fb_page_title`,
  `fb_terug`) in vijf talen: 307 → 309. De pagina staat in de sitemap.

  **Een contrastfout die hierbij boven kwam.** De verstuurknop had witte tekst
  op `--bright-green`: **2,12:1**, en dat is precies wat de kleurafspraak
  bovenin `global.css` verbiedt ("groen vlak, altijd donkere tekst erop").
  Nu `--dark-text`, 8,22:1.

  Ook opgeruimd: 59 plekken waar na de tokenronde `var(--x, var(--x))` was
  blijven staan — de hexwaarde die daar als terugval stond, was door diezelfde
  ronde zelf ook vervangen.

  **Nagemeten:** acht vragen met elk een geen-idee-knop, vijf talen kloppen
  inclusief de placeholders, geen `<dialog>` meer in de DOM, het lijntje
  verdwijnt op de pagina zelf, op 375px geen horizontale overloop en alle
  aanraakvlakken 46px. Leeg versturen geeft "beantwoord eerst één vraag";
  ingevuld versturen komt aan bij Supabase en struikelt alleen nog over de
  ontbrekende tabel (`PGRST205`) — dat is punt 35.1 en wacht op Maarten.

- [x] **40 + 41 (deels). Ontwerptokens, aanraakvlakken, koppen en dode CSS
  (2026-09-24).** Vier dingen uit dezelfde doorlichting, samen gedaan omdat ze
  allemaal in dezelfde CSS-bestanden zitten.

  **Punt 40 — de tokens.** Er stonden 226 losse hex-waarden in echte CSS-regels
  (58 unieke) tegenover 168 token-aanroepen. Nu: **9 los, 385 via een token.**
  Wat er is bijgekomen in `:root` van `global.css`:
  - een **neutralenreeks** van twaalf stappen (`--neutral-900` t/m
    `--neutral-025`). De waarden zijn bewust de bestáánde grijzen, geen nette
    ronde reeks: alleen tinten die minder dan tien punten uit elkaar lagen
    zijn samengevoegd. Daarmee verdwijnen `#eee`, `#333`, `#888`, `#f0f0f0`
    én de handvol blauwgrijzen die ooit uit een bootstrap-voorbeeld zijn
    meegekomen (`#495057`, `#6c757d`, `#e9ecef`, `#f1f3f5`).
  - **`--color-error` en drie broertjes.** Rood stond op zeven waarden. Drie
    daarvan werden gebruikt als knopvlak met witte tekst erop, en **die
    haalden het contrast niet**: wit op `#ff4757` is 3,34:1, ruim onder de
    4,5:1. Dat raakte "Uitloggen" en "Abonnement opzeggen". Wit op
    `--color-error` is 4,77:1, op `--color-error-hover` 7,50:1. Eén waarde per
    rol, niet één voor alles — een vlak en een tekstkleur kunnen nu eenmaal
    niet dezelfde zijn.
  - **`--space-*` (11 stappen) en `--text-*` (8 stappen)**, plus
    `--duur-snel/-basis/-traag` en `--easing` naast de bestaande
    `--transition`.
  - `--green-tint` voor de twee bijna-witte groene vlakken. Géén tweede
    merkgroen: het is een achtergrond, geen accent.

  **Wat er bewust níét gebeurd is.** De spatiëring is nu voor 255 van de 376
  waarden een token, de tekstgrootte voor 64 van de 113. De staart (15, 25,
  14, 18, 22px; 0.9rem, 1.6rem, 1.1rem) staat er nog los bij. Die echt
  terugbrengen tot zeven stappen en vier maten betekent 20px naar 24px duwen
  en 0.9rem naar 0.95rem — dat verschuift het ritme van élke kaart, knop en
  kolom en breekt regelafbrekingen. **Dat is een herontwerp, geen opruiming,
  en het hoort met Maarten besproken te worden.** Ook blijven staan: de
  schaduwkleur van het laadskelet en het gouden verloop van de premiumbadge
  (twee op zichzelf staande componenten), en `#2bb62b` — de hoverkleur van
  "Meer laden", want een tweede groen als token wilde Maarten expliciet niet.

  **Nagemeten dat er niets verschoof.** Van alle berekende stijlen (kleur,
  achtergrond, tekstgrootte, padding, marge, randkleur, breedte, hoogte) op
  vijf pagina's is een voor-en-na-vergelijking gemaakt, element voor element.
  Op de homepage: 2 van de 316 elementen anders, allebei minder dan tien
  punten (een randje en een knopvlak). Op `profiel.html` 12 van de 249, op
  `abonnementen.html` 6 van de 195, op `Privacy.html` en `over-ons.html` 2 van
  de ~190, op een artikelpagina 5 van de 223. **Alle verschillen gaan de goede
  kant op:** puur zwart (`#000`) werd bijna-zwart, `#999` werd `#888`
  (donkerder), blauwgrijze tekst werd het groengrijs dat de site al voerde, en
  de rode knop kreeg zijn contrast terug. Nul verschillen in breedte, hoogte,
  padding of marge — de spatiëring is alleen op exacte treffers vervangen.

  Tijdens de eerste poging gingen `#444` en `#555` allebei naar `#666`, wat
  dertig elementen *lichter* maakte. De vergelijking ving dat op; daarna is de
  reeks herschreven met exacte waarden.

  **Punt 41.2 — aanraakvlakken.** 16 elementen waren op een telefoon van 375px
  lager dan 44px; nu nog één. De footerlinks waren 18px: de regelafstand zat
  als `margin` op de `<li>`, dus de ruimte tússen de links was niet klikbaar
  en je mikte op een lijntje tekst. Die marge is verhuisd naar het
  aanraakvlak zelf. **De footer wordt er op desktop niets hoger van** — de
  kolommen worden toch al uitgerekt naar de hoogste (333px gemeten, de lijst
  groeide van 189 naar 259px). Ook aangepakt: hamburgerknop (35×29 → 44×44),
  taalknop (38 → 44, met een randradius die bij die hoogte hoort), de vijf
  taalopties (42 → 44), de mobiele menulinks (31 → 44) en de twee
  cookieknoppen (35 → 44). De enige die overblijft is "Lees meer" middenin
  een zin in de cookiebalk — een link in lopende tekst hoort daar niet
  uitgerekt te worden, en de richtlijn zondert die ook expliciet uit.

  **Punt 41.4 — koppenstructuur.** De publicatiedatum stond in een `<h2>` met
  wat inline-stijl die de kopopmaak weer wegpoetste, puur om hem grijs en
  groot te krijgen. Het was bovendien de enige `h2` op een artikelpagina: een
  schermlezer kreeg "kop niveau 2: 16 september 2026" als enige structuur
  onder de titel. Nu een `<p class="artikel-datum">` met de opmaak in de CSS
  — en meteen `#888` eraf, dat haalde het contrast niet. Daarnaast zijn
  "Premium" en "Bronnen" van `h3` naar `h2` gegaan (ze waren subsecties van
  het artikel, maar stonden een niveau te diep) en de drie footerkoppen van
  `h4` naar `h3` op alle tien de pagina's plus het sjabloon. Een artikelpagina
  leest nu h1 → h2 → h2 → h3, zonder sprongen. **Het archief is bewust niet
  herschreven** (910 pagina's), dus de CSS-selectors dekken nu zowel het oude
  als het nieuwe niveau.

  Wat hier *niet* onder valt: de artikeltekst zelf is nog één alinea zonder
  tussenkoppen. Dat is een kwestie van de schrijfprompt, niet van het sjabloon.

  **Punt 41.5 — dode CSS.** `.source-tag` combineerde vier overtredingen in
  één component (11,2px, ALL CAPS, uitgerekte tracking, `#888` op 3,5:1) maar
  werd nergens meer gerenderd. Weg.

  Oorspronkelijke tekst van punt 40 stond hieronder en is verwijderd bij het
  afvinken; de meetwaarden erin staan hierboven samengevat.

- [x] **16 + 36. Artikelen linken nu naar elkaar, en het hele archief staat op
  één sjabloon (2026-09-23).** Samen gedaan, want ze raken allebei
  `generate-articles.js` en dat betekent alle 3.045 artikelpagina's aanraken.

  **Het probleem (punt 36).** Nagemeten: nul `<a>`-links tussen artikelen
  onderling. Elke pagina was een eiland dat alleen via de sitemap te vinden
  was, en Google liet 2.341 URL's ongemoeid met "Gevonden – momenteel niet
  geïndexeerd".

  **Waarom het op datum gaat en niet op categorie.** Dat was het plan, maar de
  categorie staat niet in het manifest en ook niet in de HTML van het archief
  — voor de ruim 450 gearchiveerde artikelen is die simpelweg niet meer te
  achterhalen. De datum staat er voor alle 609 wél. En datum heeft een
  eigenschap die categorie mist: het vormt één aaneengesloten ketting. Elke
  pagina linkt naar de drie artikelen ervóór en de drie erná, dus vanaf elke
  geïndexeerde pagina kan een crawler naar zijn buren lopen en vandaar verder.

  **Nagemeten dat die ketting echt sluit:** vanaf één willekeurige pagina zijn
  in elke taal alle 609 artikelen bereikbaar. Dat is het hele punt — het
  archief hing voorheen aan de sitemap alleen.

  Daarvoor moesten de titels in het manifest komen: de slug volstaat niet,
  daar maak je geen leesbare linktekst van. Voor het archief zijn ze uit de
  bestaande `<h1 itemprop="headline">` gehaald — 3.045 titels, nul mislukt.
  De generator schrijft ze voortaan zelf mee.

  **Het archief (punt 16).** `generate-articles.js` schrijft alleen de
  artikelen die nog in `data/news_*.json` staan, dus 750 pagina's; van de
  overige 2.295 is de brondata er niet meer. Daarvoor is
  `backend/migratie-meer-nieuws.js` geschreven, die het blok invoegt en de
  taalkiezer bijwerkt in de bestaande HTML. Hij gebruikt `burenHtml()` uit de
  generator zelf, zodat archief en sjabloon niet uit elkaar kunnen lopen, en
  hij is idempotent (tweede run: 0 wijzigingen).

  Het bleken inderdaad drie generaties, zoals dit punt vermoedde — maar
  anders verdeeld dan gedacht: 930 met een kale vlag-emoji zonder span, 1.225
  met de vlag in een span maar zonder `taal-naam`/`taal-code`, en 890 die al
  goed stonden. De doodlopende LinkedIn-link uit de oude telling bestond
  niet meer; die generatie was al overschreven.

  **Eindcontrole over alle 3.045 pagina's:** alle drie de generaties weg
  (3.045 op de huidige taalkiezer), blok op elke pagina, **18.270 links
  gecontroleerd en nul kapot**, tag-balans overal intact, en de diff per
  archiefpagina is precies één gewijzigde regel plus het toegevoegde blok.

  Onderweg nog één ding rechtgezet: de kop van het blok had `data-i18n`, en
  volgde daarmee de menutaal van de bezoeker in plaats van de taal van de
  pagina — een Duitse kop boven Nederlandse links. Die staat er nu uit; de
  kop komt uit de statische HTML en hoort bij zijn eigen links.

  **Aanvulling diezelfde dag: de categorie zit er nu ook in.** Het manifest
  kende hem niet, maar er bleek meer te herleiden dan gedacht, uit drie
  bronnen (`backend/backfill-categorie.js`): de actuele lijsten (150), het
  digest-id — dagoverzichten heten `dg-JJJJMMDD-categorie` (5) — en de
  reservefoto in de HTML, want `assets/fallback/<categorie>-N.jpg` verraadt
  hem (81). Samen **236 van de 609 artikelen, 39%**. De generator schrijft de
  categorie voortaan zelf mee, dus dat percentage loopt vanzelf op.

  Het blok toont nu eerst maximaal twee artikelen uit **dezelfde categorie** en
  daarna de datumburen. Dat laatste is bewust niet vervangen: de datumketting
  is wat het archief bereikbaar houdt, en de categorie is voor 61% van de
  artikelen onbekend. Na de wijziging opnieuw nagerekend: **609/609 bereikbaar
  in alle vijf de talen**, 14.485 links, nul kapot.

  Eén waarschuwing bij de derde bron: `reserveAfbeelding()` valt terug op
  Lifestyle als de categorie niet in `RESERVE_PER_CATEGORIE` staat. Een
  artikel met een categorie buiten die zes (`General` bestaat) leest daardoor
  als Lifestyle. Handvol gevallen, en het ergste gevolg is een iets minder
  passende suggestie.

  **Bijvangst, en het was een echte fout van ons.** `RESERVE_PER_CATEGORIE`
  in `generate-articles.js` stond nog op de aantallen van vóór 20 september
  (Science 4, Lifestyle 4, Environment 5) terwijl `index.js` en de map al op
  11, 9 en 10 stonden. Artikelpagina's gebruikten dus alleen de eerste vier
  Science-foto's, en **zestien van de foto's die Maarten had aangeleverd lagen
  er ongebruikt bij**. Gelijkgetrokken. Sitemap opnieuw gegenereerd.

- [x] **37. De foutstaat van de nieuwslijst bestond niet (2026-09-23).** In
  `laadNieuws` stonden beide meldingen uitgecommentarieerd:

  ```js
  if (typeof window.showNotification === 'function') {
      // window.showNotification("Fout bij laden van nieuws.", "error");
  }
  ```

  Gevolg: laadde het nieuws niet — geen verbinding, JSON stuk, server traag —
  dan werd `renderLijst` nooit bereikt en bleven de zes laadskeletten staan.
  De bezoeker keek eindeloos naar grijze blokken en kreeg geen enkele uitleg;
  de fout ging alleen naar de console. Van de vijf UI-staten was dit de enige
  die volledig ontbrak.

  Er staat nu een `toonLaadfout()` die de skeletten vervangt door een kop,
  een uitleg en een knop "opnieuw proberen", met `role="alert"` zodat een
  schermlezer het meekrijgt. Vier nieuwe vertaalsleutels in vijf talen.

  Nagemeten in een iframe met een mislukkende fetch: 0 skeletten, 0 kaarten,
  foutblok in beeld; na een taalwissel staat er "Die Nachrichten laden gerade
  nicht"; na een klik op de knop staan de 24 kaarten er weer en is het
  foutblok weg.

- [x] **38. Twee contrastfouten in de footer (2026-09-23).** Gemeten met de
  WCAG-formule op de live site:

  | Element | Grootte | Was | Norm | Nu |
  |---|---|---|---|---|
  | Footer-onderregel | 14,4px | 2,52:1 | 4,5:1 | **6,45:1** |
  | Feedbacklink | 13,6px | 2,21:1 | 4,5:1 | **6,45:1** |

  De feedbacklink was mijn eigen werk van 2026-09-21: ik had hem bewust
  hetzelfde grijs gegeven als de copyrightregel ernaast om hem stil te houden,
  en daarmee ook diens contrastgebrek overgenomen zonder het na te meten.

  De echte oorzaak zat een laag dieper dan het leek. `.footer-bottom` op
  `#aaa` aanpassen hielp niet: een generieke `footer p { color: #99A199 }`
  won het, omdat die de `p` rechtstreeks raakt. Beide gebruiken nu de
  bestaande token `--medium-text` in plaats van weer een los grijs — zie ook
  punt 40.

- [x] **39. De homepage had geen visueel anker (2026-09-23).** Twee dingen
  tegelijk opgelost, allebei hetzelfde probleem.

  **De enige `h1` stond op `.visueel-verborgen`.** Ik had hem daar zelf
  neergezet voor Google, maar daardoor was het eerste zichtbare element in
  `<main>` een filterknop: geen kop, geen belofte, geen antwoord op "wat is
  dit". Er staat nu een zichtbare paginakop met één regel eronder
  (`index_sub`, nieuw in vijf talen).

  **Alle 24 kaarten droegen exact hetzelfde gewicht** — nagemeten: één
  gedeelde stijl over alle kaarten. Perfecte consistentie, maar daarmee ook
  nul nadruk: niets stuurt het oog. De eerste kaart is nu het anker en loopt
  over twee kolommen met een hogere foto en een grotere titel.

  Dat laatste zit in één `@media (min-width: 901px)`. Onder die breedte staat
  de lijst in één of twee kolommen, en dan zou "twee kolommen breed" juist
  géén nadruk meer geven. Onderweg ging dat twee keer mis en is het
  nagemeten: eerst kreeg de uitgelichte kaart tussen 768 en 900px een
  *kleinere* foto dan zijn buren, daarna op elke breedte een te grote.
  Eindstand, gemeten op 1280/1000/900/800/360/320px: boven 900px 758 tegen
  364px breed en 340 tegen 220px hoog, daaronder overal exact gelijk aan de
  buurkaarten, en nergens horizontale overflow.

- [x] **32. Te veel dagoverzichten, en ze bleven staan als hun bronnen weg
  waren (2026-09-20).** Twee ingrepen, op Maartens keuzes:

  *Opruimen.* Een dagoverzicht verdwijnt nu uit de homepage-lijst zodra er
  **minder dan de helft** van zijn bronartikelen nog in de lijst van 150 staat
  — vóórdat de bronnenlijst gatenkaas wordt, in plaats van erna. De regel
  staat in `backend/digest-opruiming.js` en wordt aangeroepen vlak voor het
  wegschrijven in zowel `backend/processor.js` als `backend/digest.js`, want
  die schrijven allebei dezelfde bestanden. Direct toegepast op de actuele
  data: de overzichten van Environment en Health van 5 september (2 van 6 en
  1 van 4 bronnen over) zijn weg, in alle vijf de talen. De drie andere
  gehavende overzichten zitten nog boven de helft en blijven staan.

  *Sortering.* `renderLijst` zette álle 26 overzichten vooraan, dus je keek
  tegen een muur samenvattingen aan. Nu gaan alleen de overzichten van
  **vandaag en gisteren** naar boven (`isVersDagoverzicht` in `index.js`); de
  oudere schuiven gewoon op datum tussen het nieuws. Nagemeten in de browser:
  van 26 kaarten bovenaan naar 2, de rest staat verspreid op plek 11, 20, 21
  en 23. Er is bewust géén maximum per dag gekomen — vijf overzichten op één
  dag mag, ze staan alleen niet meer allemaal vooraan.

  De statische artikelpagina's van verwijderde overzichten blijven bestaan
  (afspraak uit `CLAUDE.md`: geïndexeerde URL's mogen niet sterven).

- [x] **33. Terug uit een artikel brengt je weer waar je was (2026-09-20).**
  Er zaten twee fouten in, en de eerste was een andere dan gedacht.

  **De verkeerde positie werd bewaard.** `toonDetail` verbergt eerst
  `#news-container` en las daarná pas `window.scrollY` uit. Door dat verbergen
  zakt de pagina in elkaar en kapt de browser de scrollpositie af op wat er
  nog past — vandaar de 361 die bij de meting werd opgeslagen terwijl de
  pagina op 3000 stond. De positie wordt nu als allereerste regel van
  `toonDetail` gelezen, vóór er iets aan de DOM verandert.

  **Het herstel kwam te vroeg.** Eén `requestAnimationFrame` na het tekenen
  zijn de nieuwe kaarten nog niet opgemeten. `herstelScrollPositie` probeert
  het nu per frame opnieuw tot de pagina hoog genoeg is, met een harde grens
  van een halve seconde.

  Onderweg viel nog een derde ding op: `requestAnimationFrame` vuurt niet in
  een tabblad dat op de achtergrond staat. De lijst bleef in dat geval op
  `opacity: 0` hangen — onzichtbaar, ook in de oude code. Er staat nu een
  timer naast die hem hoe dan ook aanzet.

  Nagemeten met `history.scrollRestoration = 'manual'`, zodat het herstel van
  de browser zelf niet meetelt: gescrold naar 8200, kaart 89 geopend,
  terugknop → **8200, alle 120 kaarten terug**. Vóór de fix was dat 0.

- [x] **34. Lucht tussen het herroepingsvinkje en de knop (2026-09-20).**
  `.withdrawal-consent-label` kreeg `margin-bottom: 18px` in
  `css/pages/abonnementen.css`. Nagemeten op beide betaalde kaarten: van 0px
  naar 18px. Een blokje met juridische strekking hoort niet tegen de knop aan
  te plakken.

- [x] **24. Marketing-cockpit gevoed (2026-09-20).** Maarten heeft de
  conceptposts beoordeeld in de cockpit. Let op hoe dat werkt: een oordeel
  hangt aan `dag|kanaal` en geldt dus voor alle vijf de talen van die kaart
  tegelijk — een fout in één taal wijs je af op de hele kaart, met de taal in
  de reden. Die redenen komen in `marketing_feedback` en leest
  `generate-posts.js` terug in de prompt.

  Het voorwerk stond in de analyse van alle 160 conceptposts: technisch was er
  niets mis, maar in de vertalingen zat steeds dezelfde hand —
  `#gutesnachrichten` (fout Duits, 4 van de 8 dagen), `zorrillo` (dat is
  stinkdier, geen vosje, alle 4 de kanalen van 20 september),
  `#bienêtredesdanimaux` en `Link en bio`. **Dat is structureel en komt terug:**
  het zit in de vertaalprompt, niet in deze posts. Staat als bevinding 2 in
  `backend/vertaal-steekproef.md`. *(Erik pakt de vertaalprompt op)*

- [x] **De vaste teksten in de HTML stonden in het Engels (2026-09-20).**
  Gevonden bij de volledige doorlichting: van de 413 elementen met een
  vertaalsleutel stond de vaste tekst in de HTML er bij **189** in het Engels,
  terwijl de pagina `lang="nl"` aangeeft en de Nederlandse vertaling gewoon
  bestond. Voorbeelden: "Welcome back! 😊", "Join the Community! ✨",
  "Explore", "Who are we? (Colofon)". JavaScript verving dat wel bij het laden,
  dus een bezoeker zag het hooguit even flikkeren — maar **Google draait geen
  JavaScript** en las dus een Nederlandse pagina vol Engelse tekst. Alle 189
  staan nu in het Nederlands; de vertalingen zelf waren al compleet in vijf
  talen. Structuur gecontroleerd: het aantal HTML-tags per pagina is voor en na
  gelijk.

- [x] **De homepage had geen `h1` (2026-09-20).** De enige `h1` zat in het
  parkeerbericht, en dat verdwijnt bij de lancering — daarna had de
  belangrijkste pagina van de site helemaal geen kop gehad. Er staat nu een
  visueel verborgen `h1` bovenaan `<main>`, in vijf talen, zodat het ontwerp
  hetzelfde blijft maar schermlezers en zoekmachines wel een kop vinden.
  Wil je hem zichtbaar maken, dan is het een kwestie van de klasse weghalen.

- [x] **Twee pagina's hadden geen `h1` (2026-09-20).** `profiel.html` en
  `wachtwoord-vergeten.html` begonnen bij `h2`. De zichtbare hoofdkop van elk
  paneel is nu `h1`; verborgen panelen staan op `display: none`, dus er is er
  altijd precies één. De opmaakregel pakt nu `h1` én `h2`, zodat er niets
  verschiet.

- [x] **Het logo in de navigatiebalk had geen alt-tekst (2026-09-20).** Het zit
  in een link naar de homepage, dus een schermlezer kondigde een link zonder
  naam aan — op elke pagina en op alle artikelpagina's. Nu `alt="BrightNews"`,
  ook in het artikelsjabloon.

- [x] **Paginatitels vertalen mee (2026-09-20).** Negen van de tien pagina's
  hadden een vaste titel in de `<title>`; wisselde je van taal, dan bleef er
  "Abonnementen ✨ BrightNews" in het tabblad staan, ook in het Spaans. Nu
  hangt er een `data-i18n` aan met negen nieuwe sleutels in vijf talen.
  Twee titels stonden bovendien in het Engels op een Nederlandse site:
  "Refunds" en "Thank you!" — dat is de tekst die Google leest, want crawlers
  draaien geen JavaScript. Die staan nu standaard in het Nederlands.

- [x] **De betaalregel in de footer stond in vijf talen in het Engels
  (2026-09-20).** "Payments are securely processed by Stripe, our Merchant of
  Record." stond letterlijk zo in het Nederlands, Duits, Frans én Spaans, op
  elke pagina. Nu in alle vijf de talen vertaald. *Merchant of Record* blijft
  bewust onvertaald: dat is een juridische rol, geen omschrijving.


- [x] **Socials bestaan en staan in de footer** (2026-09-16). Facebook draait op
  Maartens eigen naam omdat Facebook destijds geen bedrijfsnaam toestond en dat
  achteraf niet meer te wijzigen is; het is wel degelijk de BrightNews-pagina.
  Instagram is `instagram.com/brightnews.online`, LinkedIn
  `/in/brightnews-online-5206a53b3/`. Daarmee is ook de voorwaarde voor de
  marketing-agent vervuld.
- [x] **Cookiebanner is een compacte onderbalk** (PR #1, gemerged door Erik op
  2026-09-16). Was een zwevend kaartje dat op mobiel bijna het halve scherm
  bedekte; nu `position: fixed; bottom: 0` met één regel tekst en twee knoppen.
- [x] **Herroepingsvinkje zit in de plankaart** (PR #1, 2026-09-16). Eén vinkje
  per betaald plan in de kaart zelf; klikken zonder vinkje markeert dát vakje
  rood en zet de aandacht erop, zonder door te gaan naar de afrekenpagina.
- [x] **Footer-socials kloppen** (2026-09-16). Facebook wijst naar Maartens
  BrightNews-pagina, Instagram klopte al, en LinkedIn staat sinds PR #1 op
  `/in/brightnews-online-5206a53b3/` in plaats van het niet-bestaande
  `/company/`-adres.
- [x] **500-woorden-premium gestopt** (2026-09-16, besluit Erik na Maartens
  juridische analyse van 5 sep — het "J3-punt"). De lange hervertellingen per
  artikel zijn uit de pipeline (full_text = korte bron-getrouwe samenvatting)
  én uit de database geveegd (475 rijen van 95 fase-2-artikelen terug naar
  samenvattingslengte; dagoverzichten ongemoeid — die zijn juist het sterke,
  eigen premium-materiaal). Premium = dagoverzichten + straks vroege
  toegang/nieuwsbrief, zie MARKETING-PLAN.md.

- [x] **Homepage laadt 24 kaarten per keer** (2026-09-10). Stond op alle 150
  ineens, waardoor de pagina 24.141 pixels lang werd; nu krap 5.000 bij
  binnenkomst, met een knop voor de rest. De fotolijst blijft bestaan tussen
  porties door, dus geen dubbele foto's, en terugkomen uit een artikel herstelt
  het aantal getoonde porties.
- [x] **"€0 vandaag" als hoofdargument** (2026-09-16). Gele markering naast de
  prijs van beide betaalde plannen, plus een korte regel onder de knop.
- [x] **Knop op de gratis kaart** (2026-09-16). "Blijf gratis lezen", als link
  naar de voorpagina — geen afrekenknop, want er valt niets af te rekenen.
- [x] **Meldingen in `js/auth.js` vertaald** (2026-09-10 en 2026-09-16). Eerst de
  vier welkomstteksten na registreren, daarna de foutmeldingen van de
  inlogdienst, die eerder rauw en in het Engels werden doorgegeven. De
  technische tekst blijft in de console staan.
- [x] **Laadskeletten voor de nieuwskaarten** (2026-09-16). Zes grijze
  kaartvormen in plaats van een regel tekst; verborgen voor schermlezers, en
  zonder glans als het systeem op minder beweging staat.
- [x] **Mistral-sleutel weggehaald uit GitHub Secrets** (2026-09-16, door
  Maarten). De adapter zette Mistral automatisch in de fallback-keten zolang die
  sleutel bestond, en strandde dan elke run drie keer op een rate limit. Scheelt
  ±30 seconden per run en veel ruis in het log. Te controleren bij de
  eerstvolgende run: er hoort geen enkele regel met `mistral/` meer in te staan.
- [x] **Anthropic-account uitgezocht** (2026-09-16). `console.anthropic.com`
  stuurt Maarten door naar `/create`, wat betekent dat zijn account geen
  organisatie heeft. De API-sleutel staat dus vrijwel zeker op Eriks account —
  zie het nieuwe punt hieronder over auto-reload en eigendom.
- [x] **Test-endpoint van de Stripe-webhook verwijderd** (2026-09-10). Stripe
  meldde mislukte bezorgingen; het bleek uitsluitend de testomgeving. Na de
  test-E2E van 4 september waren de testvlaggen weggehaald terwijl het
  endpoint bleef staan, dus weigerde de functie elk testbericht met
  **401 "Ongeldige signature"** — bevestigd in het dashboard (17 leveringen,
  12 mislukt). Endpoint verwijderd in de sandbox; het echte endpoint blijft
  staan en is gezond (de enige 409 daar was de bekende race van 5 september,
  14 seconden later vanzelf goedgegaan via Stripes herhaalpoging). Voor een
  volgende testronde moet het endpoint opnieuw worden aangemaakt.
- [x] **Navigatiebalk bleef niet plakken** (2026-09-09, commit `d043fa7`). De
  nav schoot na ongeveer een schermhoogte los. Oorzaak: `html, body { height:
  100% }` maakte de body-box precies één scherm hoog, en een sticky element
  kan niet verder plakken dan zijn ouder.
- [x] **Artikeltitel schoof over de navigatiebalk** (2026-09-09, commit
  `0739b47`). De nav-stijlen stonden op de kale selector `header`, en het
  artikeltemplate gebruikt ook een `<header class="detail-header">`. Nu
  afgebakend tot `body > header`.
- [x] **Dagoverzichten bovenaan**, ook met een categoriefilter (2026-09-09).
- [x] **Nav-logo 60px → 50px** en **footer-iconen wit bij hover**
  (2026-09-09).
- [x] **Teamlogin op de parkeerpagina** in plaats van een open `?team=1`-link
  (2026-09-09, commits `cab7952`, `9c66844`, `c54da95`). Let op: bewust
  client-side, dus geen echte beveiliging.
