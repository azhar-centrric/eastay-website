import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RegistrationForm } from "@/components/registration/registration-form";

export const metadata: Metadata = {
  title: "Resident Registration & Agreement",
  description: "Complete your Eastay Hostels resident registration form and residency agreement online.",
};

export default function RegisterPage() {
  return (
    <>
      <Header />
      <main id="main" className="min-h-screen bg-paper pb-20 pt-28 md:pb-28 md:pt-36">
        <div className="mx-auto max-w-[1200px] px-[22px]">
          <div className="mx-auto mb-10 max-w-[680px] text-center">
            <span className="inline-flex items-center rounded-full bg-eastay-tint px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-deep">
              Eastay Hospitality Pvt Ltd
            </span>
            <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
              Resident registration &amp; agreement
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted">
              Fill in your details, upload your ID proof and photo, and sign the residency agreement in 5 quick steps.
            </p>
          </div>

          <RegistrationForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
