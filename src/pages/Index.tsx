import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PromoBanners from "@/components/PromoBanners";
import ProductGrid from "@/components/ProductGrid";
import AboutSection from "@/components/AboutSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import WelcomeCard from "@/components/WelcomeCard";
import { usePageTracking } from "@/hooks/usePageTracking";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  return (
    <div className="min-h-screen bg-background">
      <WelcomeCard />
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <HeroSection />
      <PromoBanners />
      <ProductGrid searchQuery={searchQuery} />
      <AboutSection />
      <CTASection />
      <Footer />
    </div>
  );
};

export default Index;
