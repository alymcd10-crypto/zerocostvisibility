# Liz Turnbaugh Federman: Talk, Toolkit and Site

# Update, 16 November 2026

This section supersedes anything below that disagrees with it.

- **Talk renamed:** "The Client-Driven Visibility System" (deck v8, now v9). Starpower and "Booked Solid" are gone from the deck.
- **Domain:** clientdrivenvisibility.com, registered at Netlify and set as the primary domain. The old zerocostvisibility.netlify.app address keeps working.
- **Live site:** Phase 1, merged 16 November. Phase 2 (the Visibility Setup) is retired from the public site.
- **Attendee code:** RESET2026 on the slides. It opens the toolkit from midnight Eastern on 15 December 2026; before then the toolkit page says when it opens, even if the code is also listed in the Netlify setting. `TOOLKIT_CODE` in Netlify holds the codes that work at any time, so keep a private testing code there. If `TOOLKIT_CODE` isn't set, STARPOWER works. RDTraining2026 works only if it's listed in `TOOLKIT_CODE`. To add a future event's code, add it to `EVENT_CODES` in `netlify/lib/access-token.ts` with its opening time.
- **Numbers on the site:** $379K to $46.5M, 120+ reviews, 72% of 2026 business from relationships, $0 spent buying leads.
- **Deck v9 changes from v8:** code RESET2026 on slides 25, 30, 31 and in the notes; clientdrivenvisibility.com on slides 30 and 31; new QR codes (slide 25 opens `/reviews`, slide 30 opens `/reset`), both checked by decoding; slide 8 changed from 75% / 25% to 72% / 28% to match "2026 YTD".
- **Toolkit:** now holds every worksheet and prompt the v8 appendix promises: group scorecard, Day 5 and Day 10 follow-ups, Day 14 stop, review tracker (with a blank CSV), client draft-polish prompt, 30-day reuse schedule, "Be everywhere they look", listing rewrite prompt, and the sixteen-question self-score. The slide-by-slide gaps listed in section 3 below are closed.
- **Review request** in the toolkit now matches v8 ("Hi friends…"), which drops "If you were happy" and the suggested phrases, so the Google review-policy concern in section 8 is resolved.

**Still only the account owner can do (Netlify dashboard):**
1. Forms: enable form detection, then add an email notification. Until then contact messages reach no one.
2. Optional: set `TOOLKIT_SECRET` to a long random value.

**Still open with Liz:** the date behind $46.5M (the hero footnote has no date), and whether 75% belongs anywhere as a 2025 figure.


Master document. Written 10 November 2026. It covers the talk, the website, the offer, and what is still open, in the order the presentation runs.

## 1. Where things stand

| Piece | Status |
|---|---|
| Talk | "Roadmap to Being Booked Solid", 31 slides plus a 12-page appendix (v7 speaker notes). Delivered at RD Training Systems' REset Executive Training, 15–16 December 2026, The Ritz-Carlton, Tysons Corner, McLean, VA. |
| Live site | https://zerocostvisibility.netlify.app shows the Phase 2 version (session plus the $997 / $1,497 Visibility Setup). |
| Preview site | https://deploy-preview-3--zerocostvisibility.netlify.app shows the Phase 1 version (one session, RD Training Systems as partner). This is the version that matches the talk. It is not live yet. |
| Offer | Three-door structure proposed (section 4). Not approved and not built. The preview still shows one price, $297. |
| Toolkit | Built and locked behind the attendee code. Five things the talk promises are not in it yet (section 3). |

**The one decision that unblocks everything else:** Liz picks Phase 1. Once she does, the preview is merged and becomes the live site.

## 2. The talk

- **Event:** The REset Executive Training, RD Training Systems. Tuesday 15 and Wednesday 16 December 2026, 9:00 AM to 4:30 PM. Liz's slot within the two days is not confirmed.
- **Structure (v7):** her story and numbers (slides 1–8), the service that earns the ask (9–13), the three steps (14–27), AI search (28–29), close (30–31).
- **The three steps:** They post about me. They recommend me. They review me.
- **Numbers used:** $379K first year, $33.9M in 2025 (59 closings), $40.1M closed through 16 October 2026 (65 transactions, 8 pending), about $45M on pace, 115+ reviews (64 Zillow, 42 Google, 9+ Facebook), 72% relationship-driven, 28% team pipeline, 121% list-to-sale ratio, $1.4M from one ChatGPT inquiry.
- **What the close asks for (slide 31):** scan the code, open the toolkit with the code STARPOWER, and book the one-hour Zero-Cost Visibility Session from the link in the toolkit.

**Deck versions**

| Version | What it is |
|---|---|
| v3 | The 42-slide deck supplied in October. |
| v4 | v3 with the cover, placeholders, template names and speaker notes corrected; QR codes added to the last slide and the review slide. |
| v5 | v4 with the cover date changed to December 2026. |
| v7 | The streamlined 31-slide version with speaker notes, made outside this project. The current talk. |

