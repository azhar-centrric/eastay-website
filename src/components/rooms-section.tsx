"use client";

import { useState } from "react";
import { Check, MapPin } from "lucide-react";
import { formatRupees, hostelList, pricingPlans, roomTypeLabel, type PricingPlan } from "@/config/hostels";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const plans = pricingPlans();

/** Short description and highlights per plan. Prices and availability come from hostels.ts. */
const copy: Record<string, { text: string; points: string[] }> = {
  "ac-6": { text: "A balanced room for community, comfort and value.", points: ["AC room", "Kitchen facility", "Housekeeping"] },
  "ac-4": { text: "More personal space with the same Eastay essentials.", points: ["AC room", "High-speed Wi-Fi", "Public spaces"] },
  "non-ac-6": { text: "The most affordable way to stay with Eastay.", points: ["Non-AC room", "Kitchen facility", "Housekeeping"] },
  "non-ac-4": { text: "More space at an easy price, without AC.", points: ["Non-AC room", "High-speed Wi-Fi", "Public spaces"] },
};
const fallback = { text: "Shared rooms with the same Eastay essentials.", points: ["Shared room", "High-speed Wi-Fi", "Housekeeping"] };

const vacancyMessage = (p: PricingPlan) =>
  `Hi Eastay, is a ${p.sharing} sharing ${p.type === "ac" ? "AC" : "non-AC"} bed available at ${p.hostels.join(" or ")}?`;

/** e.g. "AC rooms: Kakkanad & Vennala · Non-AC rooms: Vennala only" */
const availability = (["ac", "non-ac"] as const)
  .flatMap((type) => {
    const plan = plans.find((p) => p.type === type);
    return plan ? [`${roomTypeLabel[type]} rooms: ${hostelList(plan.hostels)}`] : [];
  })
  .join(" · ");

export function RoomsSection() {
  // Click a card to select it; the selected card turns green. The first plan starts selected.
  const [selected, setSelected] = useState(0);

  return (
    <section id="rooms" className="scroll-mt-4 bg-paper py-20 md:py-[104px]">
      <div className="mx-auto max-w-[1200px] px-[22px]">
        <h2 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.035em]">Clear pricing. No surprises.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Pick the room type and sharing option that suits your budget and routine. Final availability is confirmed when you enquire.</p>

        <div role="group" aria-label="Room and sharing options" className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((p, i) => {
            const active = i === selected;
            const { text, points } = copy[`${p.type}-${p.sharing}`] ?? fallback;
            const label = `${roomTypeLabel[p.type]}, ${p.sharing} sharing`;
            return (
              <div
                key={`${p.type}-${p.sharing}`}
                className={cn(
                  "relative flex flex-col rounded-[28px] border p-7 transition-all duration-300",
                  active
                    ? "border-deep bg-gradient-to-br from-deep via-[#0A7552] to-forest text-white shadow-[0_30px_70px_-25px_rgba(5,46,33,0.6)] lg:-translate-y-1"
                    : "border-line bg-white hover:border-eastay/50 hover:shadow-[0_20px_50px_-30px_rgba(5,46,33,0.4)]",
                )}
              >
                {/* Whole-card click target; the vacancy link sits above it. */}
                <button
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-pressed={active}
                  aria-label={`Select ${label}, ${formatRupees(p.pricePerMonth)} per month`}
                  className="absolute inset-0 rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eastay"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("rounded-full px-3.5 py-1.5 text-xs font-bold", active ? "bg-white/15 text-white" : "bg-mint text-deep")}>{p.sharing} sharing</span>
                  <span className={cn("rounded-full px-3.5 py-1.5 text-xs font-bold", p.type === "non-ac" ? (active ? "bg-gold text-[#5A3B00]" : "bg-gold/60 text-[#6B4A0F]") : active ? "bg-white/15 text-gold" : "bg-mint text-deep")}>
                    {roomTypeLabel[p.type]}
                  </span>
                </div>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-1.5">
                  <span className="font-display text-5xl font-extrabold tracking-[-0.04em]">{formatRupees(p.pricePerMonth)}</span>
                  <span className={cn("text-sm font-semibold", active ? "text-white/70" : "text-muted")}>/month</span>
                </p>
                <p className={cn("mt-3 flex items-center gap-1.5 text-xs font-semibold", active ? "text-white/80" : "text-eastay")}>
                  <MapPin className="size-3.5 shrink-0" aria-hidden />
                  {hostelList(p.hostels)}
                </p>
                <p className={cn("mt-4 leading-relaxed", active ? "text-white/80" : "text-muted")}>{text}</p>
                <ul className="mb-7 mt-5 space-y-3">
                  {points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5 text-[15px] font-bold">
                      <Check className={cn("size-4 shrink-0", active ? "text-glow" : "text-eastay")} aria-hidden />
                      {pt}
                    </li>
                  ))}
                </ul>
                <a
                  href={buildWhatsAppUrl(vacancyMessage(p))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "relative z-10 mt-auto rounded-full px-6 py-4 text-center text-[15px] font-extrabold transition-colors",
                    active ? "bg-wa text-white shadow-[0_10px_30px_rgba(26,163,79,0.35)] hover:bg-wa-d" : "border border-line bg-white text-ink hover:bg-mint",
                  )}
                >
                  Check vacancy<span className="sr-only"> for {label} (opens WhatsApp in a new tab)</span>
                </a>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-sm text-muted">Rates are per bed, per month. {availability}.</p>
      </div>
    </section>
  );
}
