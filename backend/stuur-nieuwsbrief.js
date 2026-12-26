// De wekelijkse nieuwsbrief versturen (TODO 49).
//
// Draait elke ochtend via .github/workflows/nieuwsbrief.yml. Een editie hoort
// bij een zaterdag: van de zaterdag ervoor 07:00 UTC tot die zaterdag 07:00
// UTC, dus elke dag van de week rekent het script dezelfde editie uit.
// Op zaterdag gaat hij naar de eerste abonnees; de dagen erna naar wie er nog
// niet aan toe kwam. Waarom over dagen verspreid: Resend is gratis tot 100
// mails per dag (en de welkomstreeks gebruikt er ook een paar). Per dag gaan
// er hooguit NIEUWSBRIEF_PER_DAG (standaard 80) uit, alle nieuwsbrieven en
// runs samen; meldt Resend dat de daglimiet op is, dan stopt de run netjes en
// gaat de volgende dag verder.
//
// Wie krijgt hem: bevestigd vóór het begin van de editie en niet afgemeld.
// nieuwsbrief_log (email, lijst, editie) is de sleutel, dus twee keer draaien
// stuurt niets dubbel.
//
// De inhoud: per taal de vijf best scorende verhalen van die week uit
// data/news_<taal>.json (zonder dagoverzichten), met UTM-tags.
//
// De Limburgse nieuwsbrief (TODO 91) gaat voor: 3 tot 5 berichten uit
// data/limburg.json, alleen in het Nederlands. Hij gaat pas weg als Maarten de
// week heeft goedgekeurd: dan staat er `goedgekeurd` in dat bestand en start
// limburg.yml deze run. Tegelijk komt de week in limburg_edities, waar leden
// de oude weken lezen.
//
// Nodig als secret: SUPABASE_SERVICE_ROLE_KEY en RESEND_API_KEY (bestaan al).
// Zonder RESEND_API_KEY doet het script niets.
//
//   node backend/stuur-nieuwsbrief.js --droog       wie hem zou krijgen, niets weg
//   node backend/stuur-nieuwsbrief.js --voorbeeld   de mails in vijf talen en de
//                                                   Limburgse, als HTML in de tijdelijke map
//                                                   (geen database nodig)

const fs = require('fs');
const os = require('os');
const path = require('path');
require('dotenv').config();

const { NIEUWSBRIEF, LIMBURG } = require('./nieuwsbriefteksten');
const { vulIn } = require('./mailteksten');
const { mailHtml, escape, KLEUR } = require('./mailopmaak');

const SITE = 'https://brightnews.online';
const AFZENDER = 'BrightNews <info@brightnews.online>';
const SUPABASE_URL = 'https://rquuqypgaannrakdrabj.supabase.co';
const TALEN = Object.keys(NIEUWSBRIEF);
const AANTAL_VERHALEN = 5;
const PER_DAG = Number(process.env.NIEUWSBRIEF_PER_DAG) || 80;
const DAG = 86400000;
const DROOG = process.argv.includes('--droog');
const VOORBEELD = process.argv.includes('--voorbeeld');

const wacht = ms => new Promise(r => setTimeout(r, ms));

// De zaterdag van deze editie (07:00 UTC), de laatste die al begonnen is.
function editieVan(nu = new Date()) {
    const d = new Date(Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth(), nu.getUTCDate(), 7));
    while (d.getUTCDay() !== 6 || d > nu) d.setUTCDate(d.getUTCDate() - 1);
    return d;
}

// "Een beetje" ingekort, op een woordgrens.
function kort(tekst, max = 170) {
    const schoon = String(tekst || '').replace(/\s+/g, ' ').replace(/\.{3}$/, '').trim();
    if (schoon.length <= max) return schoon;
    return `${schoon.slice(0, schoon.lastIndexOf(' ', max)).replace(/[\s.,;:!?-]+$/, '')}…`;
}

