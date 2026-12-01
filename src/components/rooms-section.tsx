import { Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatRupees, hostels } from "@/config/hostels";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const priceFor = (sharing: number) => hostels[0].rooms.find((r) => r.sharing === sharing)?.pricePerMonth ?? 0;

const plans = [
  { tag: "Starting", price: siteConfig.startingRent, text: "An affordable entry point for a comfortable Eastay stay.", points: ["AC rooms", "High-speed Wi-Fi", "Shared facilities"], ask: "a bed from ₹4,000/month" },
  { tag: "6 sharing", price: priceFor(6), text: "A balanced room for community, comfort and value.", points: ["AC room", "Kitchen facility", "Housekeeping"], ask: "a 6 sharing bed", featured: true },
  { tag: "4 sharing", price: priceFor(4), text: "More personal space with the same Eastay essentials.", points: ["AC room", "High-speed Wi-Fi", "Public spaces"], ask: "a 4 sharing bed" },
];

export function RoomsSection() {
  return (
    <section id="rooms" className="scroll-mt-4 bg-paper py-20 md:py-[104px]">
      <div className="mx-auto max-w-[1200px] px-[22px]">
        <h2 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.035em]">Clear pricing. No surprises.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Pick the sharing option that suits your budget and routine. Final availability is confirmed when you enquire.</p>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.tag}
              className={cn(
                "flex flex-col rounded-[28px] border p-8",
                p.featured ? "border-forest bg-gradient-to-br from-forest to-ink-g text-white shadow-[0_30px_70px_-25px_rgba(5,46,33,0.6)]" : "border-line bg-white",
              )}
            >
              <span className={cn("self-start rounded-full px-3.5 py-1.5 text-xs font-bold", p.featured ? "bg-white/15 text-gold" : "bg-mint text-deep")}>{p.tag}</span>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-6xl font-extrabold tracking-[-0.04em]">{formatRupees(p.price)}</span>
                <span className={cn("text-sm font-semibold", p.featured ? "text-white/70" : "text-muted")}>/month</span>
              </p>
              <p className={cn("mt-4 leading-relaxed", p.featured ? "text-white/75" : "text-muted")}>{p.text}</p>
              <ul className="mt-6 space-y-3">
                {p.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5 text-[15px] font-bold">
                    <Check className={cn("size-4", p.featured ? "text-glow" : "text-eastay")} aria-hidden />
                    {pt}
                  </li>
                ))}
              </ul>
              <a
                href={buildWhatsAppUrl(`Hi Eastay, is ${p.ask} available?`)}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "mt-8 rounded-full px-6 py-4 text-center text-[15px] font-extrabold transition-colors",
                  p.featured ? "bg-wa text-white shadow-[0_10px_30px_rgba(26,163,79,0.35)] hover:bg-wa-d" : "border border-line bg-white hover:bg-mint",
                )}
              >
                Check vacancy<span className="sr-only"> (opens WhatsApp in a new tab)</span>
              </a>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">Rates are per bed, per month, and apply to both Kakkanad and Vennala.</p>
      </div>
    </section>
  );
}
