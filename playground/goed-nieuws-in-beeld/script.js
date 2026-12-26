'use strict';

/* Playground "Goed nieuws in beeld". Elke kaart is een SVG van 1080 x 1080.
 * Cijfers opgehaald op 2026-12-23, afgerond op één decimaal:
 *  - stroom: Wereldbank EG.ELC.ACCS.ZS, wereld;
 *  - groen: Ember Yearly Electricity Data, wereld, "Renewables". */
const BERICHTEN = {
    stroom: {
        kop: ['92 van de 100 mensen', 'hebben stroom'],
        bron: 'Bron: Wereldbank, CC BY 4.0',
        vorm: 'ramen',
        rest: 'nog niet',
        toelichting: 'Wereldwijd had 91,9% van de mensen in 2024 stroom, tegen 73,2% in 1998. "Stroom hebben" is een lage lat: genoeg voor basisverlichting en om een telefoon op te laden of een radio te gebruiken, vier uur per dag. Bron: Wereldbank, World Development Indicators.',
        begin: 1998,
        waarden: [73.2, 74.5, 78.2, 78.7, 79.1, 80.0, 80.0, 80.7, 81.4, 82.0, 82.7, 82.9, 83.5, 84.5, 84.9, 85.7, 86.2, 86.9, 88.1, 88.9, 89.8, 90.1, 90.4, 91.3, 91.3, 91.6, 91.9],
    },
    groen: {
        kop: ['Een derde van alle', 'stroom is nu groen'],
        bron: 'Bron: Ember, CC BY 4.0',
        vorm: 'molens',
        rest: 'niet groen',
        toelichting: 'Van alle stroom die in 2025 wereldwijd werd opgewekt, kwam 33,7% uit hernieuwbare bronnen, zoals wind, zon en waterkracht. In 2000 was dat 18,7%. Bron: Ember, Yearly Electricity Data.',
        begin: 2000,
        waarden: [18.7, 18.0, 17.9, 17.4, 18.0, 18.1, 18.2, 18.0, 18.9, 19.5, 19.7, 20.0, 20.9, 21.7, 22.2, 22.9, 23.7, 24.4, 25.0, 26.0, 27.9, 27.9, 29.3, 30.1, 31.8, 33.7],
    },
};

// Losse jaren met één decimaal: nog eens afronden maakt van 83,45 eerst 83,5 en dan 84.
const komma = w => w.toFixed(1).replace('.', ',');

const RAND = 96;
const BREED = 1080 - 2 * RAND;

function cijfers(b) {
    const eindwaarde = b.waarden.at(-1);
    return {
        toen: Math.round(b.waarden[0]),
        nu: Math.round(eindwaarde),
        eindjaar: b.begin + b.waarden.length - 1,
        ruwToen: b.waarden[0],
        ruwNu: eindwaarde,
    };
}

const logo = (bestand, klasse = '') => `<image class="${klasse}" href="/assets/${bestand}.svg" x="${RAND}" y="72" width="287" height="60"/>`;

const kop = (b, y, kleur) => b.kop.map((regel, i) =>
    `<text x="${RAND}" y="${y + i * 84}" font-size="76" letter-spacing="-1.5" fill="${kleur}">${regel}</text>`).join('');

const voet = (b, kleur) => `
    <text class="klein" x="${RAND}" y="1018" font-size="36" fill="${kleur}">${b.bron}</text>
    <text class="klein" x="${1080 - RAND}" y="1018" font-size="36" text-anchor="end" fill="${kleur}">brightnews.online</text>`;

const samenvatting = b => {
    const c = cijfers(b);
    return `${b.kop.join(' ')}. ${c.nu} van de 100 in ${c.eindjaar}, tegen ${c.toen} van de 100 in ${b.begin}. ${b.bron}.`;
};

const svg = (b, inhoud, extra = `role="img" aria-label="${samenvatting(b)}"`) =>
    `<svg viewBox="0 0 1080 1080" xmlns="http://www.w3.org/2000/svg" ${extra}>${inhoud}</svg>`;

/* 1. Honderd ------------------------------------------------------------- */

