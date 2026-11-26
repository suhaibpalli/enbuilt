import { z } from "zod";
import { contactSchema, type ContactApiResponse, type ContactFieldErrors } from "@/lib/contact-schema";
import { MailConfigError, sendContactEmail } from "@/lib/mailer";

// Simple per-IP limit so the form can't be used to flood the inbox.
// In-memory: fine for a single server; resets on restart.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  const limited = recent.length >= MAX_PER_WINDOW;
  hits.set(ip, limited ? recent : [...recent, now]);
  return limited;
}

const reply = (body: ContactApiResponse, status: number) => Response.json(body, { status });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return reply(
      { success: false, data: null, error: "Too many messages. Please try again in a few minutes." },
      429
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return reply({ success: false, data: null, error: "Invalid request." }, 400);
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors;
    // A filled honeypot means a bot: pretend success so it doesn't retry.
    if (flat.website) return reply({ success: true, data: { delivered: true }, error: null }, 200);

    const fieldErrors: ContactFieldErrors = Object.fromEntries(
      Object.entries(flat).map(([key, messages]) => [key, messages?.[0]])
    );
    return reply(
      { success: false, data: null, error: "Please fix the highlighted fields.", fieldErrors },
      422
    );
  }

  try {
    await sendContactEmail(parsed.data);
    return reply({ success: true, data: { delivered: true }, error: null }, 200);
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(
      error instanceof MailConfigError ? "[contact] mail not configured:" : "[contact] send failed:",
      reason
    );
    return reply(
      {
        success: false,
        data: null,
        error: "We couldn't send your message right now. Please email info@enbuiltdesign.com directly.",
      },
      502
    );
  }
}
