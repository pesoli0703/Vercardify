import { z } from "zod";
import { CARD_REGIONS, ENQUIRY_STATUSES, SUPPORTED_CURRENCIES } from "./constants";

/**
 * Heuristic safety guard: Vercardify strictly NEVER collects or stores
 * redeemable gift card PINs, claim codes, serial numbers, or barcodes.
 * We block text containing patterns that resemble gift card claim codes.
 */
export function containsPotentialCardCode(text: string | null | undefined): boolean {
  if (!text) return false;
  const cleaned = text.trim();
  if (!cleaned) return false;

  // Reject explicit label + value attempts such as "pin: 1234", "code=XXXX", "cvv 123"
  if (/\b(pin|claim\s*code|redeem\s*code|redemption\s*code|serial|cvv|cvc)\s*[:=#-]\s*[a-z0-9-]{4,}/i.test(cleaned)) {
    return true;
  }

  // Reject grouped code patterns like XXXX-XXXX-XXXX-XXXX or XXXXX-XXXXX-XXXXX
  if (/\b[A-Z0-9]{4,6}(?:[-\s][A-Z0-9]{4,6}){2,4}\b/i.test(cleaned)) {
    return true;
  }

  // Reject long continuous alphanumeric tokens that look like card codes (12+ chars with at least one digit)
  const tokens = cleaned.split(/[\s,;()]+/);
  for (const token of tokens) {
    const bare = token.replace(/[^a-zA-Z0-9]/g, "");
    if (bare.length >= 12 && /\d/.test(bare) && !/^vcf/i.test(bare) && !/^https?/i.test(token)) {
      return true;
    }
  }

  return false;
}

export const NO_PIN_ERROR =
  "For your security, please do not include gift card PINs, claim codes, or long card numbers. Remove any code-like text and try again.";

export const createEnquirySchema = z.object({
  brand_slug: z.string().trim().min(1, "Please select a gift card brand.").max(80),
  brand_name: z.string().trim().min(1).max(120).optional(),
  currency: z.enum(SUPPORTED_CURRENCIES),
  denomination: z.coerce
    .number()
    .finite("Enter a valid denomination.")
    .positive("Denomination must be greater than zero.")
    .max(1000000, "Denomination exceeds the maximum supported enquiry limit."),
  card_region: z.enum(CARD_REGIONS).default("United States"),
  customer_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name is too long.")
    .refine((v) => !containsPotentialCardCode(v), NO_PIN_ERROR),
  customer_email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(180),
  customer_phone: z
    .string()
    .trim()
    .max(32, "Phone number is too long.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  customer_notes: z
    .string()
    .trim()
    .max(600, "Notes must be 600 characters or fewer.")
    .optional()
    .refine((v) => !containsPotentialCardCode(v), NO_PIN_ERROR)
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  acknowledge_no_pin: z
    .boolean()
    .refine((v) => v === true, "Please confirm that you have not entered any redeemable card PIN or code."),
  website: z.string().max(0).optional(), // honeypot
});

export const trackEnquirySchema = z.object({
  reference_code: z
    .string()
    .trim()
    .toUpperCase()
    .min(6, "Enter a valid reference number (e.g. VCF-20261223-AB12CD).")
    .max(40),
  customer_email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter the email address used when submitting your enquiry."),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(180),
  subject: z.string().trim().min(2, "Please enter a subject.").max(160).default("General enquiry"),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few more details (at least 10 characters).")
    .max(2000, "Message must be 2000 characters or fewer.")
    .refine((v) => !containsPotentialCardCode(v), NO_PIN_ERROR),
  website: z.string().max(0).optional(), // honeypot
});

export const updateEnquirySchema = z.object({
  status: z.enum(ENQUIRY_STATUSES as [string, ...string[]]).optional(),
  review_outcome: z.string().trim().max(1500).nullable().optional(),
  internal_notes: z.string().trim().max(2000).nullable().optional(),
  event_note: z.string().trim().max(600).optional(),
  send_notification: z.boolean().optional(),
  notification_subject: z.string().trim().max(180).optional(),
  notification_message: z.string().trim().max(2000).optional(),
});

export const sendNotificationSchema = z.object({
  subject: z.string().trim().min(3, "Subject is required.").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(2500),
});

export const brandSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens.")
    .min(2)
    .max(80),
  category: z.string().trim().min(2).max(60),
  official_url: z
    .string()
    .trim()
    .url("Must be a valid https:// URL.")
    .refine((v) => v.startsWith("https://"), "Official URL must start with https://"),
  balance_instructions: z.string().trim().min(10).max(500),
  accent_color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Accent color must be a 6-digit hex color like #17324d."),
  supported_currencies: z.array(z.enum(SUPPORTED_CURRENCIES)).min(1),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(9999).default(100),
});

export const updateMessageStatusSchema = z.object({
  status: z.enum(["new", "read", "resolved"]),
});

/** Generate a human-friendly unique reference code: VCF-YYYYMMDD-XXXXXX */
export function generateReferenceCode(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `VCF-${y}${m}${d}-${suffix}`;
}