// Vaste, verspreide volgorde: welke van de honderd "aan" zijn, verandert niet
// bij elke keer laden.
const VOLGORDE = [...Array(100).keys()]
    .map(i => [Math.abs(Math.sin(i * 127.1 + 3) * 43758.5) % 1, i])
    .sort((a, b) => a[0] - b[0])
    .map(paar => paar[1]);

// Drie gebouwen: 3x9 + 4x12 + 5x5 = 100 ramen.
const GEBOUWEN = [{ x: 96, kolommen: 3, rijen: 9 }, { x: 340, kolommen: 4, rijen: 12 }, { x: 650, kolommen: 5, rijen: 5 }];
const GROND = 890;

function plekken(vorm) {
    if (vorm === 'molens') {
        return [...Array(100).keys()].map(i => ({ x: 137 + (i % 10) * 89.5, y: 398 + Math.floor(i / 10) * 52 }));
    }
    return GEBOUWEN.flatMap(g => [...Array(g.kolommen * g.rijen).keys()].map(i => ({
        x: g.x + 18 + (i % g.kolommen) * 62,
        y: GROND - 22 - (g.rijen - Math.floor(i / g.kolommen)) * 39,
    })));
}

function vormpje(vorm, { x, y }, klasse, kleur, i) {
    const attr = `class="${klasse}" style="--i:${i}" fill="${kleur}"`;
    if (vorm === 'ramen') return `<rect ${attr} x="${x}" y="${y}" width="44" height="26" rx="3"/>`;
    const wiek = hoek => `<rect x="-2.5" y="-21" width="5" height="21" rx="2.5" transform="rotate(${hoek})"/>`;
    return `<g ${attr} transform="translate(${x} ${y})"><rect x="-1.5" y="0" width="3" height="27"/>${wiek(0)}${wiek(120)}${wiek(240)}</g>`;
}

function honderd(b) {
    const c = cijfers(b);
    const plek = plekken(b.vorm);
    console.assert(plek.length === 100, 'Er moeten precies 100 vormen zijn');
    const vormen = VOLGORDE.map((p, rang) => {
        if (rang < c.toen) return vormpje(b.vorm, plek[p], 'al', 'var(--wit)', 0);
        if (rang < c.nu) return vormpje(b.vorm, plek[p], 'nieuw', 'var(--zon)', rang - c.toen);
        return vormpje(b.vorm, plek[p], 'uit', 'var(--raam-uit)', 0);
    }).join('');
    const gebouwen = b.vorm !== 'ramen' ? '' : GEBOUWEN.map(g => {
        const h = g.rijen * 39 + 36;
        return `<rect x="${g.x}" y="${GROND - h}" width="${g.kolommen * 62 + 18}" height="${h}" fill="var(--inkt)"/>`;
    }).join('') + `<rect x="0" y="${GROND}" width="1080" height="4" fill="var(--raam-uit)"/>`;
    const legenda = [
        [RAND, 'var(--wit)', `${c.toen} in ${b.begin}`],
        [410, 'var(--zon)', `${c.nu - c.toen} erbij`],
        [670, 'var(--raam-uit)', `${100 - c.nu} ${b.rest}`],
    ].map(([x, kleur, tekst]) => `<rect x="${x}" y="926" width="28" height="28" rx="4" fill="${kleur}"/>
        <text x="${x + 42}" y="954" font-size="40" fill="var(--wit)">${tekst}</text>`).join('');
    return svg(b, `<rect width="1080" height="1080" fill="var(--nacht)"/>${logo('logo-donker')}${kop(b, 232, 'var(--wit)')}
        ${gebouwen}${vormen}${legenda}${voet(b, '#c6ccc0')}`);
}

/* 2. De zon komt op ------------------------------------------------------- */

