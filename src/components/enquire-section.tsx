import type { ComponentType, SVGProps } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/instagram-icon";
import { siteConfig } from "@/config/site";
import { EnquiryForm } from "@/components/enquiry-form";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export function EnquireSection() {
  const { contact } = siteConfig;
  const rows: { icon: IconComponent; label: string; value: string; href?: string; external?: boolean }[] = [
    { icon: Phone, label: "Phone", value: contact.phoneDisplay, href: contact.phoneHref },
    { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: InstagramIcon, label: "Instagram · Updates & photos", value: contact.instagramHandle, href: contact.instagramUrl, external: true },
    { icon: MapPin, label: "Location", value: contact.location },
  ];
  return (
    <section id="enquire" className="scroll-mt-4 bg-paper py-20 md:py-[104px]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-[22px] lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <h2 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">Tell us what you need.</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">Fill in your details to send us an enquiry, or message us directly on WhatsApp.</p>
          <ul className="mt-8 space-y-3">
            {rows.map(({ icon: Icon, label, value, href, external }) => (
              <li key={label} className="flex items-center gap-4 rounded-2xl border border-line bg-white px-5 py-4">
                <Icon className="size-5 shrink-0 text-eastay" aria-hidden />
                <div>
                  <p className="text-[11px] font-semibold text-muted">{label}</p>
                  {href ? (
                    <a
                      href={href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className="text-[15px] font-extrabold hover:text-eastay"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="text-[15px] font-extrabold">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-7">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
