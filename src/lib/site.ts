// Verified firm facts used by structured data (JSON-LD) and /llms.txt.
// Only add facts that also appear on the visible site — search engines and AI
// assistants penalise or repeat mismatches. Still unconfirmed with the client
// (keep OUT until confirmed): project counts, years, cities served abroad,
// public email (info@ mailbox not created yet), social profile URLs.

export const SITE_URL = "https://enbuiltdesign.com";

export const FIRM = {
  name: "ENBUILT",
  legalName: "Enbuilt",
  description:
    "Enbuilt is a Saudi-based architecture, interior design, and turnkey contracting company delivering thoughtfully designed, expertly executed spaces across Saudi Arabia. From initial concept to final handover, design, construction, and project delivery are brought together under one roof — including an in-house furniture and custom fabrication facility.",
  logo: `${SITE_URL}/logo.svg`,
  image: `${SITE_URL}/opengraph-image`,
  telephones: ["+966567785234", "+966551821080"],
  address: {
    streetAddress: "Al Hada Centre, King Abdullah Branch Rd, Al Sharafeyah",
    addressLocality: "Jeddah",
    postalCode: "21482",
    addressCountry: "SA",
  },
  areaServed: ["Jeddah", "Riyadh", "Dammam", "Saudi Arabia"],
} as const;
