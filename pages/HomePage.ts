import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.goto('/');
  }

  get heading() {
    return this.page.getByRole('heading', { level: 1 });
  }

  /** The full-screen background video of the cinematic hero. */
  get heroVideo(): Locator {
    return this.page.locator('.hm2-hero video');
  }

  /** The rotating words under the title ("forța.", "controlul." ...). */
  get heroWords(): Locator {
    return this.page.locator('.hm2-hero .hm2-word');
  }

  /** The two outline buttons in the hero (book, prices). */
  get heroButtons(): Locator {
    return this.page.locator('.hm2-hero a.hm2-btn');
  }

  /** Texts of the rotating words that are visible right now (opacity above one half). */
  async visibleHeroWords(): Promise<string[]> {
    return this.heroWords.evaluateAll((words) =>
      words
        .filter((w) => Number(getComputedStyle(w).opacity) > 0.5)
        .map((w) => (w.textContent ?? '').trim()),
    );
  }

  /**
   * What a tap at the centre of the element (its part on screen) would hit:
   * 'target' when it reaches the element itself, otherwise the covering
   * element, so a test can tell whether an overlay sits on top of it.
   */
  async elementHitAtCentreOf(target: Locator): Promise<string> {
    return target.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const top = Math.max(r.top, 0);
      const bottom = Math.min(r.bottom, window.innerHeight);
      const hit = document.elementFromPoint(r.left + r.width / 2, top + (bottom - top) / 2);
      if (!hit) return 'nothing';
      if (hit === el || el.contains(hit)) return 'target';
      return `${hit.tagName.toLowerCase()}.${Array.from(hit.classList).join('.')}`;
    });
  }
}
