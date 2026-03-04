import { NextResponse } from "next/server";
import type { SubmissionPayload } from "@/lib/types/form";

const WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;

export async function POST(request: Request): Promise<Response> {
  if (!WEBHOOK_URL) {
    return NextResponse.json(
      { error: "N8N webhook URL is not configured" },
      { status: 500 }
    );
  }

  try {
    const formData = await request.formData();
    const json = formData.get("json");

    if (typeof json !== "string") {
      return NextResponse.json(
        { error: "Invalid payload received" },
        { status: 400 }
      );
    }

    const payload = JSON.parse(json) as SubmissionPayload;

    const outbound = new FormData();
    outbound.append("name", payload.name);
    outbound.append("email", payload.email);
    outbound.append("role", payload.role);
    if (payload.company) outbound.append("company", payload.company);
    if (payload.phone) outbound.append("phone", payload.phone);
    outbound.append("answers", JSON.stringify(payload.answers));
    outbound.append("files", JSON.stringify(payload.files));

    const files = formData.getAll("files");
    files.forEach((file) => {
      if (file instanceof File) {
        outbound.append("files", file, file.name);
      }
    });

    const res = await fetch(WEBHOOK_URL, {
      method: "POST",
      body: outbound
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
    console.error(error);
    return NextResponse.json(
      { error: "Unexpected error while submitting" },
      { status: 500 }
    );
  }
}

