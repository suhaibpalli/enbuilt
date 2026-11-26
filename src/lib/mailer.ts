import nodemailer, { type Transporter } from "nodemailer";
import type { ContactInput } from "@/lib/contact-schema";
import { contactEmailHtml, contactEmailSubject, contactEmailText } from "@/lib/contact-email-template";

// Server-only: reads SMTP credentials from the environment. Never import this
// from a client component.

interface MailConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string[];
}

const REQUIRED_ENV = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "CONTACT_TO"] as const;

export class MailConfigError extends Error {}

function readConfig(): MailConfig {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new MailConfigError(`Missing environment variables: ${missing.join(", ")}`);
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  if (!Number.isInteger(port) || port <= 0) {
    throw new MailConfigError(`SMTP_PORT is not a valid port: ${process.env.SMTP_PORT}`);
  }

  const to = process.env.CONTACT_TO!.split(",").map((s) => s.trim()).filter(Boolean);
  if (!to.length) throw new MailConfigError("CONTACT_TO has no recipients");

  return {
    host: process.env.SMTP_HOST!,
    port,
    user: process.env.SMTP_USER!,
    pass: process.env.SMTP_PASS!,
    from: process.env.SMTP_FROM || process.env.SMTP_USER!,
    to,
  };
}

let cached: { transporter: Transporter; config: MailConfig } | null = null;

function getTransport() {
  if (cached) return cached;
  const config = readConfig();
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    // 465 = implicit TLS; 587 = STARTTLS (required, never plain text).
    secure: config.port === 465,
    requireTLS: config.port !== 465,
    auth: { user: config.user, pass: config.pass },
  });
  cached = { transporter, config };
  return cached;
}

export async function sendContactEmail(input: ContactInput): Promise<void> {
  const { transporter, config } = getTransport();
  await transporter.sendMail({
    from: { name: "ENBUILT Website", address: config.from },
    to: config.to,
    // Hitting "Reply" in the inbox answers the person who filled the form.
    replyTo: { name: input.name, address: input.email },
    subject: contactEmailSubject(input),
    text: contactEmailText(input),
    html: contactEmailHtml(input),
  });
}
