import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { buildContactFixture } from './contact-fixture';

const site = JSON.parse(readFileSync('src/content/site.json', 'utf8'));
const checkoutOpen = Boolean(site.paddle.clientToken && site.paddle.priceId);

// The tests never contact Paddle: a stub Paddle.js records what the checkout page asks for.
const paddleStub = `window.__paddle = { calls: [] };
window.Paddle = {
  Initialize: (options) => window.__paddle.calls.push(['Initialize', options]),
  Checkout: {
    open: (options) => window.__paddle.calls.push(['open', options]),
    updateItems: (items) => window.__paddle.calls.push(['updateItems', items]),
  },
};`;
test.beforeEach(async ({ page }) => {
  await page.route('https://cdn.paddle.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: paddleStub }),
  );
});

const routes = [
  '/',
  '/showcases/',
  '/capabilities/',
  '/guide/',
  '/add-ons/',
  '/add-ons/tank-fmu/',
  '/legal/',
  '/legal/licence/',
  '/legal/terms/',
  '/legal/privacy/',
  '/legal/refunds/',
  '/changelog/',
  '/checkout/',
  '/showcases/sloshing-validation/',
  '/showcases/liquid-handling/',
  '/showcases/spillway-gates/',
  '/showcases/reduced-gravity/',
  '/showcases/capillary-microgravity/',
  '/showcases/rolling-tank-impact/',
  '/showcases/heat-conduction-validation/',
  '/showcases/heated-cavity-validation/',
  '/showcases/lng-tank-sloshing/',
  '/showcases/two-phase-sloshing/',
];

