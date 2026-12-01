"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CircleAlert, CircleCheck, Copy, LoaderCircle, MessageCircle, Send, TriangleAlert } from "lucide-react";
import { generalWhatsAppMessage } from "@/config/site";
import {
  enquirySchema,
  GENDER_OPTIONS,
  HOSTEL_OPTIONS,
  STATUS_OPTIONS,
  type EnquiryFormValues,
} from "@/lib/enquiry/schema";
import { isEnquiryConfigured, submitEnquiry } from "@/lib/enquiry/submit";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type FormState =
  | { status: "idle" }
  | { status: "success"; lastSummary: string }
  | { status: "error"; reason: "not_configured" | "failed" };

const field =
  "w-full rounded-2xl border border-line bg-mint/60 px-4 py-3.5 text-[15px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-eastay focus:bg-white aria-[invalid=true]:border-red-700";
const label = "mb-2 block text-xs font-bold text-ink";

const summary = (v: EnquiryFormValues) =>
  [
    "Hi Eastay, I'd like to enquire about a bed.",
    `Name: ${v.fullName}`,
    `Phone: ${v.phone}`,
    `Gender: ${v.gender}`,
    `Status: ${v.status}`,
    `Preferred hostel: ${v.hostel}`,
  ].join("\n");

const openWhatsApp = (text: string) => {
  const url = buildWhatsAppUrl(text);
  if (!window.open(url, "_blank", "noopener,noreferrer")) window.location.href = url;
};

/** Validates enquiry details and submits via the configured transport (Google Apps Script), with WhatsApp and copy options. */
export function EnquiryForm() {
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState<FormState>({ status: "idle" });
  const inFlight = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      fullName: "",
      phone: "",
      gender: "Male",
      status: "Working Professional",
      hostel: "Kakkanad",
      website: "",
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setFormState({ status: "idle" });
    try {
      const result = await submitEnquiry(v);
      if (result.ok) {
        setFormState({ status: "success", lastSummary: summary(v) });
        reset();
      } else {
        setFormState({ status: "error", reason: result.reason });
      }
    } finally {
      inFlight.current = false;
    }
  });

  const sendWhatsApp = handleSubmit((v) => {
    openWhatsApp(summary(v));
  });

  const copySummary = handleSubmit(async (v) => {
    try {
      await navigator.clipboard.writeText(summary(v));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy your enquiry summary:", summary(v));
    }
  });

  if (formState.status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[32px] border border-line bg-white p-6 shadow-[0_30px_70px_-30px_rgba(5,46,33,0.3)] sm:p-9"
      >
        <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-eastay-tint text-eastay">
          <CircleCheck className="size-6" aria-hidden />
        </div>
        <h3 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.02em]">Enquiry sent</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Thanks for reaching out. We&rsquo;ve received your details and will get back to you shortly.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => openWhatsApp(formState.lastSummary)}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-wa px-6 py-3.5 text-[15px] font-extrabold text-white transition-colors hover:bg-wa-d"
          >
            <MessageCircle className="size-[18px]" aria-hidden />
            Also chat on WhatsApp
          </button>
          <button
            type="button"
            onClick={() => setFormState({ status: "idle" })}
            className="flex flex-1 items-center justify-center rounded-full border border-line bg-white px-6 py-3.5 text-[15px] font-bold transition-colors hover:bg-mint"
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <form
        onSubmit={onSubmit}
        noValidate
        className="relative overflow-hidden rounded-[32px] border border-line bg-white p-6 shadow-[0_30px_70px_-30px_rgba(5,46,33,0.3)] sm:p-9"
      >
        <h3 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Enquiry details</h3>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className={label}>Full name</label>
            <input
              id="fullName"
              autoComplete="name"
              placeholder="Enter your full name"
              aria-invalid={!!errors.fullName}
              className={field}
              {...register("fullName")}
            />
            {errors.fullName && (
              <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                {errors.fullName.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="phone" className={label}>Phone</label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              aria-invalid={!!errors.phone}
              className={field}
              {...register("phone")}
            />
            {errors.phone && (
              <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                {errors.phone.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="gender" className={label}>Gender</label>
            <select id="gender" className={field} {...register("gender")}>
              {GENDER_OPTIONS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="status" className={label}>Status</label>
            <select id="status" className={field} {...register("status")}>
              {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className={label}>Preferred hostel</legend>
          <div className="flex flex-wrap gap-2">
            {HOSTEL_OPTIONS.map((h) => (
              <label key={h} className="cursor-pointer">
                <input type="radio" value={h} className="peer sr-only" {...register("hostel")} />
                <span className="block rounded-full border border-line bg-white px-5 py-2.5 text-sm font-bold transition-colors peer-checked:border-deep peer-checked:bg-deep peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-eastay">
                  {h}
                </span>
              </label>
            ))}
          </div>
          {errors.hostel && (
            <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700">
              <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              {errors.hostel.message}
            </p>
          )}
        </fieldset>

        {/* Spam trap: hidden from people and screen readers; bots tend to fill it in. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="website">Leave this field empty</label>
          <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </div>

        {formState.status === "error" && (
          <div role="alert" className="mt-5 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
            <p className="font-bold">
              {formState.reason === "not_configured"
                ? "Enquiry sending is not configured right now."
                : "We couldn't send your enquiry."}
            </p>
            <p className="mt-1">
              {formState.reason === "not_configured"
                ? "Please use the WhatsApp button below or call us directly."
                : "Please try again, or message us on WhatsApp below."}
            </p>
            <button
              type="button"
              onClick={() => openWhatsApp(generalWhatsAppMessage)}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-wa px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-wa-d"
            >
              <MessageCircle className="size-3.5" aria-hidden />
              Message us on WhatsApp
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-eastay px-6 py-4 text-[15px] font-extrabold text-white shadow-[0_10px_30px_rgba(5,128,90,0.28)] transition-colors hover:bg-eastay-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-[18px] animate-spin" aria-hidden />
              Sending&hellip;
            </>
          ) : (
            <>
              <Send className="size-[18px]" aria-hidden />
              Send enquiry
            </>
          )}
        </button>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={sendWhatsApp}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-wa px-5 py-3.5 text-sm font-extrabold text-white transition-colors hover:bg-wa-d"
          >
            <MessageCircle className="size-[17px]" aria-hidden />
            Enquire on WhatsApp
          </button>
          <button
            type="button"
            onClick={copySummary}
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-sm font-bold transition-colors hover:bg-mint",
            )}
          >
            {copied ? <Check className="size-[17px] text-eastay" aria-hidden /> : <Copy className="size-[17px]" aria-hidden />}
            {copied ? "Copied" : "Copy enquiry summary"}
          </button>
        </div>
      </form>

      {process.env.NODE_ENV !== "production" && !isEnquiryConfigured() && (
        <div className="mt-4 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            <strong className="font-semibold">Developer notice:</strong> no enquiry backend is configured, so enquiries
            will not be saved or emailed. Set <code>NEXT_PUBLIC_ENQUIRY_ENDPOINT</code> in <code>.env.local</code> to your Apps Script web app address.
          </p>
        </div>
      )}
    </div>
  );
}
