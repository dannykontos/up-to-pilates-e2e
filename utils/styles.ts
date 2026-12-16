import type { Page } from '@playwright/test';

/**
 * Classes Elementor adds by itself (wrappers, base styles, per-element local
 * styles). Everything else on an atomic (V4) element is a global class label.
 */
const FRAMEWORK_CLASS =
  /^(elementor($|-)|e-con$|e-atomic-element$|e-parent$|e-child$|e-lazyloaded$|e-[a-z-]+-base$|e-default-|e-[0-9a-f]{8}-[0-9a-f]{4}$)/;

/**
 * Global classes used on the page's V4 elements that no stylesheet defines,
 * at any breakpoint (some classes only style tablet or mobile).
 *
 * Elementor writes the CSS of a page's global classes into one file per page
 * (uploads/elementor/css/global-<id>-frontend-*.css). When that file is
 * regenerated from a staged draft instead of the live document, the live
 * markup keeps class names that the file no longer contains, and the page
 * renders unstyled (16.12.2026, homepage hero). This finds those names.
 */
export async function unstyledGlobalClasses(page: Page): Promise<string[]> {
  return page.evaluate((frameworkSource) => {
    const framework = new RegExp(frameworkSource);
    const used = new Set<string>();
    for (const el of Array.from(document.querySelectorAll('[data-interaction-id]'))) {
      for (const name of Array.from(el.classList)) if (!framework.test(name)) used.add(name);
    }

    const defined = new Set<string>();
    const collect = (rules: CSSRuleList) => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSStyleRule) {
          for (const match of rule.selectorText.matchAll(/\.([\w-]+)/g)) defined.add(match[1]);
        }
        if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules) collect((rule as CSSGroupingRule).cssRules);
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        collect(sheet.cssRules);
      } catch {
        // Cross-origin sheets (Google Fonts) cannot be read and define no site classes.
      }
    }
    return [...used].filter((name) => !defined.has(name)).sort();
  }, FRAMEWORK_CLASS.source);
}
