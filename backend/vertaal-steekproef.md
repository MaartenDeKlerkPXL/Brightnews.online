# Steekproef op de vertalingen — 2026-09-10

Vijf artikelen, alle vier de vertaalde talen ernaast gelegd tegen het
Nederlandse origineel: Engels, Duits, Frans en Spaans. Twintig vergelijkingen
in totaal. Daarnaast zijn een paar patronen over alle 150 artikelen in de feed
gemeten, zodat duidelijk is wat incidenteel is en wat structureel.

De vijf zijn met opzet verschillend van tekstsoort: een medisch bericht, een
reddingsverhaal, een dagoverzicht, een menselijk verhaal en een wetenschappelijk
stuk met eigennamen en getallen.

## Kort: wat goed gaat

- **Geen inkorting.** De vertaalde samenvattingen zijn gemiddeld 0,91× (en) tot
  1,02× (de) de lengte van het Nederlands. Er wordt niets weggelaten.
- **Geen Nederlandse resten.** Over 150 artikelen × 4 talen geen enkele
  achtergebleven Nederlandse formulering aangetroffen.
- **De bronnenlijst blijft heel.** Alle negen dagoverzichten hebben in alle vijf
  talen evenveel bronnen in het `refs`-veld.
- **Feiten, namen, plaatsen en getallen** klopten in alle twintig vergelijkingen.
  Geen verzonnen cijfers, geen omgedraaide betekenissen.

Het gaat dus niet mis in de grote lijn. Wat er misgaat, zit in de details — en
juist die maken het verschil tussen "vertaald" en "geschreven door iemand die
de taal spreekt".

## Wat er misgaat

### 1. Verkeerd geslacht (Duits en Spaans) — ernstigst

Dagoverzicht *"Gezondheidsnieuws deze week"*. Het Nederlands zegt: "iemand die
**haar** droom waarmaakte in de sportschool". Het gaat om een vrouw.

- **Duits** spreekt zichzelf tegen binnen één artikel: de kop zegt
  "neuen Fitness**trainerin**" (vrouwelijk), de tekst zegt "jemanden, der
  **seinen** Traum … verwirklicht hat" (zijn droom).
- **Spaans** maakt er in de kop "nuevo instructor de fitness" van — mannelijk.

Dit is het type fout dat een lezer meteen opvalt en dat slordig oogt.

### 2. Nederlands woord letterlijk vertaald (Spaans)

Kop *"Prikvaccin beschermt mogelijk hart"*, over het gordelroosvaccin Shingrix.

- Engels: "Shingles vaccine may protect heart" — benoemt het vaccin.
- Frans: "Le vaccin antizona protège peut-être le cœur" — idem.
- **Spaans: "Vacuna inyectable protege posiblemente el corazón"** — "injecteerbaar
  vaccin". Dat zegt niets; zo goed als elk vaccin is injecteerbaar.

Let op waar dit vandaan komt: de **Nederlandse kop is zelf al vaag**. Engels en
Frans hebben dat stilzwijgend gerepareerd, Spaans heeft de vaagheid letterlijk
vertaald. De oorzaak zit dus deels bij de schrijfstap, niet alleen bij de
vertaalstap.

### 3. Eigennamen worden vertaald (Spaans)

*"Nebraska Humane Society Animal Control"* werd in het Spaans "el Control de
Animales de la Sociedad Humanitaria de Nebraska". Duits en Frans lieten de naam
staan. Namen van organisaties horen onvertaald te blijven; bovendien is
"Sociedad Humanitaria" een valse vriend voor "Humane Society".

### 4. Feit toegevoegd dat er niet stond (Spaans)

*"voormalige loodgieter"* werd "un fontanero **jubilado**" — een gepensioneerde
loodgieter. Voormalig betekent niet gepensioneerd. Klein, maar het is een detail
dat in het origineel niet staat.

### 5. Titels met een hoofdletter op elk woord (Frans en Spaans)

19% van de Nederlandse koppen gebruikt Hoofdletters Op Elk Woord. Die stijl
wordt meevertaald: Frans 17%, Spaans 19%. In beide talen is dat geen correcte
typografie — die gebruiken gewone zinsstijl. *"Ex-Plombier Construit un Musée
Rempli de Trésors Échoués"* hoort *"Ex-plombier construit un musée rempli de
trésors échoués"* te zijn.

(Duits is hier niet te meten: daar krijgt elk zelfstandig naamwoord sowieso een
hoofdletter. Wel viel in het Duits op: *"165 Millionen Jahre **Alte**
Insektenlaut"* — "Alte" hoort klein, en "Insektenlaut" hoort meervoud te zijn:
"Insektenlaute".)

### 6. Soortnamen inconsistent (Duits)

De *cave myotis* uit het vleermuisverhaal werd in het Duits de algemene
"Höhlenfledermaus", waarmee de soort verdwijnt. Engels, Frans en Spaans hielden
de soortnaam wel aan ("myotis des cavernes", "myotis de cueva").

### 7. Bronverwijzingen vallen soms weg (Frans en Spaans)

In de dagoverzichten staan verwijzingen als `[1]` die naar de bronnenlijst
wijzen. Twee dagoverzichten verloren die in het Frans, één in het Spaans.

Nuance: het Nederlands gebruikt zelf maar één verwijzing per dagoverzicht,
terwijl er drie tot vijf bronnen onder staan. Het grootste probleem zit dus bij
de schrijfstap; de vertaalstap maakt het alleen erger.

## Het patroon

**Spaans is duidelijk de zwakste van de vier.** Vier van de zeven bevindingen
zijn Spaans-only: het letterlijk vertaalde vaccin, de vertaalde organisatienaam,
het toegevoegde "gepensioneerd" en het verkeerde geslacht. Duits heeft één
interne tegenspraak en één grammaticafout. Frans en Engels waren in deze
steekproef schoon, op de titelstijl na.

Het tweede patroon is belangrijker: **een vaag of slordig Nederlands origineel
wordt in vier talen vermenigvuldigd.** De vage kop "Prikvaccin" leverde één
onbruikbare Spaanse kop op; de spaarzame bronverwijzingen worden in de vertaling
nog spaarzamer. Verbeteren aan de schrijfkant werkt dus vier keer door.

## Voorstellen voor de vertaalprompt

Alle zes klein, en geen ervan is doorgevoerd — dit is materiaal voor Erik:

1. **Neem het geslacht over uit het origineel.** Staat er "haar", dan is het een
   vrouw; laat de kop en de tekst elkaar niet tegenspreken.
2. **Vertaal eigennamen niet.** Organisaties, instellingen, merken en
   museumnamen blijven staan zoals ze zijn.
3. **Voeg niets toe.** Geen "gepensioneerd" waar "voormalig" staat.
4. **Gebruik de titelconventie van de doeltaal.** Frans en Spaans: gewone
   zinsstijl, geen hoofdletter op elk woord.
5. **Houd soort-, merk- en productnamen aan** zoals in het origineel; maak er
   geen algemene aanduiding van.
6. **Neem verwijzingen als `[1]` altijd mee**; ze horen bij de bronnenlijst.

En één voor de schrijfstap: **maak de Nederlandse kop specifiek.** "Prikvaccin"
had "Gordelroosvaccin" moeten zijn. Wat daar vaag is, wordt vier keer vaag.

## Aanbevolen vervolg

De nachtelijke controle draait toch al langs de verse artikelen. Die kan er per
nacht één vertaald artikel bij nemen en in hetzelfde document loggen. Dan bouw
je in een maand een beeld op over alle vier de talen, zonder er zelf tijd in te
steken — en zie je meteen of een aangepaste vertaalprompt echt helpt.

## Voorbehoud

Vijf artikelen is een steekproef, geen bewijs. De metingen over alle 150
artikelen (lengte, Nederlandse resten, bronnenlijsten, titelstijl) gelden wel
voor de hele feed. De taalkundige oordelen over Duits, Frans en Spaans zijn van
één lezer; laat ze bevestigen door iemand die de taal als moedertaal spreekt
voordat er conclusies aan worden verbonden die geld of tijd kosten.

---

# Aanvulling 2026-09-20 — dezelfde fouten in de socialmediaposts

De steekproef hierboven ging over artikelen. Bij het doorlopen van de
marketing-cockpit (`marketing.html`, 160 conceptposts: 8 dagen × 5 talen × 4
kanalen) bleken **dezelfde patronen** terug te komen in de posts. Dat is
logisch: `backend/generate-posts.js` schrijft de post in het Nederlands en
vertaalt hem daarna per taal, met dezelfde instructie-familie.

Technisch is er niets mis — geen lege posts, niets over de tekenlimiet van
zijn kanaal, Instagram bevat nooit een kale URL en heeft gemiddeld 4,8
hashtags. Het zit in de taal.

## 1. Hashtags worden letterlijk meevertaald

De prompt zegt: *"hashtags meevertalen waar dat natuurlijk is"*. In de
praktijk wordt de Nederlandse samenstelling woord voor woord omgezet, en dan
ontstaat er iets wat een moedertaalspreker niet schrijft:

| Taal | Nu | Moet zijn | Hoe vaak |
|---|---|---|---|
| Duits | `#gutesnachrichten` | `#gutenachrichten` | 4 van de 8 dagen |
| Frans | `#bienêtredesdanimaux` | `#bienêtredesanimaux` | 2 posts |

Het Duitse geval is grammaticaal fout: *Nachrichten* is meervoud, dus
*gute Nachrichten*, nooit *gutes*. Het Franse geval is een tikfout met een
dubbele `d` die ook in de LinkedIn-versie van diezelfde dag staat.

Een hashtag is bovendien geen zin maar een vindterm. `#gutenachrichten` is de
Duitse term die mensen werkelijk volgen; een letterlijke vertaling van het
Nederlands levert een hashtag op die niemand gebruikt en die dus ook niemand
vindt. **Voorstel:** hashtags niet vertalen maar per taal vastleggen — een
korte vaste lijst per taal in de prompt, met de terugvaloptie dat het model
er geen verzint als hij het niet zeker weet.

## 2. Verkleinwoorden gaan mis in het Spaans

"Een vosje" werd `un zorrillo`. In Latijns-Amerika is een *zorrillo* een
**stinkdier**, niet een klein vosje. Dat staat op 2026-09-20 in alle vier de
Spaanse kanalen, dus de hele dag is onbruikbaar.

Dit is dezelfde fout als bevinding 2 hierboven (Nederlands woord letterlijk
vertaald): het Nederlandse verkleinwoord `-je` wordt automatisch de Spaanse
uitgang `-illo`, en dat gaat bij dieren geregeld mis. **Voorstel:** in de
vertaalprompt opnemen dat een verkleinwoord beschrijvend vertaald wordt
(*un zorro pequeño*, *una cría de zorro*) in plaats van met een uitgang.

## 3. Accenten in hashtags

`#rétablissement`, `#durabilité`, `#progrès`, `#recuperación`,
`#wochenübersicht`. Deze wérken op Instagram, maar splitsen het bereik: een
deel van de gebruikers typt de term zonder accent. Gangbare praktijk is
hashtags zonder accenten. **Voorstel:** accenten uit hashtags halen, in de
lopende tekst uiteraard gewoon houden.

## 4. Eén kanaalconventie klopt niet in het Spaans

`Link en bio` moet `Link en la bio` zijn (of `Enlace en la bio`). Twee posts.

## Wat hiervan het belangrijkste is

Fout 1 en 2 zijn hetzelfde probleem als in de artikelsteekproef en vragen dus
om dezelfde oplossing, op één plek: de vertaalinstructie. Wordt die
aangescherpt, dan verbeteren artikelen én posts tegelijk. Afwijzen in de
cockpit helpt wel — de fabriek leert van afwijzingen — maar een hashtag die
grammaticaal fout is hoort niet per dag opnieuw afgewezen te hoeven worden.

# Nachtelijke steekproeven

Vanaf 2026-09-11 kijkt de nachtelijke controle elke nacht één vertaald artikel
na, in een taal die per dag van de week rouleert. Duits en Spaans komen twee
keer per week aan bod, omdat die in de steekproef hierboven de meeste problemen
gaven. De opdracht staat in `backend/nachtelijke-beoordeling-prompt.md`, stap 6.

Blokken worden alleen toegevoegd, nooit herschreven. Zo is over een paar weken
te zien of het aantal bevindingen daalt nadat de vertaalprompt is bijgesteld —
en of het per taal verschilt.

### 2026-09-11, Engels

