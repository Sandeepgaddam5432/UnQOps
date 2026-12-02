// Builds summary.md (route×viewport table, pipeline vs baseline, bundle, axe, Lighthouse). Node std-lib only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = process.env.QA_OUT || '/tmp/qa-out';
const here = path.dirname(fileURLToPath(import.meta.url));
const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };
const meta = readJson(path.join(OUT, 'meta.json'), {});
const results = readJson(path.join(OUT, 'results.json'), []);
const lh = readJson(path.join(OUT, 'lighthouse.json'), []);
const base = readJson(path.join(here, 'baseline.json'), null);

const ok = (c) => (c === 0 ? '✅' : c == null ? '➖' : '❌');
const kb = (n) => (n == null ? '–' : `${(n / 1024).toFixed(1)} KB`);
const delta = (cur, b, lowerIsBetter = true) => {
  if (b == null || cur == null) return '';
  const d = cur - b;
  if (d === 0) return '= baseline';
  const worse = lowerIsBetter ? d > 0 : d < 0;
  return `${d > 0 ? '+' : ''}${d} ${worse ? '⚠️ regression' : '👍'}`;
};
const L = [];
const sha = meta.sha || '';
L.push(`# Redesign QA · \`${sha.slice(0, 7)}\``);
L.push('');
L.push(`- Tested commit: \`${sha}\` on \`${meta.ref}\``);
L.push(`- Run: ${process.env.GITHUB_SERVER_URL || 'https://github.com'}/${process.env.GITHUB_REPOSITORY || ''}/actions/runs/${meta.run}`);
L.push(`- Date: ${meta.date}`);
L.push(`- Baseline: ${base ? `\`${(base.sha || '').slice(0, 7)}\` (qa/baseline.json)` : '_not recorded yet – this run is a baseline candidate_'}`);
L.push('');
L.push('## Pipeline');
L.push('');
L.push('| Step | Result | Detail | Baseline Δ |');
L.push('| ---- | ------ | ------ | ---------- |');
L.push(`| install | ${ok(meta.install?.code)} | ${meta.install?.secs ?? '–'} s | |`);
L.push(`| typecheck (\`tsc\`) | ${meta.typecheck?.code == null ? '➖' : meta.tsc?.errors === 0 ? '✅' : '⚠️'} | ${meta.tsc?.errors ?? '–'} error(s)${meta.tsc?.sample?.length ? ': ' + meta.tsc.sample.slice(0, 2).map((s) => '`' + s + '`').join('; ') : ''} | ${delta(meta.tsc?.errors, base?.tsc?.errors)} |`);
L.push(`| lint (\`eslint app\`) | ${meta.eslint?.errors == null ? '➖' : meta.eslint.errors === 0 ? '✅' : '⚠️'} | ${meta.eslint?.errors ?? '–'} error(s), ${meta.eslint?.warnings ?? '–'} warning(s) in ${meta.eslint?.files ?? '–'} file(s) | ${delta(meta.eslint?.errors, base?.eslint?.errors)} |`);
L.push(`| tests (vitest) | ${meta.tests?.failed == null ? '➖' : meta.tests.failed === 0 ? '✅' : '⚠️'} | ${meta.tests?.passed ?? '–'}/${meta.tests?.total ?? '–'} passed${meta.tests?.failedNames?.length ? ' · failing: ' + meta.tests.failedNames.slice(0, 2).join('; ') : ''} | ${delta(meta.tests?.failed, base?.tests?.failed)} |`);
L.push(`| production build | ${ok(meta.build?.code)} | ${meta.build?.secs ?? '–'} s | ${base?.build ? (base.build.ok && meta.build?.code !== 0 ? '⚠️ regression' : '') : ''} |`);
L.push(`| serve (wrangler pages dev) + \`/api/health\` | ${ok(meta.serve?.code)} | | |`);
L.push(`| COOP/COEP on \`/\` | ${meta.qa?.coop === 'same-origin' && meta.qa?.coep === 'require-corp' ? '✅' : '❌'} | COOP \`${meta.qa?.coop}\`, COEP \`${meta.qa?.coep}\`, crossOriginIsolated=${meta.qa?.isolated} | |`);
L.push(`| Playwright tour | ${ok(meta.tour?.code)} | ${meta.tour?.secs ?? '–'} s, ${meta.qa?.pages ?? 0} page captures | |`);
L.push(`| Lighthouse | ${ok(meta.lighthouse?.code)} | ${meta.lighthouse?.secs ?? '–'} s | |`);
L.push('');
if (meta.bundle) {
  L.push('## Client bundle');
  L.push('');
  L.push(`JS: **${kb(meta.bundle.jsGz)} gz** (${kb(meta.bundle.jsRaw)} raw, ${meta.bundle.jsFiles} files) ${base?.bundle ? '· ' + delta(Math.round((meta.bundle.jsGz - base.bundle.jsGz) / 1024), 0) + ' KB vs baseline' : ''} · CSS: **${kb(meta.bundle.cssGz)} gz** · fonts: ${kb(meta.bundle.fontBytes)}`);
  L.push('');
  L.push('| Largest JS chunks | gz |');
  L.push('| ----------------- | -- |');
  for (const t of meta.bundle.top) L.push(`| \`${t.file}\` | ${kb(t.gz)} |`);
  L.push('');
}

