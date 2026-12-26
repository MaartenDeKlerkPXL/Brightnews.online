// BrightNews Limburg: het goede nieuws van één week, uit data/limburg.json.
// Alleen in het Nederlands, daarom staan de teksten hier en in de pagina zelf
// en niet in translations.js. Elke vrijdag maakt backend/limburg.js een
// voorstel; met ?voorstel erachter zie je dat, met de nummers uit de melding.
//
// Elk bericht is een korte samenvatting in eigen woorden met een link naar de
// afzender. Bronnenregel (TODO 91): alleen bronnen waarvan vastligt dat het mag.

(function () {
    'use strict';

    const B = window.BN5;
    const { el } = B;
    const voorstel = new URLSearchParams(location.search).has('voorstel');

    const datum = (dag, opties) => new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', ...opties }).format(new Date(`${dag}T00:00:00Z`));

    function bericht(b, nr) {
        const kaart = el('article', 'streek-bericht');
        kaart.append(el('h3', 'streek-bericht__titel', b.titel));
        // De plaats en de dag openen de tekst, zoals in de krant.
        const tekst = el('p', 'streek-bericht__tekst');
        tekst.append(el('strong', null, `${b.plaats}, ${datum(b.datum, { weekday: 'long', day: 'numeric', month: 'long' })}.`), ` ${b.tekst}`);
        kaart.append(tekst);
        if (b.grens) kaart.prepend(el('span', 'badge streek-bericht__label', 'Over de grens'));
        if (voorstel) kaart.prepend(el('span', 'badge streek-bericht__label', `Nr. ${nr}`));
        kaart.append(B.origineelLink(b.url, `Bron: ${b.bron}`, 'original-link'));
        // CC BY vraagt om een link naar de licentie en de vermelding dat de tekst is aangepast.
        if (b.bron.includes('CC BY 4.0')) kaart.append(B.origineelLink('https://creativecommons.org/licenses/by/4.0/deed.nl', 'Licentie, tekst door ons samengevat', 'original-link'));
        const li = el('li');
        li.append(kaart);
        return li;
    }

    let week;
    async function teken() {
        document.title = 'Goed nieuws uit Limburg · BrightNews';
        week = week || await fetch(voorstel ? '/data/limburg-voorstel.json' : '/data/limburg.json').then(res => {
            if (voorstel && res.status === 404) return null;
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        });
        const kop = document.getElementById('li-week');
        if (!week) {
            kop.textContent = 'Er staat geen voorstel klaar.';
            return;
        }
        kop.textContent = (voorstel ? 'Voorstel, nog niet online: ' : '') +
            new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
                .formatRange(new Date(week.van), new Date(week.tot));
        document.getElementById('li-limburg').replaceChildren(...week.limburg.map((b, i) => bericht(b, i + 1)));
        document.getElementById('li-nederland').replaceChildren(...week.nederland.map((b, i) => bericht(b, week.limburg.length + i + 1)));
    }

    B.start(teken);
})();
