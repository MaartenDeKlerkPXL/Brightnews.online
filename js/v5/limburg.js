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
    const zoek = new URLSearchParams(location.search);
    const voorstel = zoek.has('voorstel');
    const gekozen = /^\d{4}-\d\d-\d\d$/.test(zoek.get('week') || '') ? zoek.get('week') : null;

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

    const periode = (van, tot) => new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
        .formatRange(new Date(van), new Date(tot));
    const plusDagen = (dag, n) => new Date(new Date(dag).getTime() + n * 86400000).toISOString().slice(0, 10);

    async function haalNieuwste() {
        const res = await fetch(voorstel ? '/data/limburg-voorstel.json' : '/data/limburg.json');
        if (voorstel && res.status === 404) return null;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    }

    // Een eerdere week (?week=<vrijdag van de editie>). De database geeft hem
    // alleen aan leden met Premium; anders blijft de nieuwste week staan.
    async function haalOud(editie) {
        await window.bnAccount;
        const { data, error } = await window.supabaseClient.from('limburg_edities').select('inhoud').eq('editie', editie).maybeSingle();
        if (error) throw error;
        return data?.inhoud ?? null;
    }

    // De knoppen naar de eerdere weken. Lukt dat niet, dan blijft het blok weg.
    async function tekenWeken(nieuwste, gevraagd) {
        const [{ premium }, { data, error }] = await Promise.all([window.bnAccount, window.supabaseClient.rpc('limburg_weken')]);
        if (error) throw error;
        const weken = data.filter(dag => dag !== nieuwste);
        if (!weken.length) return;
        const uitleg = document.getElementById('li-weken-uitleg');
        if (premium) {
            uitleg.textContent = 'Met Premium lees je ze allemaal terug.';
            document.getElementById('li-weken-lijst').replaceChildren(...weken.map(dag => {
                const li = el('li');
                const huidig = dag === gevraagd;
                const link = B.link(`?week=${dag}`, `btn btn--${huidig ? 'primary' : 'secondary'}`, periode(plusDagen(dag, -7), plusDagen(dag, -1)));
                if (huidig) link.setAttribute('aria-current', 'page');
                li.append(link);
                return li;
            }));
        } else {
            uitleg.append(weken.length === 1 ? 'Er is 1 eerdere week. Die lees je terug met Premium. ' : `Er zijn ${weken.length} eerdere weken. Die lees je terug met Premium. `,
                B.link(B.url.abonnementen(), 'tekstlink', 'Bekijk Premium'));
        }
        document.getElementById('li-weken').hidden = false;
    }

    async function teken() {
        document.title = 'Goed nieuws uit Limburg · BrightNews';
        const kop = document.getElementById('li-week');
        const nieuwste = await haalNieuwste();
        if (!nieuwste) {
            kop.textContent = 'Er staat geen voorstel klaar.';
            return;
        }
        const dagNieuwste = plusDagen(nieuwste.tot, 1);
        const gevraagd = gekozen !== dagNieuwste ? gekozen : null;
        const oud = gevraagd && !voorstel ? await haalOud(gevraagd).catch(fout => { console.warn('BrightNews v5: eerdere week', fout); return null; }) : null;
        const week = oud || nieuwste;
        kop.textContent = (voorstel ? 'Voorstel, nog niet online: ' : '') + periode(week.van, week.tot);
        document.getElementById('li-limburg').replaceChildren(...week.limburg.map((b, i) => bericht(b, i + 1)));
        document.getElementById('li-nederland').replaceChildren(...week.nederland.map((b, i) => bericht(b, week.limburg.length + i + 1)));
        document.getElementById('li-kop-nederland').closest('section').hidden = !week.nederland.length;
        const terug = document.getElementById('li-terug');
        if (oud) {
            terug.append(B.link('/limburg', null, 'Naar de nieuwste week'));
            document.getElementById('li-kop-limburg').textContent = 'Die week in Limburg';
        } else if (gevraagd) {
            const [{ premium }, { data: weken }] = await Promise.all([window.bnAccount, window.supabaseClient.rpc('limburg_weken')]);
            if (!premium && gevraagd < dagNieuwste && weken?.includes(gevraagd)) {
                terug.append('Dit is de nieuwste week. De week die je zocht, lees je terug met ', B.link(B.url.abonnementen(), null, 'Premium'), '.');
            } else {
                // Ook vlak na het versturen: GitHub Pages loopt een paar minuten achter op de mail.
                terug.textContent = 'Die week vinden we niet. Klikte je net op de link in je mail? Kijk dan over een paar minuten nog eens. Dit is de week die er nu staat.';
            }
        }
        terug.hidden = !gevraagd;
        if (!voorstel) tekenWeken(dagNieuwste, gevraagd).catch(fout => console.warn('BrightNews v5: eerdere weken', fout));
    }

    B.start(teken);
})();