test('all pages render without script errors, missing assets, or horizontal overflow', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${response.url()}`);
  });
  for (const width of [360, 640, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('h1')).toHaveCount(
        route === '/capabilities/' ? 2 : 1,
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `${route} overflows at ${width}px`).toBe(false);
      const crowdedPlatformHeadings = await page
        .locator('.platform-heading')
        .evaluateAll((headings) =>
          headings
            .filter((heading) => heading.scrollWidth > heading.clientWidth)
            .map((heading) => heading.textContent),
        );
      expect(
        crowdedPlatformHeadings,
        `${route} platform headings at ${width}px`,
      ).toEqual([]);
      await expect(page.locator('main')).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test('schematic controls update selected state, drawing, and description with keyboard support', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const controls = page.getByRole('group', {
    name: 'Select a workflow stage',
  });
  await expect(controls.getByRole('button')).toHaveText(
    ['01 Set up', '02 Simulate', '03 Iterate'],
    { useInnerText: true },
  );
  const setup = controls.getByRole('button', { name: '01 Set up' });
  await setup.focus();
  await page.keyboard.press('Enter');
  await expect(setup).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.bench-screen')).toHaveAttribute(
    'data-stage',
    'set-up',
  );
  await expect(page.locator('[data-frame="set-up"]')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(
    controls.getByRole('button', { name: '02 Simulate' }),
  ).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('.bench-screen')).toHaveAttribute(
    'data-stage',
    'simulate',
  );
  await expect(page.locator('[data-frame="simulate"]')).toBeVisible();
  await expect(page.locator('[data-frame="set-up"]')).toBeHidden();
  await expect(page.locator('[data-workflow-label]')).toHaveText(
    'Inspect fluid motion.',
  );
  await page.keyboard.press('Tab');
  const iterate = controls.getByRole('button', { name: '03 Iterate' });
  await expect(iterate).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(iterate).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.bench-screen')).toHaveAttribute(
    'data-stage',
    'iterate',
  );
  await expect(page.locator('[data-workflow-label]')).toHaveText(
    'Add a baffle, rerun, and compare.',
  );
  await expect(page.locator('[data-frame="iterate"]')).toBeVisible();
  await expect(page.locator('[data-frame="iterate"] img')).toHaveJSProperty(
    'complete',
    true,
  );
  await expect(
    page.locator('[data-step-button][aria-pressed="true"]'),
  ).toHaveCount(1);
  await expect(page.locator('[data-frame="simulate"]')).toBeHidden();
  await page
    .locator('[data-workbench]')
    .screenshot({ path: testInfo.outputPath('workflow-iterate-desktop.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .locator('[data-workbench]')
    .screenshot({ path: testInfo.outputPath('workflow-iterate-mobile.png') });
  await setup.click();
  await expect(page.locator('.bench-screen')).toHaveAttribute(
    'data-stage',
    'set-up',
  );
  await expect(page.locator('[data-workflow-label]')).toHaveText(
    'Define a tank, its fill level, and the motion.',
  );
  await expect(page.locator('[data-frame="set-up"]')).toBeVisible();
  await expect(page.locator('[data-frame="iterate"]')).toBeHidden();
});

test('workflow stages advance automatically every two seconds', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: /Run simulation|Add baffle and rerun/ }),
  ).toHaveCount(0);
  await expect(page.locator('.bench-screen')).toHaveAttribute(
    'data-stage',
    'simulate',
    { timeout: 3000 },
  );
  await expect(page.locator('.bench-screen')).toHaveAttribute(
    'data-stage',
    'iterate',
    { timeout: 3000 },
  );
  await expect(page.locator('.bench-screen')).toHaveAttribute(
    'data-stage',
    'set-up',
    { timeout: 3000 },
  );
});

test('mobile menu, page navigation, FAQ, and skip link work', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Skip to content' }),
  ).toBeFocused();
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
  await menu.click();
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Applications' })
    .click();
  await expect(page).toHaveURL(/\/#applications$/);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page
    .getByRole('link', { name: /Follow water through two outlets/ })
    .click();
  await expect(page).toHaveURL(/\/showcases\/liquid-handling\//);
  await menu.click();
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Applications' })
    .click();
  await expect(page).toHaveURL(/\/#applications$/);
  await page.goto('/');
  await page.getByText('Is Prelimina free?', { exact: true }).click();
  await expect(page.locator('details[open]')).toContainText(
    'lawful noncommercial use',
  );
});

test('homepage order, primary actions, and application status communicate the prelaunch scope', async ({
  page,
}) => {
  await page.goto('/');
  const sections = await page
    .locator('main > section')
    .evaluateAll((sections) =>
      sections.map((section) => section.id || section.className),
    );
  expect(sections).toEqual([
    'hero container',
    'applications',
    'desktop-app',
    'capabilities',
    'team',
    'download',
    'faq',
    'container cta-wrap',
  ]);
  await expect(page.locator('.hero-actions')).toHaveCount(0);
  await expect(page.locator('.signup-form .button')).toHaveText('Notify me');
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(2);
  await expect(page.locator('.signup-pilot a')).toHaveAttribute(
    'href',
    /^mailto:hello@prelimina\.com\?/,
  );
  await expect(
    page.locator('a').filter({ hasText: 'Discuss your case' }),
  ).toHaveCount(0);
  await expect(page.locator('.header-cta')).toHaveAttribute(
    'href',
    '/#download',
  );
  await expect(
    page
      .getByRole('navigation')
      .getByRole('link', { name: 'Evidence', exact: true }),
  ).toHaveCount(0);
  await expect(page.locator('.showcase-card')).toHaveCount(11);
  for (const slug of [
    'sloshing-validation',
    'dam-break-validation',
    'liquid-handling',
    'spillway-gates',
    'reduced-gravity',
    'capillary-microgravity',
    'rolling-tank-impact',
    'heat-conduction-validation',
    'heated-cavity-validation',
    'lng-tank-sloshing',
    'two-phase-sloshing',
  ]) {
    await page.goto(`/showcases/${slug}/`);
    await expect(page.locator('.application-status')).toContainText(
      'Availability: In development',
    );
    await expect(page.locator('.page-container > .button')).toHaveText(
      /Discuss your case/,
    );
    await expect(page.locator('.page-container > .button')).toHaveAttribute(
      'href',
      /^mailto:hello@prelimina\.com\?/,
    );
  }
  await page.goto('/#licensing');
  await expect(
    page.getByRole('link', { name: 'Ask about licensing' }),
  ).toHaveAttribute('href', /^mailto:licensing@prelimina\.com\?/);
});

test('capability panels lead to grouped features with a maturity label on every feature', async ({
  page,
}) => {
  await page.goto('/');
  const cards = page.locator('.capability-card');
  await expect(cards).toHaveCount(6);
  const destinations = await cards.evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')),
  );
  await page.getByRole('link', { name: 'Explore all capabilities' }).click();
  await expect(page).toHaveURL(/\/capabilities\/$/);
  // The Solvers section adds a second h1 on this page.
  await expect(
    page.getByRole('heading', { level: 1, name: 'Capabilities', exact: true }),
  ).toBeVisible();
  const labels = ['Implemented', 'Experimental', 'In development', 'Planned'];
  await expect(page.locator('.maturity-guide dt')).toHaveText(labels);
  await expect(page.locator('.capability-group h2')).toHaveText([
    'Geometry without meshing',
    'Motion & free surfaces',
    'GPU computing',
    'Coupled physics',
    'Automation & optimisation',
    'Setups for AI agents',
  ]);
  const featureGroups = await page
    .locator('.capability-group')
    .evaluateAll((groups) =>
      groups.map((group) => ({
        destination: `/capabilities/#${group.id}`,
        features: [
          ...group.querySelectorAll('.capability-feature-list li'),
        ].map((feature) => ({
          name: feature.querySelector('h3')?.textContent?.trim(),
          labels: [...feature.querySelectorAll('.maturity-badge')].map(
            (badge) => badge.textContent?.trim(),
          ),
        })),
      })),
    );
  expect(destinations).toEqual(featureGroups.map((group) => group.destination));
  for (const group of featureGroups) {
    expect(group.features.length).toBeGreaterThan(0);
    for (const feature of group.features) {
      expect(feature.name).toBeTruthy();
      expect(feature.labels).toHaveLength(1);
      expect(labels).toContain(feature.labels[0]);
    }
  }
  await expect(
    page.locator('.capabilities-download').getByRole('link', {
      name: 'Download',
    }),
  ).toHaveAttribute('href', '/#download');
  await page.goto('/capabilities/#optimisation');
  await expect(page.locator('#optimisation h2')).toBeInViewport();
  await page.goto('/');
  await page.getByRole('link', { name: /No meshing/ }).click();
  await expect(page).toHaveURL(/\/capabilities\/#geometry$/);
  await expect(page.locator('#geometry h2')).toBeInViewport();
  const docsMenu = page.getByRole('navigation').locator('summary');
  await docsMenu.click();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('navigation').getByRole('link', { name: 'User Guide' }),
  ).toBeHidden();
  await expect(docsMenu).toBeFocused();
  await docsMenu.click();
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Capabilities', exact: true })
    .click();
  await expect(page).toHaveURL(/\/capabilities\/$/);
  await page.goto('/docs/');
  await expect(page).toHaveURL(/\/capabilities\/$/);
  // The Solvers section adds a second h1 on this page.
  await expect(
    page.getByRole('heading', { level: 1, name: 'Capabilities', exact: true }),
  ).toBeVisible();
});

