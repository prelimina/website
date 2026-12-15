# Prelimina website

A standalone Astro/TypeScript static site for the native Prelimina desktop product. It does not build, import, or run SlangSolvers. The visual direction combines the supplied black header/logo, locally hosted Fraunces headings and wordmark and Quicksand sans-serif text, alternating light bands with faint drifting streamlines, and AmbientCSS lighting, raised convex controls, and raised panels with concave faces.

The site positions Prelimina as GPU-native desktop CFD for moving liquids and early-stage design. The homepage moves from initial applications through a real desktop-app screenshot to six capability panels, a short team section about PLASMICA, fit with existing tools, Download, a combined product and licensing FAQ, and a next action. The browser version is available at `/app/` and runs natively in the browser. The panels link to feature groups on `/capabilities/`, where individual features carry maturity labels. The hero workflow illustration cycles through Set up, Simulate, and Iterate every two seconds, with controls for selecting a stage. Each stage's description appears above the illustration. It is not an application screenshot, CFD result, or automatic optimisation feature.

The current application list is at `/showcases/`, with detail pages for prescribed tank roll, liquid handling, gated spillways, and reduced-gravity sloshing. Applications, Capabilities, and Download in the main menu link to homepage sections. The former workflow guide at `/docs/` redirects to `/capabilities/`. The Evidence page and section are removed; `/pricing/` and `/download/` redirect to `/#download`.

## Run locally

Use Node.js 22.12+ (Node 24 recommended) and npm:

```sh
npm ci
npm run dev
```

Open `http://localhost:4321`. For the static output:

```sh
npm run check
npm run build
npm run preview
```

The portable output is `dist/`. Astro 7 can run preview servers in the background when an agent is detected; `npx astro preview stop` stops that instance. Add `-- --ignore-lock` to `npm run preview` to force a foreground server for a tool-managed process.

## User guide

Chapters are Markdown in `src/content/guide/`, numbered by file name. The same files build the single page at `/guide/` and the PDF in `public/downloads/`. A paragraph holding only an image becomes a figure with its alt text as the caption. Bold names interface labels, `> **Note.** ...` makes a callout, and guide images go in `public/assets/guide/` as WebP.

After changing a chapter, image or `guide-pdf/template.typ`, rebuild the PDF and commit it. A test fails if it no longer matches. The build needs `pandoc`, `typst`, `magick` and `woff2_decompress`:

```sh
npm run guide:pdf
```

Set `appVersion` and `updated` in `src/content/guide/guide.json` when the guide is revised for a new release. The guide states the version it was written for, so a new release does not change it automatically.

## Focused checks

```sh
npm run check
npm run build
npm test
npx playwright install chromium
npm run test:browser
```

