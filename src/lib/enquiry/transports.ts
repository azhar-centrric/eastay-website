import type { EnquiryPayload } from "./submit";

/**
 * A transport delivers an enquiry somewhere. To change where enquiries go, write a new
 * transport and return it from `resolveTransport()` in submit.ts. The form UI never needs to change.
 */
export interface EnquiryTransport {
  name: string;
  send(payload: EnquiryPayload): Promise<void>;
}

/**
 * Sends each enquiry to a Google Apps Script web app (docs/Code.gs), which adds a row to a Google Sheet
 * and emails the owner. The body is sent as text/plain so the browser makes a simple request with no
 * CORS preflight, which Apps Script cannot answer. Throws unless the script replies { ok: true }.
 */
export function createAppsScriptTransport(url: string): EnquiryTransport {
  return {
    name: "apps-script",
    async send(payload) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        throw new Error(`Enquiry endpoint failed (${res.status}): ${json?.error ?? "unexpected response"}`);
      }
    },
  };
}
