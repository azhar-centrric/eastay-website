"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { InstagramIcon } from "@/components/instagram-icon";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const links = [
  { href: "/#hostels", label: "Hostels" },
  { href: "/#amenities", label: "Amenities" },
  { href: "/#rooms", label: "Rooms & pricing" },
  { href: "/#enquire", label: "Contact" },
];

const visitUrl = buildWhatsAppUrl("Hi Eastay, I'd like to book a visit.");

export function Header() {
  const { contact, logo } = siteConfig;
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3">
      <div className="relative mx-auto max-w-[1120px]">
        <div className="flex h-16 items-center justify-between rounded-full border border-line bg-white pl-5 pr-2.5 shadow-[0_12px_40px_rgba(5,46,33,0.14)]">
          <a href="/#top" aria-label={`${siteConfig.name} home`} className="shrink-0">
            <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} priority className="h-8 w-auto" />
          </a>

          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-semibold text-ink transition-colors hover:text-eastay">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow ${contact.instagramHandle} on Instagram (opens in a new tab)`}
              className="hidden size-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-eastay hover:text-eastay sm:inline-flex"
            >
              <InstagramIcon className="size-[18px]" aria-hidden />
            </a>
            <a
              href={visitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-deep px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-forest"
            >
              Book a visit<span className="sr-only"> (opens WhatsApp in a new tab)</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex size-11 items-center justify-center rounded-full text-ink md:hidden"
            >
              {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="absolute inset-x-0 top-[72px] rounded-3xl border border-line bg-white p-3 shadow-[0_20px_50px_rgba(5,46,33,0.18)] md:hidden"
          >
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-4 py-3.5 text-base font-semibold text-ink hover:bg-mint"
              >
                {l.label}
              </a>
            ))}
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-2xl px-4 py-3.5 text-base font-semibold text-ink hover:bg-mint"
            >
              <InstagramIcon className="size-[18px] text-eastay" aria-hidden />
              Instagram ({contact.instagramHandle})
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}
