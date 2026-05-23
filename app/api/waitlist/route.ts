import { NextResponse } from "next/server";
import { addToWaitlist } from "@/lib/waitlist";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = body.email?.trim();
  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  try {
    const result = await addToWaitlist(email);
    if (result === "exists") {
      return NextResponse.json({
        ok: true,
        message: "You're already on the waitlist—we'll be in touch.",
      });
    }
    return NextResponse.json({
      ok: true,
      message: "You're on the list. We'll reach out when we launch.",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save your email. Please try again." },
      { status: 500 },
    );
  }
}
