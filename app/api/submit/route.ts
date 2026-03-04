import { NextResponse } from "next/server";
import type { SubmissionPayload } from "@/lib/types/form";

const WEBHOOK_URL = "https://n8n.srv1010832.hstgr.cloud/webhook/558b8c7b-caea-4955-94f9-239c51d0b384";

export async function POST(request: Request): Promise<Response> {
  if (!WEBHOOK_URL) {
    return NextResponse.json(
      { error: "N8N webhook URL is not configured" },
      { status: 500 }
    );
  }

  try {
    const payload = await request.json() as SubmissionPayload;

    const res = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: "Webhook failed", details: text },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json(
      { error: "Unexpected error while submitting" },
      { status: 500 }
    );
  }
}
