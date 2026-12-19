// Static site generator for the self-hosted Space Engineers 2 wiki.
// The wiki is a template for now: it has the shared layout, search, the Wikis page and hosting,
// and no game data yet (see README). Content pages go here once a data source exists.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WIKIS_NAV, wikisFooterLink, wikisBody } from './wikis.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.OUT ?? path.join(ROOT, 'build/site');
const SITE = "Space Engineers 2";
const asset = f => `/assets/${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'gen', f))).digest('hex').slice(0, 10)}`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Section links go here as the wiki gains content, e.g. ['/blocks/', 'Blocks'].
const NAV = [];
function page({ title, body, crumbs = [], desc = '', path: p = '' }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · ${SITE} Wiki</title><meta name="description" content="${esc(desc)}">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="${asset('base.css')}"><link rel="stylesheet" href="${asset('style.css')}"></head>
<body><header class="top"><a class="brand" href="/"><img src="/favicon.svg" alt="">${SITE.replace(/ /g, '&nbsp;')}&nbsp;Wiki</a>
<nav>${NAV.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}<a class="wikis${p === WIKIS_NAV[0] ? ' cur' : ''}" href="${WIKIS_NAV[0]}">${WIKIS_NAV[1]}</a></nav>
<div class="search"><input id="q" type="search" placeholder="Search…  ( / )" autocomplete="off" aria-label="Search"><div id="results"></div></div></header>
<main>${crumbs.length ? `<div class="crumbs">${crumbs.map(([h, l]) => h ? `<a href="${h}">${esc(l)}</a>` : `<span>${esc(l)}</span>`).join(' › ')}</div>` : ''}${body}</main>
<footer>${SITE} Wiki · built ${new Date().toISOString().slice(0, 10)} · not affiliated with Keen Software House · ${wikisFooterLink()}</footer>
<script src="${asset('app.js')}" defer></script></body></html>`;
}
function write(rel, text) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
}

fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
for (const f of ['base.css', 'style.css', 'app.js']) fs.copyFileSync(path.join(ROOT, 'gen', f), path.join(OUT, 'assets', f));
fs.copyFileSync(path.join(ROOT, 'assets/icon.svg'), path.join(OUT, 'favicon.svg'));
write('index.html', page({ title: 'Home', desc: `An ad-free ${SITE} reference, coming soon.`, body: `<section class="welcome"><h1>${SITE} Wiki</h1>
<span class="soon">Coming soon</span>
<p>An ad-free ${SITE} reference generated from the game's own data, like our other wikis. We're still waiting on that data, so there are no pages yet.</p>
<p><a href="/wikis/">Browse the other wikis</a> in the meantime.</p></section>` }));
write('wikis/index.html', page({ title: 'Wikis', desc: 'The other self-hosted game wikis.', crumbs: [['/', 'Home'], [null, 'Wikis']], body: wikisBody('space-engineers-2'), path: WIKIS_NAV[0] }));
write('404.html', page({ title: 'Not found', body: '<section class="notfound"><h1>Not found</h1><p>This wiki has no pages yet. Go <a href="/">home</a> or try <a href="/wikis/">another wiki</a>.</p></section>' }));
write('search.json', JSON.stringify([{ n: 'Other wikis', i: 'wikis sister', t: 'Page', u: '/wikis/', ic: '', h: 0 }]));
console.log(`site: template → ${OUT}`);
