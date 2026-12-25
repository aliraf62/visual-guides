// Run with node --test tests/roadmap.test.cjs and Playwright Chromium installed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const path = require('node:path');

const guide = {
  title: 'Guide <test>',
  steps: [
    { emoji: '📍', short: 'Start', long: 'A long first paragraph that should never leak into the next one.' },
    { emoji: '🛠️', short: 'Build', long: 'Build <b>it</b> 🌱' },
    { emoji: '✅', short: 'Finish', long: 'Complete.' },
  ],
};

test('roadmap starts, cancels stale text and stays navigable on a phone', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1100, height: 800 } });
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const files = ['/guides/rag-roadmap/index.html', '/assets/main.css', '/assets/roadmap.js'];
    if (url.host !== 'example.invalid') return route.abort();
    if (files.includes(url.pathname)) {
      return route.fulfill({ path: path.join(__dirname, '..', url.pathname) });
    }
    if (url.pathname === '/guides/rag-roadmap/data.json') return route.fulfill({ json: guide });
    return route.abort();
  });
  await page.goto('https://example.invalid/guides/rag-roadmap/index.html');
  await page.waitForSelector('#next');
  assert.equal(await page.textContent('header'), guide.title);
  assert.ok(await page.isDisabled('#prev'));
  await page.click('#next');
  await page.waitForFunction(text => document.querySelector('#typebox').textContent === text,
    guide.steps[1].long);
  assert.equal(await page.locator('#typebox b').count(), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 760 });
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.textContent('#typebox'), 'Complete.');
  assert.equal(await page.textContent('.counter'), 'Step 3 / 3');
  assert.ok(await page.isDisabled('#next'));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.click('#restart');
  assert.equal(await page.textContent('#num'), '1');
  await page.evaluate(() => loadRoadmap('data.json'));
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.textContent('#num'), '2');
  await page.click('.sidebar-step:last-child');
  assert.equal(await page.textContent('#pTitle'), 'Finish');
  await page.route('**/empty.json', route => route.fulfill({ json: { steps: [] } }));
  await page.evaluate(() => loadRoadmap('empty.json'));
  assert.match(await page.textContent('[role=alert]'), /Unable to load/);
  assert.equal(await page.locator('#next').count(), 0);
  assert.deepEqual(errors, []);
});