function verhalen(taal, editie) {
    const begin = editie.getTime() - 7 * DAG;
    const bestand = path.join(__dirname, '..', 'data', `news_${taal}.json`);
    const feed = JSON.parse(fs.readFileSync(bestand, 'utf8'));
    return feed
        .filter(a => a.type !== 'digest' && a.slug && a.id)
        .filter(a => { const t = new Date(a.date).getTime(); return t >= begin && t < editie.getTime(); })
        .sort((a, b) => (b.score || 0) - (a.score || 0) || new Date(b.date) - new Date(a.date))
        .slice(0, AANTAL_VERHALEN);
}

function metUtm(url, editieDag, bron = 'nieuwsbrief') {
    const u = new URL(url);
    u.searchParams.set('utm_source', bron);
    u.searchParams.set('utm_medium', 'email');
    u.searchParams.set('utm_campaign', `editie-${editieDag}`);
    return u.toString();
}

function bouwMail(taal, lijst, editieDag, afmeldUrl) {
    const t = NIEUWSBRIEF[taal];
    const items = lijst.map(a => {
        const url = metUtm(`${SITE}/articles/${taal}/${a.slug}-${a.id}.html`, editieDag);
        return `<a href="${escape(url)}" style="color:${KLEUR.tekst};font-weight:600;text-decoration:underline;text-underline-offset:3px">${escape(a.title)}</a><br>${escape(kort(a.summary))}`;
    });
    return {
        onderwerp: vulIn(t.onderwerp, { titel: lijst[0].title }),
        html: mailHtml({
            taal,
            kop: escape(t.kop),
            alineas: [escape(t.intro), ...items],
            knop: escape(t.knop),
            knopUrl: escape(metUtm(`${SITE}/`, editieDag)),
            voet: [
                escape(t.reden),
                `${escape(t.afmeld)} <a href="${escape(afmeldUrl)}" style="color:${KLEUR.zacht}">${escape(t.afmeldLink)}</a>`,
            ],
        }),
    };
}

// De Limburgse editie hoort bij de vrijdag na de week. Null als er niets te
// versturen is: niet goedgekeurd, ouder dan een week of minder dan 3 berichten.
// Zijn er te weinig uit Limburg, dan vult de rest van Nederland aan tot 3.
function limburgEditie(week, nu = new Date()) {
    if (!week?.goedgekeurd) return null;
    const vrijdag = new Date(new Date(week.tot).getTime() + DAG);
    if (nu - vrijdag >= 7 * DAG) return null;
    const berichten = week.limburg.slice(0, 5);
    berichten.push(...week.nederland.slice(0, Math.max(0, 3 - berichten.length)));
    return { dag: vrijdag.toISOString().slice(0, 10), sinds: week.goedgekeurd, berichten: berichten.length < 3 ? [] : berichten };
}

function bouwLimburg({ dag, berichten }, afmeldUrl) {
    const datum = d => new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d));
    const items = berichten.map(b => `<strong style="color:${KLEUR.tekst}">${escape(b.titel)}</strong><br>${escape(b.plaats)}, ${datum(b.datum)}. ${escape(b.tekst)}<br><a href="${escape(b.url)}" style="color:${KLEUR.groen}">Bron: ${escape(b.bron)}</a>`);
    return {
        onderwerp: vulIn(LIMBURG.onderwerp, { titel: berichten[0].titel }),
        html: mailHtml({
            taal: 'nl',
            kop: escape(LIMBURG.kop),
            alineas: [escape(LIMBURG.intro), ...items],
            knop: escape(LIMBURG.knop),
            knopUrl: escape(metUtm(`${SITE}/limburg?week=${dag}`, dag, 'nieuwsbrief-limburg')),
            voet: [
                escape(LIMBURG.reden),
                `${escape(LIMBURG.afmeld)} <a href="${escape(afmeldUrl)}" style="color:${KLEUR.zacht}">${escape(LIMBURG.afmeldLink)}</a>`,
            ],
        }),
    };
}

const afmeldLink = (token, lijst) => `${SITE}/nieuwsbrief.html?afmelden=${token}&lijst=${lijst}`;

