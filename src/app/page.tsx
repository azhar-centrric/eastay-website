import { Header } from "@/components/header";
import { HeroSection } from "@/components/hero-section";
import { HostelSection } from "@/components/hostel-section";
import { AmenitiesSection } from "@/components/amenities-section";
import { RoomsSection } from "@/components/rooms-section";
import { WhySection } from "@/components/why-section";
import { EnquireSection } from "@/components/enquire-section";
import { CloseSection } from "@/components/close-section";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <HeroSection />
        <HostelSection />
        <AmenitiesSection />
        <RoomsSection />
        <WhySection />
        <EnquireSection />
        <CloseSection />
      </main>
      <Footer />
    </>
  );
}
