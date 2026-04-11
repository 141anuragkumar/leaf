import { useState } from "react";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ProductGrid from "@/components/ProductGrid";
import AboutSection from "@/components/AboutSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { usePageTracking } from "@/hooks/usePageTracking";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  return (
    <CartProvider>
      <div className="min-h-screen bg-background">
        <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        <HeroSection />
        <ProductGrid searchQuery={searchQuery} />
        <AboutSection />
        <CTASection />
        <Footer />
        <CartDrawer />
      </div>
    </CartProvider>
  );
};

export default Index;