Vandaag is het vrijdag, dus zou Engels aan de beurt zijn geweest. Er was
echter geen nieuw artikel om te controleren: sinds de vorige beoordeling (tot
en met 2026-09-10 04:22) zijn er geen artikelen aan `data/news_nl.json`
toegevoegd. Zie de toelichting van vannacht in
`backend/selectie-prompt-analyse.md` voor de vermoedelijke oorzaak — de
AI-pijplijn lijkt te haperen op een lege Anthropic-kredietbalans. Deze
steekproef is dus overgeslagen.

### 2026-09-12, Duits

Vandaag is het zaterdag, dus zou Duits aan de beurt zijn geweest. Ook nu was
er geen nieuw artikel om te controleren: sinds de vorige beoordeling (tot en
met 2026-09-10 04:22:12) zijn er nog steeds geen artikelen aan
`data/news_nl.json` toegevoegd. Zie de toelichting van vannacht in
`backend/selectie-prompt-analyse.md` — de storing in de AI-pijplijn loopt nu
over twee etmalen door. Deze steekproef is dus opnieuw overgeslagen.

### 2026-09-13, Spaans

Vandaag is het zondag, dus zou Spaans aan de beurt zijn geweest. Ook nu was
er geen nieuw artikel om te controleren: sinds de vorige beoordeling (tot en
met 2026-09-10 04:22:12) zijn er nog steeds geen artikelen aan
`data/news_nl.json` toegevoegd. Zie de toelichting van vannacht in
`backend/selectie-prompt-analyse.md` — de storing in de AI-pijplijn duurt nu
drie etmalen en de geplande run van vannacht 00:00 UTC is zelfs helemaal niet
gestart. Deze steekproef is dus voor de derde keer op rij overgeslagen.

### 2026-09-14, Engels

Vandaag is het maandag, dus is Engels aan de beurt. Er zijn nog steeds geen
nieuwe artikelen aan `data/news_nl.json` toegevoegd sinds 2026-09-10
04:22:12 — de AI-pijplijn ligt nog steeds stil, zie
`backend/selectie-prompt-analyse.md`. Omdat vannacht wel de volledige feed is
doorgelopen (vandaag is het maandag, dus stap 2 van de opdracht schrijft een
volledige controle voor in plaats van alleen het nieuwe deel), was er dit
keer wél een groep om uit te kiezen: het eerste artikel uit die volledige
controle dat zowel in `data/news_nl.json` als in `data/news_en.json`
voorkomt.

**Artikel:** HP start accelerator in Azië voor AI-tijdperk
**Oordeel:** niets aangetroffen.

