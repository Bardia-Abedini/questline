import { expect, test, type Page } from '@playwright/test';

/**
 * Demo mode: `/?demo` opens Questline with example data in a separate database. Checks the
 * rich Today board, reload, reset, the AI mock, Persian, and that the player's own database
 * is exactly the same after a demo and exit. Runs at phone and desktop sizes.
 */

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `horizontal overflow on ${page.url()}`).toBeLessThanOrEqual(0);
}

/** Every row of every table of an IndexedDB database, sorted, as JSON. */
function dumpDatabase(page: Page, name: string): Promise<string> {
  return page.evaluate(
    (dbName) =>
      new Promise<string>((resolve, reject) => {
        const req = indexedDB.open(dbName);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const names = Array.from(db.objectStoreNames).sort();
          const tx = db.transaction(names, 'readonly');
          const out: Record<string, string[]> = {};
          for (const store of names) {
            const all = tx.objectStore(store).getAll();
            all.onsuccess = () => {
              out[store] = (all.result as unknown[]).map((r) => JSON.stringify(r)).sort();
            };
          }
          tx.oncomplete = () => {
            db.close();
            resolve(JSON.stringify(out));
          };
        };
      }),
    name,
  );
}

const bar = (page: Page) => page.getByTestId('demo-bar');

async function openDemo(page: Page, path = '/?demo') {
  await page.goto(path);
  await expect(bar(page)).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();
}

test('/?demo opens a rich demo; reloading stays in it', async ({ page }) => {
  const errors = trackErrors(page);
  await openDemo(page);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId('header-level')).toHaveText('Level 7');
  await expect(page.getByTestId('header-streak')).toContainText('12');
  const active = page.locator('section[aria-labelledby="active-quests"]');
  await expect(active.getByText('3 of 3')).toBeVisible();
  await expect(active.getByRole('link', { name: 'Write history essay' })).toBeVisible();
  await expect(active.getByRole('link', { name: 'Study for biology quiz' })).toBeVisible();
  await expect(active.getByRole('link', { name: 'Book dentist appointment' })).toBeVisible();
  await expect(active.getByRole('button', { name: /^Continue/ }).first()).toBeVisible();
  await expect(page.getByTestId('daily-quest')).toHaveCount(3);
  // The tour is offered, not forced; the overdue prompt waits for the tour.
  await expect(page.getByTestId('demo-tour-offer')).toBeVisible();
  await expect(page.getByTestId('tour-card')).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expectNoHorizontalScroll(page);

  await page.reload();
  await expect(bar(page)).toBeVisible();
  await expect(page.getByTestId('header-level')).toHaveText('Level 7');

  // Every main screen has something to show.
  await page.goto('/quests?tab=done');
  await expect(page.getByRole('listitem').filter({ hasText: 'Science fair poster' })).toBeVisible();
  await page.goto('/shop');
  await expect(page.getByTestId('reward-inventory')).toContainText('Movie night');
  await page.goto('/home?tab=achievements');
  await expect(page.getByTestId('achievements-summary')).toBeVisible();
  await page.goto('/stats');
  await expect(page.getByTestId('weekly-recap')).toBeVisible();
  await expect(bar(page)).toBeVisible();
  await expectNoHorizontalScroll(page);
  expect(errors).toEqual([]);
});

test('the demo bar works in focus mode, and /demo also opens the demo', async ({ page }) => {
  await openDemo(page, '/demo');
  await page
    .locator('section[aria-labelledby="active-quests"]')
    .getByRole('button', { name: /^Continue/ })
    .first()
    .click();
  await expect(page.getByTestId('focus-timer')).toBeVisible();
  await expect(bar(page)).toBeVisible();
  // The bar does not cover the main actions.
  const strip = (await bar(page).boundingBox())!;
  for (const name of ['Done', 'Pause', 'I got distracted']) {
    const b = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
    const apart =
      b.y + b.height <= strip.y ||
      strip.y + strip.height <= b.y ||
      b.x + b.width <= strip.x ||
      strip.x + strip.width <= b.x;
    expect(apart, `${name} is clear of the demo bar`).toBe(true);
  }
});

