// "Goed nieuws in beeld": de zon uit het logo staat zo hoog als het cijfer.
// De horizon is 0, het streepje rechtsboven is 100. Elk onderwerp heeft een
// eigen landschap, zodat de kaarten bij elkaar horen maar niet gelijk zijn.
//
// zonkaart(feit, { afbeelding }) geeft een SVG van 1080 x 1080 als tekst. De
// feiten komen uit data/goed-nieuws-in-beeld.json: eigen inhoud, geen invoer
// van buiten. Met `afbeelding` ook het adres van de site, voor de PNG's die
// mensen delen (backend/maak-zonkaarten.js).
//
// Wijzig je hier iets of in de feiten, maak dan de PNG's opnieuw.

(function () {
    'use strict';

    const B = window.BN5;
    const HORIZON = 700;
    const PER_PUNT = 4.6;
    const RAND = 96;
    const RECHTS = 1080 - RAND;
    const ZON_X = 690;
    const hoogte = waarde => HORIZON - waarde * PER_PUNT;

    const r = (x, h, b, extra = '') => `<rect x="${x}" y="${HORIZON - h}" width="${b}" height="${h + 2}" ${extra}/>`;
    const raam = (x, y, b = 12, h = 14) => `<rect class="zonkaart__uitsparing" x="${x}" y="${HORIZON - y}" width="${b}" height="${h}" rx="2"/>`;
    const huis = (x, b, h) => `<path d="M${x - 10} ${HORIZON - h}l${b / 2 + 10} -${Math.round(b * 0.42)}l${b / 2 + 10} ${Math.round(b * 0.42)}h-10v${h + 2}h-${b}v-${h + 2}z"/>`;
    const molen = (x, h, draai) => `<path d="M${x - 5} ${HORIZON + 2}l3 -${h}h4l3 ${h}z"/>`
        + `<g transform="translate(${x} ${HORIZON - h})">${[0, 120, 240].map(hoek =>
            `<path d="M-4 0Q-7 -${h * 0.3} 0 -${h * 0.5}Q6 -${h * 0.2} 4 0z" transform="rotate(${hoek + draai})"/>`).join('')}<circle r="7"/></g>`;
    const pan = (x, b, h) => r(x, h, b, 'rx="10"') + `<rect x="${x - 22}" y="${HORIZON - h + 14}" width="${b + 44}" height="12" rx="6"/>`
        + `<rect x="${x - 6}" y="${HORIZON - h - 16}" width="${b + 12}" height="10" rx="5"/><circle cx="${x + b / 2}" cy="${HORIZON - h - 22}" r="9"/>`;

    // Laag houden links van de zon: daar staan de jaartallen.
    const LANDSCHAPPEN = {
        stad: () => [[0, 70, 90], [98, 118, 70], [176, 84, 104], [288, 140, 64], [360, 96, 88], [456, 62, 110], [574, 104, 72], [654, 76, 96], [758, 128, 66], [832, 90, 96], [936, 150, 60], [1004, 80, 80]]
            .map(([x, h, b], i) => r(x, h, b) + [0, 1, 2].filter(k => h - k * 22 > 44).map(k => raam(x + 14 + ((k * 2 + i) % 3) * (b - 40) / 2, h - 16 - k * 22)).join('')).join(''),
        zee: () => `<path d="M0 ${HORIZON + 2}V682${'q22.5 -26 45 0t45 0'.repeat(12)}V${HORIZON + 2}z"/>
            <path d="M250 648h130l-24 40h-82z"/><path d="M308 640v-104l58 104z"/><path d="M298 640v-84l-42 84z"/>
            <path d="M920 656h86l-16 32h-54z"/><path d="M958 648v-70l40 70z"/><path d="M950 648v-52l-26 52z"/>`,
        boeken: () => [[24, 92, 34], [62, 116, 26], [92, 80, 44], [140, 104, 30], [250, 74, 52], [306, 110, 28], [338, 96, 38], [470, 84, 34], [508, 120, 26], [538, 90, 46], [588, 106, 30], [700, 78, 40], [744, 112, 28], [776, 98, 36], [900, 88, 44], [948, 124, 28], [980, 102, 38], [1022, 82, 50]]
            .map(([x, h, b]) => r(x, h, b, 'rx="3"') + `<rect class="zonkaart__uitsparing" x="${x}" y="${HORIZON - h + 16}" width="${b}" height="6"/>`).join('')
            + `<rect x="196" y="604" width="28" height="98" rx="3" transform="rotate(-14 210 700)"/><rect x="836" y="596" width="30" height="106" rx="3" transform="rotate(13 851 700)"/>`,
        bergen: () => `<path d="M0 ${HORIZON + 2}v-26l80 -14 90 22 110 -20 120 26 140 -22 120 14 150 -30 96 -88 44 40 50 -24 80 66v58z"/>
            <path d="M899 576l5 -76h8l5 76z"/><circle cx="908" cy="496" r="10"/>
            <path d="M884 472a36 36 0 0 0 0 48M932 472a36 36 0 0 1 0 48M866 456a60 60 0 0 0 0 80M950 456a60 60 0 0 1 0 80" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>`,
        molens: () => `<path d="M0 ${HORIZON + 2}v-14q180 -34 380 -8t420 -10 280 -4v36z"/>${molen(936, 176, 18)}${molen(1026, 112, 50)}`,
        dorp: () => [[20, 100, 62], [150, 84, 84], [262, 110, 56], [470, 96, 74], [590, 84, 58], [806, 104, 80], [940, 92, 60]]
            .map(([x, b, h]) => huis(x, b, h) + raam(x + b / 2 - 8, h - 12, 16, 18)).join('')
            // Het wc-huisje, met een hartje in de deur.
            + `${r(404, 78, 46)}<path d="M396 622l31 -20 31 20z"/><path class="zonkaart__uitsparing" d="M427 660l-9 -9a6 6 0 0 1 9 -8 6 6 0 0 1 9 8z"/>`,
        keuken: () => pan(60, 120, 70) + pan(270, 90, 96) + pan(440, 140, 56) + pan(880, 130, 84)
            + `<rect x="700" y="672" width="130" height="30" rx="12"/><rect x="620" y="676" width="90" height="10" rx="5"/>`,
    };

    window.BN5.zonkaart = function (feit, { afbeelding = false } = {}) {
        const taal = B.taal();
        const kop = feit.kop[taal] || feit.kop.en;
        const nu = Math.round(feit.nu);
        const toen = Math.round(feit.toen);
        const yNu = hoogte(feit.nu);
        const yToen = hoogte(feit.toen);
        const bron = B.t('v5_beeld_bron', { naam: feit.bron[taal] || feit.bron.en });
        // Op de site wordt de kaart op mobiel 343 breed: 44 is daar nog 14 px.
        const klein = afbeelding ? 32 : 44;

        // Liggen de lijnen dicht bij elkaar, dan staat het oude jaar eronder.
        const toenY = yToen - yNu < 65 ? 44 : -14;
        const niveau = (y, tekst, tekstY, klasse) => `<g class="${klasse}"><path d="M${RAND} ${y}H${ZON_X}" class="zonkaart__lijn"/>
            <text x="${RAND}" y="${y + tekstY}" font-size="44">${tekst}</text></g>`;
        const stralen = [-50, 0, 50].map(hoek => `<path d="M0 -180V-214" transform="rotate(${hoek})"/>`).join('');

        return `<svg class="zonkaart" viewBox="0 0 1080 1080" xmlns="http://www.w3.org/2000/svg" role="img"
            aria-label="${kop.join(' ')}. ${feit.begin}: ${toen}. ${feit.eind}: ${nu}. ${bron}.">
            <rect class="zonkaart__lucht" width="1080" height="${HORIZON + 2}"/>
            <g class="zonkaart__op-lucht">
                <g transform="translate(${RAND} 68) scale(1.6)">
                    <path d="M9 28a11 11 0 0 1 22 0H9Z"/><path d="M35.25 29.5H4.75a1.75 1.75 0 0 0 0 3.5h30.5a1.75 1.75 0 0 0 0-3.5Z"/>
                    <path d="M20 12.5V8M30.3 17.7l3.2-3.2M9.7 17.7l-3.2-3.2" class="zonkaart__logostraal"/>
                </g>
                <text x="${RAND + 76}" y="115" font-size="44" letter-spacing="-0.8">BrightNews</text>
                <text x="${RECHTS}" y="${hoogte(100) - 14}" font-size="44" text-anchor="end">100</text>
                <path d="M${RECHTS - 72} ${hoogte(100)}h72" class="zonkaart__lijn"/>
                ${niveau(yToen, `${feit.begin}: ${toen}`, toenY, '')}
                ${niveau(yNu, feit.eind, -14, 'zonkaart__eindjaar')}
            </g>
            <g class="zonkaart__zon" style="--van:${(yToen - yNu).toFixed(1)}px"><g transform="translate(${ZON_X} ${yNu})">
                <g class="zonkaart__stralen">${stralen}</g><circle r="150"/>
                <text y="52" font-size="150" letter-spacing="-5" text-anchor="middle">${nu}</text>
            </g></g>
            <g class="zonkaart__grond"><rect y="${HORIZON}" width="1080" height="${1080 - HORIZON}"/>${LANDSCHAPPEN[feit.landschap]()}</g>
            <text class="zonkaart__kop" font-size="76" letter-spacing="-1.5">${kop.map((regel, i) => `<tspan x="${RAND}" y="${822 + i * 84}">${regel}</tspan>`).join('')}</text>
            <g class="zonkaart__voet"><text x="${RAND}" y="1014" font-size="${klein}">${bron}</text>
                ${afbeelding ? `<text x="${RECHTS}" y="1014" font-size="${klein}" text-anchor="end">brightnews.online</text>` : ''}</g>
        </svg>`;
    };
})();