async function verstuur({ naar, onderwerp, html, afmeldUrl }) {
    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        // List-Unsubscribe zonder -Post: GitHub Pages kan geen POST, de knop
        // in het mailprogramma opent dus de afmeldpagina (zie stuur-mails.js).
        body: JSON.stringify({ from: AFZENDER, to: [naar], subject: onderwerp, html, headers: { 'List-Unsubscribe': `<${afmeldUrl}>` } }),
    });
    if (!res.ok) {
        // Alleen de status: het antwoord van Resend kan het adres herhalen, en
        // dit log is openbaar. 429 is ook "te snel achter elkaar"; dan niet stoppen.
        const fout = new Error(`Resend ${res.status}`);
        fout.vol = res.status === 429 && !(await res.text()).includes('rate_limit_exceeded');
        throw fout;
    }
}

function voorbeeld(editie, week) {
    const dag = editie.toISOString().slice(0, 10);
    for (const taal of TALEN) {
        const lijst = verhalen(taal, editie);
        if (!lijst.length) { console.log(`${taal}: geen verhalen deze week`); continue; }
        const { onderwerp, html } = bouwMail(taal, lijst, dag, afmeldLink('voorbeeld', 'algemeen'));
        const uit = path.join(os.tmpdir(), `nieuwsbrief-${taal}.html`);
        fs.writeFileSync(uit, html);
        console.log(`${taal}: "${onderwerp}" (${lijst.length} verhalen) → ${uit}`);
    }
    // Ook als de week nog niet is goedgekeurd: dit is alleen een voorbeeld.
    const limburg = limburgEditie({ ...week, goedgekeurd: 'voorbeeld' }, new Date(week.tot));
    if (!limburg.berichten.length) { console.log('limburg: te weinig berichten'); return; }
    const { onderwerp, html } = bouwLimburg(limburg, afmeldLink('voorbeeld', 'limburg'));
    const uit = path.join(os.tmpdir(), 'nieuwsbrief-limburg.html');
    fs.writeFileSync(uit, html);
    console.log(`limburg: "${onderwerp}" (${limburg.berichten.length} berichten) → ${uit}`);
}

// Eén editie van één nieuwsbrief naar wie hem nog niet had. Geeft terug
// hoeveel er weg zijn en of Resend zei dat het voor vandaag op is.
async function stuurEditie(db, { lijst, dag, sinds, maak }, ruimte) {
    // shortcut: Supabase geeft hooguit 1000 rijen per vraag, ruim genoeg
    // zolang er 80 per dag weggaan. Groeit dat, dan in stukken ophalen.
    const [ingeschreven, abonnees, log] = await Promise.all([
        db.from('nieuwsbrief_lijsten').select('email').eq('lijst', lijst).lt('sinds', sinds),
        db.from('nieuwsbrief_abonnees').select('email, taal, token').not('bevestigd_op', 'is', null).is('afgemeld_op', null),
        db.from('nieuwsbrief_log').select('email').eq('lijst', lijst).eq('editie', dag),
    ]);
    for (const { error } of [ingeschreven, abonnees, log]) if (error) throw new Error(`abonnees lezen mislukt: ${error.message}`);
    const wil = new Set(ingeschreven.data.map(r => r.email));
    const gehad = new Set(log.data.map(r => r.email));
    const nog = abonnees.data.filter(a => wil.has(a.email) && !gehad.has(a.email));

    // Openbare logs: geen adressen, alleen aantallen.
    console.log(`👥 ${lijst}, editie ${dag}: ${wil.size} abonnees, ${gehad.size} hadden hem al, ${nog.length} te gaan (vandaag nog ruimte voor ${ruimte}).`);

    let verstuurd = 0;
    let mislukt = 0;
    let vol = false;
    for (const a of nog.slice(0, ruimte)) {
        const afmeldUrl = afmeldLink(a.token, lijst);
        const mail = maak(a, afmeldUrl);
        if (!mail) { console.warn('⚠️  geen verhalen deze week, gestopt'); break; }
        if (DROOG) { verstuurd++; continue; }
        // Eerst in het log, dan pas versturen: valt de run ertussen uit, dan
        // mist iemand hooguit één editie in plaats van hem dubbel te krijgen.
        const { error: insFout } = await db.from('nieuwsbrief_log').insert({ email: a.email, lijst, editie: dag });
        if (insFout) throw new Error(`log schrijven mislukt (${insFout.code}), gestopt`);
        try {
            await verstuur({ naar: a.email, ...mail, afmeldUrl });
            verstuurd++;
        } catch (fout) {
            mislukt++;
            console.warn(`⚠️  ${fout.message}`);
            // Niet verstuurd, dus uit het log: dan gaat hij morgen alsnog.
            const { error: delFout } = await db.from('nieuwsbrief_log').delete().eq('email', a.email).eq('lijst', lijst).eq('editie', dag);
            if (delFout) console.warn(`⚠️  log terugdraaien mislukt (${delFout.code})`);
            // Daglimiet van Resend: morgen verder.
            if (fout.vol) { vol = true; break; }
        }
        await wacht(600); // Resend: 2 verzoeken per seconde
    }
    console.log(`${DROOG ? '🧪 Droogloop: zou versturen' : '✅ Verstuurd'}: ${verstuurd}${mislukt ? `, mislukt: ${mislukt}` : ''}.`);
    if (mislukt && !verstuurd) process.exitCode = 1;
    return { verstuurd, vol };
}

