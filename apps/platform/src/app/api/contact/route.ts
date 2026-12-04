import { NextResponse } from "next/server";
import { validateContactForm } from "@/lib/contact/contactForm";
import { getContactEmailAddresses, getResend } from "@/lib/email/resend";
import { consumeToken } from "@/lib/redis/tokenBucket";

/*
 *   Each visitor (by IP) can send 3 messages right away, then 1 more every
 *   10 minutes. Stops someone from flooding your inbox with the form.
 **/
const CONTACT_RATE_LIMIT = { capacity: 3, tokensPerMinute: 0.1 };

// The first address in x-forwarded-for is the visitor (set by the host's proxy).
function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");

  return (
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

// POST /api/contact
// Public (no login): emails a homepage contact form message to the site owner.
export async function POST(request: Request): Promise<NextResponse> {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    /*
     * Honeypot: "website" is a hidden field people never see or fill in.
     * Bots fill in every field, so a filled one is dropped quietly, with the
     * same success response, so the bot doesn't learn it was caught.
     */
    const honeypot = (body as Record<string, unknown> | null)?.website;

    if (typeof honeypot === "string" && honeypot.trim() !== "") {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const validation = validateContactForm(body);

    if (!validation.ok) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted fields.",
          fields: validation.errors,
        },
        { status: 400 },
      );
    }

    const rateLimit = await consumeToken({
      key: `contact:${getClientIp(request)}`,
      ...CONTACT_RATE_LIMIT,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "You've sent several messages already. Please wait a few minutes and try again.",
          retryAfterMs: rateLimit.retryAfterMs,
        },
        { status: 429 },
      );
    }

    const { name, email, topic, message } = validation.data;
    const { to, from } = getContactEmailAddresses();

    // Resend returns { error } instead of throwing when sending fails.
    const { error } = await getResend().emails.send({
      from,
      to,
      // Replying in your inbox goes straight to the visitor.
      replyTo: email,
      subject: `[Contact] ${topic}: ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topic}`,
        "",
        message,
      ].join("\n"),
    });

    if (error) {
      console.error("Failed to send contact email:", error);

      return NextResponse.json(
        { error: "Your message couldn't be sent. Please try again later." },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Failed to handle contact form:", error);

    return NextResponse.json(
      { error: "Your message couldn't be sent. Please try again later." },
      { status: 500 },
    );
  }
}
