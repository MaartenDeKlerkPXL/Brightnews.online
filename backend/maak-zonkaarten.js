// Maakt de deelbare PNG's van "Goed nieuws in beeld": assets/zonkaarten/
// <taal>-<id>.png, voor elk feit in data/goed-nieuws-in-beeld.json.
//
//   node backend/maak-zonkaarten.js
//
// Draai dit met de hand na een wijziging in de feiten, in js/v5/zonkaart.js of
// in de stijl. Het fotografeert de echte kaart met de Chrome op je Mac.
// Staat Chrome ergens anders? CHROME=/pad/naar/chrome node backend/...

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { promisify } = require('util');
const execFile = promisify(require('child_process').execFile);

const WORTEL = path.join(__dirname, '..');
const DOEL = path.join(WORTEL, 'assets', 'zonkaarten');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const server = http.createServer((vraag, antwoord) => {
    const bestand = path.join(WORTEL, path.normalize(decodeURIComponent(vraag.url.split('?')[0])));
    fs.readFile(bestand, (fout, inhoud) => {
        antwoord.writeHead(fout ? 404 : 200, { 'Content-Type': TYPES[path.extname(bestand)] || 'application/octet-stream' });
        antwoord.end(fout ? '' : inhoud);
    });
});

server.listen(0, '127.0.0.1', async () => {
    const profiel = fs.mkdtempSync(path.join(os.tmpdir(), 'zonkaarten-'));
    try {
        fs.mkdirSync(DOEL, { recursive: true });
        const feiten = JSON.parse(fs.readFileSync(path.join(WORTEL, 'data', 'goed-nieuws-in-beeld.json'), 'utf8'));
        for (const feit of feiten) {
            for (const taal of Object.keys(feit.kop)) {
                const doel = path.join(DOEL, `${taal}-${feit.id}.png`);
                fs.rmSync(doel, { force: true });
                await execFile(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-prefers-reduced-motion',
                    `--user-data-dir=${profiel}`, '--window-size=1080,1080', '--virtual-time-budget=5000', `--screenshot=${doel}`,
                    `http://127.0.0.1:${server.address().port}/playground/goed-nieuws-in-beeld/zon.html?feit=${feit.id}&taal=${taal}`]);
                if (!fs.existsSync(doel)) throw new Error(`Chrome maakte geen ${path.basename(doel)}`);
            }
            console.log(`☀️ ${feit.id}: klaar`);
        }
    } catch (fout) {
        console.error('Zonkaarten maken mislukt:', fout.message);
        process.exitCode = 1;
    } finally {
        server.close();
        fs.rmSync(profiel, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
});
