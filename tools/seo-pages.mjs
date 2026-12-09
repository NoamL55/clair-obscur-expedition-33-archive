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

// Pages détail : une par boss, Picto, personnage (ses builds) et arme. Ce sont elles qui répondent
// aux recherches précises (« Simon Clair Obscur », « Picto Painted Power », « build Maëlle »).
const weapons = read('public/data/weapons.json').weapons ?? [];
const items = read('public/data/collectibles.json').items ?? [];
const ul = (a) => (Array.isArray(a) && a.length ? list(a.map(esc)) : a ? `<p>${esc(a)}</p>` : '');
const pictoName = (id) => catalog.pictos.find((p) => p.id === id)?.name ?? id;
const details = [];
const G = 'Clair Obscur: Expedition 33';
for (const b of catalog.bosses) details.push({ section: 'boss', path: `/boss/${b.id}`, h1: `${b.name} : comment le battre`, title: `${b.name} : stratégie, faiblesses et équipe | ${G}`, description: `Comment battre ${b.name} dans ${G} (${b.region}) : faiblesses, attaques à surveiller, équipe et builds conseillés.`.slice(0, 160), image: b.image,
  html: `<p>Région : ${esc(b.region)}. Faible à : ${esc(join(b.weaknesses)) || '—'}. Résiste à : ${esc(join(b.resistances)) || '—'}.</p><h2>Attaques</h2>${ul(b.attacks)}<h2>Stratégie</h2>${ul(b.strategy)}${b.rewards?.length ? `<h2>Récompenses</h2>${ul(b.rewards)}` : ''}` });
for (const p of catalog.pictos) details.push({ section: 'pictos', path: `/pictos/${p.id}`, h1: `Picto ${p.name}`, title: `Picto ${p.name} : effet et emplacement | ${G}`, description: `${p.name} (${G}) : ${p.effect} Où le trouver : ${p.location || p.region}.`.slice(0, 160), image: p.spotImage,
  html: `<p><strong>Effet :</strong> ${esc(p.effect)}</p><p><strong>Coût en Lumina :</strong> ${esc(p.cost)}. <strong>Catégorie :</strong> ${esc(p.category)}.</p><h2>Où le trouver</h2><p>${esc(p.region)}. ${esc(p.location)}</p>${p.howTo && p.howToLang === 'fr' ? `<p>${esc(p.howTo)}</p>` : ''}` });
for (const c of catalog.characters) { const bs = catalog.builds.filter((b) => b.characterId === c.id); if (!bs.length) continue;
  details.push({ section: 'builds', path: `/builds/${c.id}`, h1: `Meilleurs builds ${c.name}`, title: `Meilleurs builds ${c.name} : armes, Pictos et Luminas | ${G}`, description: `${bs.length} builds pour ${c.name} dans ${G} : arme, attributs, compétences, Pictos, Luminas et rotation, du début du jeu au post-game.`.slice(0, 160),
  html: `<p>${esc(c.role)}. ${esc(c.mechanic)}</p>` + bs.map((b) => `<h2>${esc(b.name)}</h2><p>${esc(b.stage)} · style ${esc(b.style)} · arme ${esc(b.weapon)} · attributs ${esc(join(b.attributes))}</p><p>Compétences : ${esc(join(b.skills))}. Pictos : ${esc((b.pictos ?? []).map(pictoName).join(', '))}. Luminas : ${esc((b.luminas ?? []).map(pictoName).join(', '))}.</p>${ul(b.rotation)}`).join('') }); }
for (const w of weapons) { const it = items.find((i) => i.kind === 'weapon' && (i.name === w.name || i.nameFr === w.name)); if (!it) continue;
  details.push({ section: 'collections', path: `/collections/${it.id}`, h1: `${w.name}, arme de ${w.character}`, title: `${w.name} : stats, passifs et emplacement | ${G}`, description: `${w.name}, arme de ${w.character} dans ${G} : élément ${w.element}, ${w.scaling}, passifs et où l'obtenir.`.slice(0, 160), image: it.image,
  html: `<p>Élément : ${esc(w.element)}. Attributs : ${esc(w.scaling)}.</p><h2>Passifs</h2>${list((w.passives ?? []).map((x) => `Niveau ${x.level} : ${esc(x.effectFr)}`))}<h2>Comment l'obtenir</h2><p>${esc(w.howToGet)}</p>` }); }

for (const d of details) {
  const parent = seo.pages[d.section];
  const page = { path: d.path, title: d.title, description: d.description, h1: d.h1, intro: '' };
  let html = render('__detail', page)
    .replace(`<h1>${esc(d.h1)}</h1><p></p>`, `<h1>${esc(d.h1)}</h1>${d.image ? `<img src="${esc(d.image)}" alt="${esc(d.h1)}" width="640">` : ''}${d.html}<p><a href="${parent.path}">← ${esc(parent.h1)}</a></p>`)
    .replace('"name":"' + d.h1.replace(/"/g, '\\"') + '","item"', '"name":"' + d.h1.replace(/"/g, '\\"') + '","item"');
  if (d.image) html = html.replace(/(<meta property="og:image" content=")[^"]*"/, `$1${seo.site}${d.image}"`);
  const file = path.join(dist, d.path.slice(1) + '.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
pages.push(...details.map((d) => [d.path, { path: d.path }]));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([, p]) => `  <url><loc>${url(p)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${seo.site}/sitemap.xml\n`);
console.log(`Pages SEO : ${pages.length} pages (dont ${details.length} fiches), sitemap.xml et robots.txt écrits.`);
