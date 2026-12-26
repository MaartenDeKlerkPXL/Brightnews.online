// node --test backend/stuur-nieuwsbrief.test.js
const test = require('node:test');
const assert = require('node:assert');
const { editieVan, kort, limburgEditie, bouwLimburg, draai } = require('./stuur-nieuwsbrief');

const dag = iso => editieVan(new Date(iso)).toISOString();

test('een editie hoort bij de laatste zaterdag die al begonnen is (07:00 UTC)', () => {
    assert.strictEqual(dag('2026-11-28T07:40:00Z'), '2026-11-28T07:00:00.000Z'); // zaterdag, na 07:00
    assert.strictEqual(dag('2026-11-28T06:59:00Z'), '2026-11-21T07:00:00.000Z'); // zaterdag, ervoor
    assert.strictEqual(dag('2026-11-30T07:40:00Z'), '2026-11-28T07:00:00.000Z'); // maandag
    assert.strictEqual(dag('2026-11-27T23:00:00Z'), '2026-11-21T07:00:00.000Z'); // vrijdagavond
    assert.strictEqual(dag('2027-01-01T12:00:00Z'), '2026-12-26T07:00:00.000Z'); // over de jaargrens
});

test('kort() kapt af op een woordgrens en haalt de puntjes van de feed weg', () => {
    assert.strictEqual(kort('Kort verhaal...'), 'Kort verhaal');
    const lang = kort('woord '.repeat(60));
    assert.ok(lang.length <= 171 && lang.endsWith('woord…'), lang);
    assert.ok(kort('Zin een. '.repeat(30)).endsWith('een…'), 'geen ".…"');
});

const bericht = n => ({ datum: '2026-12-19', plaats: 'Weert', titel: `Titel ${n} <b>`, tekst: 'Tekst.', bron: 'gemeente Weert', url: 'https://www.weert.nl/a?b=1&c=2' });
const week = (limburg, nederland = 0) => ({
    van: '2026-12-18', tot: '2026-12-24', goedgekeurd: '2026-12-25T08:00:00.000Z',
    limburg: Array.from({ length: limburg }, (_, i) => bericht(`L${i + 1}`)),
    nederland: Array.from({ length: nederland }, (_, i) => bericht(`N${i + 1}`)),
});
const vrijdag = new Date('2026-12-25T09:00:00Z');

test('de Limburgse editie: alleen na goedkeuring, 3 tot 5 berichten, hooguit een week lang', () => {
    const titels = (l, n) => limburgEditie(week(l, n), vrijdag).berichten.map(b => b.titel.split(' ')[1]).join(' ');
    assert.strictEqual(limburgEditie({ ...week(5), goedgekeurd: undefined }, vrijdag), null);
    assert.strictEqual(limburgEditie(week(5), vrijdag).dag, '2026-12-25');
    assert.strictEqual(titels(8, 4), 'L1 L2 L3 L4 L5');
    assert.strictEqual(titels(4, 4), 'L1 L2 L3 L4');
    assert.strictEqual(titels(1, 4), 'L1 N1 N2');
    assert.strictEqual(titels(1, 1), ''); // te weinig: geen mail
    assert.ok(limburgEditie(week(5), new Date('2026-12-31T23:00:00Z')));
    assert.strictEqual(limburgEditie(week(5), new Date('2027-01-01T00:00:00Z')), null);
});

test('de Limburgse mail escapet tekst en heeft een eigen afmeldlink', () => {
    const { onderwerp, html } = bouwLimburg(limburgEditie(week(3), vrijdag), 'https://x.nl/?afmelden=t&lijst=limburg');
    assert.strictEqual(onderwerp, 'Goed nieuws uit Limburg: Titel L1 <b>');
    assert.ok(html.includes('Titel L1 &lt;b&gt;') && !html.includes('Titel L1 <b>'));
    assert.ok(html.includes('afmelden=t&amp;lijst=limburg') && html.includes('week=2026-12-25'));
});

// Een nagebootste database en een nagebootst Resend: er gaat niets weg.
function nepDb(tabellen) {
    return { tabellen, from(naam) {
        const f = [];
        const rijen = () => tabellen[naam].filter(r => f.every(g => g(r)));
        const vraag = {
            select(_, o) { vraag.tel = o?.head; return vraag; },
            eq(k, w) { f.push(r => r[k] === w); return vraag; },
            is(k, w) { f.push(r => (r[k] ?? null) === w); return vraag; },
            not(k, _, w) { f.push(r => (r[k] ?? null) !== w); return vraag; },
            lt(k, w) { f.push(r => r[k] != null && new Date(r[k]) < new Date(w)); return vraag; },
            gte(k, w) { f.push(r => new Date(r[k]) >= new Date(w)); return vraag; },
            insert(r) { tabellen[naam].push({ verzonden: new Date().toISOString(), ...r }); return Promise.resolve({}); },
            delete() { vraag.wis = true; return vraag; },
            upsert(r) { tabellen[naam] = tabellen[naam].filter(o => o.editie !== r.editie).concat(r); return Promise.resolve({}); },
            then(ok) { if (vraag.wis) { const weg = rijen(); tabellen[naam] = tabellen[naam].filter(r => !weg.includes(r)); return ok({}); } ok(vraag.tel ? { count: rijen().length } : { data: rijen() }); },
        };
        return vraag;
    } };
}

