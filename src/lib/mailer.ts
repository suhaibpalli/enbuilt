import nodemailer, { type Transporter } from "nodemailer";
import type { ContactInput } from "@/lib/contact-schema";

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

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function buildRows(input: ContactInput): [string, string][] {
  return [
    ["Enquiry type", input.enquiryType],
    ["Name", input.name],
    ["Email", input.email],
    ["Organisation", input.organisation || "—"],
    ["Project location", input.projectLocation || "—"],
    ["Budget (SAR)", input.budget || "—"],
  ];
}

export async function sendContactEmail(input: ContactInput): Promise<void> {
  const { transporter, config } = getTransport();
  const rows = buildRows(input);

  const text = [
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "Message:",
    input.message,
  ].join("\n");

  const html = `
    <h2 style="font-family:sans-serif">New website enquiry — ${escapeHtml(input.enquiryType)}</h2>
    <table style="font-family:sans-serif;border-collapse:collapse">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:4px 12px 4px 0;color:#666">${escapeHtml(label)}</td><td style="padding:4px 0"><strong>${escapeHtml(value)}</strong></td></tr>`
        )
        .join("")}
    </table>
    <p style="font-family:sans-serif;color:#666;margin-top:16px">Message:</p>
    <p style="font-family:sans-serif;white-space:pre-wrap">${escapeHtml(input.message)}</p>
  `;

  await transporter.sendMail({
    from: { name: "ENBUILT Website", address: config.from },
    to: config.to,
    // Hitting "Reply" in the inbox answers the person who filled the form.
    replyTo: { name: input.name, address: input.email },
    subject: `New enquiry: ${input.enquiryType} — ${input.name}`,
    text,
    html,
  });
}