function zon(b) {
    const c = cijfers(b);
    const horizon = 700;
    const hoogte = w => horizon - w * 4.6;
    const X = 690;
    const nu = hoogte(c.ruwNu);
    const toen = hoogte(c.ruwToen);
    const straal = hoek => `<path d="M0 -180V-214" stroke="var(--zon)" stroke-width="22" stroke-linecap="round" transform="rotate(${hoek})"/>`;
    const lijn = (y, tekst, klasse) => `<g class="${klasse}"><path d="M${RAND} ${y}H${X}" stroke="var(--wit)" stroke-width="3"/>
        <text x="${RAND}" y="${y - 14}" font-size="40" fill="var(--wit)">${tekst}</text></g>`;
    const schaal = [0, 100].map(w =>
        `<text x="${1080 - RAND}" y="${hoogte(w) - 14}" font-size="40" text-anchor="end" fill="var(--wit)">${w}</text>`).join('')
        + `<path d="M${1080 - RAND - 66} ${hoogte(100)}h66" stroke="var(--wit)" stroke-width="3"/>`;
    return svg(b, `<rect width="1080" height="1080" fill="var(--blad)"/>${logo('logo', 'logo-wit')}${schaal}
        ${lijn(toen, `${b.begin}: ${c.toen}`, '')}${lijn(nu, c.eindjaar, 'eind')}
        <g class="opkomst" style="--van:${toen - nu}px"><g transform="translate(${X} ${nu})">
            ${straal(-50)}${straal(0)}${straal(50)}<circle r="150" fill="var(--zon)"/>
            <text y="50" font-size="150" letter-spacing="-5" text-anchor="middle" fill="var(--inkt)">${c.nu}</text>
        </g></g>
        <rect y="${horizon}" width="1080" height="${1080 - horizon}" fill="var(--room)"/>
        ${kop(b, 812, 'var(--inkt)')}${voet(b, '#4e574d')}`);
}

/* 3. De lijn --------------------------------------------------------------- */

const LIJN = { nul: 850, perPunt: 4.1 };
const lijnX = (b, i) => RAND + (i / (b.waarden.length - 1)) * BREED;
const lijnY = w => LIJN.nul - w * LIJN.perPunt;

function lijn(b) {
    const c = cijfers(b);
    const punten = b.waarden.map((w, i) => `${lijnX(b, i).toFixed(1)} ${lijnY(w).toFixed(1)}`).join('L');
    const eindX = 1080 - RAND;
    return svg(b, `<rect width="1080" height="1080" fill="var(--wit)"/>${logo('logo')}${kop(b, 232, 'var(--inkt)')}
        <path d="M${RAND} ${lijnY(100)}H${eindX}M${RAND} ${LIJN.nul}H${eindX}" stroke="#dfe3da" stroke-width="3"/>
        <text class="klein" x="${RAND}" y="${lijnY(100) - 14}" font-size="36" fill="#4e574d">100</text>
        <g class="teken"><path d="M${punten}V${LIJN.nul}H${RAND}Z" fill="var(--room)"/>
            <path d="M${punten}" fill="none" stroke="var(--blad)" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/></g>
        <text class="vast" x="${RAND}" y="${lijnY(c.ruwToen) - 34}" font-size="64" fill="var(--inkt)">${c.toen}</text>
        <g class="eind"><circle cx="${eindX}" cy="${lijnY(c.ruwNu)}" r="17" fill="var(--blad)" stroke="var(--wit)" stroke-width="6"/>
            <text class="vast" x="${eindX}" y="${lijnY(c.ruwNu) - 38}" font-size="120" letter-spacing="-4" text-anchor="end" fill="var(--inkt)" stroke="var(--wit)" stroke-width="24" paint-order="stroke">${c.nu}</text></g>
        <text class="klein" x="${RAND}" y="906" font-size="40" fill="var(--inkt)">${b.begin}</text>
        <text class="klein" x="${eindX}" y="906" font-size="40" text-anchor="end" fill="var(--inkt)">${c.eindjaar}</text>
        <g class="aanwijzer" visibility="hidden"><path d="M0 ${lijnY(100)}V${LIJN.nul}" stroke="var(--inkt)" stroke-width="3"/>
            <circle r="17" fill="var(--blad)" stroke="var(--wit)" stroke-width="6"/>
            <rect y="${LIJN.nul - 88}" width="220" height="68" rx="12" fill="var(--inkt)"/>
            <text y="${LIJN.nul - 40}" font-size="40" text-anchor="middle" fill="var(--wit)"></text></g>${voet(b, '#4e574d')}`,
    `role="slider" tabindex="0" aria-label="${samenvatting(b)} Kies een jaar." aria-valuemin="${b.begin}" aria-valuemax="${c.eindjaar}" aria-valuenow="${c.eindjaar}" aria-valuetext="${c.eindjaar}: ${c.nu} van de 100"`);
}

