// End-to-end check of every link, tab and button. Start tests/dev-server.ts first.
// __SITE_LIVE__ makes site.js submit forms and send events as it does on Netlify.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// Uses the project's Playwright if installed, else a global one (NODE_PATH=$(npm root -g)).
const { chromium } = createRequire(import.meta.url)('playwright');

const PORT = process.env.PORT || 8888;
const BASE = `http://localhost:${PORT}`;
const SHOTS = process.env.SHOTS || '';
const results = [];
async function step(name, fn) {
  try { await fn(); results.push(['PASS', name]); }
  catch (e) { results.push(['FAIL', name, e.message.split('\n').filter(Boolean).slice(0, 8).join(' | ')]); }
}
const events = (page) => page.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a)).filter((a) => a[0] === 'event').map((a) => [a[1], a[2] || {}]));
const state = async () => (await fetch(`http://localhost:${PORT}/__test/state`)).json();

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addInitScript(() => { window.__SITE_LIVE__ = true; });
// Cal.com's real script can't load in a test; an empty stand-in lets the page queue its commands.
await ctx.route('https://app.cal.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
const gaRequests = [];
await ctx.route('https://connect.facebook.net/**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
await ctx.route('https://www.googletagmanager.com/**', (r) => { gaRequests.push(r.request().url()); return r.fulfill({ contentType: 'text/javascript', body: '' }); });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
const page = await ctx.newPage();
const consoleErrors = [];
page.on('pageerror', (e) => consoleErrors.push(`${page.url()}: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text()) && !/status of 40[13]/.test(m.text())) consoleErrors.push(`${page.url()}: ${m.text()}`); });

// ---- 1. The toolkit is locked: QR link for the review slide shows the code page at the same URL
await step('review slide QR (/reviews) lands on the code page, toolkit HTML not sent', async () => {
  const r = await ctx.request.get(`${BASE}/reviews`, { maxRedirects: 0 });
  assert.equal(r.status(), 302);
  assert.equal(r.headers().location, '/toolkit/?utm_source=rd-training&utm_medium=qr&utm_campaign=reset2026&utm_content=slide22#step2');
  await page.goto(`${BASE}/reviews`);
  assert.match(page.url(), /\/toolkit\/\?utm_source=rd-training&utm_medium=qr&utm_campaign=reset2026&utm_content=slide22#step2$/);
  assert.equal(await page.locator('#gate-title').innerText(), 'Enter your attendee code');
  assert.ok(await page.locator('#gate-hint').isVisible(), 'deep-link hint visible');
  const html = await (await fetch(`http://localhost:${PORT}/toolkit/`)).text();
  assert.ok(!html.includes('tpl-review'), 'toolkit content leaked without cookie');
  assert.ok(!html.includes('STARPOWER'), 'code leaked into the page');
});

await step('wrong code shows an error and is tracked', async () => {
  await page.fill('#gate-email', 'agent@example.com');
  await page.fill('#gate-code', 'nope');
  await page.click('#gate-form button[type=submit]');
  await page.locator('#gate-error').waitFor({ state: 'visible' });
  assert.match(await page.locator('#gate-error').innerText(), /doesn't match/);
  assert.ok((await events(page)).some(([n]) => n === 'toolkit_code_fail'));
});

await step('the event code before its opening date says when the toolkit opens', async () => {
  // Today is before 15 December 2026 in this test run; after that date this step is skipped.
  if (Date.now() >= Date.parse('2026-12-15T00:00:00-05:00')) return;
  await page.fill('#gate-code', 'RESET2026');
  await page.click('#gate-form button[type=submit]');
  await page.locator('#gate-error').waitFor({ state: 'visible' });
  assert.match(await page.locator('#gate-error').innerText(), /opens on December 15/);
});

await step('right code (lower case) unlocks and lands on the review request (#step2)', async () => {
  await page.fill('#gate-code', ' starpower ');
  await Promise.all([page.waitForURL(/#step2$/), page.waitForLoadState('load'), page.click('#gate-form button[type=submit]')]);
  await page.locator('#tpl-review').waitFor();
  await page.waitForTimeout(400);
  const top = await page.locator('#step2').evaluate((el) => el.getBoundingClientRect().top);
  assert.ok(top > -5 && top < 200, `#step2 top at ${top}`);
  const s = await state();
  assert.ok(s.forms.some((f) => f['form-name'] === 'toolkit-access' && f.email === 'agent@example.com'), 'Netlify form submitted');
  assert.deepEqual(s.access.at(-1), { email: 'agent@example.com', source: 'slide22' });
});

await step('closing-slide QR (/starpower) opens the toolkit directly once unlocked', async () => {
  await page.goto(`${BASE}/starpower`);
  assert.match(page.url(), /utm_content=closing-slide/);
  assert.ok(await page.locator('#tk-title').isVisible());
});

await step('REset closing-slide QR (/reset) and /rd open the toolkit with their UTM tags', async () => {
  const r = await ctx.request.get(`${BASE}/reset`, { maxRedirects: 0 });
  assert.equal(r.status(), 302);
  assert.equal(r.headers().location, '/toolkit/?utm_source=rd-training&utm_medium=qr&utm_campaign=reset2026&utm_content=closing-slide');
  await page.goto(`${BASE}/reset`);
  assert.match(page.url(), /\/toolkit\/\?utm_source=rd-training&utm_medium=qr&utm_campaign=reset2026&utm_content=closing-slide$/);
  assert.ok(await page.locator('#tk-title').isVisible());
  await page.goto(`${BASE}/rd`);
  assert.match(page.url(), /\/toolkit\/\?utm_source=rd-training.*utm_content=short-link$/);
});

await step('the team and mentor page is back at /my-team, with one H1 and a link to About Liz', async () => {
  const r = await ctx.request.get(`${BASE}/my-team`, { maxRedirects: 0 });
  assert.equal(r.status(), 200);
  await page.goto(`${BASE}/my-team`);
  assert.equal(await page.locator('h1').count(), 1);
  assert.ok(await page.locator('nav a[href="/about-liz-turnbaugh-federman"]').count());
});

await step('About Liz: one H1 with the hyphenated name, required sections, full answers in the HTML, no phone number', async () => {
  const html = await (await ctx.request.get(`${BASE}/about-liz-turnbaugh-federman`)).text();
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /<h1[^>]*>Liz Turnbaugh-Federman<\/h1>/);
  assert.ok(!html.includes('Turnbaugh Federman",') || html.includes('"alternateName": "Liz Turnbaugh Federman"'));
  assert.equal(html.replace('"alternateName": "Liz Turnbaugh Federman"', '').includes('Turnbaugh Federman'), false);
  for (const id of ['client-driven-visibility-system', 'speaking', 'frequently-asked-questions']) assert.ok(html.includes(`id="${id}"`), id);
  assert.equal((html.match(/<details>/g) || []).length, 8);
  assert.ok(html.includes('Liz does not personally purchase individual real estate leads.'));
  assert.equal(/tel:|847-343/.test(html), false);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const ids = new Set(graph.map((n) => n['@id']));
  const refs = JSON.stringify(graph).match(/\{"@id":"[^"]+"\}/g).map((r) => JSON.parse(r)['@id']);
  for (const ref of refs) assert.ok(ids.has(ref), `dangling @id ${ref}`);
  assert.equal(graph.filter((n) => n['@type'] === 'Person').length, 1);
});

// ---- 2. Every internal link resolves, and every #anchor exists on its target page
const pages = ['/', '/client-driven-visibility', '/about-liz-turnbaugh-federman', '/my-team', '/book', '/privacy', '/thanks', '/attendee/', '/toolkit/'];
const linkProblems = [];
let linkCount = 0;
for (const p of pages) {
  await page.goto(BASE + p);
  const links = await page.$$eval('a[href]', (as) => as.map((a) => [a.getAttribute('href'), a.getAttribute('rel') || '']));
  for (const [href, rel] of new Map(links)) {
    if (/^(tel|mailto):/.test(href)) continue;
    linkCount++;
    const url = new URL(href, BASE + p);
    // The one outside link we mean to have: the RD Training Systems partner site. It must open safely.
    if (url.host === 'rdtrainingsystems.com' || url.host === 'www.listingsbyleslie.com') {
      if (!/noopener/.test(rel)) linkProblems.push(`${p}: ${href} needs rel="noopener"`);
      continue;
    }
    if (url.host !== new URL(BASE).host) { linkProblems.push(`${p}: external link ${href}`); continue; }
    const res = await ctx.request.get(url.toString());
    if (res.status() !== 200) { linkProblems.push(`${p}: ${href} → ${res.status()}`); continue; }
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!(await res.text()).includes(`id="${id}"`)) linkProblems.push(`${p}: ${href} → no #${id} on target`);
    }
  }
  const missingCopy = await page.$$eval('[data-copy]', (bs) => bs.filter((b) => !document.getElementById(b.dataset.copy)).map((b) => b.dataset.copy));
  missingCopy.forEach((id) => linkProblems.push(`${p}: copy button target #${id} missing`));
  const untyped = await page.$$eval('button:not([type])', (bs) => bs.length);
  if (untyped) linkProblems.push(`${p}: ${untyped} button(s) without type`);
}
await step(`all ${linkCount} internal links and anchors resolve`, async () => assert.deepEqual(linkProblems, []));

// ---- 3. Header navigation, clicked for real on every page
await step('header links go where they say on every page', async () => {
  const expected = [['Home', /\/$/], ['About Liz', /\/about-liz-turnbaugh-federman$/], ['Attendee Toolkit', /\/toolkit\/$/], ['Contact', /\/book#contact$/], ['Book a session', /\/book$/]];
  for (const p of pages) {
    for (const [text, re] of expected) {
      await page.goto(BASE + p);
      await page.locator('.site-header nav a', { hasText: text }).click();
      await page.waitForLoadState('load');
      assert.match(page.url(), re, `${p} → ${text}`);
    }
    await page.goto(BASE + p);
    await page.locator('.brand').click();
    await page.waitForLoadState('load');
    assert.equal(new URL(page.url()).pathname, '/', `${p} → logo`);
  }
});

await step('home page buttons go to the right place', async () => {
  const buttons = [['Book a session', /\/book$/], ['Heard me speak? Open the toolkit', /\/toolkit\/$/],
    ['Book a session', /\/book$/], ['Open the toolkit', /\/toolkit\/$/], ['Send a note', /\/book#contact$/]];
  for (const [text, re] of buttons) {
    await page.goto(BASE + '/');
    await page.getByRole('link', { name: text, exact: false }).first().click();
    await page.waitForLoadState('load');
    assert.match(page.url(), re, text);
  }
  await page.goto(BASE + '/');
  await page.locator('#meet-title ~ .actions a').click();
  await page.waitForLoadState('load');
  assert.match(page.url(), /\/book$/);
  const ev = await events(page);
  assert.ok(Array.isArray(ev));
});

// ---- 3b. The Setup page and the new offer
await step('Phase 1: /setup forwards to the Book page and nothing links to it', async () => {
  const r = await ctx.request.get(BASE + '/setup', { maxRedirects: 0 });
  assert.equal(r.status(), 302);
  assert.equal(r.headers()['location'], '/book');
  await page.goto(BASE + '/book');
  assert.equal(await page.locator('#c-topic').inputValue(), 'Booking a Visibility Session');
});

await step('Book page: Cal.com fallback appears after 8 seconds when the calendar never loads', async () => {
  const p = await ctx.newPage();
  await p.goto(BASE + '/book');
  assert.ok(await p.locator('#booking-fallback').isHidden());
  await p.locator('#booking-fallback').waitFor({ state: 'visible', timeout: 10000 });
  assert.equal(await p.locator('#booking-fallback-link').getAttribute('href'), 'https://cal.com/liz-turnbaugh-federman-realtor-n8x6v9/visibility-session');
  assert.ok((await events(p)).some(([n, d]) => n === 'booking_embed_fallback' && d.reason === 'timeout'));
  await p.close();
});

await step('built pages carry the site address, the sitemap is right, robots keeps the gate private', async () => {
  const home = await (await ctx.request.get(BASE + '/')).text();
  assert.ok(!home.includes('{{SITE_URL}}'), 'placeholder filled');
  const { siteUrl } = JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));
  assert.ok(home.includes(`<link rel="canonical" href="${siteUrl}/">`));
  const ld = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const offers = ld['@graph'].find((n) => n['@type'] === 'ProfessionalService').makesOffer.map((o) => [o.name, o.price]);
  assert.deepEqual(offers, [['The Client-Driven Visibility Session', '297']]);
  const sitemap = await (await ctx.request.get(BASE + '/sitemap.xml')).text();
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]), [`${siteUrl}/`, `${siteUrl}/client-driven-visibility`, `${siteUrl}/about-liz-turnbaugh-federman`, `${siteUrl}/my-team`, `${siteUrl}/book`]);
  const robots = await (await ctx.request.get(BASE + '/robots.txt')).text();
  for (const path of ['/toolkit/', '/attendee/', '/thanks']) assert.ok(robots.includes(`Disallow: ${path}`), path);
});

// ---- 3c. Copy rules and look, on every page
await step('copy rules: no em dashes, banned words or "coach" in visible text; the method stays behind the gate', async () => {
  const problems = [];
  for (const p of pages) {
    await page.goto(BASE + p);
    // The hero line "Not a coach. A working agent..." is required by the brief, so it is the one allowed use.
    const text = (await page.evaluate(() => document.body.innerText + ' ' + document.title + ' ' +
      [...document.querySelectorAll('meta[name="description"], meta[property^="og:"]')].map((m) => m.content).join(' ')))
      .replace('Not a coach. A working agent', '');
    for (const bad of ['—', 'elevate', 'unlock', 'leverage', 'game-changer', 'coach', '90-day', '90 day', '61–90', 'week by week']) {
      if (text.toLowerCase().includes(bad)) problems.push(`${p}: "${bad}"`);
    }
    // The talk is now "Client-Driven Visibility"; the old name and old deck numbers must not come back.
    for (const old of ['zero-cost', 'zero cost', '$45m', '115+', '121%', 'list-to-sale']) {
      if (text.toLowerCase().includes(old)) problems.push(`${p}: old wording "${old}"`);
    }
    // Say each thing once: these appear at most once per page
    const visible = await page.evaluate(() => document.body.innerText);
    for (const once of ['$46.5M', '$379K', '120+', 'Google Meet', '$997', '$1,497']) {
      const n = visible.split(once).length - 1;
      if (n > 1) problems.push(`${p}: "${once}" appears ${n} times`);
    }
    if (p !== '/toolkit/') {
      for (const secret of ['I ask for it', 'Hand them the post', 'ninety-second ask', 'recommendation ask', 'screenshot of the post', 'They post about', 'They recommend', 'They review', 'Facebook group', 'client post']) {
        if (text.includes(secret)) problems.push(`${p}: gated text "${secret}" on a public page`);
      }
    }
  }
  const coach = /\bcoach/i;
  const ld = (await (await ctx.request.get(BASE + '/')).text()).match(/ld\+json">([\s\S]*?)<\/script>/)[1];
  if (coach.test(ld)) problems.push('JSON-LD mentions coaching');
  assert.deepEqual(problems, []);
});

await step('look: no stretched images, every image has width and height', async () => {
  const problems = [];
  for (const p of pages) {
    await page.goto(BASE + p);
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } });
    await page.waitForTimeout(300);
    const found = await page.evaluate(() => {
      const out = [];
      for (const img of document.images) {
        if (!img.complete || !img.naturalWidth || !img.offsetWidth) continue;
        const cs = getComputedStyle(img);
        const ratio = img.offsetWidth / img.offsetHeight, natural = img.naturalWidth / img.naturalHeight;
        if (cs.objectFit !== 'cover' && cs.objectFit !== 'contain' && Math.abs(ratio - natural) / natural > 0.02) out.push(`stretched: ${img.getAttribute('src')}`);
        if (!img.getAttribute('width') || !img.getAttribute('height')) out.push(`no width/height: ${img.getAttribute('src')}`);
      }
      return out;
    });
    found.forEach((f) => problems.push(`${p}: ${f}`));
  }
  assert.deepEqual(problems, []);
});

await step('stylesheet: original cream, navy and gold look with the pink accents', async () => {
  const css = readFileSync(new URL('../site/assets/site.css', import.meta.url), 'utf8');
  for (const token of ['--navy:#1C2536', '--paper:#F8F5EF', '--gold:#A88445', '--blush:#F9EEEE', '--pink:#F2C4CC', '--rose:#8E3F55', 'Libre Franklin']) {
    assert.ok(css.includes(token), token);
  }
});

// ---- 4. Toolkit tabs, copy buttons, print, CTA
await step('each toolkit tab scrolls to its section and highlights', async () => {
  await page.goto(BASE + '/toolkit/');
  for (const id of ['step1', 'step2', 'step3', 'ai', 'calendar', 'score']) {
    await page.locator(`.tk-tabs a[href="#${id}"]`).click();
    // Smooth scroll covers longer distances now the review section holds the worksheets: wait for it to settle.
    await page.waitForFunction((sel) => { const t = document.querySelector(sel).getBoundingClientRect().top; return t > -5 && t < 200; }, '#' + id, { timeout: 3000 }).catch(() => {});
    const top = await page.locator('#' + id).evaluate((el) => el.getBoundingClientRect().top);
    assert.ok(top > -5 && top < 200, `#${id} top ${top}`);
    assert.equal(await page.locator(`.tk-tabs a[href="#${id}"]`).getAttribute('aria-current'), 'true', `${id} tab highlighted`);
  }
});

await step('all 17 copy buttons copy the exact template text', async () => {
  await page.goto(BASE + '/toolkit/');
  const ids = await page.$$eval('[data-copy]', (bs) => bs.map((b) => b.dataset.copy));
  assert.equal(ids.length, 17);
  for (const id of ids) {
    const btn = page.locator(`[data-copy="${id}"]`);
    await btn.click();
    await page.waitForFunction((el) => el.textContent === 'Copied', await btn.elementHandle(), { timeout: 2000 });
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    const text = (await page.locator('#' + id).innerText()).trim();
    assert.equal(clip, text, `${id} clipboard`);
  }
  const copies = (await events(page)).filter(([n]) => n === 'copy_template');
  assert.equal(copies.length, 17);
  assert.ok(copies.every(([, d]) => d.template_name && d.section), 'events carry template name and section');
});

await step('print button and bottom CTA work', async () => {
  await page.evaluate(() => { window.print = () => { window.__printed = true; }; });
  await page.locator('[data-print]').click();
  assert.ok(await page.evaluate(() => window.__printed));
  await page.locator('.cta-band').click();
  await page.waitForLoadState('load');
  assert.match(page.url(), /\/book$/);
});

// ---- 5. Booking and contact forms
const builtInConfig = (r) => r.fulfill({ contentType: 'text/javascript', body: "window.SITE_CONFIG = { ga4Id: '', bookingProvider: 'built-in', bookingUrl: '' };" });
await step('built-in calendar: request a time, then it shows as taken', async () => {
  await page.route('**/assets/config.js', builtInConfig);
  await page.goto(BASE + '/book');
  await page.locator('.cal-grid button.cal-day').first().waitFor();
  const day = page.locator('.cal-grid button.cal-day[aria-pressed="true"]');
  const dayLabel = await day.getAttribute('aria-label');
  await day.click();
  const slot = page.locator('.slot-list .slot:not([disabled])').first();
  const time = await slot.innerText();
  await slot.click();
  await page.fill('#b-name', 'Test Agent');
  await page.fill('#b-email', 'test@example.com');
  await page.click('#booking-form button[type=submit]');
  await page.locator('#booking-status').waitFor({ state: 'visible' });
  assert.match(await page.locator('#booking-status').innerText(), /Your time is held/);
  assert.ok((await events(page)).some(([n, d]) => n === 'generate_lead' && d.form === 'booking'));
  assert.ok((await state()).forms.some((f) => f['form-name'] === 'booking'), 'Liz notified');
  await page.reload();
  await page.locator('.cal-grid button.cal-day').first().waitFor();
  const sameDay = page.locator(`.cal-grid button[aria-label="${dayLabel}"]`);
  if (await sameDay.count()) {
    await sameDay.click();
    const slots = await page.locator('.slot-list .slot').allInnerTexts();
    assert.ok(slots.includes(`${time} · Taken`), `slot shows taken: ${slots}`);
  } // otherwise that booking filled the day, and the day is correctly no longer offered
  await page.unroute('**/assets/config.js', builtInConfig);
});

await step('live config: Book page loads Liz\'s Cal.com booking link', async () => {
  const p = await ctx.newPage();
  await p.goto(BASE + '/book');
  assert.ok(await p.locator('#booker').isHidden(), 'built-in calendar hidden');
  const inline = (await p.evaluate(() => (window.Cal.q || []).map((a) => Array.from(a)))).find(([c]) => c === 'inline');
  assert.equal(inline[1].calLink, 'liz-turnbaugh-federman-realtor-n8x6v9/visibility-session');
  await p.close();
});

await step('with a Cal.com link set, the Book page uses Cal.com instead of the built-in calendar', async () => {
  const cal = await ctx.newPage();
  await cal.route('**/assets/config.js', (r) => r.fulfill({ contentType: 'text/javascript',
    body: "window.SITE_CONFIG = { ga4Id: '', bookingProvider: 'cal', bookingUrl: 'liz-federman/visibility-session' };" }));
  await cal.goto(BASE + '/book');
  assert.ok(await cal.locator('#booker').isHidden(), 'built-in calendar hidden');
  const queued = await cal.evaluate(() => (window.Cal && window.Cal.q || []).map((args) => Array.from(args)));
  const inline = queued.find(([cmd]) => cmd === 'inline');
  assert.deepEqual(inline && [inline[1].elementOrSelector, inline[1].calLink], ['#booking-embed', 'liz-federman/visibility-session']);
  assert.ok(queued.some(([cmd, o]) => cmd === 'on' && o.action === 'bookingSuccessfulV2'), 'booking tracked');
  assert.match(await cal.locator('#booking-note').innerText(), /calendar invite right away/);
  await cal.close();
});

await step('server rejects a Sunday and a far-future date', async () => {
  for (const date of ['2026-11-01', '2099-01-06']) {
    const r = await ctx.request.post(`${BASE}/api/bookings`, { data: { date, time: '9:00 AM', name: 'x', email: 'x@y.co' } });
    assert.equal(r.status(), 400, date);
  }
});

await step('contact form sends and is tracked', async () => {
  await page.goto(BASE + '/book#contact');
  await page.fill('#c-name', 'Test Agent');
  await page.fill('#c-email', 'test@example.com');
  await page.click('#contact-form button[type=submit]');
  await page.locator('#contact-status').waitFor({ state: 'visible' });
  assert.match(await page.locator('#contact-status').innerText(), /on its way/);
  assert.ok((await state()).forms.some((f) => f['form-name'] === 'contact'));
  assert.ok((await events(page)).some(([n, d]) => n === 'generate_lead' && d.form === 'contact'));
});

// ---- 6. Phone layout, accessibility
const axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await phone.addCookies(await ctx.cookies());
const mp = await phone.newPage();
for (const p of pages) {
  await step(`phone ${p}: no sideways scroll, no axe violations`, async () => {
    await mp.goto(BASE + p);
    await mp.waitForTimeout(300);
    const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.equal(overflow, 0, `overflow ${overflow}px`);
    await mp.addScriptTag({ content: axe });
    const v = await mp.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`));
    assert.deepEqual(v, []);
  });
}
if (SHOTS) {
  await mp.goto(BASE + '/toolkit/'); await mp.screenshot({ path: `${SHOTS}/toolkit-phone.png`, fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(BASE + '/toolkit/'); await page.screenshot({ path: `${SHOTS}/toolkit-desktop.png`, fullPage: true });
  const anon = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await anon.goto(BASE + '/toolkit/'); await anon.screenshot({ path: `${SHOTS}/gate-desktop.png`, fullPage: true });
  await page.goto(BASE + '/'); await page.screenshot({ path: `${SHOTS}/home-desktop.png` });
  await page.goto(BASE + '/book'); await page.locator('.cal-grid button').first().waitFor(); await page.screenshot({ path: `${SHOTS}/book-desktop.png`, fullPage: true });
}

await step('GA4 tag loads with the site\'s measurement ID', async () => {
  assert.ok(gaRequests.some((u) => u.includes('gtag/js?id=G-BCQSFNG9DF')), `requests: ${gaRequests.slice(0, 2)}`);
  await page.goto(BASE + '/');
  const config = await page.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a)).find((a) => a[0] === 'config'));
  assert.deepEqual(config, ['config', 'G-BCQSFNG9DF']);
});

await step('no Tag Manager container or other measurement ID is requested; custom events still reach the dataLayer', async () => {
  // gtmId is empty in assets/config.js, so the only Google request is the GA4 tag.
  const stray = gaRequests.filter((u) => !u.includes('gtag/js?id=G-BCQSFNG9DF'));
  assert.deepEqual(stray, []);
  await page.goto(BASE + '/');
  const result = await page.evaluate(() => {
    const el = document.querySelector('[data-track]');
    el.addEventListener('click', (e) => e.preventDefault());
    el.click();
    const plain = window.dataLayer.filter((e) => e && typeof e.event === 'string');
    return {
      name: el.getAttribute('data-track'),
      started: plain.some((e) => e.event === 'gtm.js' && typeof e['gtm.start'] === 'number'),
      pushed: plain.filter((e) => e.event !== 'gtm.js'),
    };
  });
  assert.equal(result.started, false, 'gtm.start was pushed although no container is configured');
  const click = result.pushed.find((e) => e.event === result.name);
  assert.ok(click && 'location' in click && 'link_text' in click, JSON.stringify(result.pushed));
  assert.ok((await events(page)).some(([n]) => n === result.name));
});

await step('no JavaScript errors on any page', async () => assert.deepEqual(consoleErrors, []));
await browser.close();

for (const r of results) console.log(r.join('  '));
const failed = results.filter((r) => r[0] === 'FAIL').length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