To use an already installed Chrome instead of downloading Playwright's browser:

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/google/chrome/chrome npm run test:browser
```

The tests cover content boundaries, rejected email injection, prelaunch-only behavior, publication blocking, preserved routes and anchors, availability labels, and absence of invented downloads or commercial offers. Browser checks cover desktop/tablet/mobile overflow, the automatically cycling Set up / Simulate / Iterate illustration and its manual controls, capability panels and group links, per-feature maturity labels, the retired guide redirect, keyboard navigation, FAQ, reduced motion, and automated axe WCAG A/AA checks. A temporary build with a reserved test email checks configured application-page email drafts without changing the real site's configuration or build. Screenshots go to ignored `test-results/`. Automated accessibility checks are not a complete manual accessibility certification. The 640px layout is a reflow proxy for a 1280px viewport at 200% zoom.

To check the actual Cloudflare static-asset headers locally:

```sh
npx wrangler dev --port 8787
# In another terminal:
TEST_BASE_URL=http://127.0.0.1:8787 npm run test:browser
```

The GitHub Actions check workflow installs from the lockfile, builds, and runs the tests. It does not deploy.

## Edit content

| File                                     | Purpose                                                                                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/site.json`                  | Product/company name, launch state, application contact, licence metadata/contact, temporary download preview, review date, homepage introduction. |
| `src/content/content.ts`                 | Workflow illustration copy, navigation, platform targets, FAQs, and application records.                                                 |
| `src/content/capabilities.ts`            | Feature groups, maturity definitions, and homepage capability summaries.                                                                           |
| `src/components/CapabilitySummary.astro` | Homepage feature panels and links to the full catalogue.                                                                                           |
| `src/components/SolverSection.astro`     | Solver cards on the Capabilities page; `SolverSchematic.astro` draws each solver's discretisation as inline SVG at build time.                     |
| `src/components/CapabilityCatalog.astro` | Grouped Capabilities page, maturity legend, and group navigation.                                                                                  |
| `src/components/DownloadSection.astro`   | Homepage download panels, release preview, and licensing FAQ.                                                                                      |
| `src/content/inquiry.mjs`                | Shared contact/status decisions, inquiry outline, and safe email-draft URL construction.                                                           |
| `src/content/pages.ts`                   | Supporting-page titles and introductions.                                                                                                          |
| `src/pages/index.astro`                  | Homepage section copy and composition.                                                                                                             |
| `src/pages/[page].astro`                 | Supporting-page body copy.                                                                                                                         |
| `src/styles/global.css`                  | Palette, type, layout, AmbientCSS materials, responsive rules.                                                                                     |
| `public/assets/`                         | Supplied logo and locally hosted fonts: Fraunces (headings; SOFT=100/WONK=0 instance, Latin subset, WOFF2) and Quicksand.                                                                             |

Hero title and its line breaks are composed in `index.astro`; its descriptor and supporting paragraph come from `site.json`. No remote font or asset request is required. Font and AmbientCSS licenses are included in `public/licenses/`.

Quicksand is the default sans-serif family for body text, navigation, controls, and labels. `public/assets/Quicksand-Variable.ttf` is the unmodified variable font from [Google Fonts](https://github.com/google/fonts/tree/main/ofl/quicksand), supporting weights 300–700. Its SIL Open Font License is included as `public/licenses/Quicksand-OFL.txt`.

Set `contactEmail` only when an address is approved for application inquiries and inquiries are open. That enables “Discuss your case” links on application pages, opening a prefilled email draft that the visitor reviews and sends in their own email application. Until configured, those links lead to related application capabilities. The website does not collect or submit case outlines.

The owner directed the licensing content to follow the supplied Prelimina Licence Agreement, version 1.0, dated 23 September 2026. Its complete, unchanged text is published at `public/licenses/Prelimina-Licence-Agreement.txt` and rendered at `/legal/licence/`; the short homepage licensing FAQ and legal copy summarise that agreement. When updating it, replace the complete text from the authoritative product licence and review the summaries and `site.json` metadata together. The tests check the version, contact, core permissions, and built copy. The agreement grants free noncommercial use and requires a paid entitlement before commercial use, including business evaluation. It does not itself make a public installer available.

`site.json` contains owner-requested temporary download display values in `downloadPreview`: version **0.1**, date **2026-09-23**, and the destination **https://github.com/prelimina/desktop/releases**. The date is sample content, not a verified release date. Windows and Linux download buttons open that releases page; no installer filename or release asset URL is assumed. macOS remains a disabled coming-soon panel. Replace the preview details when publishing the actual release, using the shared release manifest for installer metadata rather than expanding this display configuration into another manifest.

Platform cards describe the current native packaging targets, checked against `SlangSolvers/docs/development/deployment.md` and `scripts/release_artifacts.py`: Windows/Linux x64, a Vulkan-capable GPU and vendor driver, and a Linux glibc 2.28 target with FUSE 2 for AppImage mounting. Supported Windows versions, GPU models, minimum RAM/VRAM, and macOS compatibility are not established by those files, so the panels mark them as unconfirmed. Do not infer a minimum GPU year from the presence of a backend.

The homepage ends with a release-updates signup. `newsletter.action` in `src/content/site.json` is the Brevo form endpoint (double opt-in is configured in Brevo; confirmation redirects to `/confirmed/`). The form posts with a small first-party script because Brevo answers a plain form post with raw JSON; Brevo's own scripts, styles, and fonts are not loaded. `public/_headers` allows `connect-src` and `form-action` for that one Brevo host only, and a content test fails if the configured endpoint and the headers disagree. Browser tests intercept the endpoint and never contact Brevo. `contactEmail` (`hello@prelimina.com`) powers the pilot link under the signup and the "Discuss your case" action on application pages.

`licence.email` is the agreement's licensing/legal contact, used to obtain commercial entitlement or clarify intended use. It does not enable the general application-inquiry CTA or change `contactEmail`.

The owner approved the commercial subscription on 14 October 2026: €700 per seat per year, a seat being one named user on any of their computers, every release during the subscription included, no support. `commercial` in `site.json` holds these values; the homepage `#pricing` panel (also reached from `/pricing/`) and the Terms of Service read them. A content test allows only this configured price on the site. The pricing panel and the Terms of Service state that the current price is a 50% discount during the pre-release period (`commercial.discount`).

Online ordering goes through Paddle (Paddle Billing, the same PLASMICA account as quickwake.app). `paddle` in `site.json` holds the public client-side token and the yearly price id; while either is empty there is no "Buy online" button and `/checkout/` asks buyers to write to us. `/checkout/` loads Paddle.js and opens Paddle's inline form (`?seats=N` presets seats, `?discount=CODE` applies a Paddle discount code, `?_ptxn=` opens Paddle's own payment links). `public/_headers` replaces the CSP on that page only, adding `cdn.paddle.com` scripts and the `buy.paddle.com` frame; a content test keeps Paddle off every other page. Prelimina has no licence keys: the Paddle receipt is the licence record, so there is no webhook. Paddle only opens checkouts on approved domains, so the form does not load on localhost.

