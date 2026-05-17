import { useState } from "react";
import Navbar from "@/components/Navbar";
import ProductGrid from "@/components/ProductGrid";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";

const Products = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  return (
    <div className="min-h-screen bg-background">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <div className="pt-20">
        <ProductGrid searchQuery={searchQuery} />
      </div>
      <Footer />
    </div>
  );
};

export default Products;