async function main() {
    const editie = editieVan();
    const week = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'limburg.json'), 'utf8'));
    if (VOORBEELD) return voorbeeld(editie, week);

    const sleutel = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!sleutel) { console.error('💥 SUPABASE_SERVICE_ROLE_KEY ontbreekt, gestopt.'); process.exit(1); }
    const { createClient } = require('@supabase/supabase-js');
    await draai(createClient(SUPABASE_URL, sleutel), editie, week);
}

async function draai(db, editie, week) {
    const limburg = limburgEditie(week);
    if (limburg && !DROOG) {
        const { error } = await db.from('limburg_edities').upsert({ editie: limburg.dag, inhoud: week });
        if (error) throw new Error(`oude week bewaren mislukt: ${error.message}`);
        console.log(`🗂️ Week van ${limburg.dag} staat bij de oude weken.`);
    }

    if (!DROOG && !process.env.RESEND_API_KEY) {
        console.log('📭 RESEND_API_KEY ontbreekt, dus niets te versturen.');
        return;
    }

    const vandaag = `${new Date().toISOString().slice(0, 10)}T00:00:00Z`;
    const { count, error } = await db.from('nieuwsbrief_log').select('email', { count: 'exact', head: true }).gte('verzonden', vandaag);
    if (error) throw new Error(`log lezen mislukt: ${error.message}`);
    let ruimte = Math.max(0, PER_DAG - count);

    const editieDag = editie.toISOString().slice(0, 10);
    const lijsten = Object.fromEntries(TALEN.map(taal => [taal, verhalen(taal, editie)]));
    const edities = [{
        lijst: 'algemeen', dag: editieDag, sinds: editie.toISOString(),
        maak: (a, afmeldUrl) => {
            const taal = lijsten[a.taal]?.length ? a.taal : 'en';
            return lijsten[taal].length ? bouwMail(taal, lijsten[taal], editieDag, afmeldUrl) : null;
        },
    }];
    if (limburg?.berichten.length) edities.unshift({ lijst: 'limburg', ...limburg, maak: (a, afmeldUrl) => bouwLimburg(limburg, afmeldUrl) });

    for (const e of edities) {
        const { verstuurd, vol } = await stuurEditie(db, e, ruimte);
        ruimte -= verstuurd;
        if (vol) break;
    }
}

module.exports = { editieVan, kort, limburgEditie, bouwLimburg, draai };

if (require.main === module) {
    main().catch(fout => { console.error(`💥 ${fout.message}`); process.exit(1); });
}
