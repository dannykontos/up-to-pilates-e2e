import { test, expect } from '../../fixtures/pages.fixture';
import { routes } from '../../test-data/urls';

/**
 * The cinematic homepage hero: a muted looping video behind the title, with
 * one rotating word under "Antrenează" / "Train". The words once all showed
 * at the same time, stacked on top of each other, because Elementor spaces
 * interaction keyframes evenly and ignores their % stops.
 */
const heroes = [
  {
    name: 'RO',
    path: routes.ro.home,
    words: ['forța.', 'controlul.', 'mobilitatea.', 'echilibrul.', 'postura.'],
    buttons: [routes.ro.booking, routes.ro.pricing],
  },
  {
    name: 'EN',
    path: routes.en.home,
    words: ['strength.', 'control.', 'mobility.', 'balance.', 'posture.'],
    buttons: [routes.en.booking, routes.en.packages],
  },
];

/** The video cuts every 4.18 s; sampling a bit longer than two cuts must show a new word. */
const SAMPLE_MS = 9_500;
const SAMPLE_EVERY_MS = 250;

for (const hero of heroes) {
  test.describe(`Homepage hero (${hero.name})`, () => {
    test.beforeEach(async ({ homePage }) => {
      await homePage.goto(hero.path);
    });

    test('background video autoplays muted, inline and in a loop', async ({ homePage }) => {
      const video = homePage.heroVideo;
      await expect(video).toHaveCount(1);
      // iOS only autoplays a video that is muted and inline.
      for (const attribute of ['autoplay', 'muted', 'playsinline', 'loop']) {
        await expect(video, `video has the ${attribute} attribute`).toHaveAttribute(attribute, /.*/);
      }
      await expect(video).toHaveAttribute('poster', /\.(jpe?g|webp)$/);
      await expect(video.locator('source')).toHaveAttribute('src', /\.mp4/);
    });

    test('rotating words: the right five, one at a time, and they change', async ({ page, homePage }) => {
      test.slow();
      await expect(homePage.heroWords).toHaveText(hero.words);

      const seen = new Set<string>();
      let mostAtOnce = 0;
      for (let t = 0; t < SAMPLE_MS; t += SAMPLE_EVERY_MS) {
        const visible = await homePage.visibleHeroWords();
        mostAtOnce = Math.max(mostAtOnce, visible.length);
        visible.forEach((word) => seen.add(word));
        await page.waitForTimeout(SAMPLE_EVERY_MS);
      }

      expect(mostAtOnce, 'words visible at the same time').toBeLessThanOrEqual(1);
      expect([...seen].length, `words shown in ${SAMPLE_MS / 1000}s: ${[...seen].join(', ')}`).toBeGreaterThanOrEqual(2);
    });

    test('a tap on the video reaches it, and both buttons stay clickable', async ({ homePage }) => {
      // With autoplay blocked (iPhone Low Power Mode) the phone shows its own
      // play button on the video; the veil and the text block must let that tap through.
      expect(await homePage.elementHitAtCentreOf(homePage.heroVideo)).toBe('target');

      await expect(homePage.heroButtons).toHaveCount(2);
      for (const [i, path] of hero.buttons.entries()) {
        const button = homePage.heroButtons.nth(i);
        await expect(button).toHaveAttribute('href', new RegExp(`${path}$`));
        expect(await homePage.elementHitAtCentreOf(button), `button ${i + 1} is not covered`).toBe('target');
      }
    });
  });
}
