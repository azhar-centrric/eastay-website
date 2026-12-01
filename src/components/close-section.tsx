import { MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function CloseSection() {
  return (
    <section className="bg-paper px-4 pb-20 md:pb-[104px]">
      <div className="mx-auto max-w-[1200px] rounded-[40px] bg-gradient-to-br from-deep via-[#0A7552] to-forest px-6 py-20 text-center text-white shadow-[0_40px_90px_-30px_rgba(5,46,33,0.6)] md:rounded-[56px] md:py-28">
        <h2 className="mx-auto max-w-4xl font-display text-[clamp(2.5rem,7vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">Book your bed before it’s late.</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/80">Choose Kakkanad or Vennala, book a visit, and reserve the room that fits your routine. Beds are limited.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a href={buildWhatsAppUrl("Hi Eastay, I'd like to book a bed.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-wa px-7 py-4 text-[15px] font-extrabold shadow-[0_10px_30px_rgba(26,163,79,0.4)] transition-colors hover:bg-wa-d">
            <MessageCircle className="size-[18px]" aria-hidden />
            Book your bed on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={siteConfig.contact.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-4 text-[15px] font-bold backdrop-blur transition-colors hover:bg-white/20">
            <Phone className="size-[18px]" aria-hidden />
            Call now
          </a>
        </div>
      </div>
    </section>
  );
}