Application availability (`released`, `in_development`, `planned`) is shown on each application page. The current application pages cover prescribed tank roll, liquid handling, gated spillways, and reduced-gravity sloshing. Validation reports are not published yet; application pages state the question, inputs, comparison quantities, assumptions, and scope without validation disclaimers.

The feature catalogue in `src/content/capabilities.ts` was updated on 2026-10-22 using published release notes through 0.2.6, and regrouped on 2026-10-08 around the six homepage cards. It contains six groups and uses four maturity labels: **Implemented** for working functionality in the development build, **Experimental** for working functionality whose interface and defaults may still change, **In development** for partial implementation, and **Planned** for roadmap work. These describe development maturity, not a released package. Feature descriptions identify relevant method or configuration scope. The RHOXYZ reference supplied for the design is presentation inspiration, not a source of Prelimina feature claims.

For maintainers, the product sources used for earlier reviews are listed below. Paths are relative to the sibling `SlangSolvers` repository; recent release notes under `src/content/releases/` also informed this update. These sources are not published as links on the website.

| Group                     | Current product sources                                                                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Geometry without meshing  | `libs/loaders/loader_factory.cpp`, `docs/features/native-scene-authoring.md`, `docs/features/physical-inlets.md`, `docs/solvers/capability-matrix.md`                           |
| Motion & free surfaces    | `docs/features/scene-motion-core.md`, `docs/features/rigid-body-motion.md`, `docs/features/waves.md`, `docs/solvers/capability-matrix.md`, `solvers/cfd_core/config_common.hpp` |
| GPU computing             | `docs/solvers/flip/README.md`, `docs/development/deployment.md`, `scripts/release_artifacts.py`, `apps/libs/viewer/slice_plane.hpp`, `apps/libs/viewer/engine.cpp`              |
| Multiphysics              | `docs/solvers/capability-matrix.md`, `docs/solvers/{flip,fvm,firm}/README.md`, `docs/features/coupling/README.md`, `docs/solvers/fvm/features/turbulence-and-wall-treatment.md` |
| Automation & optimisation | `docs/reference/study-runner.md`, `docs/reference/simulation-results.md`, `docs/reference/python-runtime.md`, `docs/solvers/capability-matrix.md`                               |
| AI-ready setups           | `solvers/cfd_setup/`, `apps/cli/main.cpp`, `docs/features/local-simulation-assistant.md`                                                                                        |

