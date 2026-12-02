// Parses logs/status written by ci/step.sh into meta.json (+ baseline-candidate.json). Node std-lib only.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const OUT = process.env.QA_OUT || '/tmp/qa-out';
const read = (p, d = '') => { try { return fs.readFileSync(p, 'utf8'); } catch { return d; } };
const code = (n) => { const v = read(path.join(OUT, 'status', `${n}.code`)).trim(); return v === '' ? null : Number(v); };
const secs = (n) => { const v = read(path.join(OUT, 'status', `${n}.secs`)).trim(); return v === '' ? null : Number(v); };
const meta = { sha: process.env.GITHUB_SHA || '', ref: process.env.GITHUB_REF_NAME || '', run: process.env.GITHUB_RUN_ID || '', date: new Date().toISOString() };

for (const n of ['install', 'typecheck', 'eslint', 'test', 'build', 'serve', 'qa-install', 'tour', 'lighthouse']) meta[n] = { code: code(n), secs: secs(n) };

// typecheck
const tsc = read(path.join(OUT, 'logs', 'typecheck.log'));
const tscErrors = [...tsc.matchAll(/^(.*?)\((\d+),(\d+)\): error (TS\d+): (.*)$/gm)].map((m) => `${m[1]}:${m[2]} ${m[4]} ${m[5].slice(0, 100)}`);
const tscAlt = (tsc.match(/error TS\d+/g) || []).length;
meta.tsc = { errors: Math.max(tscErrors.length, tscAlt), sample: tscErrors.slice(0, 8) };

// eslint
try {
  const j = JSON.parse(read(path.join(OUT, 'eslint.json'), ''));
  const bad = j.filter((f) => f.errorCount || f.warningCount);
  meta.eslint = { errors: j.reduce((a, f) => a + f.errorCount, 0), warnings: j.reduce((a, f) => a + f.warningCount, 0), files: bad.length, sample: bad.slice(0, 8).map((f) => `${f.filePath.split('/app/')[1] || f.filePath}: ${f.errorCount}e/${f.warningCount}w`) };
} catch { meta.eslint = { errors: null, warnings: null, files: null, sample: [] }; }

// vitest
try {
  const j = JSON.parse(read(path.join(OUT, 'vitest.json')));
  const failed = j.testResults.flatMap((s) => s.assertionResults.filter((a) => a.status === 'failed').map((a) => `${path.basename(s.name)} › ${a.fullName}`.slice(0, 140)));
  meta.tests = { total: j.numTotalTests, passed: j.numPassedTests, failed: j.numFailedTests, failedNames: failed.slice(0, 8) };
} catch { meta.tests = { total: null, passed: null, failed: null, failedNames: [] }; }

// bundle
const assets = path.join(process.cwd(), 'build', 'client', 'assets');
try {
  const files = fs.readdirSync(assets).map((f) => ({ f, buf: fs.readFileSync(path.join(assets, f)) }));
  const sum = (ext) => files.filter((x) => x.f.endsWith(ext)).reduce((a, x) => ({ raw: a.raw + x.buf.length, gz: a.gz + zlib.gzipSync(x.buf).length }), { raw: 0, gz: 0 });
  const js = sum('.js');
  const css = sum('.css');
  const fonts = files.filter((x) => /\.(woff2?|ttf|otf)$/.test(x.f)).reduce((a, x) => a + x.buf.length, 0);
  const top = files.filter((x) => x.f.endsWith('.js')).map((x) => ({ file: x.f, gz: zlib.gzipSync(x.buf).length })).sort((a, b) => b.gz - a.gz).slice(0, 6);
  meta.bundle = { jsRaw: js.raw, jsGz: js.gz, cssRaw: css.raw, cssGz: css.gz, fontBytes: fonts, jsFiles: files.filter((x) => x.f.endsWith('.js')).length, top };
} catch { meta.bundle = null; }

// isolation + results aggregates
try {
  const res = JSON.parse(read(path.join(OUT, 'results.json'), '[]'));
  const pages = res.filter((r) => r.shot);
  const agg = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  for (const r of pages) for (const k of Object.keys(agg)) agg[k] += r.axe?.counts?.[k] || 0;
  meta.qa = {
    pages: pages.length,
    axe: agg,
    consoleErrors: pages.reduce((a, r) => a + (r.consoleErrors?.length || 0) + (r.pageErrors?.length || 0), 0),
    failedRequests: pages.reduce((a, r) => a + (r.failedRequests?.length || 0), 0),
    overflowPages: pages.filter((r) => r.overflow).length,
    isolated: res.filter((r) => r.route === 'home').every((r) => r.crossOriginIsolated === true),
    coop: res.find((r) => r.route === 'home')?.headers?.coop ?? null,
    coep: res.find((r) => r.route === 'home')?.headers?.coep ?? null,
  };
} catch { meta.qa = null; }

fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 2));
const cand = {
  sha: meta.sha,
  date: meta.date,
  tsc: { errors: meta.tsc.errors },
  eslint: { errors: meta.eslint.errors, warnings: meta.eslint.warnings },
  tests: { total: meta.tests.total, passed: meta.tests.passed, failed: meta.tests.failed },
  build: { ok: meta.build.code === 0 },
  bundle: meta.bundle ? { jsGz: meta.bundle.jsGz, cssGz: meta.bundle.cssGz } : null,
  qa: meta.qa,
};
fs.writeFileSync(path.join(OUT, 'baseline-candidate.json'), JSON.stringify(cand, null, 2));
console.log('meta written');
