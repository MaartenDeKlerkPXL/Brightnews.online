// De Limburg-robot (TODO 91). Elke vrijdag maakt hij een voorstel voor
// limburg.html met het nieuws van de afgelopen week. Er komt niets online tot
// Maarten het goedkeurt (besluit 2026-12-23).
//
//   node backend/limburg.js                      voorstel maken
//   node backend/limburg.js --goedkeuren "3 5"   online zetten, zonder nr. 3 en 5
//
// Zie .github/workflows/limburg.yml.
const fs = require('fs');
const path = require('path');
const RSSParser = require('rss-parser');
const { aiCall, verwerkAIResponse } = require('./ai-adapter');
const { haalArtikelTekst } = require('./artikeltekst');

const DATA = path.join(__dirname, '..', 'data');
const ONLINE = path.join(DATA, 'limburg.json');
const VOORSTEL = path.join(DATA, 'limburg-voorstel.json');
const MAX = { limburg: 8, nederland: 4 };

// De bronnenregel: elke bron heeft een reden waarom het mag, met de dag waarop
// dat is nagekeken. Zonder reden komt een bron er niet in. "Overheid" is
// Auteurswet art. 15b: overnemen mag, tenzij de site een voorbehoud maakt.
// Foto's vallen hier nooit onder.
//
// Bewust niet in de lijst (2026-12-23): Maastricht en Waterschap Limburg (©
// onder de site), Stein, Meerssen, Leudal, Roerdalen, Vaals, Gennep en Mook en
// Middelaar (voorbehoud), Horst aan de Maas, Echt-Susteren, Roermond en Venray
// (weigeren automatische toegang), L1 en Nature Today (toestemming vragen).
const BRONNEN = [
    { naam: 'provincie Limburg', deel: 'limburg', url: 'https://www.limburg.nl/actueel/nieuws/?rss=true', reden: 'overheid, alleen beeld voorbehouden', nagekeken: '2026-12-23' },
    { naam: 'gemeente Peel en Maas', deel: 'limburg', url: 'https://www.peelenmaas.nl/feeds/1/nieuws-peel-en-maas.rss', reden: 'overheid, alleen beeld voorbehouden', nagekeken: '2026-12-23' },
    { naam: 'gemeente Weert', deel: 'limburg', url: 'https://www.weert.nl/rssnieuws', reden: 'overheid, alleen beeld voorbehouden', nagekeken: '2026-12-23' },
    { naam: 'gemeente Eijsden-Margraten', deel: 'limburg', url: 'https://www.eijsden-margraten.nl/rss.xml', reden: 'overheid, geen voorbehoud', nagekeken: '2026-12-23' },
    { naam: 'gemeente Beesel', deel: 'limburg', url: 'https://www.beesel.nl/feeds/1/laatste-nieuws-gemeente-beesel.rss', reden: 'overheid, geen voorbehoud', nagekeken: '2026-12-23' },
    { naam: 'gemeente Brunssum', deel: 'limburg', url: 'https://www.brunssum.nl/rss.jsp?objectid=b98e982c-4a4e-4a60-ac93-f5f4e70f0f39', reden: 'overheid, geen voorbehoud', nagekeken: '2026-12-23' },
    { naam: 'gemeente Valkenburg aan de Geul', deel: 'limburg', url: 'https://www.valkenburg.nl/feeds/1/laatste-nieuws-gemeente-valkenburg.rss', reden: 'overheid, geen voorbehoud', nagekeken: '2026-12-23' },
    { naam: 'gemeente Gulpen-Wittem', deel: 'limburg', url: 'https://www.gulpen-wittem.nl/feeds/1/nieuws.rss', reden: 'overheid, geen voorwaarden gevonden', nagekeken: '2026-12-23' },
    { naam: 'CBS (CC BY 4.0)', deel: 'nederland', url: 'https://www.cbs.nl/nl-nl/rss-feeds/alle-nieuwsberichten', reden: 'licentie CC BY 4.0', nagekeken: '2026-12-23' },
    { naam: 'provincie Zuid-Holland', deel: 'nederland', url: 'https://www.zuid-holland.nl/actueel/nieuws/?rss=true', reden: 'overheid, geen voorwaarden gevonden', nagekeken: '2026-12-23' },
];

const dagInNederland = moment => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date(moment));

