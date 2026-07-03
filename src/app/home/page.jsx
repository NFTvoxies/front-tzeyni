import Hero from "../components/Hero";
import Features from "../components/Features";
import Stylists from "../components/Stylists";
import Testimonial from "../components/Testimonial";
import Footer from "../components/Footer";
import IconSection from "../components/IconSection";
import Navbar from "../components/Navbar";
import CTA from "../components/CTA";

export const metadata = {
  title: 'TZEYNI | Accueil',
  description: 'Bienvenue sur TZEYNI - Services de beauté et bien-être',
};

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <IconSection />
      <Features />
      <Stylists />
      <Testimonial />
      <CTA />
      <Footer />
    </>
  );
}
