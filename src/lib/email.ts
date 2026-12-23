import { getAppUrl, isEmailConfigured } from "./env";
import type { EnquiryStatus, NotificationDeliveryStatus } from "@/types/database";
import { STATUS_META } from "./constants";

export interface EmailSendResult {
  delivery_status: NotificationDeliveryStatus;
  provider: string | null;
  provider_message_id: string | null;
  error_message: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapEmailLayout(heading: string, bodyHtml: string, referenceCode?: string): string {
  const appUrl = getAppUrl();
  const trackUrl = referenceCode
    ? `${appUrl}/track?ref=${encodeURIComponent(referenceCode)}`
    : `${appUrl}/track`;

  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#fffaf3;font-family:Inter,Arial,sans-serif;color:#181714;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:560px;background:#ffffff;border:1px solid #ded8cf;border-top:4px solid #f8981e;border-radius:16px;padding:32px;">
          <tr>
            <td>
              <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#a84f00;">Vercardify</p>
              <h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;color:#17324d;">${escapeHtml(heading)}</h1>
              <div style="font-size:15px;line-height:1.6;color:#3d3a34;">${bodyHtml}</div>
              <div style="margin:24px 0 8px;">
                <a href="${trackUrl}" style="display:inline-block;background:#f8981e;color:#18120a;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:999px;">Track Your Enquiry</a>
              </div>
              <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #eee7dd;font-size:12px;color:#6f6a61;">
                Security reminder: Vercardify never asks for your gift card PIN, claim code, or redemption barcode via email or web forms.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendCustomerEmail(params: {
  to: string;
  subject: string;
  heading: string;
  message: string;
  referenceCode?: string;
}): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    return {
      delivery_status: "skipped_no_provider",
      provider: null,
      provider_message_id: null,
      error_message:
        "Email provider not configured. Set RESEND_API_KEY and EMAIL_FROM in environment variables to deliver live emails.",
    };
  }

  const bodyHtml = params.message
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 12px;">${escapeHtml(paragraph).replace(/\n/g, "<br />")}</p>`
    )
    .join("");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [params.to],
        subject: params.subject,
        html: wrapEmailLayout(params.heading, bodyHtml, params.referenceCode),
        text: `${params.heading}\n\n${params.message}\n\nTrack your enquiry: ${getAppUrl()}/track${
          params.referenceCode ? `?ref=${encodeURIComponent(params.referenceCode)}` : ""
        }`,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };

    if (!res.ok) {
      return {
        delivery_status: "failed",
        provider: "resend",
        provider_message_id: null,
        error_message: data.message ?? `Email provider returned HTTP ${res.status}`,
      };
    }

    return {
      delivery_status: "sent",
      provider: "resend",
      provider_message_id: data.id ?? null,
      error_message: null,
    };
  } catch (err) {
    return {
      delivery_status: "failed",
      provider: "resend",
      provider_message_id: null,
      error_message: err instanceof Error ? err.message : "Network error contacting email provider.",
    };
  }
}

export function buildStatusUpdateMessage(params: {
  customerName: string;
  referenceCode: string;
  brandName: string;
  status: EnquiryStatus;
  reviewOutcome?: string | null;
}): { subject: string; message: string } {
  const statusInfo = STATUS_META[params.status];
  const subject = `Vercardify Update: ${params.referenceCode} is now ${statusInfo.label}`;
  const outcomeBlock = params.reviewOutcome?.trim()
    ? `\n\nReview outcome:\n${params.reviewOutcome.trim()}`
    : "";

  const message = `Hello ${params.customerName},\n\nYour ${params.brandName} verification enquiry (${params.referenceCode}) has been updated to: ${statusInfo.label}.\n\n${statusInfo.description}${outcomeBlock}\n\nYou can check the latest progress anytime using your reference number and email address on Vercardify.`;

  return { subject, message };
}