De Nederlandse en Engelse tekst komen zin voor zin overeen: geen toegevoegde
feiten, geen weggelaten details. Eigennamen (HP, Garage 2.0, Singapore) staan
in beide talen ongewijzigd. Er komen geen geslachtsverwijzingen in voor, dus
dat punt is hier niet te toetsen. De Engelse titel ("HP launches startup
accelerator in Asia for AI era") gebruikt normale zinsstijl, geen
titelhoofdlettergebruik. Ook de `meta_description` en `image_alt` komen in
beide talen overeen, en de statische Engelse artikelpagina bevat dezelfde
tekst als de `summary` in `data/news_en.json` — geen afwijking tussen het
artikel zelf en de feeddata.

Dit is een kort, feitelijk artikel zonder mensen of verhalende elementen, dus
het is een beperkte test: fouten in geslacht, toon of verhaallijn komen hier
niet aan het licht. Het bevestigt vooral dat namen en cijfers correct
overkomen.

### 2026-09-15, Duits

Vandaag is het dinsdag, dus is Duits aan de beurt. De AI-pipeline is
vannacht voor het eerst sinds 2026-09-10 weer artikelen gaan aanleveren (zie
de bevinding van vanavond in `backend/selectie-prompt-analyse.md`), dus was
er nu wél een frisse groep om uit te kiezen. Gepakt: het eerste artikel uit
de groep van vannacht dat zowel in `data/news_nl.json` als in
`data/news_de.json` voorkomt.

**Artikel:** Heel Zuidoost-Azië Nu Vrij Van Trachoom
**Oordeel:** één kleine bevinding.

- **Onvertaald woord in de metadata:** het veld `meta_keywords` van de
  Duitse versie bevat het woord "Volksgezondheid" — dat is gewoon het
  Nederlandse woord, onvertaald overgenomen, terwijl de rest van diezelfde
  komma-lijst wél is vertaald ("Trachom, WHO, Timor-Leste, Südostasien,
  Blindheit, Volksgezondheid, Krankheitseliminierung"). Het juiste Duitse
  woord is "Volksgesundheit". Dit staat niet in de zichtbare paginatekst of
  in de `<meta name="keywords">`-tag zelf (die wordt niet gerenderd op de
  statische pagina), maar wel in de brondata, dus het kan ergens anders in
  de site nog opduiken.

Verder komen de Nederlandse en Duitse samenvatting zin voor zin overeen,
geen toegevoegde of weggelaten feiten. Eigennamen (WHO, Timor-Leste) blijven
in beide talen onvertaald staan. Er komen geen geslachtsverwijzingen in het
artikel voor, dus dat punt is hier niet te toetsen. De titel
("Ganz Südostasien Jetzt Trachomfrei") capitaliseert ieder woord, maar dat is
consistent met wat deze steekproef eerder al vaststelde: het Duits
capitaliseert sowieso alle zelfstandige naamwoorden, dus dat is hier geen
afwijking. `meta_description` komt tussen beide talen inhoudelijk overeen, en
de statische Duitse artikelpagina bevat dezelfde (afgekapte) tekst als de
`summary` in `data/news_de.json` — geen afwijking tussen het artikel zelf en
de feeddata, op de metadata-kwestie hierboven na.

### 2026-09-16, Frans

Vandaag is het woensdag, dus is Frans aan de beurt. Gepakt: het eerste
artikel uit de groep van vannacht (zie `backend/selectie-prompt-analyse.md`)
dat zowel in `data/news_nl.json` als in `data/news_fr.json` voorkomt.

**Artikel:** Eerst een Huis, Dan Herstel / D'abord un Logement, Puis la
Guérison
**Oordeel:** twee bevindingen, geen ervan ernstig.

- **Titelstijl:** "D'abord un Logement, Puis la Guérison" gebruikt een
  hoofdletter op elk woord ("Logement", "Puis", "Guérison"); het Frans hoort
  hier gewone zinsstijl te gebruiken: "D'abord un logement, puis la
  guérison." Dezelfde afwijking die deze steekproef al eerder vaststelde.
- **Preview valt eerder stil dan in het Nederlands.** Dit artikel zit achter
  de premium-paywall en toont bewust maar een deel van de tekst, afgesloten
  met "...". Dat is normaal gedrag, geen fout. Wat wél opvalt: de afkap lijkt
  op een vast aantal tekens te zitten, niet op een vast aantal zinnen. Het
  Nederlands rondt de zin over de zorgkosten nog af ("...terwijl de
  zorgkosten door de charity worden gedekt.") en begint aan een nieuwe zin
  ("Sinds hij een vaste woning heeft,...") voor de afkap. Het Frans kapt af
  ván diezelfde zin, vóór die klaar is: "...tandis que les frais de soutien
  sont..." Een Franse lezer krijgt in de gratis preview dus niet te lezen dát
  de zorgkosten door de liefdadigheidsinstelling worden gedekt, terwijl een
  Nederlandse (en Engelse) lezer dat feit wel al ziet voor de inlogmuur
  verschijnt. Het Duits kwam in deze vergelijking juist verder dan het
  Nederlands. Vermoedelijke oorzaak: de afkap gebeurt op een vast aantal
  tekens per taal, en Frans (en vermoedelijk Spaans, met een vergelijkbare
  woordlengte) verliest daardoor relatief meer inhoud dan Nederlands, Engels
  of Duits. Dit is geen vertaalfout in de gebruikelijke zin — de vertaalde
  tekst zelf klopt — maar wel een verschil in hoeveel feitelijke inhoud
  lezers per taal gratis te zien krijgen.

Verder klopt de vertaling inhoudelijk: geen toegevoegde of weggelaten feiten
binnen het vertaalde stuk zelf, eigennamen ("The Connection", "Solo Homes")
blijven onvertaald, "Londen" wordt correct "Londres" (de gangbare Franse
naam, geen fout). Er komen geen geslachtsverwijzingen voor in het zichtbare
fragment, dus dat punt is hier niet te toetsen. `meta_keywords` en
`meta_description` komen inhoudelijk overeen met het Nederlands, zonder
toegevoegde of vertaalde eigennamen. De lopende tekst zelf leest natuurlijk,
op de titelstijl na.

### 2026-09-17, Spaans

Vandaag is het donderdag, dus is Spaans aan de beurt. Gepakt: het eerste
artikel uit de groep van vannacht (zie `backend/selectie-prompt-analyse.md`)
dat zowel in `data/news_nl.json` als in `data/news_es.json` voorkomt.

**Artikel:** Christian Bale Opent Pleegzorgdorp Voor Gezinnen / Christian
Bale Abre Pueblo de Acogida Para Familias
**Oordeel:** twee bevindingen, geen ervan ernstig.

- **Titelstijl.** "Christian Bale Abre Pueblo de Acogida Para Familias"
  gebruikt een hoofdletter op elk woord ("Abre", "Pueblo", "Acogida",
  "Para", "Familias"); het Spaans hoort hier gewone zinsstijl te gebruiken,
  bijvoorbeeld "Christian Bale abre pueblo de acogida para familias".
  Dezelfde afwijking die deze steekproef al bij het Frans vaststelde
  (2026-09-16), nu ook bij het Spaans.
- **Preview valt eerder stil dan in het Nederlands.** Dit is een
  premium-artikel; zowel de Nederlandse als de Spaanse versie tonen alleen
  het samenvattingsfragment uit de betreffende `data/news_<taal>.json`,
  afgesloten met "...". Het Nederlands komt tot "De Austrian American
  Council West haalde ruim 9..." — bijna een hele zin. Het Spaans stopt na
  "El Austrian..." — nog voor de naam van de organisatie compleet is. Een
  Spaanse lezer ziet in de gratis preview dus aanzienlijk minder van het
  verhaal dan een Nederlandse lezer, ook al is de vertaalde tekst zelf
  correct voor zover zichtbaar. Dit is exact het patroon dat de steekproef
  van 2026-09-16 al vermoedde voor het Spaans ("vermoedelijk Spaans, met een
  vergelijkbare woordlengte, verliest daardoor relatief meer inhoud dan
  Nederlands") — hier bevestigd met een concreet voorbeeld.

Voor het overige klopt de vertaling: de cijfers (12 woningen, 4,67 hectare,
aangekocht in 2022) komen overeen met het Nederlands, geen toegevoegde of
weggelaten feiten binnen het zichtbare fragment, eigennamen ("Together
California", "Palmdale, California", "Austrian American Council West")
blijven onvertaald. Er komen geen geslachtsverwijzingen voor in het
zichtbare fragment. `meta_description` en `meta_keywords` komen inhoudelijk
overeen met het Nederlands, met "pleegzorg" correct vertaald naar "acogida"
zonder dat dit een eigennaam raakt.

### 2026-09-18, Engels

Vandaag is het vrijdag, dus is Engels aan de beurt. Gepakt: het eerste
artikel uit de groep van vannacht (zie `backend/selectie-prompt-analyse.md`)
dat zowel in `data/news_nl.json` als in `data/news_en.json` voorkomt.

**Artikel:** Resurgence & Ecologist viert 60-jarig bestaan in Oxford /
Resurgence & Ecologist celebrates 60 years in Oxford
**Oordeel:** één bevinding, niet ernstig.

- **Preview valt eerder stil dan in het Nederlands.** Dit is een
  premium-artikel; het Nederlandse fragment eindigt met het complete woord
  "benefietdiner..." (465 tekens), het Engelse fragment breekt af na
  "benefit..." (461 tekens) — vóór "dinner" volgt. Een Engelse lezer ziet in
  de gratis preview dus net niet het volledige woord dat de Nederlandse
  lezer wel krijgt. Hetzelfde patroon dat deze steekproef al bij het Frans
  (2026-09-16) en het Spaans (2026-09-17) vaststelde, nu voor het eerst ook
  bij het Engels bevestigd — eerder werd dit alleen bij Frans en Spaans
  vermoed vanwege de woordlengte, maar het treft dus ook het Engels, zij het
  in mindere mate (hier gaat het om het einde van één woord, niet om een
  hele zin zoals bij het Frans).

Voor het overige klopt de vertaling: geen toegevoegde of weggelaten feiten
binnen het zichtbare fragment, eigennamen (Resurgence & Ecologist, Caroline
Lucas, Hugh Fearnley-Whittingstall, Satish Kumar, Wadham College, University
of Oxford) blijven allemaal onvertaald staan. Er komen geen
geslachtsverwijzingen voor in het zichtbare fragment. De titel ("Resurgence
& Ecologist celebrates 60 years in Oxford") gebruikt correcte Engelse
zinsstijl, geen titelhoofdlettergebruik. `meta_description` en
`meta_keywords` komen inhoudelijk overeen met het Nederlands: alleen
"milieutijdschrift" is vertaald naar "environmental magazine" (een gewoon
zelfstandig naamwoord, geen eigennaam), de eigennamen blijven ongewijzigd.
De lopende tekst leest natuurlijk en gebruikt consequent Brits Engels
("programme" in plaats van "program"), passend bij het Britse onderwerp.

### 2026-09-29, Duits

**Artikel:** New York City haalt 131 miljoen dollar op bij DoorDash voor bezorgers
**Oordeel:** niets aangetroffen.

De eigennamen (New York City Department of Consumer and Worker Protection, DCWP, DoorDash) blijven onvertaald, alle bedragen en aantallen komen overeen met het Nederlands, en de titelstijl volgt de normale Duitse hoofdlettterregels voor zelfstandige naamwoorden zonder verder woord met hoofdletter te beginnen. Kop en tekst spreken elkaar niet tegen en de vertaling loopt natuurlijk.

### 2026-09-30, Frans

**Artikel:** Asháninka-gemeenschap voorkomt bosbranden in Peru
**Oordeel:** geen problemen aangetroffen.

De titel gebruikt gewone zinsstijl, de eigennamen (Central Asháninka of the Ene River, CARE, Cool Earth, Romer Quentimari Garcia) blijven onvertaald, en er zijn geen toegevoegde feiten of ontbrekende elementen te zien in het beschikbare fragment. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-10-01, Spaans

**Artikel:** Chris Evans helpt hondenduo Greg en Carley aan nieuw baasje
**Oordeel:** niets aangetroffen, vertaling is correct en loopt natuurlijk.

### 2026-10-02, Engels

**Artikel:** Social innovator Ken Banks: listening makes better leaders
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig: geen toegevoegde feiten, eigennamen blijven staan, titelstijl is correcte Engelse zinsstijl, en de tekst loopt natuurlijk.

### 2026-11-17, Duits

**Artikel:** Man springt op rijdende schoolbus en redt 18 kinderen
**Oordeel:** niets aangetroffen.

Namen, cijfers en details komen overeen met het Nederlands, eigennamen (Ebro Ahmed, Ya Bricks Snacks and Tobacco, Dayton's Bluff, Battle Creek Middle School) zijn onvertaald gebleven, en de tekst loopt natuurlijk.

### 2026-11-18, Frans

**Artikel:** Zeeschildpadjes voor het eerst uitgezet aan Amerikaanse westkust
**Oordeel:** één aandachtspunt, verder in orde.

- **Mogelijk weggevallen feit:** het Nederlands spreekt van "staats- en federale autoriteiten" die de eieren ophaalden, maar de Franse samenvatting noemt alleen "les autorités fédérales et..." — de verwijzing naar de staatsautoriteiten lijkt te ontbreken (het stuk is afgekapt met "...", dus dit kan niet met zekerheid worden vastgesteld, maar het valt op).

Verder is de titelstijl correct (gewone zinsstijl, geen hoofdletter op elk woord), is de soortnaam "olive ridley" keurig onvertaald tussen haakjes bewezen, en dekt de titel het verhaal. Geen problemen met geslacht of eigennamen aangetroffen in het zichtbare deel.

### 2026-11-19, Spaans

**Artikel:** Estudiantes salvan la planta liveforever amenazada en Silicon Valley
**Oordeel:** één noemenswaardige fout.

- **Verkeerd vertaald feit:** het Nederlands noemt "plantendieven" als bedreiging, de Spaanse tekst maakt daar "cazadores" (jagers) van. Dat is geen synoniem maar een andere dreiging, en verandert de inhoud van het verhaal.

Verder blijven de eigennamen ("Santa Clara University", "Santa Clara Valley dudleya") en de merknaam "liveforever" terecht onvertaald staan, en de titel gebruikt correct gewone zinsstijl in plaats van hoofdletters per woord. De tekst loopt verder natuurlijk en de kop dekt het verhaal.

### 2026-11-20, Engels

**Artikel:** Grottengids vindt meer dan 100 holenbeerskeletten in Zuid-Tirol
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig: eigennamen (Kurt Walde, Enneberg, Conturines Cave) blijven onvertaald, het hoogtecijfer en de maand kloppen, en er zijn geen feiten toegevoegd of weggelaten. "Grottengids" is correct vertaald als "Mountain guide" en de titelstijl (gewone zinsstijl) is voor het Engels gepast. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-11-21, Duits

**Artikel:** Montreal bestrijdt verkeerslawaai met rustgevend oceaangeluid
**Oordeel:** één kleine fout.

- **Grammatica:** "knirschendes Sand" is fout, het moet "knirschender Sand" zijn (der Sand, niet das Sand). Een kromme uitgang in een verder vlotte zin.

Eigennamen (Les Madelinéennes, Sounds in the City, McGill University, Magdalen-Inseln) zijn correct onvertaald gelaten, en de kop dekt de inhoud zonder toegevoegde feiten.

### 2026-11-22, Spaans

**Artikel:** Drone vangt walvisadem voor genoomonderzoek zonder verstoring
**Oordeel:** één taalfout.

- **Grammatica:** "dron" is in het Spaans mannelijk ("el dron"), maar de vertaling gebruikt consequent "una dron" (zowel bij "una pequeña dron" als "a una dron"). Dat is een verkeerd lidwoord/geslacht bij een zelfstandig naamwoord, geen vertaalfout uit de zes categorieën maar wel een kromme zin die opvalt.

Verder is "University of St. Andrews" terecht onvertaald gelaten, de titel gebruikt gewone zinsstijl zoals het hoort in het Spaans, en er zijn geen toegevoegde feiten of weggelaten details ten opzichte van het Nederlands.

### 2026-11-23, Engels

**Artikel:** Bevers keren na 500 jaar terug naar Loch Ness
**Oordeel:** niets aangetroffen.

Titel en tekst dekken elkaar, de eigennamen (NatureScot, Trees for Life, Beaver Trust, River Ness) blijven onvertaald, er zijn geen feiten toegevoegd en de zin loopt natuurlijk.

### 2026-11-24, Duits

**Artikel:** Neues Daumimplantat lindert Arthrose ohne Knochenentfernung
**Oordeel:** verder in orde, één taalkundig steekje.

- **Grammatica:** "Daumeprothese" is geen correct Duits woord; het zou "Daumenprothese" moeten zijn (en ook "das Trapeziumknochen" is fout, het hoort "der Trapeziumknochen" te zijn). Geen toegevoegd feit of vertaaloordeel, maar wel een storende fout in de tekst.

Verder blijft KeriMedical onvertaald zoals het hoort, de inhoud komt overeen met het Nederlands zonder toegevoegde feiten, en de titel dekt het verhaal. De hoofdlettercapitalisatie van zelfstandige naamwoorden is normaal Duits en dus geen punt.

### 2026-11-25, Frans

**Artikel:** Darwin publie On the Origin of Species
**Oordeel:** niets aangetroffen.

De titel van het boek blijft terecht onvertaald, Darwins naam en beroep zijn correct overgenomen, en de titelstijl volgt gewone Franse zinsstijl zonder hoofdletters op elk woord. Er zijn geen toegevoegde feiten te zien en de tekst loopt natuurlijk.

### 2026-11-26, Spaans

**Artikel:** Miki Kawamura brengt PeaceCream naar Nobel-top in Rome
**Oordeel:** niets aangetroffen.

Eigennamen (PeaceCream, Youth Peace Ambassadors, Goi Peace Foundation) blijven correct staan, de titelstijl is gewone zinsstijl zoals het hoort in het Spaans, en er zijn geen feiten toegevoegd of weggelaten. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-11-27, Engels

**Artikel:** Documentaire Mission: JOY toont vriendschap tussen Dalai Lama en Tutu
**Oordeel:** niets aangetroffen.

Namen, feiten en toon komen overeen met het Nederlands; de titelstijl is voor het Engels gepast, en de tekst loopt natuurlijk.

### 2026-11-28, Duits

**Artikel:** Texanische Gemeinde schenkt Gloria Kennard neuen Kia nach 37 Jahren Thanksgiving-Mahlzeiten
**Oordeel:** niets aangetroffen.

Geslacht, eigennamen (Gloria Kennard, The Bridge Ministries, GoFundMe, Kia), cijfers en productnaam komen overeen met het Nederlandse origineel, de titelstijl met hoofdletters per zelfstandig naamwoord is in het Duits correct, en de tekst loopt natuurlijk.

### 2026-11-29, Spaans

**Artikel:** Kleurrijk wegasfalt maakt verkeer veiliger
**Oordeel:** niets aangetroffen, op de afgekapte zin na.

- De vertaling volgt het Nederlands getrouw: geen toegevoegde feiten, geen
  vergroting of verkleining van cijfers (32%/52% kloppen), titelstijl is
  correcte Spaanse zinsstijl zonder hoofdletters per woord.
- De samenvatting breekt af na "Uno de los estudios encontró además..." — dit
  lijkt een afkapping in de aangeleverde tekst zelf, niet per se een
  vertaalfout, maar het ontbrekende slot ("iets opvallends over het
  rijgedrag van automobilisten") is wel gemist. Vermeldenswaard, geen van de
  zes genoemde foutcategorieën van toepassing.

Verder loopt de tekst natuurlijk en dekt de kop het verhaal.

### 2026-12-01, Duits

**Artikel:** Banana Man zorgt voor glimlachen in Linton
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig, eigennamen en plaatsnaam blijven staan, er zijn geen toegevoegde feiten, en de tekst loopt natuurlijk.

### 2026-12-03, Spaans

**Artikel:** Donald (80) aprende a tocar guitarra y ahora canta para su familia
**Oordeel:** niets aangetroffen.

De titel gebruikt correct gewone zinsstijl, namen en gezinsrelatie (dochter Emma) komen overeen met het Nederlands, en er zijn geen toegevoegde feiten te zien in het vergelijkbare deel van de tekst. De zin loopt natuurlijk door.

### 2026-12-04, Engels

**Artikel:** Warren Buffett donated nearly his entire fortune to charity
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig: namen (Warren Buffett, Oracle of Omaha, Berkshire Hathaway) blijven onvertaald, cijfers en leeftijd kloppen, en er zijn geen feiten toegevoegd die niet in het origineel staan. De kop dekt het verhaal en de tekst loopt natuurlijk.

### 2026-12-05, Duits

**Artikel:** Bewohner von Blair entwickeln gemeinsame gute Vorsätze
**Oordeel:** niets aangetroffen.

De eigennamen (Jake Loftis, Blair, Nebraska, Strong Towns) zijn onvertaald gebleven, cijfers en bedragen kloppen met het origineel, en er is geen informatie toegevoegd die niet in de Nederlandse tekst staat. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-07, Engels

**Artikel:** New thumb implant relieves arthritis without bone removal
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig: eigennamen (CMC Touch 1, KeriMedical) blijven onvertaald, er zijn geen feiten toegevoegd, de titelstijl is gewone zinsstijl zoals in het Nederlands, en de tekst loopt natuurlijk.

### 2026-12-08, Duits

**Artikel:** Amazon-Zusteller Jackson rührt Familie Dunn mit Weihnachtslied
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlandse origineel nauwkeurig: eigennamen (Jackson, Dunn, Canton, Georgia, GoFundMe, Facebook, "Have Yourself a Merry Little Christmas") blijven onvertaald, er zijn geen feiten toegevoegd, en het bedrag van 4.000 dollar klopt. De kop dekt het verhaal en de tekst loopt natuurlijk in correct Duits.

### 2026-12-09, Frans

**Artikel:** Cryoablatie biedt alternatief voor operatie bij vroege borstkanker
**Oordeel:** niets aangetroffen.

Titel en tekst gebruiken correcte Franse zinsstijl, de eigennaam "Crystal-Six" blijft onvertaald, er zijn geen toegevoegde feiten en de tekst loopt natuurlijk.

### 2026-12-10, Spaans

**Artikel:** Lerares Yolanda Turner wint dansduel met leerling na examens
**Oordeel:** één aandachtspunt.

- **Geslacht:** het Nederlands spreekt neutraal over "een leerling" (ook "achtstegroeper" is geslachtsneutraal), maar de Spaanse titel maakt daar "su alumna" van — een expliciet vrouwelijke vorm. Dat is een detail dat in het origineel niet zo benoemd wordt en dus eigenlijk een toegevoegd feit via grammaticaal geslacht.

Verder zijn alle eigennamen (Sumner High School & Academy, Riverview, Florida, Natalie McClain, Twitter) correct onvertaald gelaten, de titelstijl is terecht gewone zinsstijl, en de tekst loopt natuurlijk en dekt het verhaal.

### 2026-12-11, Engels

**Artikel:** Montana versnelt opleiding naar vraagberoepen
**Oordeel:** niets aangetroffen.

Geslacht, eigennamen (Year-to-Career Initiative, Great Falls College, WMK & Co.), cijfers en bedrijfsnaam zijn correct overgenomen. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-12, Duits

**Artikel:** Generatie X kiest voor semi-pensioen in plaats van abrupte stop
**Oordeel:** niets aangetroffen.

Eigennaam "F&G Annuities and Life" is onvertaald gebleven, cijfers kloppen, en de tekst loopt natuurlijk. Kop dekt het verhaal.

### 2026-12-13, Spaans

**Artikel:** Vispopulaties in Engelse rivieren groeien al kwart eeuw
**Oordeel:** niets aangetroffen.

De titel gebruikt correcte Spaanse zinsstijl zonder onnodige hoofdletters, de eigennaam "Queen Mary University of London" blijft onvertaald, en de samenvatting volgt het Nederlands op de voet zonder toegevoegde feiten. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-14, Engels

**Artikel:** Gen X blijkt anders oud te worden, zegt 59-jarige Rick Osborn
**Oordeel:** geen problemen aangetroffen.

De vertaling volgt het Nederlands op de voet: eigennaam Rick Osborn blijft staan, leeftijd en functie kloppen, de drie genoemde redenen komen overeen zonder toegevoegde feiten, en de titelstijl (gewone zinsstijl) is correct voor het Engels. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-15, Duits

**Artikel:** Ouderen in Frankrijk dol op GTA 6
**Oordeel:** één punt van twijfel.

- **Mogelijk toegevoegd feit:** het Duits specificeert "nach dem Verlust ihres Mannes vor acht Monaten", terwijl de Nederlandse samenvatting afbreekt bij "na het verlies van haar..." Ik kan niet verifiëren of "haar man" en "acht maanden geleden" in het volledige Nederlandse artikel staan of dat de vertaler dit heeft ingevuld. Gezien de regel over toegevoegde feiten noteer ik dit als aandachtspunt voor Erik, met de kanttekening dat de afkapping in de brontekst dit lastig te beoordelen maakt.

Eigennamen (Domitys, Grand Theft Auto VI, Jason, Lucia, Karine Gomes) zijn correct onvertaald gelaten, het geslacht van Jacqueline Bogais ("ihres") klopt, en de titelstijl met hoofdletters op zelfstandige naamwoorden is in het Duits normaal. De tekst loopt verder natuurlijk en de kop dekt het verhaal.

### 2026-12-16, Frans

**Artikel:** Motorrijder Vinny verspreidt vreugde met popmuziek op zijn Harley-Davidson
**Oordeel:** niets aangetroffen.

De titel gebruikt gewone zinsstijl, eigennamen (Vinny Fleury, Boston, Harley-Davidson, Adele, Taylor Swift, "Shake It Off") blijven onvertaald, en er zijn geen toegevoegde feiten te zien in het beschikbare fragment. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-17, Spaans

**Artikel:** Hulpdiensten redden bestuurders vlak voor vuurbal in tunnel Nevada
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands getrouw: geen toegevoegde feiten, eigennamen (I-80, Carlin, Nevada) blijven onvertaald, de titelstijl gebruikt gewone zinsstijl zoals het hoort in het Spaans, en de kop dekt het verhaal. De tekst loopt natuurlijk.

### 2026-12-18, Engels

**Artikel:** Paddenstoelen maken muziek via bio-elektrische signalen
**Oordeel:** niets aangetroffen.

De vertaling is accurate, namen (Jon Ross, Andy Kidd, Bionic and the Wires) blijven onvertaald, soortnamen (lion's mane, oyster mushroom, button mushroom) kloppen, en de titel volgt gewone zinsstijl zonder toegevoegde feiten.

### 2026-12-19, Duits

**Artikel:** Chauvet-Höhle mit ältesten Höhlenmalereien vor 31 Jahren entdeckt
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig: eigennamen (Chauvet-Pont-d'Arc-Höhle, Ardèche) blijven onvertaald, er zijn geen toegevoegde feiten te zien in het beschikbare fragment, en de Duitse hoofdlettergebruik in de titel is correct omdat het zelfstandige naamwoorden betreft. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-20, Spaans

**Artikel:** Thomas Paine publica Common Sense
**Oordeel:** verder in orde, één punt dat ik niet volledig kan verifiëren.

- **Titelstijl:** "Thomas Paine publica Common Sense" is correcte Spaanse zinsstijl, geen hoofdletters op elk woord. Geen punt.
- **Eigennamen en pseudoniem:** "Common Sense", "The American Crisis" en "Continental Army" blijven onvertaald staan, net als in het Nederlands. Correct overgenomen.
- **Mogelijk toegevoegd feit:** de Spaanse tekst zegt dat Edith Piaf "en París" geboren werd, maar het Nederlandse origineel breekt af vóór die zin ("Ook 110 jaar geleden werd zangeres Edith Piaf…"), waardoor ik niet kan nagaan of "in Parijs" daadwerkelijk in de brontekst stond. Dit is geen harde fout, maar wel een punt om te checken zodra de volledige Nederlandse tekst beschikbaar is.

Voor het overige dekt de vertaling het stuk tekst dat vergelijkbaar is één op één, loopt de zin natuurlijk en komt er geen geslachts- of productnaamprobleem in voor.

### 2026-12-21, Engels

**Artikel:** Wasdroogpluis blijkt mogelijke bron voor batterijgrafiet
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig, inclusief de temperaturen en het proces (hydrothermale carbonisatie/hydrothermal carbonization), en voegt geen feiten toe. De kop dekt het verhaal en de tekst loopt natuurlijk.

### 2026-12-22, Duits

**Artikel:** Autistischer Mann recycelt 1 Million Dosen und Flaschen für gemeinnützigen Zweck
**Oordeel:** één toegevoegd feit.

- **Toegevoegd feit:** de Duitse tekst noemt dat Carinna RecycleAbilities "2021" oprichtte, met steun van een Australisch verzekeringsprogramma. In het Nederlandse fragment staat alleen dat zijn moeder Carinna RecycleAbilities oprichtte, zonder jaartal of vermelding van een verzekeringsprogramma. Mogelijk stond dit verderop in het Nederlandse origineel (de tekst is afgekapt), dus dit verdient een check tegen de volledige bron voordat het als fout geldt.

Verder is de titelstijl correct voor het Duits (hoofdletters op zelfstandige naamwoorden horen daar normaal te zijn), blijven eigennamen als RecycleAbilities en Ryan Gilligan onvertaald, en dekt de kop het verhaal.

### 2026-12-23, Frans

**Artikel:** Purple Heart et lettre maternelle retrouvent la famille d'un marine tombé au combat
**Oordeel:** niets aangetroffen.

De titelstijl is correcte Franse zinsstijl, eigennamen (Purple Heart, Goodwill, Cadillac, Michigan, Norma Gooderham, Eugene, 8th Marines, Saipan, Duane E. Dewey VA Clinic) blijven onvertaald, en er zijn geen toegevoegde feiten te zien ten opzichte van het Nederlands. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-24, Spaans

**Artikel:** Voyager vliegt veertig jaar geleden non-stop rond de wereld
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands op de voet, eigennamen (Voyager, Dick en Burt Rutan, Rutan Aircraft Factory/Rutan Aircraft) blijven onvertaald, er zijn geen toegevoegde feiten, de titelstijl is correcte Spaanse zinsstijl zonder hoofdletters op elk woord, en de tekst loopt natuurlijk.

### 2026-12-25, Engels

**Artikel:** Apollo 8 reaches lunar orbit
**Oordeel:** één klein ding.

- **Interpunctie:** de aanhalingstekens rond "far side" zijn de Duitse/Nederlandse
  stijl („...") gebruikt in plaats van Engelse aanhalingstekens ("..."). Geen
  feitelijke fout, maar wel een typografisch slordigheidje dat in een Engelse
  tekst opvalt.

Verder dekt de kop het verhaal, zijn de eigennamen (Apollo 8, Frank Borman, Jim
Lovell, William Anders, Earthrise, Genesis) ongewijzigd overgenomen en zijn er
geen feiten toegevoegd of weggelaten. De tekst loopt natuurlijk.

### 2026-12-26, Duits

**Artikel:** Techbedrijf bouwt oude Ford-ambulance om tot kerstslee voor speelgoedactie
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig: eigennamen (Lease End, Ford F-350, Top Gear) blijven onvertaald, er zijn geen feiten toegevoegd of weggelaten, en de titel capitaliseert zelfstandige naamwoorden zoals in het Duits gebruikelijk is. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-27, Spaans

**Artikel:** Universidad de Wisconsin ofrece matrícula gratis a más familias
**Oordeel:** niets aangetroffen.

De titel gebruikt correct gewone zinsstijl (geen hoofdletter op elk woord), de eigennamen "University of Wisconsin–Madison" en "Bucky's Tuition Promise" blijven onvertaald, de cijfers (8.462 studenten, 2018, 65.000 en 100.000 dollar) komen overeen met het Nederlands, en er zijn geen toegevoegde feiten of weggelaten details te zien in het beschikbare fragment. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-29, Duits

**Artikel:** Familien am Heathrow zu Weihnachten wiedervereint
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig: eigennamen (London Heathrow Airport, SWNS News, Love Actually) blijven onvertaald, het jaartal en de "kwart miljoen"/"eine Viertelmillion" kloppen, en er zijn geen toegevoegde feiten. De titel is terecht in Duitse hoofdletterstijl voor zelfstandige naamwoorden, dat is hier normaal. De tekst loopt natuurlijk.

### 2026-12-30, Frans

**Artikel:** Fred P. Newton zwemt als eerste de volledige Mississippi
**Oordeel:** niets aangetroffen.

De titel gebruikt correcte Franse zinsstijl, eigennamen (Fred P. Newton, Ford Dam, Minneapolis, Minnesota, Mississippi) blijven onvertaald, en er zijn geen toegevoegde feiten te zien in het beschikbare fragment. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2026-12-31, Spaans

**Artikel:** Yale schaft collegegeld af voor gezinnen onder 200.000 dollar
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlandse origineel nauwkeurig: de bedragen, de voorwaarden voor huisvesting en maaltijden, en het percentage huishoudens komen overeen. De titelstijl is correcte Spaanse zinsstijl zonder onnodige hoofdletters, de eigennaam Yale blijft onvertaald, en er zijn geen toegevoegde feiten te vinden. De tekst loopt natuurlijk en de kop dekt het verhaal.

### 2027-01-01, Engels

**Artikel:** Scotland mandates swift bricks in new construction
**Oordeel:** niets aangetroffen.

De vertaling volgt het Nederlands nauwkeurig: eigennamen (Schotland/Scotland, Mark Ruskell, Groene MSP/Green MSP) zijn correct behandeld, er zijn geen feiten toegevoegd, de titelstijl is gewone zinsstijl zoals het hoort in het Engels, en de tekst loopt natuurlijk. De kop dekt het verhaal.

### 2027-01-02, Duits

**Artikel:** Miniatur-Segelboot Mr. Boat-Jangles erreicht England nach 197 Tagen
**Oordeel:** één toegevoegd feit.

- **Toegevoegd feit:** de Duitse tekst voegt "Naturwissenschaftslehrer Todd Stehle" toe, een naam en functie die niet in de Nederlandse samenvatting voorkomen. Mogelijk staat dit verderop in het volledige artikel, maar in de aangeleverde samenvatting ontbreekt het, dus is niet te controleren of dit klopt of een verzinsel is.

Verder zijn eigennamen (Mr. Boat-Jangles, Newport Middle School, Educational Passages) correct onvertaald gebleven en dekt de kop het verhaal. Geen problemen met geslacht of titelstijl aangetroffen.