test('an approved configured contact enables direct draft links on application pages', async ({
  page,
}, testInfo) => {
  const fixture = buildContactFixture();
  try {
    await page.route('**/*', async (route) => {
      const path = new URL(route.request().url()).pathname;
      await route.fulfill({
        path: join(
          fixture.output,
          path.endsWith('/') ? `${path}index.html` : path,
        ),
      });
    });
    await page.goto('/showcases/liquid-handling/');
    const draft = page.getByRole('link', { name: 'Discuss your case' });
    const href = await draft.getAttribute('href');
    expect(href).not.toBeNull();
    const url = new URL(href!);
    expect(url.pathname).toBe('inquiries@example.test');
    expect([...url.searchParams.keys()]).toEqual(['subject', 'body']);
    expect(url.searchParams.get('body')).toMatch(/My design question/);
    expect(url.hash).toBe('');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: testInfo.outputPath('configured-contact-mobile.png'),
      fullPage: true,
    });
    const a11y = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(a11y.violations).toEqual([]);
    await page.goto('/#licensing');
    await expect(
      page.getByRole('link', { name: 'Ask about licensing' }),
    ).toHaveAttribute('href', /^mailto:licensing@prelimina\.com\?/);
  } finally {
    await page.unrouteAll({ behavior: 'wait' });
    fixture.remove();
  }
});