L.push('## Route × viewport');
L.push('');
L.push('Axe column = critical/serious/moderate/minor violation rules. Overflow = horizontal scroll at that viewport.');
L.push('');
L.push('| Route | Theme/state | VP | HTTP | Console err | Failed req | Overflow | Axe c/s/m/m | Screenshot |');
L.push('| ----- | ----------- | -- | ---- | ----------- | ---------- | -------- | ----------- | ---------- |');
for (const r of results) {
  if (r.skipped) { L.push(`| \`${r.path}\` | – | – | – | – | – | – | – | _skipped: ${r.skipped}_ |`); continue; }
  if (r.kind === 'api') { L.push(`| \`${r.path}\` | api | – | ${r.status ?? r.error} | – | – | – | – | – |`); continue; }
  const c = r.axe?.counts || {};
  const err = (r.consoleErrors?.length || 0) + (r.pageErrors?.length || 0);
  const nav = r.finalUrl && r.finalUrl !== r.path ? ` → \`${r.finalUrl}\`` : '';
  L.push(`| \`${r.path}\`${nav} | ${[r.theme, r.state].filter(Boolean).join(' / ')} | ${r.viewport} | ${r.status ?? r.error} | ${err} | ${r.failedRequests?.length || 0} | ${r.overflow ? '❌' : '✅'} | ${c.critical || 0}/${c.serious || 0}/${c.moderate || 0}/${c.minor || 0} | ${r.shot ? `[img](${r.shot})` : '–'} |`);
}
L.push('');

// axe aggregate
const rules = new Map();
for (const r of results) for (const v of r.axe?.rules || []) {
  const k = v.id;
  const cur = rules.get(k) || { id: k, impact: v.impact, pages: 0, nodes: 0, help: v.help, sample: v.sample };
  cur.pages += 1; cur.nodes += v.nodes; rules.set(k, cur);
}
const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
if (rules.size) {
  L.push('## Axe violations (aggregated)');
  L.push('');
  L.push('| Rule | Impact | Captures | Nodes | Example |');
  L.push('| ---- | ------ | -------- | ----- | ------- |');
  for (const v of [...rules.values()].sort((a, b) => (order[a.impact] ?? 9) - (order[b.impact] ?? 9) || b.pages - a.pages)) L.push(`| \`${v.id}\` – ${v.help} | ${v.impact} | ${v.pages} | ${v.nodes} | \`${(v.sample || '').slice(0, 70)}\` |`);
  L.push('');
}

// console + network
const groups = (key) => {
  const m = new Map();
  for (const r of results) for (const t of r[key] || []) { const k = t.slice(0, 200); const e = m.get(k) || { t: k, routes: new Set() }; e.routes.add(r.route); m.set(k, e); }
  return [...m.values()].slice(0, 15);
};
for (const [title, key] of [['Console / page errors', 'consoleErrors'], ['Page errors (uncaught)', 'pageErrors'], ['Failed requests', 'failedRequests'], ['HTTP ≥ 400 responses', 'badResponses']]) {
  const g = groups(key);
  if (!g.length) continue;
  L.push(`## ${title}`);
  L.push('');
  for (const e of g) L.push(`- \`${e.t.replace(/`/g, "'")}\` — ${[...e.routes].join(', ')}`);
  L.push('');
}

L.push('## Lighthouse');
L.push('');
if (!lh.length) L.push('_No Lighthouse data._');
else {
  L.push('| Route | Form | Perf | A11y | BP | SEO | LCP | CLS | TBT | FCP | Payload |');
  L.push('| ----- | ---- | ---- | ---- | -- | --- | --- | --- | --- | --- | ------- |');
  for (const e of lh) {
    if (e.skipped) { L.push(`| \`${e.path}\` | – | _skipped: ${e.skipped}_ | | | | | | | | |`); continue; }
    if (e.error) { L.push(`| \`${e.path}\` | ${e.form} | error: ${e.error.slice(0, 60)} | | | | | | | | |`); continue; }
    L.push(`| \`${e.path}\` | ${e.form} | ${e.performance} | ${e.accessibility} | ${e.bestPractices} | ${e.seo} | ${(e.lcp / 1000).toFixed(2)} s | ${e.cls?.toFixed(3)} | ${Math.round(e.tbt)} ms | ${(e.fcp / 1000).toFixed(2)} s | ${kb(e.bytes)} |`);
  }
  L.push('');
  for (const e of lh.filter((x) => x.failing?.length)) L.push(`- \`${e.path}\` ${e.form} audits < 90: ${e.failing.join(', ')}`);
}
L.push('');
L.push('## Screenshots');
L.push('');
L.push('All files are in `shots/` (webp, ≤ 1000 px wide). Naming: `<route>__<viewport>[__light][__<state>].webp`.');
fs.writeFileSync(path.join(OUT, 'summary.md'), L.join('\n') + '\n');
console.log('summary.md written');
