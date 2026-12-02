// Single source of truth for what the QA harness visits. Derived from docs/redesign/INVENTORY.md §1 and §11.
// Later stages extend this file (new routes, interaction states) – keep ids stable so screenshots stay comparable.

export const BASE_URL = process.env.QA_BASE || 'http://127.0.0.1:8788';

export const VIEWPORTS = [
  { name: '375', width: 375, height: 812, mobile: true },
  { name: '768', width: 768, height: 1024, mobile: false },
  { name: '1440', width: 1440, height: 900, mobile: false },
];

/**
 * kind: 'page' (screenshot + axe + overflow) | 'api' (status only)
 * optional: skipped silently when the server answers 404 (route not built yet)
 * light: also capture a light-theme variant at 1440
 * lighthouse: run Lighthouse (mobile + desktop)
 * states: extra interaction captures { id, viewports:[names], run: async (page) => void }
 */
export const ROUTES = [
  {
    id: 'home',
    path: '/',
    kind: 'page',
    light: true,
    lighthouse: true,
    states: [
      {
        id: 'sidebar-open',
        viewports: ['1440'],
        // The history drawer reveals when the pointer reaches the left edge.
        run: async (page) => {
          await page.mouse.move(600, 400);
          await page.mouse.move(4, 400, { steps: 6 });
          await page.waitForTimeout(900);
        },
      },
    ],
  },
  { id: 'chat-missing', path: '/chat/qa-missing', kind: 'page' },
  { id: 'git', path: '/git', kind: 'page', light: true, lighthouse: true },
  { id: 'wc-preview', path: '/webcontainer/preview/qa-demo', kind: 'page' },
  { id: 'wc-connect', path: '/webcontainer/connect/qa-demo', kind: 'page' },
  { id: 'not-found', path: '/__qa-not-found', kind: 'page' },
  { id: 'welcome', path: '/welcome', kind: 'page', optional: true, light: true, lighthouse: true },
  { id: 'api-health', path: '/api/health', kind: 'api' },
];

export const LIGHTHOUSE_FORMS = ['mobile', 'desktop'];
