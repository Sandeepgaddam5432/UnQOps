// Visits every INVENTORY route × viewport and records: HTTP status, console errors, failed requests,
// horizontal overflow, axe violations (by impact), COOP/COEP + crossOriginIsolated, and a webp screenshot (≤ 1000 px wide).
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { BASE_URL, ROUTES, VIEWPORTS } from './routes.mjs';

const OUT = process.env.QA_OUT || '/tmp/qa-out';
const SHOTS = path.join(OUT, 'shots');
const SETTLE_MS = Number(process.env.QA_SETTLE_MS || 1800);
await fs.mkdir(SHOTS, { recursive: true });

const results = [];
const cap = (arr, n = 25) => arr.slice(0, n);

async function saveShot(page, name) {
  const png = await page.screenshot({ type: 'png', fullPage: false });
  const file = `${name}.webp`;
  await sharp(png).resize({ width: 1000, withoutEnlargement: true }).webp({ quality: 68 }).toFile(path.join(SHOTS, file));
  return `shots/${file}`;
}

async function overflowInfo(page) {
  return page.evaluate(() => {
    const de = document.documentElement;
    const w = de.clientWidth;
    const sw = Math.max(de.scrollWidth, document.body ? document.body.scrollWidth : 0);
    const offenders = [];
    if (sw > w + 1) {
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > w + 1 && getComputedStyle(el).position !== 'fixed') {
          offenders.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''} (right=${Math.round(r.right)})`);
          if (offenders.length >= 5) break;
        }
      }
    }
    return { overflow: sw > w + 1, scrollWidth: sw, clientWidth: w, offenders };
  });
}

async function axeInfo(page) {
  try {
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    const counts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    const rules = [];
    for (const v of res.violations) {
      counts[v.impact || 'minor'] = (counts[v.impact || 'minor'] || 0) + 1;
      rules.push({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, sample: v.nodes[0]?.target?.join(' ') });
    }
    return { counts, rules };
  } catch (e) {
    return { error: String(e).slice(0, 200), counts: {}, rules: [] };
  }
}

async function visit(browser, route, vp, theme, state) {
  const entry = { route: route.id, path: route.path, viewport: vp.name, theme, state: state?.id || null };
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    colorScheme: theme,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
    reducedMotion: 'no-preference',
  });
  await context.addInitScript((t) => {
    try { localStorage.setItem('bolt_theme', t); } catch {}
  }, theme);
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failed = [];
  const bad = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`${m.text().slice(0, 220)} @ ${m.location().url?.slice(0, 120) || ''}`); });
  page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 260)));
  page.on('requestfailed', (r) => failed.push(`${r.failure()?.errorText || 'failed'} ${r.url().slice(0, 160)}`));
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url().slice(0, 160)}`); });
  try {
    const resp = await page.goto(BASE_URL + route.path, { waitUntil: 'load', timeout: 45000 });
    entry.status = resp ? resp.status() : null;
    const h = resp ? resp.headers() : {};
    entry.headers = { coop: h['cross-origin-opener-policy'] || null, coep: h['cross-origin-embedder-policy'] || null, contentType: h['content-type'] || null };
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(SETTLE_MS);
    entry.finalUrl = page.url().replace(BASE_URL, '') || '/';
    entry.crossOriginIsolated = await page.evaluate(() => self.crossOriginIsolated).catch(() => null);
    if (state) await state.run(page).catch((e) => { entry.stateError = String(e).slice(0, 160); });
    entry.title = await page.title().catch(() => '');
    entry.lang = await page.evaluate(() => document.documentElement.lang || '').catch(() => '');
    entry.landmarks = await page.evaluate(() => ({
      main: document.querySelectorAll('main,[role=main]').length,
      nav: document.querySelectorAll('nav,[role=navigation]').length,
      header: document.querySelectorAll('header,[role=banner]').length,
      h1: document.querySelectorAll('h1').length,
      skipLink: !!document.querySelector('a[href^="#"][class*="skip" i], a[href="#main"], a[href="#main-content"]'),
    })).catch(() => null);
    Object.assign(entry, await overflowInfo(page));
    entry.axe = await axeInfo(page);
    const name = [route.id, vp.name, theme === 'light' ? 'light' : null, state?.id].filter(Boolean).join('__');
    entry.shot = await saveShot(page, name);
  } catch (e) {
    entry.error = String(e).slice(0, 300);
  }
  entry.consoleErrors = cap([...new Set(consoleErrors)]);
  entry.pageErrors = cap([...new Set(pageErrors)]);
  entry.failedRequests = cap([...new Set(failed)]);
  entry.badResponses = cap([...new Set(bad)]);
  await context.close();
  return entry;
}

async function apiRoute(browser, route) {
  const context = await browser.newContext();
  const entry = { route: route.id, path: route.path, viewport: '-', theme: '-', kind: 'api' };
  try {
    const r = await context.request.get(BASE_URL + route.path);
    entry.status = r.status();
    entry.body = (await r.text()).slice(0, 120);
  } catch (e) {
    entry.error = String(e).slice(0, 200);
  }
  await context.close();
  return entry;
}

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
try {
  for (const route of ROUTES) {
    if (route.kind === 'api') { results.push(await apiRoute(browser, route)); continue; }
    if (route.optional) {
      const probe = await (await browser.newContext()).request.get(BASE_URL + route.path).catch(() => null);
      if (!probe || probe.status() === 404) { results.push({ route: route.id, path: route.path, viewport: '-', theme: '-', skipped: 'not built yet (404)' }); continue; }
    }
    for (const vp of VIEWPORTS) {
      results.push(await visit(browser, route, vp, 'dark'));
      if (route.light && vp.name === '1440') results.push(await visit(browser, route, vp, 'light'));
      for (const st of route.states || []) if (st.viewports.includes(vp.name)) results.push(await visit(browser, route, vp, 'dark', st));
      console.log(`done ${route.id} @ ${vp.name}`);
    }
  }
} finally {
  await browser.close();
}
await fs.writeFile(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
console.log(`wrote ${results.length} entries`);
