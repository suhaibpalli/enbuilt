import type { ContactInput } from "@/lib/contact-schema";

// Email-safe HTML: table layout + inline styles only (Gmail/Outlook strip
// <style> blocks and most modern CSS). Brand colours match globals.css.
const C = {
  ink: "#0E1014",
  paper: "#F1EEE7",
  card: "#FFFFFF",
  muted: "#6B645B",
  line: "#E4DFD6",
  accent: "#C4212B",
} as const;

const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function detailRows(input: ContactInput): [string, string][] {
  return [
    ["Enquiry type", input.enquiryType],
    ["Name", input.name],
    ["Email", input.email],
    ["Organisation", input.organisation || "—"],
    ["Project location", input.projectLocation || "—"],
    ["Budget (SAR)", input.budget || "—"],
  ];
}

function receivedAt(now: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Riyadh",
  }).format(now) + " (Riyadh time)";
}

export function contactEmailSubject(input: ContactInput): string {
  return `New enquiry: ${input.enquiryType} — ${input.name}`;
}

export function contactEmailText(input: ContactInput, now = new Date()): string {
  return [
    `New enquiry from enbuiltdesign.com — ${receivedAt(now)}`,
    "",
    ...detailRows(input).map(([label, value]) => `${label}: ${value}`),
    "",
    "Message:",
    input.message,
    "",
    `Reply to this email to answer ${input.name} directly.`,
  ].join("\n");
}

export function contactEmailHtml(input: ContactInput, now = new Date()): string {
  const rows = detailRows(input)
    .map(
      ([label, value], i) => `
        <tr>
          <td style="padding:12px 0;${i ? `border-top:1px solid ${C.line};` : ""}width:38%;font:600 11px/1.4 ${FONT};letter-spacing:1.5px;text-transform:uppercase;color:${C.muted};vertical-align:top">${escapeHtml(label)}</td>
          <td style="padding:12px 0;${i ? `border-top:1px solid ${C.line};` : ""}font:400 15px/1.5 ${FONT};color:${C.ink};vertical-align:top">${escapeHtml(value)}</td>
        </tr>`
    )
    .join("");

  const replyHref = `mailto:${encodeURIComponent(input.email)}?subject=${encodeURIComponent(
    `Re: Your enquiry to ENBUILT`
  )}`;

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(contactEmailSubject(input))}</title></head>
<body style="margin:0;padding:0;background:${C.paper}">
  <div style="display:none;max-height:0;overflow:hidden">${escapeHtml(input.name)} sent a ${escapeHtml(input.enquiryType)} enquiry via the website.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper}">
    <tr><td align="center" style="padding:32px 16px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">

        <tr><td style="background:${C.ink};padding:28px 32px">
          <div style="font:700 26px/1 ${FONT};letter-spacing:6px;color:${C.paper}">ENBUILT</div>
          <div style="margin-top:10px;font:600 10px/1 ${FONT};letter-spacing:3px;text-transform:uppercase;color:${C.accent}">New website enquiry</div>
        </td></tr>
        <tr><td style="height:3px;background:${C.accent};line-height:3px;font-size:0">&nbsp;</td></tr>

        <tr><td style="background:${C.card};padding:32px">
          <div style="font:400 22px/1.3 Georgia,'Times New Roman',serif;color:${C.ink}">${escapeHtml(input.enquiryType)} — ${escapeHtml(input.name)}</div>
          <div style="margin-top:6px;font:400 13px/1.4 ${FONT};color:${C.muted}">Received ${escapeHtml(receivedAt(now))}</div>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px">${rows}</table>

          <div style="margin-top:28px;font:600 11px/1.4 ${FONT};letter-spacing:1.5px;text-transform:uppercase;color:${C.muted}">Message</div>
          <div style="margin-top:10px;padding:18px 20px;background:${C.paper};border-left:3px solid ${C.accent};font:400 15px/1.6 ${FONT};color:${C.ink};white-space:pre-wrap">${escapeHtml(input.message)}</div>

          <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px"><tr>
            <td style="background:${C.accent}"><a href="${replyHref}" style="display:inline-block;padding:14px 28px;font:700 12px/1 ${FONT};letter-spacing:2px;text-transform:uppercase;color:#FFFFFF;text-decoration:none">Reply to ${escapeHtml(input.name)}</a></td>
          </tr></table>
        </td></tr>

        <tr><td style="padding:20px 32px;font:400 12px/1.5 ${FONT};color:${C.muted}">
          Sent from the contact form on <a href="https://enbuiltdesign.com" style="color:${C.muted}">enbuiltdesign.com</a>. Replying to this email goes straight to ${escapeHtml(input.name)}.
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
