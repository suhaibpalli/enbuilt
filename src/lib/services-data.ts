// Single source of truth for services: the Services page renders it and the
// site's structured data (JSON-LD) and /llms.txt describe it.

export interface Service {
  index: string;
  title: string;
  short: string;
  description: string;
  tags: string[];
  image: string;
}

export const SERVICES: Service[] = [
  {
    index: "01",
    title: "Architecture & Interior Design",
    short: "Design shaped around your vision.",
    description:
      "Creative, functional, and carefully considered design solutions shaped around the client's vision, brand, and operational requirements.",
    tags: ["Concept Design", "Interior Design", "Space Planning", "Brand-Led Design"],
    image: "/images/services/01-architecture-and-interior-design.png",
  },
  {
    index: "02",
    title: "Design Consultation",
    short: "Guidance before the first brick is laid.",
    description:
      "Professional guidance on space planning, materials, finishes, feasibility, budgets, and design direction before construction begins.",
    tags: ["Space Planning", "Material Selection", "Feasibility", "Budgeting"],
    image: "/images/services/02-design-consultation.png",
  },
  {
    index: "03",
    title: "Turnkey Fit-Out",
    short: "One team, start to handover.",
    description:
      "Complete project delivery covering planning, approvals, procurement, construction, finishing, installation, and final handover.",
    tags: ["Planning & Approvals", "Procurement", "Construction", "Final Handover"],
    image: "/images/services/03-turnkey-fit-out.png",
  },
  {
    index: "04",
    title: "In-House Furniture & Custom Fabrication",
    short: "Manufactured in-house, matched to design.",
    description:
      "Enbuilt operates its own fabrication facility, allowing us to manufacture custom furniture, joinery, fixtures, display units, counters, and other project-specific elements in-house — giving us direct control over quality, detailing, customization, cost, and production timelines.",
    tags: ["Custom Furniture", "Joinery", "Fixtures & Display Units", "In-House Fabrication"],
    image: "/images/services/04-in-house-furniture-and-custom-fabrication.png",
  },
  {
    index: "05",
    title: "Civil & Construction Works",
    short: "Built right, from the ground up.",
    description:
      "Reliable civil and construction services delivered with close attention to structural requirements, workmanship, safety, and quality.",
    tags: ["Structural Works", "Workmanship", "Safety Compliance", "Quality Control"],
    image: "/images/services/05-civil-and-construction-works.png",
  },
  {
    index: "06",
    title: "Renovation & Demolition",
    short: "Transforming what's already there.",
    description:
      "Controlled demolition and renovation solutions that transform existing properties into modern, efficient, and purposeful spaces.",
    tags: ["Controlled Demolition", "Renovation", "Space Transformation", "Efficiency Upgrades"],
    image: "/images/services/06-renovation-and-demolition.png",
  },
  {
    index: "07",
    title: "Exterior & Façade Works",
    short: "The face your building presents.",
    description:
      "Distinctive exterior and façade solutions that strengthen architectural identity, improve functionality, and create a lasting first impression.",
    tags: ["Façade Design", "Architectural Identity", "Exterior Systems", "Weathering & Finish"],
    image: "/images/services/07-exterior-and-facade-works.png",
  },
  {
    index: "08",
    title: "AMC & Maintenance",
    short: "Protecting what we've built.",
    description:
      "Planned and responsive maintenance services that protect the quality, functionality, and long-term value of completed spaces.",
    tags: ["Planned Maintenance", "Responsive Support", "Asset Protection", "Long-Term Value"],
    image: "/images/services/08-amc-and-maintenance.png",
  },
];
