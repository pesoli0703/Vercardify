export type EnquiryStatus = "pending" | "under_review" | "verified" | "rejected";

export type EnquiryEventType =
  | "submitted"
  | "status_changed"
  | "outcome_recorded"
  | "internal_note"
  | "notification_sent";

export type NotificationDeliveryStatus =
  | "sent"
  | "queued"
  | "failed"
  | "skipped_no_provider";

export type MessageStatus = "new" | "read" | "resolved";

export type AdminRole = "owner" | "admin" | "reviewer";

export interface AdminUser {
  user_id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  created_at: string;
}

export interface GiftCardBrand {
  id: string;
  name: string;
  slug: string;
  category: string;
  official_url: string;
  balance_instructions: string;
  accent_color: string;
  supported_currencies: string[];
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Enquiry {
  id: string;
  reference_code: string;
  brand_id: string | null;
  brand_name: string;
  currency: string;
  denomination: number;
  card_region: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  customer_notes: string | null;
  status: EnquiryStatus;
  review_outcome: string | null;
  internal_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnquiryEvent {
  id: string;
  enquiry_id: string;
  event_type: EnquiryEventType;
  old_status: EnquiryStatus | null;
  new_status: EnquiryStatus | null;
  note: string | null;
  is_customer_visible: boolean;
  actor_id: string | null;
  actor_email: string | null;
  created_at: string;
}

export interface EnquiryNotification {
  id: string;
  enquiry_id: string;
  recipient_email: string;
  subject: string;
  message: string;
  channel: "email";
  delivery_status: NotificationDeliveryStatus;
  provider: string | null;
  provider_message_id: string | null;
  error_message: string | null;
  sent_by: string | null;
  created_at: string;
  enquiry?: {
    reference_code: string;
    brand_name: string;
    customer_name: string;
  } | null;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
}

export interface PublicTrackedEnquiry {
  reference_code: string;
  brand_name: string;
  currency: string;
  denomination: number;
  card_region: string;
  status: EnquiryStatus;
  review_outcome: string | null;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  timeline: Array<{
    id: string;
    event_type: EnquiryEventType;
    new_status: EnquiryStatus | null;
    note: string | null;
    created_at: string;
  }>;
}

export interface AdminDashboardStats {
  total: number;
  pending: number;
  under_review: number;
  verified: number;
  rejected: number;
  open_messages: number;
  notifications_sent: number;
  denomination_by_currency: Array<{ currency: string; total: number; count: number }>;
  by_brand: Array<{ brand_name: string; count: number }>;
  recent_enquiries: Enquiry[];
  last_30_days_count: number;
}
