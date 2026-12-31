// Searches a private-mode build for offer words, case-insensitive, in every file
// (text files line by line, images and icons as raw bytes).
// scripts/build.mjs runs it after every private build and fails on a hit that isn't
// in ALLOWED below. Run it on its own to see every hit and the reason each one is fine:
//   OFFERS_LIVE=false node scripts/build.mjs && node scripts/scan-private.mjs
import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative } from "node:path";

// The words the private site must not show: the ones asked for first, then extra
// checks for other ways an offer could slip through.
export const WORDS = [
  "297", "book a session", "session", "pick a time", "coaching", "done-for-you", "pricing", "webinar", "speaking",
  "coach", "done for you", "raving fan", "1:1", "one on one", "cal.com", "calendly", "/book", "booking", "price", "$997", "$1,497",
];

// Hits that are fine, each with the reason. `near` must appear within 80 characters of the hit.
export const ALLOWED = [
  { file: "strategy-session.html", word: "session", near: "",
    reason: "Liz asked on 17 December 2026 for this page to go live: one session with Liz, its two prices and a request form. No calendar and no payment is taken on the site; the form sends Liz a note. The page is about a session, so the word is allowed anywhere on it; every other offer word is still checked here." },
  { file: "strategy-session.html", word: "book a session", near: "with Liz",
    reason: "The page title and main heading. Liz asked on 17 December 2026 for this page to go live: one session with Liz, its two prices and a request form. No calendar and no payment is taken on the site; the form sends Liz a note." },
  { file: "strategy-session.html", word: "book a session", near: "/strategy-session",
    reason: "The page's own menu link. Liz asked on 17 December 2026 for this page to go live: one session with Liz, its two prices and a request form. No calendar and no payment is taken on the site; the form sends Liz a note." },
  { file: "strategy-session.html", word: "price", near: 'ss-price',
    reason: "Class names on the two price boxes, not text. Liz asked on 17 December 2026 for this page to go live: one session with Liz, its two prices and a request form. No calendar and no payment is taken on the site; the form sends Liz a note." },
  { file: "strategy-session.html", word: "price", near: '"price',
    reason: "The session's amount in the search-engine data for this page. Liz asked on 17 December 2026 for this page to go live: one session with Liz, its two prices and a request form. No calendar and no payment is taken on the site; the form sends Liz a note." },
  { file: "assets/strategy-pages.css", word: "price", near: "ss-price",
    reason: "Class names in the stylesheet for the strategy pages. Never shown as text." },
  { file: "assets/strategy-pages.css", word: "price", near: "price-block",
    reason: "Class names in the stylesheet for the strategy pages. Never shown as text." },
  { file: "assets/strategy-pages.css", word: "speaking", near: ".speaking-page",
    reason: "Class names for a draft page that is not built into the live site. Never shown as text." },
  { file: "index.html", word: "session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "index.html", word: "book a session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "about-liz-turnbaugh-federman.html", word: "session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "about-liz-turnbaugh-federman.html", word: "book a session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "client-driven-visibility.html", word: "session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "client-driven-visibility.html", word: "book a session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "my-team.html", word: "session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "my-team.html", word: "book a session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "privacy.html", word: "session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "privacy.html", word: "book a session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "contact.html", word: "session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "contact.html", word: "book a session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "thanks.html", word: "session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "thanks.html", word: "book a session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "404.html", word: "session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "404.html", word: "book a session", near: "/strategy-session",
    reason: "The menu link to the strategy session page, which Liz asked to go live on 17 December 2026. It shows no price." },
  { file: "sitemap.xml", word: "session", near: "/strategy-session",
    reason: "The address of the strategy session page, which Liz asked to go live on 17 December 2026." },
  { file: "toolkit/index.html", word: "session", near: "one-on-one strategy sessions for attendees",
    reason: "The attendee-only note to Liz at the bottom of the locked toolkit. The server sends this file only to visitors who entered the attendee code; tests/e2e-private.mjs checks it never reaches anyone else. No rate, calendar or payment is attached." },
  { file: "robots.txt", word: "/book", near: "Disallow: /book",
    reason: "Tells search engines not to list /book. Asked for; it names the address only, and /book redirects to /contact." },
  { file: "index.html", word: "speaking", near: 'data-track="partner_cta" data-track-location="speaking"',
    reason: "Google Analytics label on the RD Training Systems button, kept so the analytics reports don't change. Never shown on the page." },
  { file: "about-liz-turnbaugh-federman.html", word: "speaking", near: "",
    reason: "The About Liz page describes Liz as a speaker and invites event organizers to ask for information through the contact form, as its approved copy requires. It shows no rate, package, calendar or payment. The empty `near` covers this one word on this one page only; every other offer word is still blocked there." },
  { file: "toolkit/index.html", word: "raving fan", near: "For your top 10 to 15 raving fans",
    reason: "A line from the talk describing past clients, not an offer. Only sent to visitors who entered the attendee code." },
];

const TEXT = new Set([".html", ".xml", ".txt", ".js", ".css", ".csv", ".svg", ".json", ".webmanifest", ".map"]);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

export async function scanPrivate(dir, skip = []) {
  const hits = [];
  for await (const path of walk(dir)) {
    const file = relative(dir, path);
    if (skip.includes(file)) continue;
    const isText = TEXT.has(extname(path).toLowerCase());
    const buf = await readFile(path);
    const lines = isText ? buf.toString("utf8").split("\n") : [buf.toString("latin1")];
    lines.forEach((text, i) => {
      const lower = text.toLowerCase();
      for (const word of WORDS) {
        for (let at = lower.indexOf(word); at !== -1; at = lower.indexOf(word, at + 1)) {
          const around = text.slice(Math.max(0, at - 80), at + word.length + 80);
          const snippet = isText ? text.slice(Math.max(0, at - 50), at + word.length + 40).trim() : `(bytes at offset ${at})`;
          const ok = ALLOWED.find((a) => a.word === word && a.file === file && around.includes(a.near));
          hits.push({ file, line: isText ? i + 1 : 0, word, snippet, reason: ok?.reason });
        }
      }
    });
  }
  return { hits, unexplained: hits.filter((h) => !h.reason) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv[2] || new URL("../dist/", import.meta.url).pathname;
  const { hits, unexplained } = await scanPrivate(dir);
  for (const h of hits) console.log(`${h.reason ? "ok  " : "HIT "} ${h.file}:${h.line}  "${h.word}"  ${h.snippet}${h.reason ? `\n      why it's fine: ${h.reason}` : ""}`);
  console.log(`\n${hits.length} hit(s), ${unexplained.length} unexplained`);
  process.exit(unexplained.length ? 1 : 0);
}
