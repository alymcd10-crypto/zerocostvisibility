// The OFFERS_LIVE switch, shared by the build (scripts/build.mjs), the edge function that
// handles /book and /setup, and the bookings function.
//
//   OFFERS_LIVE=true            the full site: the session, its price, booking, speaking
//   unset, "false" or anything  private mode: none of that is built or served
//
// Anything other than "true" counts as private, so a typo hides the offers rather than showing them.
export function offersLive(value) {
  return String(value ?? "").trim().toLowerCase() === "true";
}

// The attendee-only pilot: a short "ask Liz" form at the bottom of the locked toolkit. It is
// separate from OFFERS_LIVE and never appears on a public page. It is on unless
// ATTENDEE_INQUIRY is set to "off", "false", "no" or "0" in Netlify; it only ever shows in
// private mode, to visitors who have already entered the attendee code.
export function attendeeInquiryOn(value) {
  return !["off", "false", "no", "0"].includes(String(value ?? "").trim().toLowerCase());
}
