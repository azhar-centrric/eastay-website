"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Copy, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const GENDERS = ["Male", "Female", "Prefer not to say"] as const;
const STATUSES = ["Working Professional", "Student", "Other"] as const;
const HOSTELS = ["Kakkanad", "Vennala", "Both", "Not Sure"] as const;

const schema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long"),
  phone: z
    .string()
    .trim()
    .min(1, "Please enter your phone number")
    .refine((v) => /^\+?[0-9\s\-()]+$/.test(v), "Use digits only (you may include + and spaces)")
    .refine((v) => {
      const n = v.replace(/\D/g, "").length;
      return n >= 10 && n <= 15;
    }, "Enter a valid phone number (10 to 15 digits)"),
  gender: z.enum(GENDERS),
  status: z.enum(STATUSES),
  hostel: z.enum(HOSTELS),
});
type Values = z.infer<typeof schema>;

const field = "w-full rounded-2xl border border-line bg-mint/60 px-4 py-3.5 text-[15px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-eastay focus:bg-white";
const label = "mb-2 block text-xs font-bold text-ink";

const summary = (v: Values) =>
  [
    "Hi Eastay, I'd like to enquire about a bed.",
    `Name: ${v.fullName}`,
    `Phone: ${v.phone}`,
    `Gender: ${v.gender}`,
    `Status: ${v.status}`,
    `Preferred hostel: ${v.hostel}`,
  ].join("\n");

/** Validates the details, then hands them to WhatsApp (or copies a summary). Nothing is stored or sent automatically. */
export function EnquiryForm() {
  const [copied, setCopied] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", phone: "", gender: "Male", status: "Working Professional", hostel: "Kakkanad" },
  });

  const sendWhatsApp = handleSubmit((v) => {
    const url = buildWhatsAppUrl(summary(v));
    if (!window.open(url, "_blank", "noopener,noreferrer")) window.location.href = url;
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

  return (
    <form onSubmit={sendWhatsApp} noValidate className="rounded-[32px] border border-line bg-white p-6 shadow-[0_30px_70px_-30px_rgba(5,46,33,0.3)] sm:p-9">
      <h3 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Enquiry details</h3>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className={label}>Full name</label>
          <input id="fullName" autoComplete="name" placeholder="Enter your full name" aria-invalid={!!errors.fullName} className={field} {...register("fullName")} />
          {errors.fullName && <p role="alert" className="mt-1.5 text-xs font-semibold text-red-700">{errors.fullName.message}</p>}
        </div>
        <div>
          <label htmlFor="phone" className={label}>Phone</label>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" aria-invalid={!!errors.phone} className={field} {...register("phone")} />
          {errors.phone && <p role="alert" className="mt-1.5 text-xs font-semibold text-red-700">{errors.phone.message}</p>}
        </div>
        <div>
          <label htmlFor="gender" className={label}>Gender</label>
          <select id="gender" className={field} {...register("gender")}>
            {GENDERS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="status" className={label}>Status</label>
          <select id="status" className={field} {...register("status")}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className={label}>Preferred hostel</legend>
        <div className="flex flex-wrap gap-2">
          {HOSTELS.map((h) => (
            <label key={h} className="cursor-pointer">
              <input type="radio" value={h} className="peer sr-only" {...register("hostel")} />
              <span className="block rounded-full border border-line bg-white px-5 py-2.5 text-sm font-bold transition-colors peer-checked:border-deep peer-checked:bg-deep peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-eastay">
                {h}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button type="submit" className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-wa px-6 py-4 text-[15px] font-extrabold text-white shadow-[0_10px_30px_rgba(26,163,79,0.3)] transition-colors hover:bg-wa-d">
        <MessageCircle className="size-[18px]" aria-hidden />
        Enquire now on WhatsApp
      </button>
      <button type="button" onClick={copySummary} className={cn("mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-4 text-[15px] font-bold transition-colors hover:bg-mint")}>
        {copied ? <Check className="size-[18px] text-eastay" aria-hidden /> : <Copy className="size-[18px]" aria-hidden />}
        {copied ? "Copied" : "Copy enquiry summary"}
      </button>
      <p className="mt-4 text-xs text-muted" aria-live="polite">Your details stay in this browser until you open WhatsApp.</p>
    </form>
  );
}
