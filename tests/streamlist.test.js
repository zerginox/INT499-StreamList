import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { scopeActivity, storageKey } from '../src/activity.js';

scopeActivity('fixture');
let server, browser, origin;
before(async () => {
  server = await createServer({ logLevel: 'error', server: { host: '127.0.0.1', port: 0 } });
  await server.listen();
  origin = server.resolvedUrls.local[0];
  if (process.env.CHROME_PATH) {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  } else {
    for (const channel of ['chrome', 'msedge', undefined]) {
      try { browser = await chromium.launch({ channel }); break; }
      catch (error) { if (!channel) throw error; }
    }
  }
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function openApp(t, options = {}) {
  const context = await browser.newContext(options);
  t.after(() => context.close());
  // Isolate each case and avoid real TMDB / product requests.
  await context.route('**/*', route => route.request().url().startsWith(origin)
    ? route.continue() : route.abort());
  await context.route('**/api/session', route => route.fulfill({json:{user:'fixture',until:Date.now()+3600000}}));
  const errors = [];
  context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
  t.after(() => assert.deepEqual(errors, []));
  return context;
}
async function tab(context, path = '') {
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  await page.goto(origin + path);
  await page.locator('main h1').waitFor();
  return page;
}
const button = (page, name) => page.getByRole('button', { name, exact: true });
const title = page => page.locator('.item-title');
const editor = page => page.getByLabel('Edit title', { exact: true });
const message = page => page.locator('#form-message').innerText();
async function add(page, text) {
  await page.locator('#movie-title').fill(text);
  await button(page, 'Add title').click();
}

test('Deleting the only title clears its add confirmation', async t => {
  const page = await tab(await openApp(t));
  await add(page, 'Dune');
  assert.match(await message(page), /Added.*Dune/);
  await button(page, 'Delete Dune').click();
  await page.locator('.empty-list').waitFor();
  assert.equal(await message(page), '');
  await button(page, 'Undo deletion').click();
  assert.equal(await title(page).innerText(), 'Dune');
  assert.equal(await message(page), '');
});

test('An older draft cannot replace a rename already received from another tab', async t => {
  const context = await openApp(t);
  const first = await tab(context);
  await add(first, 'Dune');
  const second = await tab(context);
  await button(first, 'Edit Dune').click();
  await editor(first).fill('Dune (1984)');
  await button(second, 'Edit Dune').click();
  await editor(second).fill('Dune (2021)');
  await button(second, 'Save').click();
  await title(second).waitFor();
  // A second row gives a visible signal that the first tab received the new list.
  await add(second, 'Arrival');
  await button(first, 'Edit Arrival').waitFor();
  assert.equal(await editor(first).inputValue(), 'Dune (1984)');
  assert.equal(await button(first, 'Save').isDisabled(), true);
  assert.match(await first.getByRole('alert').innerText(), /Dune \(2021\)/);
  await editor(first).press('Enter');
  await button(first, 'Cancel').click();
  assert.equal(await title(first).first().innerText(), 'Dune (2021)');
  await first.reload();
  assert.equal(await title(first).first().innerText(), 'Dune (2021)');
});

test('Clearing browser storage in another tab cannot bring back old titles', async t => {
  const context = await openApp(t);
  const first = await tab(context);
  await add(first, 'Dune');
  const second = await tab(context);
  await title(second).waitFor();
  await first.evaluate(() => sessionStorage.setItem('eztechmovie.watchlist.v1',
    JSON.stringify([{ id: 'old', title: 'Legacy movie', watched: false }])));
  await second.evaluate(() => localStorage.clear());
  await first.locator('.empty-list').waitFor({ timeout: 2500 });
  assert.equal(await first.evaluate(key => localStorage.getItem(key), storageKey), null);
  await first.reload();
  await first.locator('.empty-list').waitFor();
  await add(first, 'Arrival');
  await first.reload();
  await title(first).first().waitFor();
  assert.deepEqual(await title(first).allTextContents(), ['Arrival']);
});

test('A change to a different row leaves a draft usable', async t => {
  const context = await openApp(t);
  const first = await tab(context);
  await add(first, 'Dune');
  const second = await tab(context);
  await button(first, 'Edit Dune').click();
  await editor(first).fill('  Dune (1984)  ');
  await add(second, 'Arrival');
  await button(first, 'Edit Arrival').waitFor();
  await button(first, 'Save').click();
  await button(second, 'Edit Dune (1984)').waitFor();
  assert.deepEqual(await title(second).allTextContents(), ['Dune (1984)', 'Arrival']);
});

test('Blank adds and edits are rejected, and Escape keeps the original', async t => {
  const page = await tab(await openApp(t));
  await add(page, '   ');
  assert.match(await message(page), /Enter a movie/);
  assert.equal(await title(page).count(), 0);
  await add(page, '  Dune  ');
  await button(page, 'Edit Dune').click();
  await editor(page).fill('   ');
  await button(page, 'Save').click();
  assert.match(await page.getByRole('alert').innerText(), /Enter a title/);
  await editor(page).press('Escape');
  assert.equal(await title(page).innerText(), 'Dune');
});

test('Watched status and the current filter survive a reload', async t => {
  const page = await tab(await openApp(t));
  await add(page, 'Dune');
  await add(page, 'Arrival');
  await button(page, 'Watched: Dune').click();
  await button(page, 'Watched 1').click();
  await page.reload();
  assert.equal(await title(page).innerText(), 'Dune');
  assert.equal(await button(page, 'Watched 1').getAttribute('aria-pressed'), 'true');
});

test('An invalid saved list still permits a new title', async t => {
  const context = await openApp(t);
  await context.addInitScript(key => {
    if (location.protocol === 'http:') localStorage.setItem(key, '{');
  }, storageKey);
  const page = await tab(context);
  await add(page, 'Arrival');
  assert.equal(await title(page).innerText(), 'Arrival');
});

test('Unavailable storage keeps the current watchlist usable and shows a warning', async t => {
  const context = await openApp(t);
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Unavailable'); } });
  });
  const page = await tab(context);
  await add(page, 'Arrival');
  assert.equal(await title(page).innerText(), 'Arrival');
  assert.match(await page.locator('.storage-note').innerText(), /unavailable/);
});

test('One plan and two shirts cost $56.97 before and after reloading', async t => {
  const page = await tab(await openApp(t), '#/subscriptions');
  await button(page, 'Add Basic Subscription to cart').click();
  await page.getByText('Basic Subscription added.').waitFor();
  await button(page, 'Add Gold Subscription to cart').click();
  assert.match(await page.getByRole('alert').innerText(), /already has a subscription/);
  for (const count of [2, 3]) {
    await button(page, 'Add EZ Tech T-Shirt to cart').click();
    await page.getByText('View cart (' + count + ')').waitFor();
  }
  await page.getByText('View cart (3)').click();
  assert.equal(await page.locator('.cart-total strong').innerText(), '$56.97');
  await page.reload();
  assert.equal(await page.locator('.cart-total strong').innerText(), '$56.97');
});

test('Movie search renders a local fixture without a TMDB token', async t => {
  const context = await openApp(t);
  await context.route('**/api/movies?*', route => route.fulfill({
    json: { movies: [{ id: 1, title: 'Arrival', vote_count: 0 }] },
  }));
  const page = await tab(context, '#/movies');
  await page.locator('#movie-query').fill('Arrival');
  await button(page, 'Search movies').click();
  assert.equal(await page.locator('.movie-results h2').innerText(), 'Arrival');
  assert.match(await page.locator('.movie-results').innerText(), /No ratings yet/);
});
