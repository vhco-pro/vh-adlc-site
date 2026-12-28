import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, watchPage } from './helpers';

test.describe('documentation', () => {
  test('the index lists the guides and opens a page by its link', async ({ page }) => {
    const watch = watchPage(page);
    await page.goto('/docs');
    await expect(page.getByRole('link', { name: /Your first feature/ }).first()).toBeVisible();
    await page.getByRole('link', { name: /Your first feature/ }).first().click();
    await expect(page).toHaveURL(/\/docs\/get-started\/first-feature$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Your first feature' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    watch.expectClean();
    const reloaded = watchPage(page);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Your first feature' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expectNoHorizontalOverflow(page);
    reloaded.expectClean();
  });

  test('links that leave the published guides point at the repository', async ({ page }) => {
    await page.goto('/docs/reference/cli');
    await expect(page.getByRole('heading', { level: 1, name: 'CLI reference' })).toBeVisible();
    const knowledge = page.getByRole('main').getByRole('link', { name: 'knowledge.md' }).first();
    await expect(knowledge).toHaveAttribute('href', 'https://github.com/michielvha/vh-adlc/blob/main/plugins/vh-adlc/knowledge.md');
  });

  test('unpublished maintainer material is not served as a page', async ({ request }) => {
    const index = await (await request.get('/docs-index.json')).text();
    expect(index).not.toContain('internal/');
    expect(index).not.toContain('specs/');
    expect(index).toContain('get-started/installation.md');
  });

  test('one sticky header transitions from the site to the article title', async ({ page }) => {
    await page.goto('/docs/get-started/installation');
    await expect(page.getByRole('heading', { level: 1, name: 'Install vh-adlc' })).toBeVisible();
    const header = page.getByRole('banner', { name: 'Documentation' });
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(header.getByRole('link', { name: 'Docs', exact: true })).toHaveCount(0);
    await expect(header.getByRole('link', { name: 'vh-adlc', exact: true })).toBeVisible();
    const headerBottom = await header.evaluate(element => element.getBoundingClientRect().bottom);
    const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    expect(await page.getByRole('main').evaluate(element => element.getBoundingClientRect().top)).toBe(headerBottom + 2 * rem);
    await page.evaluate(() => window.scrollTo(0, 800));
    await expect(header.getByText('Install vh-adlc', { exact: true })).toHaveCSS('opacity', '1');
    expect(await header.evaluate(element => element.getBoundingClientRect().top)).toBe(0);
  });

  test('the repository badge and contents controls move with the available space', async ({ page }) => {
    await page.goto('/docs/get-started/installation');
    await expect(page.getByRole('heading', { level: 1, name: 'Install vh-adlc' })).toBeVisible();
    const header = page.getByRole('banner', { name: 'Documentation' });
    const badgeName = 'michielvha/vh-adlc on GitHub';
    const menu = header.getByRole('button', { name: 'Navigation' });
    const contents = header.getByRole('button', { name: 'On this page' });
    if ((page.viewportSize()?.width ?? 0) >= 1220) {
      await expect(header.getByRole('link', { name: badgeName })).toContainText(/v\d+\.\d+\.\d+/);
      await expect(menu).toBeHidden();
      await expect(contents).toBeHidden();
      const outline = page.getByRole('complementary', { name: 'table of contents' });
      await outline.getByRole('button', { name: 'Collapse table of contents' }).click();
      await expect(outline).toBeHidden();
      await contents.click();
      await expect(outline).toBeVisible();
      await expect(contents).toBeHidden();
    } else {
      await expect(header.getByRole('link', { name: badgeName })).toBeHidden();
      await menu.click();
      const drawer = page.getByRole('dialog', { name: 'Documentation' });
      await expect(drawer.getByRole('link', { name: badgeName })).toBeVisible();
      await expect(drawer).toHaveCSS('backdrop-filter', 'blur(8px)');
      expect(await drawer.evaluate(element => getComputedStyle(element).backgroundColor)).toMatch(/color\(srgb .* \/ 0\.8\)/);
      await drawer.getByRole('button', { name: 'Close' }).click();
      await contents.click();
      await expect(page.getByRole('dialog', { name: 'On this page' })).toBeVisible();
    }
    await expectNoHorizontalOverflow(page);
  });

  test('the theme switch persists across a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/docs/get-started/installation');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByRole('switch', { name: 'Dark mode' }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await expect(page.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'false');
    await page.getByRole('link', { name: 'vh-adlc home' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});
