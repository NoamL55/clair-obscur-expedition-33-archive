// Après `vite build` : une page HTML par rubrique (/boss, /pictos…), avec son titre, sa description,
// son adresse canonique, ses données structurées et un contenu texte lisible sans JavaScript.
// React remplace ce contenu au chargement ; les moteurs de recherche, eux, le lisent tout de suite.
// Écrit aussi sitemap.xml et robots.txt.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const seo = read('frontend/seo-pages.json');
const catalog = read('public/data/catalog.json');
const anecdotes = read('public/data/anecdotes.json').anecdotes ?? [];
const secrets = read('public/data/secrets.json').entries ?? [];
const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (items) => items.length ? '<ul>' + items.map((i) => `<li>${i}</li>`).join('') + '</ul>' : '';
const join = (a) => (Array.isArray(a) ? a.join(', ') : a ?? '');

// Le contenu propre à chaque rubrique, tiré des mêmes données que le site.
const content = {
  personnages: () => list(catalog.characters.map((c) => `<strong>${esc(c.name)}</strong> : ${esc(c.role)}. ${esc(c.mechanic)}`)),
  builds: () => list(catalog.builds.map((b) => `<strong>${esc(b.name)}</strong> (${esc(catalog.characters.find((c) => c.id === b.characterId)?.name)}) : ${esc(b.style)}, arme ${esc(b.weapon)}`)),
  pictos: () => list(catalog.pictos.map((p) => `<strong>${esc(p.name)}</strong> : ${esc(p.effect)} Où le trouver : ${esc(p.location || p.region)}.`)),
  boss: () => list(catalog.bosses.map((b) => `<strong>${esc(b.name)}</strong> (${esc(b.region)}) : faible à ${esc(join(b.weaknesses)) || '—'}. ${esc(b.strategy)}`)),
  bestiaire: () => list(catalog.enemies.map((e) => `<strong>${esc(e.name)}</strong> (${esc(e.region)}) : faible à ${esc(join(e.weaknesses)) || '—'}, résiste à ${esc(join(e.resistances)) || '—'}.`)),
  astuces: () => list(catalog.tips.map((t) => `<strong>${esc(t.title)}</strong>${Array.isArray(t.steps) ? ' : ' + esc(t.steps.join(' ')) : ''}`)),
  secrets: () => list(secrets.filter((s) => !s.spoiler).map((s) => `<strong>${esc(s.titleFr)}</strong> : ${esc(s.textFr)}`)),
  anecdotes: () => list(anecdotes.map((a) => `<strong>${esc(a.titleFr)}</strong> : ${esc(a.textFr)}`)),
};

const pages = Object.entries(seo.pages);
const url = (p) => seo.site + p.path;
const nav = '<nav aria-label="Rubriques"><ul>' + pages.map(([, p]) => `<li><a href="${p.path}">${esc(p.h1)}</a></li>`).join('') + '</ul></nav>';

function render(id, page) {
  const crumbs = [{ '@type': 'ListItem', position: 1, name: seo.name, item: seo.site + '/' }];
  if (page.path !== '/') crumbs.push({ '@type': 'ListItem', position: 2, name: page.h1, item: url(page) });
  const game = { '@type': 'VideoGame', name: 'Clair Obscur: Expedition 33', author: { '@type': 'Organization', name: 'Sandfall Interactive' }, publisher: { '@type': 'Organization', name: 'Kepler Interactive' } };
  const graph = [
    { '@type': 'WebPage', '@id': url(page), url: url(page), name: page.title, description: page.description, inLanguage: 'fr', isPartOf: { '@id': seo.site + '/#site' }, about: game },
    { '@type': 'BreadcrumbList', itemListElement: crumbs },
  ];
  if (id === 'accueil') graph.unshift({ '@type': 'WebSite', '@id': seo.site + '/#site', url: seo.site + '/', name: seo.name, alternateName: 'Guide Clair Obscur: Expedition 33', inLanguage: 'fr' });
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

  const body = `<div class="seo-static"><header><p>${esc(seo.name)} · guide de fan</p><h1>${esc(page.h1)}</h1><p>${esc(page.intro)}</p></header>${content[id]?.() ?? ''}${nav}</div>`;

  return shell
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(page.description)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url(page)}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url(page)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(page.title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(page.description)}"`)
    .replace(/(<meta name="twitter:title" content=")[^"]*"/, `$1${esc(page.title)}"`)
    .replace(/(<meta name="twitter:description" content=")[^"]*"/, `$1${esc(page.description)}"`)
    .replace('</head>', `  ${ld}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

for (const [id, page] of pages) {
  const file = page.path === '/' ? path.join(dist, 'index.html') : path.join(dist, page.path.slice(1), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const html = render(id, page);
  fs.writeFileSync(file, html);
  // Vercel (cleanUrls) sert /boss depuis boss.html ; le dossier boss/index.html couvre les autres hébergeurs.
  if (page.path !== '/') fs.writeFileSync(path.join(dist, page.path.slice(1) + '.html'), html);
}

// Pages hors rubriques (crédits, mentions légales) : même application, pour qu'un rechargement ne donne pas une 404.
for (const extra of ['credits', 'confidentialite', 'cookies', 'droits-rgpd', 'mentions-legales']) {
  const html = shell.replace(/(<link rel="canonical" href=")[^"]*"/, `$1${seo.site}/${extra}"`).replace(/(<meta property="og:url" content=")[^"]*"/, `$1${seo.site}/${extra}"`);
  fs.writeFileSync(path.join(dist, extra + '.html'), html);
  fs.mkdirSync(path.join(dist, extra), { recursive: true });
  fs.writeFileSync(path.join(dist, extra, 'index.html'), html);
}

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([, p]) => `  <url><loc>${url(p)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${seo.site}/sitemap.xml\n`);
console.log(`Pages SEO : ${pages.length} pages, sitemap.xml et robots.txt écrits.`);
