// BrightNews Limburg: het goede nieuws van één week, uit data/limburg.json.
// Alleen in het Nederlands, daarom staan de teksten hier en in de pagina zelf
// en niet in translations.js. Een nieuwe week = dat bestand vervangen.
//
// Elk bericht is een korte samenvatting in eigen woorden met een link naar de
// afzender. Bronnenregel (TODO 91): alleen bronnen waarvan vastligt dat het mag.

(function () {
    'use strict';

    const B = window.BN5;
    const { el } = B;

    const datum = (dag, opties) => new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', ...opties }).format(new Date(`${dag}T00:00:00Z`));

    function bericht(b) {
        const kaart = el('article', 'streek-bericht');
        kaart.append(el('h3', 'streek-bericht__titel', b.titel));
        // De plaats en de dag openen de tekst, zoals in de krant.
        const tekst = el('p', 'streek-bericht__tekst');
        tekst.append(el('strong', null, `${b.plaats}, ${datum(b.datum, { weekday: 'long', day: 'numeric', month: 'long' })}.`), ` ${b.tekst}`);
        kaart.append(tekst);
        if (b.grens) kaart.prepend(el('span', 'badge streek-bericht__label', 'Over de grens'));
        kaart.append(B.origineelLink(b.url, `Bron: ${b.bron}`, 'original-link'));
        const li = el('li');
        li.append(kaart);
        return li;
    }

    let week;
    async function teken() {
        document.title = 'Goed nieuws uit Limburg · BrightNews';
        week = week || await fetch('/data/limburg.json').then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        });
        document.getElementById('li-week').textContent =
            new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
                .formatRange(new Date(week.van), new Date(week.tot));
        document.getElementById('li-limburg').replaceChildren(...week.limburg.map(bericht));
        document.getElementById('li-nederland').replaceChildren(...week.nederland.map(bericht));
        // Voorbeeld voor Maarten: ?vlag=landschap (standaard), titel of band.
        // shortcut: weg zodra de plek van de vlag gekozen is.
        document.querySelector('.streek-kop').dataset.vlag = B.param('vlag') || 'landschap';
    }

    B.start(teken);
})();
