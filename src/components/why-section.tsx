const reasons = [
  { title: "No brokerage", text: "Book directly with Eastay, without brokerage layers or confusion." },
  { title: "Direct booking", text: "Talk to the team, visit the property and confirm your bed directly." },
  { title: "Clean & safe", text: "Clean shared spaces, CCTV coverage and a comfortable resident environment." },
  { title: "Private full-property takeover", text: "Need the whole property for a team or group? Ask about a private takeover." },
];

export function WhySection() {
  return (
    <section id="why" className="bg-gradient-to-b from-forest to-ink-g py-20 text-white md:py-[104px]">
      <div className="mx-auto max-w-[1200px] px-[22px]">
        <h2 className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.035em]">A stay that feels settled.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">Simple booking, honest pricing and a property that is looked after.</p>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((r) => (
            <li key={r.title} className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur">
              <h3 className="font-display text-xl font-extrabold tracking-[-0.02em]">{r.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
