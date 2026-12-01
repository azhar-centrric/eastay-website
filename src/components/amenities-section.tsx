import { MessageCircle, Phone } from "lucide-react";
import { amenities } from "@/config/amenities";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function AmenitiesSection() {
  const { contact } = siteConfig;
  return (
    <section id="amenities" className="scroll-mt-4 bg-gradient-to-b from-paper to-mint py-20 md:py-[104px]">
      <div className="mx-auto max-w-[1200px] px-[22px]">
        <h2 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.035em]">Everything you need, included.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Comfort, connectivity and everyday support built into your stay from day one.</p>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {amenities.map((a) => {
            const feature = Boolean(a.tone);
            const Icon = a.icon;
            return (
              <li
                key={a.title}
                className={cn(
                  "rounded-3xl p-6",
                  feature ? "flex min-h-52 flex-col justify-end sm:col-span-2" : "border border-line bg-white",
                  a.tone === "green" && "bg-gradient-to-br from-deep to-forest text-white",
                  a.tone === "dark" && "bg-gradient-to-br from-forest to-ink-g text-white",
                )}
              >
                <Icon className={cn("size-6", feature ? "mb-auto text-glow" : "mb-6 text-eastay")} strokeWidth={1.6} aria-hidden />
                <h3 className={cn("font-display font-extrabold tracking-[-0.02em]", feature ? "mt-8 text-3xl" : "text-lg")}>{a.title}</h3>
                <p className={cn("mt-1.5 text-sm leading-relaxed", feature ? "text-white/75" : "text-muted")}>{a.text}</p>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex flex-wrap gap-3">
          <a href={buildWhatsAppUrl("Hi Eastay, I'd like to enquire about a bed.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-wa px-7 py-4 text-[15px] font-extrabold text-white shadow-[0_10px_30px_rgba(26,163,79,0.3)] transition-colors hover:bg-wa-d">
            <MessageCircle className="size-[18px]" aria-hidden />
            Enquire on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={contact.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-7 py-4 text-[15px] font-bold transition-colors hover:bg-mint">
            <Phone className="size-[18px]" aria-hidden />
            Call now
          </a>
          <a href={buildWhatsAppUrl("Hi Eastay, I'd like to book a visit.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full bg-deep px-7 py-4 text-[15px] font-bold text-white transition-colors hover:bg-forest">
            Book a visit<span className="sr-only"> (opens WhatsApp in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
