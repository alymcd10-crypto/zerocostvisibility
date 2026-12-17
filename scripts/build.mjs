// Copies site/ to dist/ and fills in {{SITE_URL}} from site.config.json, so the
// address in canonical links, Open Graph tags, JSON-LD, the sitemap and robots.txt
// lives in one place. Netlify runs this on every deploy (see netlify.toml).
//
// It also applies the OFFERS_LIVE switch (netlify/lib/offers-mode.mjs). Text inside
// {{#live}}…{{/live}} is built only when OFFERS_LIVE=true; text inside
// {{#private}}…{{/private}} only when it isn't. The markers may sit inside a comment
// (<!--{{#live}}--> or /*{{#live}}*/) and are always removed. Hidden text is cut from
// the files, never hidden with CSS, so it doesn't reach visitors at all.
import { cp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { attendeeInquiryOn, offersLive } from "../netlify/lib/offers-mode.mjs";
import { applyMode } from "./markers.mjs";
import { scanPrivate } from "./scan-private.mjs";

const root = new URL("..", import.meta.url).pathname;
const { siteUrl } = JSON.parse(await readFile(join(root, "site.config.json"), "utf8"));
if (!/^https:\/\/[^/]+$/.test(siteUrl)) throw new Error(`siteUrl must look like https://example.com (no trailing slash), got ${siteUrl}`);
const live = offersLive(process.env.OFFERS_LIVE);
// The attendee-only inquiry form lives inside the locked toolkit, in private mode only.
const pilot = !live && attendeeInquiryOn(process.env.ATTENDEE_INQUIRY);

// Whole files that belong to one mode only (paths inside site/).
const LIVE_ONLY = ["book.html", "assets/img/liz-speaking.jpg"];
// strategy-session.html is the private-mode way to request a session; the full site sells its
// session on book.html instead, so the two never appear together.
const PRIVATE_ONLY = ["contact.html", "404.html", "strategy-session.html"];

// Draft pages under review. They are built into Deploy Previews and
// branch deploys only, never into a production deploy, so the live site cannot serve them
// by direct URL until they are approved. Netlify sets CONTEXT on every build. Each page
// carries noindex and nothing on the site links to them. To launch them, remove them from
// this list, take noindex off, and add them to the sitemap and navigation.
// strategy-session.html launched 17 December 2026 (the request form, no calendar or payment yet). Its
// stylesheet is still shared with the remaining drafts, so it ships too.
const DRAFT_ONLY = ["system.html", "about.html", "speaking.html"];
const drafts = process.env.CONTEXT !== "production";

const src = join(root, "site");
const out = join(root, "dist");
await rm(out, { recursive: true, force: true });
await cp(src, out, { recursive: true });
for (const f of live ? PRIVATE_ONLY : LIVE_ONLY) await rm(join(out, f), { force: true });
if (!drafts) for (const f of DRAFT_ONLY) await rm(join(out, f), { force: true });

let files = 0;
async function fill(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await fill(path);
    else if ([".html", ".xml", ".txt", ".js", ".css"].includes(extname(entry.name))) {
      const text = await readFile(path, "utf8");
      let next;
      try {
        next = applyMode(text, live, { pilot }).replaceAll("{{SITE_URL}}", siteUrl);
      } catch (err) {
        throw new Error(`${path.slice(out.length + 1)}: ${err.message}`);
      }
      if (next !== text) {
        await writeFile(path, next);
        files++;
      }
    }
  }
}
await fill(out);
console.log(`Built dist/ for ${siteUrl} (${files} files filled in), offers ${live ? "LIVE" : "hidden (private mode)"}, draft pages ${drafts ? "included" : "left out (production)"}`);

// Private mode must never ship an offer word that isn't on the reviewed list in
// scripts/scan-private.mjs. A stray one fails the build, so the deploy never goes out.
if (!live) {
  // Draft pages describe the offer on purpose. They only exist outside production (see
  // DRAFT_ONLY above), so the check skips them there and covers every other file as before.
  const { unexplained } = await scanPrivate(out, drafts ? DRAFT_ONLY : []);
  if (unexplained.length) {
    for (const h of unexplained) console.error(`  ${h.file}:${h.line}  "${h.word}"  ${h.snippet}`);
    throw new Error(`Private mode: ${unexplained.length} offer word(s) in dist/ (listed above). Remove them, or explain them in scripts/scan-private.mjs.`);
  }
  console.log("Private mode check: no unexplained offer words in dist/");
}
