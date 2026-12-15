import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadCatalogue } from '../src/data/releases.mjs';
const catalogue = loadCatalogue();

import { validateContent } from '../scripts/check-content.mjs';
import { guideSourceHash } from '../scripts/guide-source.mjs';
import {
  getInquiryState,
  inquiryHref,
  inquiryOutline,
} from '../src/content/inquiry.mjs';

const site = JSON.parse(
  readFileSync(new URL('../src/content/site.json', import.meta.url), 'utf8'),
);
test('prelaunch accepts an unconfigured contact without creating a fake endpoint', () => {
  assert.doesNotThrow(() => validateContent({ ...site, contactEmail: null }));
});
test('only a plain email address can become a contact link', () => {
  assert.doesNotThrow(() =>
    validateContent({ ...site, contactEmail: 'hello@example.com' }),
  );
  for (const contactEmail of [
    'javascript:alert(1)',
    'hi@example.com?bcc=someone@example.com',
    'hello@example.com\nBcc: x@y.com',
    '',
    123,
  ]) {
    assert.throws(
      () => validateContent({ ...site, contactEmail }),
      /contactEmail/,
    );
  }
});
test('the licensing contact cannot inject mail headers or open general inquiries', () => {
  for (const email of [
    '',
    null,
    'legal@example.test?bcc=other@example.test',
    'legal@example.test\nBcc: other@example.test',
  ]) {
    assert.throws(
      () => validateContent({ ...site, licence: { ...site.licence, email } }),
      /licence.email/,
    );
  }
  assert.equal(site.contactEmail, 'hello@prelimina.com');
  assert.equal(getInquiryState(site.contactEmail).open, true);
});

test('newsletter posts only to a Brevo form endpoint that the security headers allow', () => {
  assert.doesNotThrow(() => validateContent({ ...site, newsletter: { action: null } }));
  for (const action of [
    'http://bc7457dd.sibforms.com/serve/ABC',
    'https://example.test/serve/ABC',
    'https://evil.sibforms.com.example.test/serve/ABC',
    'javascript:alert(1)',
  ])
    assert.throws(
      () => validateContent({ ...site, newsletter: { action } }),
      /newsletter.action/,
      action,
    );
  const host = new URL(site.newsletter.action).origin;
  const csp = readFileSync('public/_headers', 'utf8');
  assert.match(csp, new RegExp(`connect-src 'self' ${host};`));
  assert.match(csp, new RegExp(`form-action ${host}(;|\\s*$)`, 'm'));
});
test('downloads cannot silently activate with an unsupported launch state', () => {
  for (const launchState of ['alpha_open', 'released', '', undefined])
    assert.throws(
      () => validateContent({ ...site, launchState }),
      /only supports prelaunch/,
    );
});
test('publication requires explicit owner approval while local drafts remain buildable', () => {
  assert.doesNotThrow(() =>
    validateContent({ ...site, publicationApproved: false }),
  );
  assert.throws(
    () =>
      validateContent(
        { ...site, publicationApproved: false },
        { publication: true },
      ),
    /Publication is blocked/,
  );
  assert.doesNotThrow(() =>
    validateContent(
      { ...site, publicationApproved: true },
      { publication: true },
    ),
  );
});
test('publication approval must be an explicit boolean', () => {
  assert.throws(
    () => validateContent({ ...site, publicationApproved: 'true' }),
    /publicationApproved/,
  );
});
test('unfinished content tokens are rejected', () => {
  assert.throws(
    () => validateContent({ ...site, company: '{{COMPANY}}' }),
    /Unresolved/,
  );
});

test('the primary action and status follow inquiry availability', () => {
  const closed = getInquiryState(null);
  assert.equal(closed.open, false);
  assert.deepEqual(closed.primary, {
    label: 'Explore applications',
    href: '/showcases/',
  });
  assert.match(closed.status, /In development\. Explore/);
  const open = getInquiryState('inquiries@example.test');
  assert.equal(open.open, true);
  assert.deepEqual(open.primary, {
    label: 'Discuss your case',
    href: inquiryHref('inquiries@example.test', inquiryOutline),
  });
  assert.match(open.status, /Discuss suitability/);
});

