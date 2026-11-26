import { FIRM, SITE_URL } from "@/lib/site";
import { SERVICES } from "@/lib/services-data";

// /llms.txt — a plain-text summary for AI assistants (llmstxt.org format).
// Built from the same data as the site so it never drifts from the pages.

export const dynamic = "force-static";

function buildLlmsTxt(): string {
  const { address } = FIRM;
  return [
    `# ${FIRM.name}`,
    "",
    `> ${FIRM.description}`,
    "",
    `Based in ${address.addressLocality}, Saudi Arabia (${address.streetAddress}, ${address.addressLocality} ${address.postalCode}). Also operating in Riyadh, Dammam, and all other parts of Saudi Arabia.`,
    "",
    `Phone: ${FIRM.telephones.join(", ")}`,
    `Enquiries: ${SITE_URL}/contact`,
    "",
    "## Services",
    "",
    ...SERVICES.map((s) => `- **${s.title}**: ${s.description}`),
    "",
    "## Pages",
    "",
    `- [Home](${SITE_URL}/): Overview of the firm and selected work`,
    `- [Services](${SITE_URL}/services): Full list of services`,
    `- [Projects](${SITE_URL}/projects): Portfolio of projects`,
    `- [The Firm](${SITE_URL}/about): Story, approach, mission, and values`,
    `- [Start a Project](${SITE_URL}/contact): Enquiry form and contact details`,
    "",
  ].join("\n");
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
