import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import ProductGrid from "@/components/ProductGrid";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";

const Products = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") ?? "all";
  usePageTracking();

  return (
    <div className="min-h-screen bg-background">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <div className="pt-20">
        <ProductGrid searchQuery={searchQuery} initialCategory={category} />
      </div>
      <Footer />
    </div>
  );
};

export default Products;
