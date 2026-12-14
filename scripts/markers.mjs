// {{#live}}…{{/live}}, {{#private}}…{{/private}} and {{#pilot}}…{{/pilot}} blocks, used by
// scripts/build.mjs. A marker may sit inside a comment (<!--{{#live}}--> or /*{{#live}}*/);
// the comment goes too. A block keeps its text when its flag is on and vanishes when it is off.
//   live     OFFERS_LIVE=true: the public offer (see netlify/lib/offers-mode.mjs)
//   private  the opposite of live
//   pilot    the attendee-only "ask Liz" form inside the locked toolkit
// A block of one kind may sit inside a block of another kind, never inside its own kind.
const KINDS = "live|private|pilot";
const BLOCK = new RegExp(`(?:<!--|\\/\\*)?\\{\\{#(${KINDS})\\}\\}(?:-->|\\*\\/)?([\\s\\S]*?)(?:<!--|\\/\\*)?\\{\\{\\/\\1\\}\\}(?:-->|\\*\\/)?`, "g");

export function applyMode(text, isLive, flags = {}) {
  const on = { live: isLive, private: !isLive, pilot: false, ...flags };
  let result = text;
  for (let pass = 0; pass < 4; pass++) {
    const next = result.replace(BLOCK, (_, kind, inner) => (on[kind] ? inner : ""));
    if (next === result) break;
    result = next;
  }
  const stray = result.match(new RegExp(`\\{\\{[#/](${KINDS})\\}\\}`));
  if (stray) throw new Error(`Unpaired ${stray[0]} marker`);
  return result;
}
