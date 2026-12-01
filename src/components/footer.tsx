import Image from "next/image";
import { siteConfig } from "@/config/site";

const explore = [
  { href: "#hostels", label: "Hostels" },
  { href: "#amenities", label: "Amenities" },
  { href: "#rooms", label: "Rooms & pricing" },
  { href: "#enquire", label: "Enquire" },
];

export function Footer() {
  const { logo, contact } = siteConfig;
  const link = "transition-colors hover:text-white";
  return (
    <footer className="bg-ink-g text-white/75">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-[22px] py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <span className="inline-block rounded-2xl bg-white px-4 py-3">
            <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="h-8 w-auto" />
          </span>
          <p className="mt-5 max-w-xs text-sm leading-relaxed">Comfortable, affordable and convenient accommodation in Kakkanad and Vennala, Ernakulam.</p>
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-white">Contact</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a href={contact.phoneHref} className={link}>{contact.phoneDisplay}</a></li>
            <li><a href={`mailto:${contact.email}`} className={link}>{contact.email}</a></li>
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