test('email drafts preserve the complete edited outline without creating extra headers', () => {
  const outline =
    'Tank A & B? #fill = 50%\nΔ motion: ±2\nBcc: stays in the body\n\n';
  const address = 'case+team?tag#one@example.test';
  assert.doesNotThrow(() =>
    validateContent({ ...site, contactEmail: address }),
  );
  const url = new URL(inquiryHref(address, outline));
  assert.equal(url.protocol, 'mailto:');
  assert.equal(decodeURIComponent(url.pathname), address);
  assert.equal(url.hash, '');
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
  assert.equal(url.searchParams.get('subject'), 'Prelimina — discuss my case');
  assert.equal(url.searchParams.get('body'), outline);
  assert.equal(new URL(inquiryHref(address, '')).searchParams.get('body'), '');
  assert.match(inquiryOutline, /design question/);
  assert.match(inquiryOutline, /compare/);
  assert.match(inquiryOutline, /decision/);
  assert.match(inquiryOutline, /optional/);
});

function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(directory, entry.name))
      : [join(directory, entry.name)],
  );
}
test('built pages, links, anchors, and assets are indexable where intended', () => {
  const root = resolve('dist');
  assert.ok(existsSync(root), 'Run npm run build before npm test.');
  const htmlFiles = files(root).filter((path) => path.endsWith('.html'));
  assert.equal(htmlFiles.length, 39);
  for (const path of htmlFiles) {
    const html = readFileSync(path, 'utf8');
    const redirect = Object.entries({
      pricing: '/#pricing',
      download: '/#download',
      docs: '/capabilities/',
      about: '/#team',
      consulting: '/#pilot-contact',
      'showcases/tank-motion': '/showcases/rolling-tank-impact/',
      terms: '/legal/terms/',
      privacy: '/legal/privacy/',
      refunds: '/legal/refunds/',
      'guide/getting-started': '/guide/#getting-started',
      'guide/workspace': '/guide/#workspace',
      'guide/scene': '/guide/#scene',
      'guide/prepare': '/guide/#prepare',
      'guide/simulate': '/guide/#simulate',
    }).find(([route]) => path === join(root, route, 'index.html'));
    if (redirect) {
      assert.match(html, /name="robots" content="noindex"/);
      assert.ok(
        html.includes(`http-equiv="refresh" content="0;url=${redirect[1]}"`),
      );
    } else {
      if (
        path === join(root, 'confirmed', 'index.html') ||
        path === join(root, 'checkout', 'index.html') ||
        // Unlisted converter page, shared by direct link only.
        path === join(root, 'rho', 'index.html') ||
        path === join(root, '404.html')
      ) {
        assert.match(html, /name="robots" content="noindex, follow"/);
      } else {
        assert.doesNotMatch(html, /name="robots" content="noindex/);
        assert.match(html, /rel="canonical" href="https:\/\/prelimina\.com\//);
      }
      // Capabilities carries a second h1 for its Solvers section (140a307).
      const h1s = path.endsWith(join('capabilities', 'index.html')) ? 2 : 1;
      assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, h1s, path);
    }
    // Paddle.js on the checkout page is the one external script (see the Paddle test below).
    assert.doesNotMatch(
      html.replace('src="https://cdn.paddle.com/paddle/v2/paddle.js"', ''),
      /<iframe|src="https?:|href="javascript:/,
    );
    // The CSP blocks inline styles, so the decorative flow must not rely on them.
    for (const [backdrop] of html.matchAll(/<div class="flow-backdrop"[\s\S]*?<\/div>/g))
      assert.doesNotMatch(backdrop, /style=/, path);
    // The only external form target is the configured Brevo signup endpoint.
    for (const [, action] of html.matchAll(/action="(https?:[^"]*)"/g))
      assert.equal(action.replaceAll('&amp;', '&'), site.newsletter.action, path);
    for (const match of html.matchAll(
      /(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g,
    )) {
      const url = match[1];
      // The browser app is served from R2 by the Worker, not from dist.
      if (url === '/app/') continue;
      const target = join(root, url.endsWith('/') ? `${url}index.html` : url);
      assert.ok(existsSync(target), `${path}: missing ${url}`);
    }
    for (const [, route, fragment] of html.matchAll(
      /href="(\/[^"#?]*)?#([^"?]+)"/g,
    )) {
      const target = route
        ? join(root, route.endsWith('/') ? `${route}index.html` : route)
        : path;
      assert.ok(
        readFileSync(target, 'utf8').includes(
          `id="${decodeURIComponent(fragment)}"`,
        ),
        `${path}: missing anchor ${route || ''}#${fragment}`,
      );
    }
  }
  const download = readFileSync(join(root, 'index.html'), 'utf8');
  if (!catalogue.current) assert.doesNotMatch(download, /href="[^"]+\.(exe|msi|dmg|zip|AppImage)/);
});

test('active pages remain available and retired pages are removed or redirected', () => {
  for (const route of [
    'showcases',
    'docs',
    'capabilities',
    'pricing',
    'legal',
    'legal/licence',
    'legal/terms',
    'legal/privacy',
    'legal/refunds',
    'download',
    'changelog',
    'showcases/sloshing-validation',
    'showcases/liquid-handling',
    'showcases/spillway-gates',
    'showcases/reduced-gravity',
    'showcases/capillary-microgravity',
    'showcases/rolling-tank-impact',
    'showcases/heat-conduction-validation',
    'showcases/heated-cavity-validation',
    'showcases/lng-tank-sloshing',
    'showcases/two-phase-sloshing',
  ]) {
    assert.ok(existsSync(join('dist', route, 'index.html')), route);
  }
  for (const route of ['showcases/baffle-design']) {
    assert.equal(existsSync(join('dist', route, 'index.html')), false, route);
  }
  assert.equal(existsSync('dist/validation/index.html'), false);
  for (const route of ['terms', 'privacy', 'refunds']) {
    assert.match(
      readFileSync(`dist/${route}/index.html`, 'utf8'),
      new RegExp(`http-equiv="refresh" content="0;url=/legal/${route}/"`),
    );
  }
  for (const [route, target] of [
    ['pricing', '/#pricing'],
    ['download', '/#download'],
  ]) {
    assert.ok(
      readFileSync(`dist/${route}/index.html`, 'utf8').includes(
        `http-equiv="refresh" content="0;url=${target}"`,
      ),
    );
  }
  // The prescribed-roll demo was retired for the SPHERIC Test 10 validation (9 Oct 2026).
  assert.match(
    readFileSync('dist/showcases/tank-motion/index.html', 'utf8'),
    /http-equiv="refresh" content="0;url=\/showcases\/rolling-tank-impact\/"/,
  );
});

test('licensing summaries link the supplied agreement and preserve its core permissions', () => {
  const agreement = readFileSync(join('public', site.licence.textHref), 'utf8');
  assert.equal(
    readFileSync(join('dist', site.licence.textHref), 'utf8'),
    agreement,
  );
  assert.match(
    agreement,
    /^# Prelimina Licence Agreement\n\nVersion 1\.0 \| 23 September 2026/,
  );
  assert.ok(agreement.includes(site.licence.email));
  assert.ok(agreement.includes(site.licence.address));
  assert.ok(agreement.includes(site.licence.vatId));
  assert.equal(site.licence.version, '1.0');
  assert.equal(site.licence.date, '2026-09-23');
  const page = readFileSync('dist/legal/licence/index.html', 'utf8')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
  const words = (value) => value.replace(/^(?:#+|-) /gm, '').split(/\s+/);
  // Every word of the agreement after its version line appears on the web page, in order.
  let at = 0;
  for (const word of words(agreement.split('\n').slice(3).join('\n')).filter(Boolean)) {
    const found = page.indexOf(word, at);
    assert.ok(found >= 0, `licence page is missing "${word}" after position ${at}`);
    at = found + word.length;
  }
  for (const section of [
    '2. Free noncommercial licence',
    '3. Commercial use requires a paid entitlement',
    '5. Your data and results',
    '6. You must independently verify results',
    '8. Exclusion of liability and mandatory exceptions',
    '10. Governing law and other terms',
  ]) {
    assert.ok(agreement.includes(`## ${section}`), section);
  }
  const licensing = readFileSync('dist/index.html', 'utf8')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ');
  assert.match(licensing, /Is Prelimina free\?/);
  assert.match(
    licensing,
    /No purchase, subscription, academic affiliation, or separate permission is required/,
  );
  assert.match(
    licensing,
    /paid commercial licence or subscription before the work begins\. This includes business evaluation/,
  );
  assert.match(
    licensing,
    /no limits on users, installations, computing capacity, simulation size, or duration of noncommercial use/,
  );
  assert.match(licensing, /Do I keep my data and results\?/);
  for (const path of ['dist/index.html', 'dist/legal/index.html']) {
    const html = readFileSync(path, 'utf8');
    assert.ok(html.includes(`href="${site.licence.href}"`));
    assert.doesNotMatch(
      html,
      /Access terms to be published|terms are not yet approved|terms are not yet published|eligibility will be stated/i,
    );
    assert.ok(html.includes(`mailto:${site.licence.email}`));
  }
});

test('policy pages carry the disclosures Paddle requires and are linked from every page', () => {
  const text = (path) =>
    readFileSync(path, 'utf8')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ');
  const mor = /Paddle\.com is the Merchant of Record for all our orders/;
  const terms = text('dist/legal/terms/index.html');
  assert.match(terms, mor);
  assert.ok(terms.includes(site.company));
  const privacy = text('dist/legal/privacy/index.html');
  assert.ok(privacy.includes(site.company));
  assert.ok(privacy.includes(site.licence.address));
  assert.match(privacy, /Paddle/);
  const refunds = text('dist/legal/refunds/index.html');
  assert.match(refunds, mor);
  assert.ok(site.policies.refundDays >= 14 && site.policies.refundDays <= 90);
  assert.ok(refunds.includes(`within ${site.policies.refundDays} days`));
  assert.doesNotMatch(refunds, /no refunds|all sales are final/i);
  for (const path of ['dist/index.html', 'dist/legal/index.html']) {
    const html = readFileSync(path, 'utf8');
    for (const route of [
      '/legal/licence/',
      '/legal/terms/',
      '/legal/privacy/',
      '/legal/refunds/',
    ]) {
      assert.ok(html.includes(`href="${route}"`), `${path}: ${route}`);
    }
  }
});

test('the commercial price appears only as configured', () => {
  const price = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: site.commercial.currency,
    maximumFractionDigits: 0,
  }).format(site.commercial.price);
  const text = (path) =>
    readFileSync(path, 'utf8').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  assert.match(text('dist/index.html'), new RegExp(`${price} per seat per year`));
  assert.match(text('dist/legal/terms/index.html'), new RegExp(`${price} per seat per year`));
  assert.ok(readFileSync('dist/index.html', 'utf8').includes('id="pricing"'));
});

test('prelaunch pages do not invent downloads, offers, evidence, or private source links', () => {
  const price = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: site.commercial.currency,
    maximumFractionDigits: 0,
  }).format(site.commercial.price);
  for (const path of files(resolve('dist')).filter((file) =>
    file.endsWith('.html'),
  )) {
    // The configured commercial price is the only price allowed, and the word checkout only as the
    // Paddle checkout page and links to it.
    if (path === resolve('dist/checkout/index.html')) continue;
    const html = readFileSync(path, 'utf8')
      .replaceAll(price, '')
      .replaceAll('href="/checkout/"', '');
    for (const match of html.matchAll(/href="([^"]+\.(?:exe|msi|dmg|zip|AppImage)(?:[?#][^"]*)?)"/gi)) {
      assert.ok(catalogue.current?.downloads.some(download => download.installerUrl === match[1]),
        'Installer links must come from the verified catalogue');
    }
    assert.doesNotMatch(
      html,
      /schema\.org\/Offer|"@type"\s*:\s*"Offer"|[€£$]\s*\d|\b\d+\s*(?:EUR|USD)\b|checkout|\bfree trial\b|\bearly.adopter offer\b/i,
    );
    assert.doesNotMatch(
      html,
      /https?:[^"\s<>]*SlangSolvers|github\.com\/[^"\s<>]*SlangSolvers/i,
    );
    assert.doesNotMatch(html, /href="\/(?:validation|pricing|download|docs)\//);
    // The converter enables its own buttons once an input is loaded.
    if (path !== resolve('dist/index.html') && path !== resolve('dist/rho/index.html')) {
      assert.doesNotMatch(
        html,
        /<[^>]+(?:disabled|aria-disabled="true")[^>]*>/,
      );
    }
  }
  for (const path of files(resolve('src'))) {
    assert.doesNotMatch(
      readFileSync(path, 'utf8'),
      /[€£$]\s*\d|\b\d+\s*(?:EUR|USD)\b/,
      path,
    );
  }
  const home = readFileSync('dist/index.html', 'utf8');
  const navigation = home.match(/<nav\b[^>]*>(.*?)<\/nav>/s)?.[1];
  assert.ok(navigation);
  assert.match(navigation, /Applications/);
  assert.match(navigation, /href="\/#download"[^>]*>\s*Download\s*</);
  assert.doesNotMatch(navigation, /Showcases|\/download\/|\/changelog\//);
  assert.doesNotMatch(navigation, /Evidence|Access &amp; licensing/);
  // Download buttons link the verified installers, falling back to the releases page until the
  // catalogue has a public release.
  const currentDownloads = catalogue.current?.downloads ?? [];
  if (currentDownloads.length > 0) {
    assert.ok(currentDownloads.some(download => home.includes(`href="${download.installerUrl}"`)));
  } else {
    assert.ok(home.includes(`href="${site.downloadPreview.releasesUrl}"`));
  }
  assert.ok(home.includes(`v${catalogue.current?.version ?? site.downloadPreview.version}`));
  assert.ok(home.includes(`datetime="${catalogue.current?.publishedAt.slice(0, 10) ?? site.downloadPreview.date}"`));
  for (const slug of [
    'sloshing-validation',
    'liquid-handling',
    'spillway-gates',
    'reduced-gravity',
    'capillary-microgravity',
    'rolling-tank-impact',
  ]) {
    const application = readFileSync(
      `dist/showcases/${slug}/index.html`,
      'utf8',
    );
    assert.match(application, /Application \/ \d+/);
    assert.match(application, /Availability: In development/);
    assert.match(
      application,
      slug === 'sloshing-validation' || slug === 'rolling-tank-impact'
        ? /Comparison with measurements/
        : /Comparison quantities/,
    );
    assert.match(application, /Physical assumptions/);
    assert.match(application, /<dt>Scope<\/dt>/);
    // Status labels only; ordinary prose such as "the leading candidate" is allowed.
    assert.doesNotMatch(application, /not validated|Evidence:|Candidate:|release candidate/i);
  }
});

test('the guide PDF matches its chapters and is linked from the guide', () => {
  const guide = JSON.parse(readFileSync('src/content/guide/guide.json', 'utf8'));
  const pdf = `public/downloads/prelimina-user-guide-${guide.appVersion}.pdf`;
  assert.equal(readFileSync(pdf).subarray(0, 5).toString(), '%PDF-');
  assert.equal(
    guide.sourceSha256,
    guideSourceHash(),
    'Guide sources changed: run npm run guide:pdf and commit the PDF.',
  );
  const home = readFileSync('dist/guide/index.html', 'utf8');
  assert.ok(home.includes(`/downloads/prelimina-user-guide-${guide.appVersion}.pdf`));
  assert.ok(home.includes('href="#getting-started"'));
  assert.doesNotMatch(home, /<article[\s\S]*\sstyle=[\s\S]*<\/article>/);
  const full = readFileSync('dist/llms-full.txt', 'utf8');
  for (const title of [...home.matchAll(/<h2>([^<]+)<\/h2>/g)].map((match) => match[1]))
    assert.ok(full.includes(`# ${title}\n`), title);
  assert.doesNotMatch(full, /^---$|!\[|\]\(\/|^## Next steps$/m);
  assert.ok(
    readFileSync('public/llms.txt', 'utf8').includes(
      `prelimina-user-guide-${guide.appVersion}.pdf`,
    ),
    'Update the guide PDF link in public/llms.txt for the new version.',
  );
  // The CSP blocks inline styles, so a framed figure must not depend on one.
  assert.doesNotMatch(
    readFileSync('dist/index.html', 'utf8'),
    /showcase-media-frame[^>]*\sstyle=/,
  );
  const ids = [...home.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
});

test('Paddle.js loads only on the checkout page, which alone allows it in the security headers', () => {
  const open = Boolean(site.paddle.clientToken && site.paddle.priceId);
  for (const path of files(resolve('dist')).filter((file) => file.endsWith('.html'))) {
    const html = readFileSync(path, 'utf8');
    if (path === resolve('dist/checkout/index.html')) {
      assert.equal(html.includes('src="https://cdn.paddle.com/paddle/v2/paddle.js"'), open);
      if (open) assert.ok(html.includes(`data-price="${site.paddle.priceId}"`));
    } else {
      assert.doesNotMatch(html, /paddle\.js|cdn\.paddle\.com/, path);
    }
  }
  const home = readFileSync('dist/index.html', 'utf8');
  assert.equal(home.includes('href="/checkout/"'), open);
  const headers = readFileSync('public/_headers', 'utf8');
  const [global, checkout] = headers.split(/^\/checkout\/\s*$/m);
  assert.doesNotMatch(global.match(/Content-Security-Policy:.*/)[0], /paddle/i);
  assert.match(checkout, /^\s*! Content-Security-Policy$/m);
  assert.match(checkout, /script-src 'self' https:\/\/cdn\.paddle\.com;/);
  assert.match(checkout, /frame-src https:\/\/buy\.paddle\.com;/);
  assert.doesNotMatch(checkout, /profitwell/i);
  if (site.paddle.clientToken) assert.match(site.paddle.clientToken, /^live_[0-9a-f]+$/);
  if (site.paddle.priceId) assert.match(site.paddle.priceId, /^pri_[0-9a-z]+$/);
});
