// node --test backend/limburg.test.js
const test = require('node:test');
const assert = require('node:assert');
const { BRONNEN, weekVan, bouwPrompt, maakEditie, onbekendeGetallen, zonder, melding } = require('./limburg');

const week = { van: '2026-12-18', tot: '2026-12-24' };
const items = [
    { deel: 'limburg', bron: 'gemeente A', datum: '2026-12-18', url: 'https://a.nl/1', titel: 'Bomen', brontekst: 'Er komen 300 bomen en $& meer.' },
    { deel: 'nederland', bron: 'CBS', datum: '2026-12-19', url: 'https://cbs.nl/1', titel: 'Wonen', brontekst: '50.500 woningen' },
    { deel: 'limburg', bron: 'gemeente B', datum: '2026-12-20', url: 'https://b.nl/1', titel: 'Pad', brontekst: 'Een pad.' },
];

test('een editie loopt van vrijdag tot en met de laatste donderdag, Nederlandse tijd', () => {
    assert.deepStrictEqual(weekVan(new Date('2026-12-25T04:17:00Z')), week); // vrijdag
    assert.deepStrictEqual(weekVan(new Date('2026-12-26T12:00:00Z')), week); // zaterdag, opnieuw
    assert.deepStrictEqual(weekVan(new Date('2026-12-24T23:30:00Z')), week); // al vrijdag in Nederland
    assert.strictEqual(weekVan(new Date('2026-12-24T12:00:00Z')).tot, '2026-12-17'); // donderdag zelf telt nog niet
    assert.strictEqual(weekVan(new Date('2027-01-01T05:00:00Z')).tot, '2026-12-31'); // over de jaargrens
});

test('elke bron heeft een reden en een controledatum', () => {
    for (const b of BRONNEN) assert.ok(b.reden && /^\d{4}-\d\d-\d\d$/.test(b.nagekeken) && ['limburg', 'nederland'].includes(b.deel), b.naam);
});

test('de brontekst komt ongewijzigd in de prompt', () => {
    assert.ok(bouwPrompt('{AANTAL} {ITEMS}', items).includes('300 bomen en $& meer'));
});

test('link, datum en bron komen uit de feed en foute regels vallen weg', () => {
    const goed = { plaats: 'X', titel: 'T', tekst: 'Er zijn 300 bomen.' };
    const { editie, seintjes } = maakEditie({ berichten: [
        { nr: 3, ...goed }, { nr: 1, ...goed, url: 'https://kwaad.nl', bron: 'verzonnen', grens: true },
        { nr: 1, ...goed }, { nr: 9, ...goed }, { nr: 2, ...goed, titel: '' }, null,
    ] }, items, week);
    assert.deepStrictEqual(editie.limburg.map(b => b.url), ['https://b.nl/1', 'https://a.nl/1']);
    assert.strictEqual(editie.limburg[1].bron, 'gemeente A');
    assert.strictEqual(editie.limburg[1].grens, true);
    assert.strictEqual(editie.nederland.length, 0);
    assert.strictEqual(seintjes.length, 1); // 300 staat niet in de brontekst van nr. 3
    assert.deepStrictEqual(maakEditie(null, items, week).editie.limburg, []);
});

test('getallen: punten en komma’s maken niet uit', () => {
    assert.deepStrictEqual(onbekendeGetallen({ titel: '50.500 woningen', tekst: 'In 2026 zijn het er 7.' }, items[1]), ['7']);
});

test('weglaten gebruikt de nummers van de voorbeeldpagina', () => {
    const b = titel => ({ titel, plaats: 'X', datum: '2026-12-18', tekst: 't', bron: 'b', url: 'https://x.nl' });
    const editie = { ...week, limburg: [b('a'), b('b')], nederland: [b('c'), b('d')] };
    const over = zonder(editie, [1, 3]);
    assert.deepStrictEqual([over.limburg, over.nederland].map(l => l.map(x => x.titel)), [['b'], ['d']]);
    assert.throws(() => zonder(editie, [5]), /nummer 5/);
    assert.throws(() => zonder(editie, [NaN]), /nummer/);
    assert.throws(() => zonder(editie, [1, 2]), /geen Limburgs bericht/);
    assert.match(melding(editie, [], [], 'x/y'), /3\. \*\*c\*\*/);
});
