import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * The guided tour: start to finish through every step in the demo (with the overdue prompt
 * and focus mode on the way), keyboard and Persian, and in the normal app without changing
 * anything. Runs at phone and desktop sizes.
 */

const TOTAL = 30;

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

const card = (page: Page) => page.getByTestId('tour-card');

async function startFromOffer(page: Page) {
  await page.goto('/?demo');
  await page.getByTestId('demo-tour-offer').getByRole('button', { name: 'Start tour' }).click();
  await expect(card(page)).toBeVisible();
  await expect(card(page)).toContainText(`1 of ${TOTAL}`);
}

/** Counts the quests and sessions in a database, read-only. */
function counts(page: Page, name: string) {
  return page.evaluate(
    (dbName) =>
      new Promise<Record<string, number>>((resolve) => {
        const req = indexedDB.open(dbName);
        req.onsuccess = () => {
          const db = req.result;
          const stores = ['quests', 'focus_sessions', 'ledger_events'];
          const tx = db.transaction(stores, 'readonly');
          const out: Record<string, number> = {};
          for (const s of stores) {
            const c = tx.objectStore(s).count();
            c.onsuccess = () => (out[s] = c.result);
          }
          tx.oncomplete = () => {
            db.close();
            resolve(out);
          };
        };
      }),
    name,
  );
}

test('the demo tour runs through every step', async ({ page }) => {
  test.slow();
  const errors = trackErrors(page);
  await startFromOffer(page);
  // The demo bar steps aside while the tour runs.
  await expect(page.getByTestId('demo-bar')).toHaveCount(0);

  const seen: string[] = [];
  const highlighted: string[] = [];
  for (let n = 1; n <= TOTAL; n++) {
    await expect(card(page)).toContainText(`${n} of ${TOTAL}`);
    const id = (await card(page).getAttribute('data-step'))!;
    seen.push(id);
    if (id !== 'intro' && id !== 'end') {
      // Each step finds its real element in the demo.
      await expect(page.getByTestId('tour-spotlight'), `spotlight on ${id}`).toBeVisible({
        timeout: 8000,
      });
      highlighted.push(id);
    }
    if (id === 'overdue') {
      await expect(page.getByRole('dialog', { name: 'Can this still be done?' })).toBeVisible();
    }
    if (id === 'focus_done') {
      // The presenter presses Done; the reward shows and the highlight follows it.
      await page.getByRole('button', { name: 'Done', exact: true }).click();
      await expect(page.getByTestId('focus-rewards')).toBeVisible();
    }
    if (id === 'backlog') {
      // Skipped without answering, the prompt closes as if dismissed.
      await expect(page.getByRole('dialog', { name: 'Can this still be done?' })).toHaveCount(0);
    }
    await card(page)
      .getByRole('button', { name: n === TOTAL ? 'Finish' : 'Next' })
      .click();
  }
  await expect(card(page)).toHaveCount(0);
  await expect(page.getByTestId('demo-bar')).toBeVisible();
  expect(new Set(seen).size).toBe(TOTAL);
  expect(highlighted).toHaveLength(TOTAL - 2);
  expect(errors).toEqual([]);
});

test('keyboard: arrows move, Escape ends; the card passes axe', async ({ page }) => {
  await startFromOffer(page);
  await expect(card(page).getByRole('button', { name: 'Next' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(card(page)).toContainText(`2 of ${TOTAL}`);
  await page.keyboard.press('ArrowRight');
  await expect(card(page)).toContainText(`3 of ${TOTAL}`);
  await page.keyboard.press('ArrowLeft');
  await expect(card(page)).toContainText(`2 of ${TOTAL}`);
  await expect(page.getByTestId('tour-spotlight')).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .include('[data-testid="tour-card"]')
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(card(page)).toHaveCount(0);
  // Started again from the demo bar.
  await page.getByTestId('demo-bar').getByRole('button', { name: 'Start tour' }).click();
  await expect(card(page)).toContainText(`1 of ${TOTAL}`);
  await card(page).getByRole('button', { name: 'End tour' }).click();
  await expect(card(page)).toHaveCount(0);
});

test('Persian tour: right to left, the left arrow goes forward', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('prefs-seeded')) return;
    sessionStorage.setItem('prefs-seeded', '1');
    localStorage.setItem('ql:prefs', JSON.stringify({ language: 'fa' }));
  });
  await page.goto('/?demo');
  await page.getByTestId('demo-tour-offer').getByRole('button', { name: 'شروع راهنما' }).click();
  await expect(card(page)).toContainText('این کوئست‌لاین است');
  await page.keyboard.press('ArrowLeft');
  await expect(card(page)).toContainText('ماموریت‌های فعال');
  await expect(page.getByTestId('tour-spotlight')).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.keyboard.press('ArrowRight');
  await expect(card(page)).toContainText('این کوئست‌لاین است');
});

test('in the normal app the tour runs from Settings and changes nothing', async ({ page }) => {
  test.slow();
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();
  await page.waitForTimeout(1000);
  const before = await counts(page, 'questline');
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Take the tour' }).click();
  await expect(card(page)).toContainText(`1 of ${TOTAL}`);
  for (let n = 1; n < TOTAL; n++) {
    await expect(card(page)).toContainText(`${n} of ${TOTAL}`);
    await card(page).getByRole('button', { name: 'Next' }).click();
  }
  await expect(card(page)).toContainText("That's the tour");
  await card(page).getByRole('button', { name: 'Finish' }).click();
  await expect(card(page)).toHaveCount(0);
  await expect(page).not.toHaveURL(/\/focus/);
  expect(await counts(page, 'questline')).toEqual(before);
  expect(errors).toEqual([]);
});
