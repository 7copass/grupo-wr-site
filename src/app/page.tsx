import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Modelos from "@/components/Modelos";
import Simulator from "@/components/Simulator";
import Steps from "@/components/Steps";
import Clientes from "@/components/Clientes";
import Conditions from "@/components/Conditions";
import WhyWR from "@/components/WhyWR";
import Brands from "@/components/Brands";
import Faq from "@/components/Faq";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";
import AuthorizedPopup from "@/components/AuthorizedPopup";

// Ordem definida em docs/specs/2026-11-26-visual-fiat.md.
export default function Home() {
  return (
    <>
      <AuthorizedPopup />
      <Header />
      <main>
        <Hero />
        <Modelos />
        <Simulator />
        <Steps />
        <Clientes />
        <Conditions />
        <WhyWR />
        <Brands />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
