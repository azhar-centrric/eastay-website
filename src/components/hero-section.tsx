import Image from "next/image";
import { Check, MessageCircle, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/instagram-icon";
import { siteConfig } from "@/config/site";
import { formatRupees } from "@/config/hostels";
import { buildWhatsAppUrl, } from "@/lib/whatsapp";

const trust = ["Direct booking", "Clean & safe", "No brokerage"];

export function HeroSection() {
  const { contact, hero } = siteConfig;
  return (
    <section id="top" aria-label={siteConfig.name} className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink-g text-white">
      <Image src={hero.image.src} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[35%_50%] lg:object-center" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-g/95 via-ink-g/60 to-ink-g/45" />

      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-[22px] pb-12 pt-32 lg:grid-cols-12 lg:items-end lg:pb-16">
        <div className="lg:col-span-7">
          <h1 className="font-display text-[clamp(6.5rem,15.3vw,13.75rem)] font-extrabold leading-[0.8] tracking-[-0.06em]">
            Stay
            <br />
            easy.
          </h1>
          <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-[#DCEFE5] md:text-[21px] md:leading-[1.6]">
            Comfortable, affordable gents hostels in Kakkanad and Vennala, Ernakulam. Book directly with the Eastay team – no brokerage.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl("Hi Eastay, I'd like to enquire about a bed.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-wa px-7 py-4 text-[15px] font-extrabold text-white shadow-[0_10px_30px_rgba(26,163,79,0.35),inset_0_1px_0_rgba(255,255,255,0.3)] transition-colors hover:bg-wa-d"
            >
              <MessageCircle className="size-[18px]" aria-hidden />
              Enquire on WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a
              href={contact.phoneHref}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-4 text-[15px] font-bold backdrop-blur transition-colors hover:bg-white/20"
            >
              <Phone className="size-[18px]" aria-hidden />
              Call {contact.phoneDisplay}
            </a>
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-4 text-[15px] font-bold backdrop-blur transition-colors hover:bg-white/20"
            >
              <InstagramIcon className="size-[18px]" aria-hidden />
              {contact.instagramHandle}
              <span className="sr-only"> on Instagram (opens in a new tab)</span>
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {trust.map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[13px] font-semibold backdrop-blur">
                <Check className="size-3.5 text-glow" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 lg:justify-self-end">
          <div className="w-full max-w-[396px] rounded-[32px] border border-white/30 bg-white/10 p-[34px] shadow-[0_40px_80px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl">
            <p className="text-[13px] font-semibold text-white/80">Monthly rent from</p>
            <p className="mt-2 flex items-baseline gap-1.5">
              <span className="font-display text-6xl font-extrabold tracking-[-0.04em] text-gold">{formatRupees(siteConfig.startingRent)}</span>
              <span className="text-sm font-semibold text-white/80">/month</span>
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/80">Two locations, one easy stay. Pick the room that fits your routine.</p>
            <a href="#hostels" className="mt-6 block rounded-full bg-white px-6 py-4 text-center text-[15px] font-extrabold text-ink transition-colors hover:bg-mint">
              View both hostels
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