**Still to fix in v7**
1. The footer on every page says "NOV 2026". The talk is in December.
2. The appendix pages say "Starpower toolkit site". It should say the attendee toolkit, or RD Training Systems.
3. The year-to-date numbers stop at 16 October. They need refreshing before 15 December, in the deck and on the site together.
4. Slide 13 offers 20% off the custom closing board by QR code. Confirm whose offer that is and where the code points.

## 3. Slide by slide: what the talk promises and where it lives

Every time Liz says "it's in your toolkit", an attendee will look for it. This is the check.

| Slide | What Liz says | On the site | Status |
|---|---|---|---|
| 11 | Six touches across the first year | Toolkit, "First year" | Ready |
| 13 | Closing board, scan for 20% off | Nothing | Not on site. Decide if it should be. |
| 15 | Five seller post templates | Toolkit, "Client posts", 01–05 | Ready |
| 16 | Three buyer posts | Toolkit, "Client posts", 06–08 | Ready |
| 18 | The scorecard for choosing groups | Nothing | **Missing** |
| 22 | All four versions of the ask text | Toolkit, "Group asks", 01–04 | Ready |
| 24 | Day 5, 10 and 14 follow-ups | One sentence naming the days | **Partial.** The follow-up messages themselves are missing. |
| 24 | The tracking sheet | Nothing | **Missing** |
| 24 | The prompt that helps a client write the review | Nothing | **Missing** |
| 25–26 | The full review request and both links, "scan this" | Toolkit, "Reviews". The slide QR opens it directly. | Ready |
| 27 | The eleven-step schedule, day by day | A three-line summary | **Partial** |
| 28 | The prompt to rewrite a listing for AI | Nothing | **Missing** |
| 29 | Four parts of showing up in AI search | Toolkit, "AI search" | Ready |
| 29 | The sixteen-question self-score | Nothing | **Missing** |
| 31 | Code STARPOWER opens the toolkit | Works | Ready |
| 31 | The session link is in the toolkit | "Make it yours" at the bottom of the toolkit | Ready |

**Seven gaps to close before 15 December:** group scorecard, follow-up messages, tracking sheet, client review prompt, eleven-step schedule, listing prompt, sixteen-question self-score. If Liz has these in any form, they take about a day to add.

## 4. The offer

### What is on the preview now
One offer: the Zero-Cost Visibility Session. 60 minutes on Google Meet, $297. Liz sets up her system for the agent's market during the call. The agent leaves with a shared Google Doc and a 30-day checklist.

### What was proposed in the last conversation (not approved, not built)

| | Attendees | Everyone else | RD Training Systems |
|---|---|---|---|
| Name | The Attendee Session | The Zero-Cost Visibility Session | RD coaching call |
| They already have | The toolkit, free with the code | Nothing | RD's own client |
| What they get | 60 minutes with Liz setting up the system for their market | The same hour, plus toolkit access | 30 to 60 minutes, scoped by RD |
| Price | $297 | $497 | $500 paid to Liz by RD |
| How they book | Book page, with the attendee code | Book page | Not on the site. RD contacts Liz. |

- The hour is the same in all three. Only the buyer and the toolkit access differ.
- The attendee's discount is the toolkit they already hold: $200 less than a new buyer pays.
- RD calls happen once or twice a year, so they stay a private arrangement.
- The $1,497 package stays off the public site until there are session results to sell it with.
- A three-call version (the session plus two check-ins) was discussed at $797. Parked until January.

### Decisions needed
1. Does RD allow Liz to sell a paid session from their stage? If not, slide 31 mentions only the toolkit and the toolkit page sells the session.
2. Is $497 right for non-attendees? $397 also works. Below that the two prices blur.
3. Do paying non-attendees get the same toolkit code or their own?
4. How the session fee is split between Liz and whoever runs the site and bookings.
5. How many sessions a month Liz can deliver, especially over the holidays.
6. Refund rule. Suggested: full refund if cancelled 48 hours ahead.

## 5. The website

### Two versions

| | Phase 1 (preview) | Phase 2 (live now) |
|---|---|---|
| Offers | One session, $297 | Session plus Visibility Setup at $997 and $1,497 |
| Partner | RD Training Systems | Not mentioned |
| Matches the talk | Yes | No |

### Phase 1, page by page

**Home**
1. Header: name, "Visibility strategy for agents", links to the toolkit, contact and booking.
2. Hero: Liz's photo, "From $379K to $45M+", two buttons (Book a session, Heard me speak? Open the toolkit).
3. Three cards: the session at $297, the attendee toolkit, ask a question first.
4. Hear Liz live: RD Training Systems as partner with a link to their site, the December event with venue and times, and a row for other events ("Bring Liz to your event").
5. Dark band with a closing photo: "Every closing is the start, not the finish."
6. About Liz: bio and three facts (115+ reviews, 6 years in real estate, 23 years in executive sales).

