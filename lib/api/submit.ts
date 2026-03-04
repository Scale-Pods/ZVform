import type { SubmissionPayload } from "@/lib/types/form";

const WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;

if (!WEBHOOK_URL) {
  // eslint-disable-next-line no-console
  console.warn("N8N_WEBHOOK_URL is not defined. Submissions will fail.");
}

export async function forwardToWebhook(
  payload: SubmissionPayload,
  files: File[]
): Promise<Response> {
  const formData = new FormData();

  formData.append(
    "meta",
    JSON.stringify({
      name: payload.name,
      email: payload.email,
      role: payload.role,
      company: payload.company,
      phone: payload.phone,
      answers: payload.answers,
      files: files.map((f) => f.name)
    })
  );

  files.forEach((file) => {
    formData.append("files", file, file.name);
  });

  if (!WEBHOOK_URL) {
    throw new Error("N8N webhook URL not configured");
  }

  return fetch(WEBHOOK_URL, {
    method: "POST",
    body: formData
  });
}