test('homepage downloads, combined FAQ, and retired routes work', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Download' })
    .click();
  await expect(page).toHaveURL(/\/#download$/);
  await expect(page.locator('#download h2')).toBeInViewport();
  await expect(page.locator('.platform-card h3')).toHaveText([
    'Windows',
    'Linux',
    'macOS',
  ]);
  await expect(page.locator('.release-summary:not(.pricing-panel)')).toContainText(/v\d+\.\d+\.\d+/);
  await expect(page.locator('.release-summary:not(.pricing-panel) time')).toHaveAttribute(
    'datetime',
    /^\d{4}-\d{2}-\d{2}$/,
  );
  for (const platform of ['Windows', 'Linux']) {
    await expect(
      page.getByRole('link', { name: `Download for ${platform}`, exact: true }),
    ).toHaveAttribute(
      'href',
      /^https:\/\/github\.com\/prelimina\/desktop\/releases\/download\/v[\d.]+\//,
    );
  }
  await expect(
    page.getByRole('button', { name: 'Coming soon' }),
  ).toBeDisabled();
  await expect(page.locator('.platform-requirements').nth(1)).toContainText(
    'glibc 2.28',
  );
  await page.getByText('Is Prelimina free?', { exact: true }).click();
  await expect(page.locator('#faq details[open]')).toContainText(
    'lawful noncommercial use',
  );
  const commercial = page.getByText('Can I use it for commercial work?', {
    exact: true,
  });
  await commercial.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#faq details').nth(1)).toHaveAttribute('open', '');
  await expect(page.locator('#faq details').nth(1)).toContainText(
    'before the work begins',
  );
  await expect(page.locator('#faq details').nth(1)).toContainText(
    'business evaluation',
  );
  await page.getByRole('link', { name: 'Read the full agreement' }).click();
  await expect(page).toHaveURL(/\/legal\/licence\/$/);
  await expect(page.locator('main')).toContainText(
    'Version 1.0 · 23 September 2026',
  );
  await expect(page.locator('body')).toContainText(
    'Free noncommercial licence',
  );
  await expect(page.locator('body')).toContainText(
    'Commercial use requires a paid entitlement',
  );
  await page.goto('/legal/');
  await expect(page.locator('main')).toContainText(
    'R. Boškovića 32, 21000 Split, Croatia',
  );
  await expect(page.locator('main')).toContainText('HR57846556748');
  await expect(
    page.getByRole('link', { name: 'licensing@prelimina.com', exact: true }),
  ).toHaveAttribute('href', /^mailto:licensing@prelimina\.com\?/);
  await page.goto('/download/');
  await expect(page).toHaveURL(/\/#download$/);
  await expect(page.locator('#download h2')).toBeInViewport();
  await page.goto('/pricing/');
  await expect(page).toHaveURL(/\/#pricing$/);
  await expect(page.locator('#pricing h3')).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/capabilities/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Download' })
    .click();
  await expect(page).toHaveURL(/\/#download$/);
  await expect(page.locator('#download h2')).toBeInViewport();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  const removed = await page.goto('/validation/');
  expect(removed?.status()).toBe(404);
});

test('reduced motion and compact zoom layout remain readable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 640, height: 450 });
  await page.goto('/');
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe('auto');
  await page.locator('[data-step-button]').nth(1).click();
  await expect
    .poll(() =>
      page
        .locator('[data-frame="simulate"] img')
        .evaluate((image: HTMLImageElement) => image.currentSrc),
    )
    .toMatch(/\/assets\/workflow\/simulate-still\.webp$/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test('pages pass automated WCAG A and AA checks', async ({ page }) => {
  for (const route of [
    '/',
    '/showcases/',
    '/capabilities/',
    '/showcases/sloshing-validation/',
    '/showcases/rolling-tank-impact/',
    '/showcases/liquid-handling/',
    '/showcases/spillway-gates/',
    '/add-ons/',
    '/add-ons/tank-fmu/',
    '/legal/',
    '/legal/licence/',
    '/legal/terms/',
    '/legal/privacy/',
    '/legal/refunds/',
  ]) {
    await page.goto(route);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(
      result.violations.map((violation) => ({
        id: violation.id,
        nodes: violation.nodes.map((node) => ({
          target: node.target,
          summary: node.failureSummary,
        })),
      })),
      route,
    ).toEqual([]);
  }
});

test('capture desktop and mobile views and measure initial local resource weight', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: testInfo.outputPath('prelimina-desktop.png'),
    fullPage: true,
  });
  await page.screenshot({
    path: testInfo.outputPath('prelimina-hero-desktop.png'),
  });
  await page.locator('#download').screenshot({
    path: testInfo.outputPath('download-desktop.png'),
  });
  await page.locator('#capabilities').screenshot({
    path: testInfo.outputPath('capability-summary-desktop.png'),
  });
  const resources = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((entry) => ({
      name: new URL(entry.name).pathname,
      bytes: (entry as PerformanceResourceTiming).encodedBodySize,
    })),
  );
  console.log(
    'Homepage encoded resource bytes (local preview):',
    JSON.stringify(resources),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.screenshot({
    path: testInfo.outputPath('prelimina-mobile.png'),
    fullPage: true,
  });
  await page.locator('#download').screenshot({
    path: testInfo.outputPath('download-mobile.png'),
  });
  await page.locator('#capabilities').screenshot({
    path: testInfo.outputPath('capability-summary-mobile.png'),
  });
  for (const [route, width] of [
    ['/showcases/', 1440],
    ['/showcases/rolling-tank-impact/', 1440],
    ['/showcases/liquid-handling/', 1440],
    ['/capabilities/', 1440],
    ['/capabilities/', 390],
    ['/legal/', 390],
  ] as const) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto(route);
    await page.screenshot({
      path: testInfo.outputPath(
        `${route.replaceAll('/', '-').slice(1, -1)}-${width}.png`,
      ),
      fullPage: true,
    });
  }
});

test('release signup submits in the background and reports success or failure', async ({
  page,
}) => {
  // Never contact Brevo from tests: answer the form endpoint locally.
  const posted: string[] = [];
  let reply = { success: true };
  await page.route(/sibforms\.com\/serve\//, async (route) => {
    posted.push(route.request().postData() ?? '');
    await route.fulfill({ json: reply });
  });
  await page.goto('/');
  const form = page.locator('.signup-form');
  await form.locator('input[type="email"]').fill('reader@example.test');
  await form.locator('button').click();
  await expect(form.locator('.signup-status')).toHaveText(/check your inbox/);
  await expect(page).toHaveURL(/\/$/);
  expect(posted).toHaveLength(1);
  expect(posted[0]).toContain('EMAIL=reader%40example.test');
  expect(posted[0]).toContain('email_address_check=');
  await expect(form.locator('input[type="email"]')).toHaveValue('');

  reply = { success: false };
  await form.locator('input[type="email"]').fill('reader@example.test');
  await form.locator('button').click();
  await expect(form.locator('.signup-status')).toHaveText(/didn’t go through/);
});