**Book**
- Why agents book the hour, who it is for, proof (72%, 115+, 121%), four questions and answers, the calendar, and a contact form.
- The steps are never named on this page.

**Toolkit**
- Locked page asks for an email and the attendee code.
- Unlocked: client posts (8 templates), group asks (4 texts), the review request, AI search, the first-year calendar. Every template has a copy button. The page can be printed or saved as a PDF.

### Rules the site follows
- The method stays behind the code. Public pages never name or describe the three steps. An automated check fails if they do.
- The site says "session", never "coaching".
- Each photo appears once on the home page.
- On phones, Liz's photo comes first.
- No em dashes and no filler words in the copy.

### Design review
A six-part review scored the site 3 out of 4 on copy, visuals, colour, type, spacing and experience. The quick fixes are done. Still open: a minimum height for the booking box so the page does not jump when the calendar loads, and centring two sections of the Book page on desktop. The full review is in `docs/UI-REVIEW.md`.

## 6. How it works behind the pages

| Item | Detail |
|---|---|
| Hosting | Netlify, built from the GitHub repository `alymcd10-crypto/zerocostvisibility`. |
| Attendee code | STARPOWER. Stored in Netlify as `TOOLKIT_CODE`. Not case sensitive. One entry per device. |
| Short links | `/starpower` (the QR on the last slide), `/reviews` (the QR on the review slide), `/rd` (for RD's own materials), `/setup` (forwards to booking). |
| QR codes | Both point to zerocostvisibility.netlify.app. If the site moves to its own domain, the codes must be remade or the old address kept forwarding. |
| Booking | Cal.com, event "visibility-session". Payment is taken in Cal.com. |
| Forms | Contact, booking fallback and toolkit sign-in go to Netlify Forms. |
| Tracking | Google Analytics 4 (G-BCQSFNG9DF). No Google Tag Manager container is loaded. Records button clicks, form sends, toolkit unlocks, and which QR code brought each visitor. |
| Search listing | The site tells Google about Liz, the session and its price, and the December event with its venue. |
| Checks | 28 automated browser checks run before each change goes out. All pass. |

## 7. To do

**Liz**
1. Choose Phase 1 or Phase 2.
2. Approve or change the three-door pricing.
3. Ask RD Training Systems whether she may offer a paid session from their stage.
4. Supply the seven missing toolkit pieces, or notes to draft them from.
5. Supply updated year-to-date numbers before 15 December.
6. Confirm the closing-board offer on slide 13.
7. Look at the two AI-made photos of herself (stage photo, site hero) and approve their use.

**Whoever manages the accounts**
1. Netlify: turn on form detection, redeploy, and add an email notification. Until this is done, contact form messages reach no one.
2. Cal.com: replace the booking questions with the three in `docs/cal-booking-questions.md`.
3. Cal.com: if the three-door pricing goes ahead, set the price to the non-attendee price and add the attendee code as a coupon.
4. Revoke the Cal.com API key that was pasted into chat in October, if that has not been done.

**Build work once decisions are made**
1. Merge Phase 1 so it becomes the live site.
2. Two prices on the Book page and a second toolkit code for paying non-attendees. About an hour.
3. The seven toolkit pieces. About a day.
4. Deck v7: December footer, remove "Starpower" from the appendix, refresh numbers.

## 8. Things to keep in mind

- **Google review rules.** The review request opens with "If you were happy…" and suggests phrases such as "best Realtor". Google's policy forbids asking only happy clients and suggesting wording. The v7 notes soften this ("I give them ideas, never a script"), but the message itself has not changed.
- **"Booked Solid"** is the title of a well-known business book and may be a registered trademark. Worth a check before the title is printed on anything.
- **The 2026 total.** An earlier verified figure was $38.61M. The deck uses $40.1M. Liz should confirm which is right.
- **"Since 1984".** A directory listing gives that founding year for RD Training Systems. It was not confirmed from their own site, so the site does not say it.
- **AI-made images.** The stage photo is not from a real event. It should not be captioned as one.
- **Starpower.** Liz attends it; she does not speak at it. The word survives only as the attendee code and the `/starpower` short link, because both are already printed in the deck.

## 9. What was done, in order

| When | What |
|---|---|
| Early October | Site reviewed and rebuilt: password-protected toolkit, booking calendar, analytics, contact forms. Connected to GitHub and Netlify. |
| Mid October | Look refined: cream, navy and gold with pink accents; real photo of Liz in the hero; "coaching" and the LTF monogram removed. Visibility Setup offer added. This became the live site. |
| 27 October | Phase 1 version created alongside it, with one session and no numbers review. Deck corrected (v4). Checklist graphic removed. Photos reworked so none repeats. Book page rewritten to sell the hour without naming the steps. |
| 28 October | Design review written and quick fixes made. RD Training Systems added as partner. Event corrected to 15–16 December in McLean. Deck cover updated (v5). |
| 29 October | v7 speaker notes reviewed against the toolkit. Offer strategy worked through; three-door structure proposed. |
| 10 November | This document. |
