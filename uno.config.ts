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
 * 551 icon classes that have no Tailwind equivalent:
 *
 *     i-ph:<icon>            514 usages  (@phosphor/icons, 194 unique)
 *     i-unqops:<icon>         20 usages  (custom ./icons/*.svg)
 *     i-svg-spinners:<icon>   12 usages  (loading spinners)
 *     i-si:<icon>              5 usages  (simple-icons brand marks)
 *
 * Output is imported exactly once in `app/root.tsx`:
 *     import 'virtual:uno.css';
 *
 * ⚠️  DO NOT re-add `presetUno()`. It would emit a parallel utility layer that
 *     fights Tailwind for specificity and doubles the CSS payload.
 *
 * MIGRATION PATH (optional, Phase 8)
 * ----------------------------------
 * shadcn/ui uses `lucide-react`. Long-term each `i-ph:*` should become a
 * `<SomeIcon />` component. `docs/REDESIGN/03-progress.md` tracks this.
 *
 * See also: docs/REDESIGN/01-decisions.md → ADR-002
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
    acc[collectionName][iconName] = async () => fs.readFile(iconPath, 'utf8');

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
