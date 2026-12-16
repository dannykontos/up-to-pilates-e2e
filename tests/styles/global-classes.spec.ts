import { test, expect } from '../../fixtures/pages.fixture';
import { criticalPages } from '../../test-data/urls';
import { unstyledGlobalClasses } from '../../utils/styles';

/**
 * Every V4 global class on a page must have CSS. A missing rule means the
 * page's class stylesheet was rebuilt from a draft (or a class was deleted)
 * while the live markup still uses it: the section loses its layout, colours
 * and fonts without any error. The query string skips the page cache, so the
 * check sees what a visitor gets right after the cache is cleared.
 */
test.describe('V4 global classes', () => {
  for (const { name, path } of criticalPages) {
    test(`every global class used on the page has CSS: ${name}`, async ({ page }) => {
      const response = await page.goto(`${path}?nocache=${Date.now()}`);
      expect(response!.status()).toBe(200);
      expect(await unstyledGlobalClasses(page)).toEqual([]);
    });
  }
});
