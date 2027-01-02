'use strict';

/* Alle zonkaarten onder elkaar. Met ?feit=stroom&taal=nl alleen die kaart op
   1080 x 1080, zoals backend/maak-zonkaarten.js hem fotografeert. */
(async () => {
    const vraag = new URLSearchParams(location.search);
    const feiten = await fetch('/data/goed-nieuws-in-beeld.json').then(r => r.json());
    const feit = feiten.find(f => f.id === vraag.get('feit'));
    if (feit) {
        localStorage.setItem('selectedLanguage', vraag.get('taal'));
        document.body.className = 'export';
        document.body.innerHTML = window.BN5.zonkaart(feit, { afbeelding: true });
        return;
    }
    const alle = document.querySelector('.alle');
    alle.classList.add('is-in-beeld');
    alle.innerHTML = feiten.map(f => window.BN5.zonkaart(f)).join('');
})();
