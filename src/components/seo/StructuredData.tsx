import { FIRM, SITE_URL } from "@/lib/site";
import { SERVICES } from "@/lib/services-data";

// Invisible to visitors: tells search engines and AI assistants who ENBUILT
// is, where it operates, and what it offers (schema.org JSON-LD).

const ORG_ID = `${SITE_URL}/#organization`;

function buildGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["GeneralContractor", "ProfessionalService"],
        "@id": ORG_ID,
        name: FIRM.name,
        legalName: FIRM.legalName,
        url: SITE_URL,
        logo: FIRM.logo,
        image: FIRM.image,
        description: FIRM.description,
        telephone: FIRM.telephones[0],
        contactPoint: FIRM.telephones.map((telephone) => ({
          "@type": "ContactPoint",
          telephone,
          contactType: "customer service",
          areaServed: "SA",
          availableLanguage: ["English"],
        })),
        address: { "@type": "PostalAddress", ...FIRM.address },
        areaServed: FIRM.areaServed.map((name) =>
          name === "Saudi Arabia"
            ? { "@type": "Country", name }
            : { "@type": "City", name }
        ),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Services",
          itemListElement: SERVICES.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title,
              description: service.description,
              areaServed: { "@type": "Country", name: "Saudi Arabia" },
              provider: { "@id": ORG_ID },
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: FIRM.name,
        publisher: { "@id": ORG_ID },
        inLanguage: "en",
      },
    ],
  };
}

export default function StructuredData() {
  // Escape "<" so content can never close the script tag early.
  const json = JSON.stringify(buildGraph()).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
