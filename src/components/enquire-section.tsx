import { Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { siteConfig } from "@/config/site";
import { EnquiryForm } from "@/components/enquiry-form";

export function EnquireSection() {
  const { contact } = siteConfig;
  const rows: { icon: LucideIcon; label: string; value: string; href?: string }[] = [
    { icon: Phone, label: "Phone", value: contact.phoneDisplay, href: contact.phoneHref },
    { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: MapPin, label: "Location", value: contact.location },
  ];
  return (
    <section id="enquire" className="scroll-mt-4 bg-paper py-20 md:py-[104px]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-[22px] lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <h2 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">Tell us what you need.</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">Fill in your details and we’ll prepare your enquiry for WhatsApp. Nothing is sent until you choose to open WhatsApp.</p>
          <ul className="mt-8 space-y-3">
            {rows.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex items-center gap-4 rounded-2xl border border-line bg-white px-5 py-4">
                <Icon className="size-5 shrink-0 text-eastay" aria-hidden />
                <div>
                  <p className="text-[11px] font-semibold text-muted">{label}</p>
                  {href ? <a href={href} className="text-[15px] font-extrabold hover:text-eastay">{value}</a> : <p className="text-[15px] font-extrabold">{value}</p>}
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
