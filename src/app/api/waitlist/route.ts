import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface WaitlistPayload {
  email?: string;
  company_name?: string;
  use_case?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as WaitlistPayload;

    const email = body.email?.trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const company_name = body.company_name?.trim() || null;
    const use_case = body.use_case?.trim() || null;

    const supabase = getServiceSupabase();

    const { error } = await supabase
      .from("waitlist")
      .insert({ email, company_name, use_case });

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "This email is already on the waitlist." },
          { status: 409 }
        );
      }

      console.error("[api/waitlist] Supabase error:", error.message);
      return NextResponse.json(
        {
          error: "Waitlist is temporarily unavailable. Please try again later.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[api/waitlist] Unexpected error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again later." },
      { status: 500 }
    );
  }
}
