// Refreshes app data from the iTunes lookup API and injects it into index.html.
// Usage: node scripts/build-data.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEVELOPER_ID = '1880592105';
const LOOKUP = `https://itunes.apple.com/lookup?id=${DEVELOPER_ID}&entity=software&country=jp`;

const GENRE_JA = {
  Utilities: 'ユーティリティ',
  Productivity: '仕事効率化',
  'Photo & Video': '写真/ビデオ',
  Games: 'ゲーム',
  Education: '教育',
};

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const curated = JSON.parse(await readFile(path.join(root, 'scripts/apps.curated.json'), 'utf8'));
const res = await fetch(LOOKUP);
if (!res.ok) throw new Error(`lookup failed: ${res.status}`);
const { results } = await res.json();
const software = results.filter((r) => r.wrapperType === 'software');

await mkdir(path.join(root, 'assets/icons'), { recursive: true });

const apps = [];
for (const r of software) {
  const c = curated[String(r.trackId)];
  if (!c) {
    console.warn(`! no curated copy for ${r.trackName} (${r.trackId}); skipping`);
    continue;
  }
  const iconFile = `assets/icons/${r.trackId}.webp`;
  const iconUrl = r.artworkUrl512.replace(/\/\d+x\d+bb\.(jpg|png)$/, '/256x256bb.webp');
  const img = await fetch(iconUrl);
  if (!img.ok) throw new Error(`icon failed for ${r.trackName}`);
  await writeFile(path.join(root, iconFile), Buffer.from(await img.arrayBuffer()));

  apps.push({
    id: r.trackId,
    name: c.name,
    subtitle: c.subtitle,
    fullName: r.trackName,
    platform: c.platform,
    isMac: r.kind === 'mac-software',
    price: c.price ?? r.formattedPrice,
    genre: GENRE_JA[r.primaryGenreName] ?? r.primaryGenreName,
    released: r.releaseDate.slice(0, 10),
    url: r.trackViewUrl.replace(/[?&]uo=4$/, ''),
    icon: iconFile,
    iconLarge: r.artworkUrl512,
    problem: c.problem,
    summary: c.summary,
    highlights: c.highlights,
  });
}

const LEAD = [6759777817, 6805932115, 6786477106]; // Copin, Calppy, 今だけ壁紙
apps.sort((a, b) => b.released.localeCompare(a.released));
apps.sort((a, b) => {
  const rank = (id) => {
    const i = LEAD.indexOf(id);
    return i === -1 ? LEAD.length : i;
  };
  return rank(a.id) - rank(b.id);
});
await mkdir(path.join(root, 'assets/data'), { recursive: true });
await writeFile(path.join(root, 'assets/data/apps.json'), JSON.stringify(apps, null, 2) + '\n');

const fmtDate = (d) => d.replace(/^(\d{4})-(\d{2})-\d{2}$/, '$1.$2');

const listHtml = apps
  .map(
    (a) => `
        <li class="app-card" style="--i:${apps.indexOf(a)}">
          <button class="app-card__open" type="button" data-app="${a.id}" aria-label="${esc(a.name)}の詳細を開く">
            <img class="app-card__icon" src="${a.icon}" alt="" width="64" height="64" loading="lazy" decoding="async">
          </button>
          <div class="app-card__body">
            <p class="app-card__problem">${esc(a.problem)}</p>
            <h3 class="app-card__name">${esc(a.name)} <span>${esc(a.subtitle)}</span></h3>
            <p class="app-card__summary">${esc(a.summary)}</p>
            <p class="app-card__meta"><span>${esc(a.platform)}</span><span>${esc(a.price)}</span><span>${esc(a.genre)}</span><span>${fmtDate(a.released)} 公開</span></p>
            <a class="app-card__link" href="${esc(a.url)}" target="_blank" rel="noopener">${a.isMac ? 'Mac App Store' : 'App Store'}で見る<span aria-hidden="true"> ↗</span></a>
          </div>
        </li>`,
  )
  .join('');

const jsonBlob = JSON.stringify(apps).replace(/</g, '\\u003c');

let html = await readFile(path.join(root, 'index.html'), 'utf8');
html = html.replace(/(<!-- apps:list:start -->)[\s\S]*?(<!-- apps:list:end -->)/, `$1${listHtml}\n        $2`);
html = html.replace(
  /(<script type="application\/json" id="apps-data">)[\s\S]*?(<\/script>)/,
  `$1${jsonBlob}$2`,
);
html = html.replace(/(<span data-app-count>)\d*(<\/span>)/g, `$1${apps.length}$2`);
await writeFile(path.join(root, 'index.html'), html);

console.log(`✓ ${apps.length} apps: ${apps.map((a) => a.name).join(', ')}`);
