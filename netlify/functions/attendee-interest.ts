import type { Config } from "@netlify/functions";
import { DEFAULT_CODE, readCookie, signingSecret, verifyToken } from "../lib/access-token.js";
import { attendeeInquiryOn, offersLive } from "../lib/offers-mode.mjs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Liz sees these under their own form name in Netlify, apart from the public "contact" form.
const FORM_NAME = "attendee-strategy-interest";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// POST /api/attendee-interest { name, email, brokerage, market, help }
// The note from the form at the bottom of the locked toolkit. Only a visitor who holds a valid
// attendee cookie (the same one that opens /toolkit/) can send it. The address answers 404
// when the pilot is switched off (ATTENDEE_INQUIRY) or the public offer is on (OFFERS_LIVE).
export default async (req: Request) => {
  const off = offersLive(Netlify.env.get("OFFERS_LIVE")) || !attendeeInquiryOn(Netlify.env.get("ATTENDEE_INQUIRY"));
  if (off) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const code = Netlify.env.get("TOOLKIT_CODE") || DEFAULT_CODE;
  const secret = signingSecret(Netlify.env.get("TOOLKIT_SECRET"), code);
  if (!(await verifyToken(readCookie(req.headers.get("cookie")), secret))) {
    return json({ error: "Please open the toolkit with your attendee code first." }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }
  const s = (k: string, max: number) => (typeof body[k] === "string" ? (body[k] as string).trim().slice(0, max) : "");
  // Honeypot: bots fill every field. Pretend it worked.
  if (s("company-website", 200)) return json({ ok: true, notified: true });

  const fields = {
    name: s("name", 120),
    email: s("email", 200).toLowerCase(),
    brokerage: s("brokerage", 200),
    market: s("market", 200),
    help: s("help", 3000),
  };
  if (!fields.name || !EMAIL.test(fields.email)) return json({ error: "Please add your name and a valid email." }, 400);
  if (!fields.help) return json({ error: "Please say a little about what you'd like help with." }, 400);

  // Passes the note to Netlify Forms, which emails it to Liz under its own form name.
  let notified = false;
  try {
    const r = await fetch(new URL("/", new URL(req.url).origin), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ "form-name": FORM_NAME, ...fields }).toString(),
    });
    notified = r.ok;
    if (!r.ok) console.error("attendee note not passed on", r.status);
  } catch (err) {
    console.error("attendee note not passed on", err);
  }
  return json({ ok: true, notified });
};

export const config: Config = {
  path: "/api/attendee-interest",
  // A conference room shares one Wi-Fi address, so this stays generous.
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
