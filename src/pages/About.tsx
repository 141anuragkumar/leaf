import { useState } from "react";
import Navbar from "@/components/Navbar";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";
import { motion } from "framer-motion";

const About = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  return (
    <div className="min-h-screen bg-background">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <div className="pt-24">
        <section className="container mx-auto px-4 py-12 text-center max-w-3xl">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl md:text-6xl font-bold mb-6"
          >
            About <span className="text-gradient">Leaf</span>
          </motion.h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            At Leaf, we craft premium audio and smart gadgets engineered for those who
            demand perfection. From immersive earbuds to powerful speakers, every product
            is designed with precision, tested to the highest standards, and built to last.
          </p>
        </section>
        <AboutSection />
      </div>
      <Footer />
    </div>
  );
};

export default About;
