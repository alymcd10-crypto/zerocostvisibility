# UI review: My Team & Mentor (PR #17)

Reviewed 12 December 2026 on branch `claude/team-mentor`, from a local private-mode build.
Pages: Home (new sections), `/my-team`, the unlocked toolkit's two closing blocks, and the menu.
Widths: 1440px desktop, 820px tablet, 390px phone.

Scores run 1 to 4: 1 = broken, 2 = needs work, 3 = good, 4 = excellent.

| Pillar | Score | One line |
|---|---|---|
| Copywriting | 3 | Warm and specific. One sentence repeats across two pages, and button capitals differ from the rest of the site. |
| Visuals | 2 | Leslie's portrait is strong. The team image is a logo graphic, and there is no photo of Liz and Leslie together. |
| Color | 4 | Stays inside the existing palette. Every text pair passes contrast checks. |
| Typography | 3 | Clear hierarchy. The team page uses a wide range of heading sizes. |
| Spacing | 4 | No sideways scroll at any width. Tablet layout fixed in this review. |
| Experience | 4 | Every tap target is 44px or taller after this review. Automated accessibility checks pass on all three pages. |

**Overall: 3.3 / 4.** The layout is ready. Photography is what holds it back.

## Fixed in this review
1. **Attendee Toolkit button was 37px tall on phones** (41px on desktop). Now 44px.
2. **Three text links were 43px tall.** Now 44px or taller.
3. **Tablets showed Leslie's portrait at full screen width**, about 770px tall. Between 620px and 860px the portrait now sits beside the copy.
4. **The menu dropped to a second row on tablets** when it still fit beside the name. It now stacks only below 720px.
5. **The attendee form did not say which fields were optional.** Brokerage and Market are now labelled.

## Open, needs a person
1. **Photos.** A photo of Liz and Leslie together, a real team photo, and Leslie's approval of her portrait.
2. **Repeated line.** "I'm incredibly proud to be part of the team she built" closes both the home section and the team page story.
3. **Button capitals.** New buttons use title case ("Meet Our Entire Team"); older ones use sentence case ("Open the toolkit"). The new wording came from the brief.
4. **Leslie's title.** The page says "Founder & Lead Broker". Her own site says "Founder, Lead Broker, and CEO".
5. **Heading sizes on the team page.** Four different sizes for the four section headings. Intentional for emphasis, but worth a second look once final photos are in.