test('versturen: alleen wie Limburg koos en bevestigde, nooit dubbel, binnen de daglimiet', async t => {
    const nu = Date.now();
    const iso = dagen => new Date(nu + dagen * 86400000).toISOString();
    const gisteren = iso(-1).slice(0, 10);
    const verse = { ...week(5), tot: gisteren, goedgekeurd: iso(0) };
    const a = email => ({ email, taal: 'nl', token: `t-${email}`, bevestigd_op: iso(-30), afgemeld_op: null });
    const db = nepDb({
        nieuwsbrief_abonnees: [a('beide'), a('alleen-algemeen'), a('wacht'), { ...a('weg'), afgemeld_op: iso(-1) }],
        nieuwsbrief_lijsten: [
            { email: 'beide', lijst: 'limburg', sinds: iso(-30) }, { email: 'beide', lijst: 'algemeen', sinds: iso(-30) },
            { email: 'alleen-algemeen', lijst: 'algemeen', sinds: iso(-30) },
            { email: 'wacht', lijst: 'limburg', sinds: null }, { email: 'weg', lijst: 'limburg', sinds: iso(-30) },
        ],
        nieuwsbrief_log: [], limburg_edities: [],
    });
    const post = [];
    t.mock.method(globalThis, 'fetch', async (_, { body }) => { post.push(JSON.parse(body)); return { ok: true, json: async () => ({ id: 'x' }) }; });
    t.mock.method(console, 'log', () => {});
    process.env.RESEND_API_KEY = 'nep';
    t.after(() => { delete process.env.RESEND_API_KEY; });
    const oudeZaterdag = new Date('2000-01-01T07:00:00Z'); // geen algemene verhalen, dus alleen Limburg

    t.mock.method(console, 'warn', () => {});
    await draai(db, oudeZaterdag, verse);
    assert.deepStrictEqual(post.map(m => m.to[0]), ['beide']);
    assert.ok(post[0].headers['List-Unsubscribe'].includes('lijst=limburg'));
    assert.strictEqual(db.tabellen.limburg_edities.length, 1);

    await draai(db, oudeZaterdag, verse);
    assert.strictEqual(post.length, 1, 'tweede keer niets dubbel');
    assert.strictEqual(db.tabellen.limburg_edities.length, 1);

    db.tabellen.nieuwsbrief_log = Array.from({ length: 80 }, (_, i) => ({ email: `e${i}`, lijst: 'algemeen', editie: '2026-01-01', verzonden: iso(0) }));
    await draai(db, oudeZaterdag, verse);
    assert.strictEqual(post.length, 1, 'daglimiet geldt voor alle nieuwsbrieven samen');

    // Mislukt: geen adres in het openbare log, en morgen opnieuw. Alleen een
    // volle daglimiet stopt de run; te snel achter elkaar niet.
    db.tabellen.nieuwsbrief_log = [];
    db.tabellen.nieuwsbrief_abonnees.push(a('tweede'));
    db.tabellen.nieuwsbrief_lijsten.push({ email: 'tweede', lijst: 'limburg', sinds: iso(-30) });
    const gezegd = [];
    console.warn.mock.mockImplementation(tekst => gezegd.push(tekst));
    for (const [reden, pogingen] of [['rate_limit_exceeded', 2], ['daily_quota_exceeded', 1]]) {
        let n = 0;
        globalThis.fetch.mock.mockImplementation(async () => { n++; return { ok: false, status: 429, text: async () => `{"name":"${reden}","message":"beide"}` }; });
        await draai(db, oudeZaterdag, verse);
        assert.strictEqual(n, pogingen, reden);
        assert.strictEqual(db.tabellen.nieuwsbrief_log.length, 0);
    }
    assert.ok(gezegd.length && gezegd.every(tekst => !tekst.includes('beide')), gezegd.join());
    process.exitCode = 0;

    db.tabellen.nieuwsbrief_log = [];
    await draai(db, oudeZaterdag, { ...verse, goedgekeurd: undefined });
    assert.strictEqual(post.length, 1, 'zonder goedkeuring niets');
});
