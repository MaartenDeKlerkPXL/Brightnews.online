// De tekst van een artikelpagina ophalen, zonder menu en reclame. Gedeeld door
// de nieuwsrun (processor.js) en de Limburg-robot (limburg.js).

function decodeerEntities(s) {
    return s
        .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
        .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
        .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
}

// Voor items met een dunne feed-snippet (teaser-intro's zoals bij GNN, waar
// de kat-stationschef op strandde): haal de eerste alinea's van de artikel-
// pagina op als input voor selectie én samenvatting. Zelfde UA/timeout-
// aanpak als haalOgImage; mislukken is nooit fataal (dan blijft de snippet).
async function haalArtikelTekst(pageUrl, maxLen = 1200) {
    try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        const res = await fetch(pageUrl, {
            signal: ctrl.signal,
            redirect: 'follow',
            headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36' },
        });
        clearTimeout(timer);
        if (!res.ok) return null;
        // Scripts/styles éérst strippen: de p-regex hieronder greep anders
        // JS-blokken bínnen een <p> mee, waardoor Sciencenews (80%) en
        // BBC-culture (21%) "onleesbare" snippets kregen en de selectie
        // die items op inhoudsloosheid afwees (analyse 2026-09-10, bev. 4).
        let html = (await res.text()).slice(0, 300000)
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');

        // Paginaschil weg vóór we naar alinea's zoeken. Zonder dit leverde
        // Sciencenews "Skip to content Subscribe today Every print
        // subscription comes with full digital access…" op en NPR
        // "Accessibility links Skip to main content Keyboard shortcuts for
        // audio player…" — 1200 tekens menu waar het selectiemodel terecht
        // "te-weinig-inhoud" van maakte. Dat verklaart 12 van de 13
        // afwijzingen bij Sciencenews en 9 van de 32 bij NPR (gemeten
        // 2026-09-29 in data/selectie-log.json), en daarmee ook waarom de
        // wetenschapsbronnen structureel uitvielen.
        html = html
            .replace(/<header[\s\S]*?<\/header>/gi, ' ')
            .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
            .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
            .replace(/<aside[\s\S]*?<\/aside>/gi, ' ');

        // Staat er een <article> of <main>, kijk dan alléén daarin: daar
        // staan promotieblokken en "lees ook"-lijsten per definitie buiten.
        // Wél de ínhoudrijkste nemen en niet de eerste — NPR opent met een
        // <article> dat alleen de auteursnaam bevat, en dan zou je precies
        // het verkeerde blok kiezen. Meten op de som van de alinea's, want
        // een blok kan lang zijn van de opmaak en leeg van de tekst.
        const alineaMassa = fragment => {
            let n = 0;
            for (const p of fragment.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
                n += p[1].replace(/<[^>]+>/g, ' ').trim().length;
            }
            return n;
        };
        let beste = null;
        let besteMassa = 0;
        for (const re of [/<article[^>]*>([\s\S]*?)<\/article>/gi, /<main[^>]*>([\s\S]*?)<\/main>/gi]) {
            for (const m of html.matchAll(re)) {
                const massa = alineaMassa(m[1]);
                if (massa > besteMassa) { besteMassa = massa; beste = m[1]; }
            }
        }
        // <form> pas weghalen als er geen artikelblok is: een <form> om de
        // hele pagina (ASP.NET) zou anders alles wissen. Een
        // nieuwsbriefformulier in het artikel vangt SCHIL hieronder alsnog.
        // <header> gaat wél altijd weg, ook binnen <article>: NPR zet daar
        // podcastreclame in. Een openingsalinea in een <header> kost dat soms.
        if (beste && besteMassa >= 400) {
            html = beste;
        } else {
            html = html.replace(/<form[\s\S]*?<\/form>/gi, ' ');
        }

        // Zinnen die nooit uit een artikel komen. Eén regel is genoeg om een
        // hele "alinea" te diskwalificeren, want als dit erin staat is het
        // een promo- of navigatieblok dat per ongeluk in een <p> zit.
        // Bewust geen losse "cookie", "newsletter" of "sign up for": die staan
        // ook in gewone goednieuwsverhalen (vrijwilligers die zich aanmelden,
        // een bakkerij).
        const SCHIL = /skip to (content|main)|subscribe today|(sign up for|subscribe to) (our|the) [^.]{0,40}newsletter|newsletter sign.?up|keyboard shortcuts|accessibility links|we use cookies|cookie (policy|settings|preferences)|privacy policy|all rights reserved|©\s*\d{4}/i;
        const lijktCode = t => /[{};]|window\.|document\.|function\s*\(/.test(t);
        const alineas = [];
        for (const m of html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
            const tekst = decodeerEntities(m[1].replace(/<[^>]+>/g, ' '))
                .replace(/\s+/g, ' ').trim();
            // korte <p>'s zijn vrijwel altijd navigatie/bijschriften;
            // code-achtige alinea's zijn restanten van ad-/consent-scripts
            if (tekst.length >= 80 && !lijktCode(tekst) && !SCHIL.test(tekst)) {
                alineas.push(tekst);
            }
            if (alineas.join(' ').length > maxLen) break;
        }
        let tekst = alineas.join(' ');
        if (tekst.length < 200) {
            const og = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)
                || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:description["']/i);
            if (og) tekst = `${decodeerEntities(og[1])} ${tekst}`.trim();
        }
        tekst = tekst.slice(0, maxLen).trim();
        // Liever géén verrijking dan rommel: de schone (korte) feedsnippet
        // is een prima selectie-input; rommel verving hem juist.
        if (lijktCode(tekst)) return null;
        return tekst.length >= 80 ? tekst : null;
    } catch {
        return null;
    }
}

module.exports = { decodeerEntities, haalArtikelTekst };
