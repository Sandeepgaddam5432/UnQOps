/**
 * ============================================================================
 * UnQOps — ICON COLLECTION ONLY
 * ============================================================================
 *
 * READ THIS BEFORE CHANGING ANYTHING HERE
 * ---------------------------------------
 * Since the Tailwind v4 migration, UnoCSS is **no longer a utility framework**.
 * `presetUno()`, `shortcuts`, `rules` and `theme` were all removed — Tailwind
 * (app/styles/globals.css) is now the single source of utilities and tokens.
 *
 * What remains: `presetIcons` only. It exists purely because this codebase uses
 * 548 icon classes that have no Tailwind equivalent:
 *
 *     i-ph:<icon>            514 usages  (@iconify-json/ph)
 *     i-unqops:<icon>         25 usages  (custom ./icons/*.svg)
 *     i-svg-spinners:<icon>   12 usages  (@iconify-json/svg-spinners)
 *
 * Output is imported exactly once in `app/root.tsx`:
 *     import 'virtual:uno.css';
 *
 * ⚠️  DO NOT re-add `presetUno()`. It would emit a parallel utility layer that
 *     fights Tailwind for specificity and doubles the CSS payload.
 *
 * WHY THERE IS NO `si:` (simple-icons) COLLECTION
 * -----------------------------------------------
 * Build #2 warned `failed to load icon "si:vercel" / "si:supabase" /
 * "si:netlify"`: that prefix only resolved through Iconify's remote API (a
 * network dependency at build time). Those 5 usages were moved to the local
 * `./icons/*.svg` collection instead (`i-unqops:vercel|supabase|netlify`), so
 * icon generation is now fully hermetic — no CDN call, no 4.7 MB dev dependency.
 *
 * ⚠️  Do NOT load `@iconify-json/<pkg>/icons.json` into `collections` manually as a
 *     "fix" for resolution problems: parsing the 9 161-icon Phosphor set inside
 *     the config pushes the Vite build past the Node heap limit (OOM, exit 134).
 *     Copy the individual SVG you need into `./icons/` instead.
 *
 * See also: DESIGN_MIGRATION/01-decisions.md → ADR-002
 * ============================================================================
 */

import { globSync } from 'fast-glob';
import fs from 'node:fs/promises';
import { basename } from 'node:path';
import { defineConfig, presetIcons } from 'unocss';

const iconPaths = globSync('./icons/*.svg');

const collectionName = 'unqops';

const customIconCollection = iconPaths.reduce(
  (acc, iconPath) => {
    const [iconName] = basename(iconPath).split('.');

    acc[collectionName] ??= {};
    acc[collectionName][iconName] = () => fs.readFile(iconPath, 'utf8');

    return acc;
  },
  {} as Record<string, Record<string, () => Promise<string>>>,
);

export default defineConfig({
  /*
   * Icon class names are all literals in the source, so UnoCSS' scanner finds
   * them. The safelist is kept as a belt-and-braces measure for the few that are
   * assembled from `utils/constants.ts` data.
   */
  safelist: [...Object.keys(customIconCollection[collectionName] || {}).map((x) => `i-unqops:${x}`)],
  presets: [
    presetIcons({
      warn: true,
      collections: {
        ...customIconCollection,
      },
      unit: 'em',
      scale: 1,
    }),
  ],
});