test('checkout opens Paddle with the configured price, seats, and discount, or asks buyers to write', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#pricing a[href="/checkout/"]')).toHaveCount(checkoutOpen ? 1 : 0);
  await page.goto('/checkout/?seats=3&discount=launch10');
  if (!checkoutOpen) {
    await expect(page.locator('.checkout-message')).toContainText('not open yet');
    await expect(page.locator('#checkout-frame')).toHaveCount(0);
    return;
  }
  const calls = () => page.evaluate(() => (window as any).__paddle.calls);
  await expect.poll(async () => (await calls()).length).toBe(2);
  const [[init, initOptions], [open, openOptions]] = await calls();
  expect([init, open]).toEqual(['Initialize', 'open']);
  expect(initOptions.token).toBe(site.paddle.clientToken);
  expect(openOptions.items).toEqual([{ priceId: site.paddle.priceId, quantity: 3 }]);
  expect(openOptions.discountCode).toBe('LAUNCH10');
  const seats = page.getByLabel('Seats');
  await expect(seats).toHaveValue('3');
  await seats.fill('99');
  await seats.press('Tab');
  await expect(seats).toHaveValue('20');
  expect((await calls()).at(-1)).toEqual([
    'updateItems',
    [{ priceId: site.paddle.priceId, quantity: 20 }],
  ]);
  // Paddle's own payment links carry the transaction, so the page must not open a second checkout.
  await page.goto('/checkout/?_ptxn=txn_test');
  await expect.poll(async () => (await calls()).map(([name]: [string]) => name)).toEqual(['Initialize']);
  await expect(page.getByLabel('Seats')).toBeHidden();
});

test('checkout says what to do when Paddle.js is blocked', async ({ page }) => {
  test.skip(!checkoutOpen, 'online ordering is closed');
  await page.unroute('https://cdn.paddle.com/**');
  await page.route('https://cdn.paddle.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' }),
  );
  await page.goto('/checkout/');
  await expect(page.locator('#checkout-message')).toContainText('could not load');
  await expect(page.getByLabel('Seats')).toBeDisabled();
});
