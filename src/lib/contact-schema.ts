import { z } from "zod";

// Shared by the contact form (client) and /api/contact (server) so both
// enforce the same rules.

export const ENQUIRY_TYPES = [
  "New Project",
  "Consultation",
  "Collaboration",
  "Press / Media",
  "Careers",
  "Other",
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

const optionalText = (max: number) =>
  z.string().trim().max(max, `Keep this under ${max} characters`).optional().default("");

export const contactSchema = z.object({
  enquiryType: z.enum(ENQUIRY_TYPES),
  name: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long"),
  email: z.email("Please enter a valid email address").trim().max(254),
  organisation: optionalText(200),
  projectLocation: optionalText(200),
  budget: optionalText(100),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more (10+ characters)")
    .max(5000, "Message is too long (5000 characters max)"),
  // Honeypot: hidden from people, filled in by bots. Must stay empty.
  website: z.string().max(0).optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

export interface ContactApiResponse {
  success: boolean;
  data: { delivered: true } | null;
  error: string | null;
  fieldErrors?: ContactFieldErrors;
}
