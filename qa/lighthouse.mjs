// Lighthouse (mobile + desktop) on the routes flagged `lighthouse: true` in routes.mjs. One run each (noisy but cheap).
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import * as chromeLauncher from 'chrome-launcher';
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { BASE_URL, ROUTES, LIGHTHOUSE_FORMS } from './routes.mjs';

const OUT = process.env.QA_OUT || '/tmp/qa-out';
await fs.mkdir(OUT, { recursive: true });
const out = [];

const chrome = await chromeLauncher.launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});
try {
  for (const route of ROUTES.filter((r) => r.lighthouse)) {
    if (route.optional) {
      const r = await fetch(BASE_URL + route.path).catch(() => null);
      if (!r || r.status === 404) { out.push({ route: route.id, path: route.path, skipped: 'not built yet (404)' }); continue; }
    }
    for (const form of LIGHTHOUSE_FORMS) {
      const entry = { route: route.id, path: route.path, form };
      try {
        const flags = { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] };
        const res = await lighthouse(BASE_URL + route.path, flags, form === 'desktop' ? desktopConfig : undefined);
        const lhr = res.lhr;
        const cat = (k) => (lhr.categories[k]?.score == null ? null : Math.round(lhr.categories[k].score * 100));
        const num = (k) => lhr.audits[k]?.numericValue ?? null;
        Object.assign(entry, {
          performance: cat('performance'), accessibility: cat('accessibility'), bestPractices: cat('best-practices'), seo: cat('seo'),
          lcp: num('largest-contentful-paint'), cls: num('cumulative-layout-shift'), tbt: num('total-blocking-time'),
          fcp: num('first-contentful-paint'), si: num('speed-index'), bytes: num('total-byte-weight'),
          failing: Object.values(lhr.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable').slice(0, 12).map((a) => `${a.id} (${Math.round((a.score || 0) * 100)})`),
        });
      } catch (e) {
        entry.error = String(e).slice(0, 300);
      }
      out.push(entry);
      console.log(`lighthouse ${route.id} ${form}`, entry.performance ?? entry.error);
    }
  }
} finally {
  await chrome.kill();
}
await fs.writeFile(path.join(OUT, 'lighthouse.json'), JSON.stringify(out, null, 2));
