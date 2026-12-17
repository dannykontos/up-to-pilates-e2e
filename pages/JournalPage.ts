import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * The Journal "front page" (newspaper layout, `zz-*` global classes) and its
 * articles (`jb-*` layout since 11.12.2026). Tests key off those classes
 * rather than any particular article.
 */
export class JournalPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(path: string): Promise<void> {
    await this.goto(path);
  }

  /** One link per story headline on the front page (the lead story included). */
  get cardLinks() {
    return this.page.locator('.zz-head a');
  }

  /** The headline blocks those links sit in; their width shows the column layout. */
  get storyHeadlines() {
    return this.page.locator('.zz-head:has(a)');
  }

  get articleTitle() {
    return this.page.locator('h1.jb-title');
  }

  /** Orange punctuation inside the article H1, authored as <span>. */
  get articleTitlePunctuation() {
    return this.articleTitle.locator('span');
  }

  get articleLead() {
    return this.page.locator('.jb-lead');
  }

  get bylineLink() {
    return this.page.getByRole('link', { name: /^(By|De) Danny K\.$/ });
  }

  /** Astra's own title and "By ... / date" bar - must stay hidden behind the Elementor template. */
  get themeTitleArtifacts() {
    return this.page.locator('.entry-title, .entry-meta');
  }
}
