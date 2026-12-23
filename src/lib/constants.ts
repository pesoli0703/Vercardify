import type { EnquiryStatus, GiftCardBrand } from "@/types/database";

export const SUPPORTED_CURRENCIES = ["USD", "GBP", "EUR", "CAD", "NGN"] as const;

export const CARD_REGIONS = [
  "United States",
  "United Kingdom",
  "European Union",
  "Canada",
  "Nigeria",
  "Australia",
  "Global / Multi-region",
] as const;

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "pending",
  "under_review",
  "verified",
  "rejected",
];

export const STATUS_META: Record<
  EnquiryStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
    dotClass: string;
    barColor: string;
  }
> = {
  pending: {
    label: "Pending",
    shortLabel: "Pending",
    description: "Your enquiry has been received and is queued for review.",
    badgeClass: "bg-[#fff0dc] text-[#8a4100] border-[#f0c78b]",
    dotClass: "bg-[#f8981e]",
    barColor: "#f8981e",
  },
  under_review: {
    label: "Under Review",
    shortLabel: "Reviewing",
    description: "An administrator is actively reviewing your verification enquiry details.",
    badgeClass: "bg-[#e7eef5] text-[#17324d] border-[#b4c8dc]",
    dotClass: "bg-[#17324d]",
    barColor: "#17324d",
  },
  verified: {
    label: "Verified",
    shortLabel: "Verified",
    description: "Review completed and the verification outcome has been recorded.",
    badgeClass: "bg-[#e4f3ea] text-[#165b36] border-[#a7d4b8]",
    dotClass: "bg-[#1f7a49]",
    barColor: "#1f7a49",
  },
  rejected: {
    label: "Rejected",
    shortLabel: "Rejected",
    description: "This enquiry could not be verified based on the submitted details.",
    badgeClass: "bg-[#fbe9e7] text-[#8c2318] border-[#e6b3ad]",
    dotClass: "bg-[#b43225]",
    barColor: "#b43225",
  },
};

/**
 * Static public directory of official issuer balance-check guidance.
 * Used as the baseline catalog before/when Supabase brands are synced.
 */
export const DEFAULT_BRANDS: GiftCardBrand[] = [
  {
    id: "default-apple",
    name: "Apple Gift Card",
    slug: "apple",
    category: "Tech & Media",
    official_url: "https://secure.store.apple.com/shop/giftcard/balance",
    balance_instructions:
      "Check your balance directly in your Apple Account settings or on Apple's official gift card balance page.",
    accent_color: "#1d1d1f",
    supported_currencies: ["USD", "GBP", "EUR", "CAD"],
    is_active: true,
    sort_order: 10,
  },
  {
    id: "default-amazon",
    name: "Amazon Gift Card",
    slug: "amazon",
    category: "Retail",
    official_url: "https://www.amazon.com/gc/balance",
    balance_instructions:
      "Sign in to your Amazon account and open Gift Cards to view your balance or redeem directly with Amazon.",
    accent_color: "#17324d",
    supported_currencies: ["USD", "GBP", "EUR", "CAD"],
    is_active: true,
    sort_order: 20,
  },
  {
    id: "default-xbox",
    name: "Xbox Gift Card",
    slug: "xbox",
    category: "Gaming",
    official_url: "https://account.microsoft.com/billing/payments",
    balance_instructions:
      "Sign in to your Microsoft account under Payment & Billing to inspect your Microsoft/Xbox balance safely.",
    accent_color: "#107c10",
    supported_currencies: ["USD", "GBP", "EUR", "CAD"],
    is_active: true,
    sort_order: 30,
  },
  {
    id: "default-steam",
    name: "Steam Gift Card",
    slug: "steam",
    category: "Gaming",
    official_url: "https://store.steampowered.com/account/",
    balance_instructions:
      "Log in to Steam and check Account Details on the official Steam Store website or desktop app.",
    accent_color: "#1b2838",
    supported_currencies: ["USD", "GBP", "EUR", "CAD", "NGN"],
    is_active: true,
    sort_order: 40,
  },
  {
    id: "default-razer-gold",
    name: "Razer Gold",
    slug: "razer-gold",
    category: "Gaming",
    official_url: "https://gold.razer.com/",
    balance_instructions:
      "Sign in to your Razer Gold wallet on gold.razer.com to review wallet balances and transaction history.",
    accent_color: "#3f7d20",
    supported_currencies: ["USD", "GBP", "EUR", "NGN"],
    is_active: true,
    sort_order: 50,
  },
  {
    id: "default-ebay",
    name: "eBay Gift Card",
    slug: "ebay",
    category: "Retail",
    official_url: "https://www.ebay.com/gft/balance",
    balance_instructions:
      "Visit eBay's official Gift Card Balance Checker while signed in to your eBay account.",
    accent_color: "#0064d2",
    supported_currencies: ["USD", "GBP", "CAD"],
    is_active: true,
    sort_order: 60,
  },
  {
    id: "default-google-play",
    name: "Google Play",
    slug: "google-play",
    category: "Tech & Media",
    official_url: "https://play.google.com/store/account",
    balance_instructions:
      "Open Google Play Store, tap your profile icon, then Payments & subscriptions to check your balance.",
    accent_color: "#0b8043",
    supported_currencies: ["USD", "GBP", "EUR", "CAD"],
    is_active: true,
    sort_order: 70,
  },
  {
    id: "default-playstation",
    name: "PlayStation Store",
    slug: "playstation",
    category: "Gaming",
    official_url:
      "https://www.playstation.com/en-us/support/store/check-ps-store-wallet-balance/",
    balance_instructions:
      "Sign in to PlayStation Store or Account Management on your console to view wallet funds.",
    accent_color: "#003791",
    supported_currencies: ["USD", "GBP", "EUR", "CAD"],
    is_active: true,
    sort_order: 80,
  },
  {
    id: "default-sephora",
    name: "Sephora Gift Card",
    slug: "sephora",
    category: "Beauty & Retail",
    official_url: "https://www.sephora.com/beauty/giftcards",
    balance_instructions:
      "Use Sephora's official Gift Card Balance page or ask an associate at an authorized Sephora store.",
    accent_color: "#24211d",
    supported_currencies: ["USD", "CAD", "GBP"],
    is_active: true,
    sort_order: 90,
  },
  {
    id: "default-prepaid",
    name: "Visa / Mastercard Prepaid",
    slug: "prepaid-visa-mastercard",
    category: "Prepaid",
    official_url:
      "https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams",
    balance_instructions:
      "Use only the official cardholder portal printed on the back of your card or inside the issuer email. Beware of look-alike websites.",
    accent_color: "#a84f00",
    supported_currencies: ["USD", "GBP", "EUR", "CAD"],
    is_active: true,
    sort_order: 100,
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Submitting a verification enquiry took less than a minute and I never had to share my card PIN. The reference code kept me updated at every stage.",
    name: "Megan T.",
    role: "Retail card holder",
  },
  {
    quote:
      "I appreciated that Vercardify directed me to the official issuer portal while logging my enquiry clearly. Everything felt transparent and trustworthy.",
    name: "Daniel R.",
    role: "Gaming gift card buyer",
  },
  {
    quote:
      "The tracking timeline is straightforward — I entered my reference number and email and could immediately see the review outcome and timestamp.",
    name: "Priya S.",
    role: "Verified customer",
  },
];
