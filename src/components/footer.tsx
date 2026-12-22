import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { InstagramIcon } from "@/components/instagram-icon";
import { siteConfig } from "@/config/site";

const explore = [
  { href: "/#hostels", label: "Hostels" },
  { href: "/#amenities", label: "Amenities" },
  { href: "/#rooms", label: "Rooms & pricing" },
  { href: "/#enquire", label: "Enquire" },
  { href: "/register", label: "Resident registration" },
];

export function Footer() {
  const { logo, contact } = siteConfig;
  const link = "transition-colors hover:text-white";
  return (
    <footer className="bg-ink-g text-white/75">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-[22px] py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Image src="/eastay-logo-white.png" alt={logo.alt} width={logo.width} height={logo.height} className="h-14 w-auto md:h-16" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">Comfortable, affordable and convenient accommodation in Kakkanad and Vennala, Ernakulam.</p>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-eastay px-5 py-3 text-sm font-extrabold text-white transition-colors hover:bg-eastay-dark"
          >
            Join us
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-white">Contact</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a href={contact.phoneHref} className={link}>{contact.phoneDisplay}</a></li>
            <li><a href={`mailto:${contact.email}`} className={link}>{contact.email}</a></li>
            <li>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 ${link}`}
              >
                <InstagramIcon className="size-4" aria-hidden />
                {contact.instagramHandle}
              </a>
            </li>
            <li>{contact.location}</li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {explore.map((e) => (
              <li key={e.href}><a href={e.href} className={link}>{e.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[1200px] px-[22px] py-6 text-xs">
          &copy; {new Date().getFullYear()} {siteConfig.name} · {contact.location}
        </p>
      </div>
    </footer>
  );
}