test('AI features work in the demo with example answers', async ({ page }) => {
  await openDemo(page);
  await page.goto('/quests/new');
  await page.getByLabel('Quest name').fill('Plan a picnic');
  await page.getByRole('button', { name: 'Break it down for me' }).click();
  await expect(page.getByText(/^Here is a plan/)).toBeVisible();
});

test('reset starts the demo over', async ({ page }) => {
  await openDemo(page);
  await page.getByRole('button', { name: 'Not now' }).click();
  await page.getByRole('button', { name: 'Quick capture' }).first().click();
  await page.getByLabel('What is on your mind?').fill('Something only in this demo');
  await page.getByRole('button', { name: 'Save to Inbox' }).click();
  await expect(page.getByText('Saved to your Inbox')).toBeVisible();
  await page.goto('/quests?tab=inbox');
  await expect(page.getByText('Something only in this demo')).toBeVisible();

  await bar(page).getByRole('button', { name: 'Reset demo' }).click();
  await page
    .getByRole('dialog', { name: 'Reset the demo?' })
    .getByRole('button', { name: 'Reset demo' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();
  await expect(bar(page)).toBeVisible();
  await page.goto('/quests?tab=inbox');
  await expect(page.getByText('Buy printer ink')).toBeVisible();
  await expect(page.getByText('Something only in this demo')).toHaveCount(0);
});

test("exit returns to the player's own data, exactly as it was", async ({ page }) => {
  const errors = trackErrors(page);
  // The player's own quest first.
  await page.goto('/quests/new');
  await page.getByLabel('Quest name').fill('My own quest');
  await page.getByRole('button', { name: 'Save quest' }).click();
  await expect(page).not.toHaveURL(/\/new/);
  await page.goto('/');
  await expect(page.getByTestId('header-level')).toHaveText('Level 1');
  await page.waitForTimeout(1500); // start-up bookkeeping (daily quests) settles
  const before = await dumpDatabase(page, 'questline');

  // Into the demo from Settings, change things there, and out again.
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Try the demo' }).click();
  await expect(bar(page)).toBeVisible();
  await expect(page.getByTestId('header-level')).toHaveText('Level 7');
  await page.goto('/quests');
  await expect(page.getByText('My own quest')).toHaveCount(0);
  await page.goto('/');
  await page
    .locator('section[aria-labelledby="active-quests"]')
    .getByRole('button', { name: /^Continue/ })
    .first()
    .click();
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(page.getByTestId('focus-rewards')).toBeVisible();
  await bar(page).getByRole('button', { name: 'Exit demo' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();
  await expect(bar(page)).toHaveCount(0);
  await expect(page.getByTestId('header-level')).toHaveText('Level 1');
  await page.waitForTimeout(1500);
  expect(await dumpDatabase(page, 'questline')).toBe(before);
  await page.goto('/quests');
  await expect(page.getByRole('link', { name: 'My own quest' })).toBeVisible();
  await expect(page.getByText('Write history essay')).toHaveCount(0);
  // Back in the real app the AI mock is off again (guest: no AI buttons).
  await page.goto('/quests/new');
  await expect(page.getByLabel('Quest name')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Break it down for me' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Persian demo: Persian example data, right to left, no sideways scroll', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('prefs-seeded')) return;
    sessionStorage.setItem('prefs-seeded', '1');
    localStorage.setItem('ql:prefs', JSON.stringify({ language: 'fa' }));
  });
  await page.goto('/?demo');
  await expect(page.getByTestId('demo-bar')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('link', { name: 'نوشتن انشای تاریخ' })).toBeVisible();
  await expect(bar(page)).toContainText('حالت نمایشی');
  await expectNoHorizontalScroll(page);
  for (const path of ['/quests', '/home', '/shop', '/stats', '/settings']) {
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    await expectNoHorizontalScroll(page);
  }
});
