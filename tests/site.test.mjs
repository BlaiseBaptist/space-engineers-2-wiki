// Builds the template site into a temp dir and checks its pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = mkdtempSync(join(tmpdir(), 'space-engineers-2-site-'));
test.after(() => rmSync(OUT, { recursive: true, force: true }));
execFileSync(process.execPath, ['gen/gen.mjs'], { env: { ...process.env, OUT } });
const read = f => readFileSync(join(OUT, f), 'utf8');

test('every page links to the wikis page from its header and footer', () => {
  for (const f of ['index.html', 'wikis/index.html', '404.html']) {
    const html = read(f);
    assert.match(html, /<nav>.*<a class="wikis[^"]*" href="\/wikis\/">Wikis<\/a><\/nav>/s, f);
    assert.match(html, /<footer>.*href="\/wikis\/".*<\/footer>/s, f);
  }
});

test('the wikis page marks this wiki and links to the others', () => {
  const html = read('wikis/index.html');
  assert.match(html, /<li class="wiki here[^"]*"><b>Space\ Engineers\ 2 Wiki<\/b>/);
  assert.match(html, /href="https:\/\/mindustry\.tail2b35ba\.ts\.net\/"/);
  assert.match(html, /<a class="wikis cur"/);
});

test('assets and search index are written', () => {
  for (const f of ['assets/base.css', 'assets/style.css', 'assets/app.js', 'favicon.svg']) assert.ok(read(f).length > 0, f);
  assert.deepEqual(JSON.parse(read('search.json')).map(e => e.u), ['/wikis/']);
});
