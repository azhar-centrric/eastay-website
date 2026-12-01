import { hostels, formatRupees, visitMessage } from "@/config/hostels";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { HostelCarousel } from "@/components/hostel-carousel";

const pill = "inline-flex items-center justify-center rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-mint";

export function HostelSection() {
  return (
    <section id="hostels" className="scroll-mt-4 bg-paper py-20 md:py-[104px]">
      <div className="mx-auto max-w-[1200px] px-[22px]">
        <h2 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.035em]">Choose your neighbourhood.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
          Two well-connected locations in Ernakulam, each with the same clear pricing, shared spaces and everyday comfort.
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {hostels.map((hostel, i) => {
            const images = hostel.gallery?.length ? hostel.gallery : [hostel.image];
            return (
              <article key={hostel.id} className="rounded-[36px] border border-line bg-white p-3 shadow-[0_30px_70px_-30px_rgba(5,46,33,0.25)]">
                <HostelCarousel images={images} label={hostel.name} placeholder={hostel.placeholderPhotos} firstPriority={i === 0} />
                <div className="p-5 sm:p-7">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-4xl font-extrabold tracking-[-0.03em]">{hostel.name}</h3>
                    <span className="rounded-full bg-gold/70 px-3.5 py-1.5 text-[13px] font-bold text-[#6B4A0F]">Limited beds</span>
                  </div>
                  <p className="mt-3 text-sm font-bold text-eastay">{hostel.area}</p>
                  <p className="mt-3 leading-relaxed text-muted">{hostel.description}</p>

                  <dl className="mt-6 grid grid-cols-2 gap-3">
                    {hostel.rooms.map((r) => (
                      <div key={r.sharing} className="rounded-2xl bg-mint p-4">
                        <dt className="text-[13px] font-semibold text-muted">{r.sharing} sharing</dt>
                        <dd className="mt-1 flex items-baseline gap-1">
                          <span className="font-display text-3xl font-extrabold tracking-[-0.03em]">{formatRupees(r.pricePerMonth)}</span>
                          <span className="text-xs font-semibold text-muted">/month</span>
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={buildWhatsAppUrl(visitMessage(hostel))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-full bg-deep px-6 py-3 text-sm font-bold text-white shadow-lg shadow-deep/25 transition-colors hover:bg-forest">
                      Book a visit<span className="sr-only"> (opens WhatsApp in a new tab)</span>
                    </a>
                    <a href={buildWhatsAppUrl(`Hi Eastay, I'd like to know more about the ${hostel.name} hostel.`)} target="_blank" rel="noopener noreferrer" className={pill}>
                      WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    {hostel.map.url && (
                      <a href={hostel.map.url} target="_blank" rel="noopener noreferrer" className={pill}>
                        Directions<span className="sr-only"> to {hostel.name} (opens Google Maps in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
