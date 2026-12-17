import { test, expect } from '../../fixtures/pages.fixture';
import { routes } from '../../test-data/urls';

/**
 * On a phone with autoplay blocked (iPhone Low Power Mode) the video shows
 * the system play button. The dark veil and the text block lie on top of
 * the video, and once swallowed that tap, so the clip never started.
 */
for (const { name, path } of [
  { name: 'RO', path: routes.ro.home },
  { name: 'EN', path: routes.en.home },
]) {
  test(`hero video takes a tap and the buttons stay usable: Home (${name})`, async ({ homePage }) => {
    await homePage.goto(path);

    expect(await homePage.elementHitAtCentreOf(homePage.heroVideo), 'element on top of the video').toBe('target');

    await expect(homePage.heroButtons).toHaveCount(2);
    for (const button of await homePage.heroButtons.all()) {
      await expect(button).toBeVisible();
      expect(await homePage.elementHitAtCentreOf(button), 'element on top of the button').toBe('target');
    }
  });
}
