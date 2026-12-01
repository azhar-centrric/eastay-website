import type { EnquiryFormValues } from "./schema";
import { createAppsScriptTransport, type EnquiryTransport } from "./transports";

export type EnquiryPayload = EnquiryFormValues & {
  submittedAt: string;
  source: "eastay-landing-page";
};

export type SubmitResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "failed"; message: string };

/**
 * Enquiries go to the Google Apps Script web app set in NEXT_PUBLIC_ENQUIRY_ENDPOINT
 * (see docs/Code.gs). The site is a static export, so this value is baked in at build time.
 */
function resolveTransport(): EnquiryTransport | null {
  const endpoint = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT;
  return endpoint ? createAppsScriptTransport(endpoint) : null;
}

export function isEnquiryConfigured() {
  return resolveTransport() !== null;
}

export async function submitEnquiry(values: EnquiryFormValues): Promise<SubmitResult> {
  // Bots fill the hidden field. Report success without sending anything.
  if (values.website) return { ok: true };

  const transport = resolveTransport();

  if (!transport) {
    // Never pretend an enquiry was sent.
    console.warn("[Eastay] Enquiry NOT sent: no backend configured. Set NEXT_PUBLIC_ENQUIRY_ENDPOINT.");
    return {
      ok: false,
      reason: "not_configured",
      message: "Enquiry backend is not configured yet. Nothing was sent.",
    };
  }

  try {
    await transport.send({ ...values, submittedAt: new Date().toISOString(), source: "eastay-landing-page" });
    return { ok: true };
  } catch (error) {
    console.error("[Eastay] Enquiry submission failed", error);
    return { ok: false, reason: "failed", message: "We couldn't send your enquiry. Please try again." };
  }
}