Keep the catalogue and its homepage summaries together when revising scope or maturity. No private source, repository links, internal benchmarks, or partner media are published on the rendered site.

When replacing a concept schematic with a real capture, record the product version, model assumptions, case status, and any limits. Use explicit dimensions, compressed local media, meaningful alt text, and click-to-play for optional videos. Never present these SVG illustrations as simulation evidence.

## Rhoxyz converter

`/rho/` is an unlisted, noindex page shared by direct link: the Rhoxyz setup converter from `SlangSolvers/tools/rhoxyz_converter`, served from `public/rho/`. Its CSS is a separate file because the CSP blocks inline styles, and its scripts are minified with `esbuild --minify --legal-comments=none`. `simulation.schema.json` is the setup schema of release 0.4.2. Update the files together when the converter or the setup format changes.

## Publication and release scope

The owner approved publishing this **prelaunch design preview** on 2026-09-22. `src/content/site.json` records that website approval as `publicationApproved: true`. That website approval does not approve software releases, prices, or a general application contact service. The later instruction to publish the supplied Licence Agreement is recorded above. The site still labels its candidate illustrations and unavailable downloads explicitly.

The owner approved indexing the public website on 2026-10-28. The site allows crawling, publishes canonical URLs, an XML sitemap, and an AI-readable content map at `/llms.txt`, and redirects the former `/about/` and `/consulting/` pages to the closest current sections. The newsletter confirmation and 404 pages remain noindex. The browser app remains noindex because it is an interactive application route, not a search landing page. Noindex is not access control: the approved preview may be public, and nothing in this repository should depend on it being private.

The existing **Cloudflare Workers Static Assets** target is `prelimina-website`. Wrangler builds the Astro site before uploading `dist/`, so both a direct deployment and an existing Cloudflare Git integration receive current static output. The 404 page and security headers are included.

For direct deployment with an authorized Cloudflare account:

```sh
npx wrangler login
npm run deploy
```

Use an approved `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in an automated environment instead of interactive login. Never commit credentials. The deploy script verifies preview publication approval; opening an alpha product state requires a validated verified-release catalogue; preview approval alone is insufficient.

If the repo is already connected through Cloudflare Workers Builds, use the repository root and the deployment command `npm run deploy`. Wrangler's custom build command runs `npm run build`; a separate dashboard build command is optional. GitHub Actions checks the source independently and does not deploy. No DNS changes or new Cloudflare account are part of this iteration.

Before a public product launch:

1. Review the Terms of Service, Privacy Notice, and Refund Policy against the final products and any licence-activation data flow. Company details and the software licence are published from the supplied agreement.
2. Canonical host, canonical page URLs, sitemap, and indexing policy are configured for `https://prelimina.com`. Submit the sitemap and request recrawling in Google Search Console after deployment.
3. Integrate the **existing shared schemaVersion 2 release manifest**, owned at `SlangSolvers/schemas/release-manifest.schema.json`, when real approved releases exist. No competing release schema or fake manifest is created here. Add schema/approved-host validation, actual platform eligibility, hashes/sizes, freshness, and failure-state tests before enabling downloads or `alpha_open`.
4. Configure the agreed release/deployment process. Keep installers on their separate release host.

Outstanding publication inputs are an approved public application-inquiry address, approved genuine product media with version/case/evidence context, approved public verification/validation records, qualified release/platform information, and approved commercial offers, pricing, and support schedules. Any later indexing change requires its own decision. Website publication approval does not supply any of those approvals. No commercial price proposals or draft licence promises belong in this public repository.

No advertising, cookies, analytics, session replay, remote fonts, third-party embeds, or backend have been added.

## Legal pages

Everything legal lives under `/legal/`. The hub at `/legal/` lists each document with one line on when it applies, plus company details and third-party asset licences:

