import { expect, test } from '@playwright/test';

const stories = [
  ['ui-button--primary', 'button-primary'],
  ['ui-button--secondary', 'button-secondary'],
  ['ui-button--disabled', 'button-disabled'],
  ['ui-button--saving', 'button-saving'],
  ['ui-field--default', 'field-default'],
  ['ui-field--error', 'field-error'],
  ['ui-field--disabled', 'field-disabled'],
  ['ui-emptystate--new-plan', 'empty-new-plan'],
  ['ui-emptystate--no-results', 'empty-no-results'],
  ['ui-progress--partial', 'progress-partial'],
  ['ui-progress--empty', 'progress-empty'],
  ['ui-progress--complete', 'progress-complete'],
] as const;

for (const [id, name] of stories) {
  test(name, async ({ page }) => {
    await page.goto(`/iframe.html?id=${id}&viewMode=story`);
    const component = page.locator('#storybook-root');
    await expect(component).not.toBeEmpty();
    await page.evaluate(() => document.fonts.ready);
    await expect(component).toHaveScreenshot(`${name}.png`);
  });
}