// Een editie loopt van vrijdag tot en met donderdag. Op vrijdag gaat het dus
// over de week die gisteren eindigde; een dag later opnieuw draaien geeft
// dezelfde editie.
function weekVan(nu = new Date()) {
    const d = new Date(`${dagInNederland(nu)}T00:00:00Z`);
    do d.setUTCDate(d.getUTCDate() - 1); while (d.getUTCDay() !== 4);
    const tot = d.toISOString().slice(0, 10);
    d.setUTCDate(d.getUTCDate() - 6);
    return { van: d.toISOString().slice(0, 10), tot };
}

async function verzamel({ van, tot }) {
    const parser = new RSSParser({ timeout: 20000 });
    const fouten = [];
    const items = [];
    for (const bron of BRONNEN) {
        try {
            const feed = await parser.parseURL(bron.url);
            for (const item of feed.items) {
                const moment = item.isoDate || item.pubDate;
                if (!moment || !/^https?:\/\//.test(item.link ?? '')) continue;
                const datum = dagInNederland(moment);
                if (datum < van || datum > tot || items.some(i => i.url === item.link)) continue;
                const pagina = await haalArtikelTekst(item.link, 1800);
                const feedTekst = item.contentSnippet ?? '';
                items.push({
                    deel: bron.deel, bron: bron.naam, datum, url: item.link,
                    titel: String(item.title ?? '').trim(),
                    brontekst: pagina && pagina.length > feedTekst.length ? pagina : feedTekst.slice(0, 1800),
                });
            }
        } catch (err) {
            console.error(`❌ ${bron.naam}: ${err.message}`);
            fouten.push(bron.naam);
        }
    }
    return { items, fouten };
}

function bouwPrompt(sjabloon, items) {
    const tekst = items.map((i, n) => `BERICHT ${n + 1} (${i.deel}, ${i.bron}, ${i.datum})\nTitel: ${i.titel}\nTekst: ${i.brontekst}`).join('\n\n');
    return sjabloon.replace('{AANTAL}', String(items.length)).replace('{ITEMS}', () => tekst);
}

// Getallen in de samenvatting die niet in de bron staan. Alleen een seintje
// voor wie naleest: "ruim 50 duizend" naast 50.500 mag gewoon.
function onbekendeGetallen(bericht, item) {
    const getallen = t => (t.match(/\d[\d.,]*/g) ?? []).map(g => g.replace(/[.,]/g, ''));
    const bekend = new Set(getallen(`${item.titel} ${item.brontekst} ${item.datum}`));
    return [...new Set(getallen(`${bericht.titel} ${bericht.tekst}`))].filter(g => !bekend.has(g));
}

// Het model kiest en schrijft. De link, de datum en de bron komen altijd uit
// de feed, nooit uit het antwoord.
function maakEditie(antwoord, items, week) {
    const editie = { ...week, limburg: [], nederland: [] };
    const seintjes = [];
    const gebruikt = new Set();
    for (const b of Array.isArray(antwoord?.berichten) ? antwoord.berichten : []) {
        const item = items[Number(b?.nr) - 1];
        const [plaats, titel, tekst] = [b?.plaats, b?.titel, b?.tekst].map(v => (typeof v === 'string' ? v.trim() : ''));
        if (!item || gebruikt.has(item) || !plaats || !titel || !tekst || editie[item.deel].length >= MAX[item.deel]) continue;
        gebruikt.add(item);
        editie[item.deel].push({ datum: item.datum, plaats, ...(b.grens === true ? { grens: true } : {}), titel, tekst, bron: item.bron, url: item.url });
        const vreemd = onbekendeGetallen({ titel, tekst }, item);
        if (vreemd.length) seintjes.push(`"${titel}": ${vreemd.join(', ')} staat niet zo in de bron`);
    }
    return { editie, seintjes };
}

// Dezelfde nummers als op de voorbeeldpagina: eerst Limburg, dan Nederland.
function zonder(editie, nummers) {
    const weg = new Set(nummers);
    const totaal = editie.limburg.length + editie.nederland.length;
    const fout = nummers.filter(n => !Number.isInteger(n) || n < 1 || n > totaal);
    if (fout.length) throw new Error(`Er is geen bericht met nummer ${fout.join(', ')}. Kies uit 1 tot en met ${totaal}.`);
    const over = {
        ...editie,
        limburg: editie.limburg.filter((_, i) => !weg.has(i + 1)),
        nederland: editie.nederland.filter((_, i) => !weg.has(editie.limburg.length + i + 1)),
    };
    if (!over.limburg.length) throw new Error('Er blijft geen Limburgs bericht over, dus de pagina is niet veranderd.');
    return over;
}

// De tekst van de GitHub-melding waarmee Maarten nakijkt en goedkeurt.
function melding(editie, seintjes, fouten, repo) {
    const regel = (b, nr) => `${nr}. **${b.titel}**\n   ${b.plaats}, ${b.datum}. ${b.tekst}\n   [Bron: ${b.bron}](${b.url})`;
    const n = editie.limburg.length;
    return [
        `De week van ${editie.van} tot en met ${editie.tot} staat klaar. Er komt niets online tot je het goedkeurt.`,
        '**[Bekijk het voorbeeld](https://brightnews.online/limburg?voorstel)** (het kan een paar minuten duren voordat het er staat)',
        `## Limburg\n${editie.limburg.map((b, i) => regel(b, i + 1)).join('\n')}`,
        `## Rest van Nederland\n${editie.nederland.map((b, i) => regel(b, n + i + 1)).join('\n') || 'Deze week niets geschikts.'}`,
        seintjes.length ? `## Even nakijken\n${seintjes.map(s => `- ${s}`).join('\n')}` : '',
        fouten.length ? `Deze bronnen waren niet te lezen: ${fouten.join(', ')}.` : '',
        `## Goedkeuren\n1. Open [de Limburg-robot](https://github.com/${repo}/actions/workflows/limburg.yml) en kies "Run workflow".\n2. Kies "goedkeuren". Wil je berichten weglaten, vul dan hun nummers in, bijvoorbeeld \`3 5\`.\n3. Klik op de groene knop. Deze melding sluit dan vanzelf.\n\nNa het goedkeuren gaan de bovenste 5 Limburgse berichten meteen als nieuwsbrief naar de abonnees. Dat kun je niet terugdraaien.`,
    ].filter(Boolean).join('\n\n');
}

const lees = bestand => JSON.parse(fs.readFileSync(bestand, 'utf8'));
const schrijf = (bestand, data) => fs.writeFileSync(bestand, `${JSON.stringify(data, null, 2)}\n`);

async function maakVoorstel() {
    const week = weekVan();
    const { items, fouten } = await verzamel(week);
    console.log(`📰 ${items.length} berichten van ${week.van} t/m ${week.tot}, ${fouten.length} bronnen niet gelezen.`);
    if (!items.length) throw new Error('Geen enkel bericht gevonden.');

    const sjabloon = fs.readFileSync(path.join(__dirname, 'limburg-prompt.md'), 'utf8');
    const { tekst, stop, tokens } = await aiCall({ rol: 'beoordelen', prompt: bouwPrompt(sjabloon, items) });
    const antwoord = verwerkAIResponse(tekst);
    if (!antwoord) throw new Error(`Onbruikbaar antwoord van het model (stop: ${stop}).`);
    const { editie, seintjes } = maakEditie(antwoord, items, week);
    console.log(`✍️ ${editie.limburg.length} Limburg, ${editie.nederland.length} Nederland, ${tokens} tokens.`);
    if (!editie.limburg.length) throw new Error('Geen geschikt Limburgs bericht deze week. De pagina blijft zoals hij is.');

    schrijf(VOORSTEL, editie);
    const tekstMelding = melding(editie, seintjes, fouten, process.env.GITHUB_REPOSITORY || 'MaartenDeKlerkPXL/Brightnews.online');
    if (process.env.MELDING) fs.writeFileSync(process.env.MELDING, tekstMelding);
    console.log(`\n${tekstMelding}`);
}

async function keurGoed(weglaten) {
    if (!fs.existsSync(VOORSTEL)) throw new Error('Er staat geen voorstel klaar om goed te keuren.');
    // goedgekeurd is ook het sein voor de nieuwsbrief (stuur-nieuwsbrief.js).
    const editie = { ...zonder(lees(VOORSTEL), (weglaten.match(/[^\s,]+/g) ?? []).map(Number)), goedgekeurd: new Date().toISOString() };
    schrijf(ONLINE, editie);
    fs.unlinkSync(VOORSTEL);
    console.log(`✅ Online: ${editie.limburg.length} Limburg, ${editie.nederland.length} Nederland.`);
}

if (require.main === module) {
    const i = process.argv.indexOf('--goedkeuren');
    (i > 0 ? keurGoed(process.argv[i + 1] ?? '') : maakVoorstel()).catch(err => {
        console.error(`❌ ${err.message}`);
        process.exit(1);
    });
}

module.exports = { BRONNEN, weekVan, bouwPrompt, maakEditie, onbekendeGetallen, zonder, melding };