| URL | Document | Source |
| --- | --- | --- |
| `/legal/licence/` | Prelimina Licence Agreement: how anyone may use the software | Rendered at build time from `public/licenses/Prelimina-Licence-Agreement.txt` by `src/content/licence-agreement.mjs`; the .txt stays published as the plain-text copy |
| `/legal/terms/` | Terms of Service: the website and buying through Paddle | `src/pages/legal/[doc].astro` |
| `/legal/refunds/` | Refund Policy | `src/pages/legal/[doc].astro` |
| `/legal/privacy/` | Privacy Notice | `src/pages/legal/[doc].astro` |

Titles and hub summaries are in `legalPages` in `src/content/pages.ts`. The former `/terms/`, `/privacy/` and `/refunds/` URLs redirect. The Terms state that they and the order are the "commercial order terms" in section 10 of the Licence Agreement, so they must not contradict it; termination follows its section 9.

Commercial licences are sold through Paddle as Merchant of Record. Paddle's domain review requires public terms, privacy, and refund pages linked from the site. `policies` in `site.json` holds the last-updated date and the refund window (Paddle accepts 14–90 days and rejects "no refunds" wording). The terms and refund pages must keep the sentence "Paddle.com is the Merchant of Record for all our orders", and the legal entity name must match the Paddle account exactly. A content test enforces these and checks that the licence page contains the full agreement text. Update the date whenever the policies change.

## Design references

- [AmbientCSS](https://github.com/kikkupico/ambientcss): the CSS-only package is pinned; no React runtime is included.
- [Astro static pages](https://docs.astro.build/en/basics/astro-pages/).
- [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/): matches the starter repository's provider setup.

This iteration uses the supplied initial website brief as product context, with the requested skeuomorphic design taking precedence over its general visual suggestions.

## Verified desktop releases

Trusted source release automation validates the authoritative desktop download manifest (schemaVersion 2), public asset hashes and completed publication receipt before synchronizing a public projection into `src/data/releases/<version>.json`, the exact reviewed notes into `src/content/releases/<version>.md`, and `src/data/current-release.json`. It never copies private qualification evidence. The initial pointer is `null`, so the current preview remains unchanged until an approved software release is verified. No sample release is checked in.

The data loader checks identities, hashes, approved GitHub download URLs, supported platforms, note safety and newest-version selection. Existing release identities are immutable. Verified data supplies real version/date/installer links and changelog history while retaining unsupported-platform labels and licensing. Notes render as escaped text, never executable Markdown/MDX. The `alpha_open` content state requires this catalogue; synchronization does not edit the site's launch or publication-approval settings.

`/release-status.json` reports the selected public release ID, version and notes hash, or `null`. Source automation checks this actual deployed response after the existing Workers Builds connection deploys a synchronization commit. A successful push alone is not deployment verification. No new Cloudflare deployment integration is added.

Run `npm run test:releases` for a disposable build with a synthetic verified alpha catalogue. It verifies actual download links, escaped reviewed notes, deployment status and content checks without modifying the real preview or publishing fixture packages. `npm run check`, `npm run build` and `npm test` cover the checked-in empty catalogue.

## Browser app

`/app/` serves the browser build of the Prelimina viewer for the newest published desktop release. The wasm exceeds the 25 MiB per-file limit for Workers static assets, so the app lives in the R2 bucket `prelimina-web-app` instead of this repository. SlangSolvers' `release-web-app.yml` workflow builds the released source after each desktop publication, uploads `app/index.wasm`, `app/index.js` and then `app/index.html`, and updates the `app/current.json` version pointer. There are no version folders.

`worker/index.js` runs only for `/app` routes (`run_worker_first` in `wrangler.jsonc`); every other path is still a static asset. It serves the three app files at `/app/` with `Cache-Control: no-cache` and ETags, so browsers revalidate on each visit and download the wasm again only after a release, and it reports the live version at `/app/version.json`. Because `public/_headers` covers static assets only, the Worker sets its own security headers. Its CSP adds `'unsafe-inline'` for the page's bootstrap script and `'wasm-unsafe-eval'` for WebAssembly. Before the first upload, `/app/` answers 404. `tests/app-worker.test.mjs` covers the routes.

Create the bucket before deploying this configuration; a missing R2 binding fails the Workers deployment.
