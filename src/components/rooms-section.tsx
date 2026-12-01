"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatRupees, hostels } from "@/config/hostels";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const priceFor = (sharing: number) => hostels[0].rooms.find((r) => r.sharing === sharing)?.pricePerMonth ?? 0;

const plans = [
  { tag: "Starting", price: siteConfig.startingRent, text: "An affordable entry point for a comfortable Eastay stay.", points: ["AC rooms", "High-speed Wi-Fi", "Shared facilities"], ask: "a bed from ₹4,000/month" },
  { tag: "6 sharing", price: priceFor(6), text: "A balanced room for community, comfort and value.", points: ["AC room", "Kitchen facility", "Housekeeping"], ask: "a 6 sharing bed" },
  { tag: "4 sharing", price: priceFor(4), text: "More personal space with the same Eastay essentials.", points: ["AC room", "High-speed Wi-Fi", "Public spaces"], ask: "a 4 sharing bed" },
];

export function RoomsSection() {
  // Click a card to select it; the selected card turns green. 6 sharing starts selected.
  const [selected, setSelected] = useState(1);

  return (
    <section id="rooms" className="scroll-mt-4 bg-paper py-20 md:py-[104px]">
      <div className="mx-auto max-w-[1200px] px-[22px]">
        <h2 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.035em]">Clear pricing. No surprises.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Pick the sharing option that suits your budget and routine. Final availability is confirmed when you enquire.</p>

        <div role="group" aria-label="Sharing options" className="mt-12 grid gap-5 lg:grid-cols-3">
          {plans.map((p, i) => {
            const active = i === selected;
            return (
              <div
                key={p.tag}
                className={cn(
                  "relative flex flex-col rounded-[28px] border p-8 transition-all duration-300",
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
                  aria-label={`Select ${p.tag}, ${formatRupees(p.price)} per month`}
                  className="absolute inset-0 rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eastay"
                />
                <span className={cn("self-start rounded-full px-3.5 py-1.5 text-xs font-bold", active ? "bg-white/15 text-gold" : "bg-mint text-deep")}>{p.tag}</span>
                <p className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-display text-6xl font-extrabold tracking-[-0.04em]">{formatRupees(p.price)}</span>
                  <span className={cn("text-sm font-semibold", active ? "text-white/70" : "text-muted")}>/month</span>
                </p>
                <p className={cn("mt-4 leading-relaxed", active ? "text-white/80" : "text-muted")}>{p.text}</p>
                <ul className="mt-6 space-y-3">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5 text-[15px] font-bold">
                      <Check className={cn("size-4", active ? "text-glow" : "text-eastay")} aria-hidden />
                      {pt}
                    </li>
                  ))}
                </ul>
                <a
                  href={buildWhatsAppUrl(`Hi Eastay, is ${p.ask} available?`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "relative z-10 mt-8 rounded-full px-6 py-4 text-center text-[15px] font-extrabold transition-colors",
                    active ? "bg-wa text-white shadow-[0_10px_30px_rgba(26,163,79,0.35)] hover:bg-wa-d" : "border border-line bg-white text-ink hover:bg-mint",
                  )}
                >
                  Check vacancy<span className="sr-only"> (opens WhatsApp in a new tab)</span>
                </a>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-sm text-muted">Rates are per bed, per month, and apply to both Kakkanad and Vennala.</p>
      </div>
    </section>
  );
}