function maakAanwijsbaar(kaart, b) {
    const el = kaart.querySelector('svg');
    const wijzer = el.querySelector('.aanwijzer');
    let huidig = b.waarden.length - 1;
    const toon = i => {
        huidig = Math.min(Math.max(i, 0), b.waarden.length - 1);
        const x = lijnX(b, huidig);
        const tekst = `${b.begin + huidig}: ${komma(b.waarden[huidig])}`;
        const vakX = Math.min(Math.max(x - 110, RAND), 1080 - RAND - 220);
        wijzer.querySelector('path').setAttribute('transform', `translate(${x} 0)`);
        wijzer.querySelector('circle').setAttribute('cx', x);
        wijzer.querySelector('circle').setAttribute('cy', lijnY(b.waarden[huidig]));
        wijzer.querySelector('rect').setAttribute('x', vakX);
        wijzer.querySelector('text').setAttribute('x', vakX + 110);
        wijzer.querySelector('text').textContent = tekst;
        wijzer.setAttribute('visibility', 'visible');
        el.setAttribute('aria-valuenow', b.begin + huidig);
        el.setAttribute('aria-valuetext', `${tekst} van de 100`);
    };
    const verberg = () => wijzer.setAttribute('visibility', 'hidden');
    const volg = e => {
        const vak = el.getBoundingClientRect();
        const x = ((e.clientX - vak.left) / vak.width) * 1080;
        toon(Math.round(((x - RAND) / BREED) * (b.waarden.length - 1)));
    };
    el.addEventListener('pointermove', volg);
    el.addEventListener('pointerdown', volg);
    el.addEventListener('pointerleave', verberg);
    el.addEventListener('blur', verberg);
    el.addEventListener('keydown', e => {
        const naar = { ArrowLeft: huidig - 1, ArrowDown: huidig - 1, ArrowRight: huidig + 1, ArrowUp: huidig + 1, Home: 0, End: b.waarden.length - 1 }[e.key];
        if (naar === undefined) return;
        e.preventDefault();
        toon(naar);
    });
}

/* Pagina -------------------------------------------------------------------- */

const VARIANTEN = { honderd, zon, lijn };

function teken(onderwerp) {
    const b = BERICHTEN[onderwerp];
    document.querySelectorAll('[data-variant]').forEach(artikel => {
        const kaart = artikel.querySelector('.kaart');
        // Opnieuw invullen start de animatie ook opnieuw.
        kaart.innerHTML = VARIANTEN[artikel.dataset.variant](b);
        kaart.classList.add('speelt');
        if (artikel.dataset.variant === 'lijn') maakAanwijsbaar(kaart, b);
    });
    document.getElementById('toelichting').textContent = b.toelichting;
    document.getElementById('tabel').innerHTML = b.waarden
        .map((w, i) => `<tr><td>${b.begin + i}</td><td>${komma(w)}</td></tr>`).join('');
}

const gekozen = () => document.querySelector('[name="onderwerp"]:checked').value;
document.querySelectorAll('[name="onderwerp"]').forEach(r => r.addEventListener('change', () => teken(gekozen())));
document.getElementById('opnieuw').addEventListener('click', () => teken(gekozen()));

// ?export=zon&onderwerp=groen toont alleen die kaart op 1080 x 1080, zonder animatie.
const vraag = new URLSearchParams(location.search);
const exportVariant = vraag.get('export');
if (Object.hasOwn(VARIANTEN, exportVariant ?? '')) {
    const b = BERICHTEN[vraag.get('onderwerp') === 'groen' ? 'groen' : 'stroom'];
    document.body.className = 'export';
    document.querySelector('main').innerHTML = `<div class="kaart">${VARIANTEN[exportVariant](b)}</div>`;
} else {
    teken(gekozen());
}
