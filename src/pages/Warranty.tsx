import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";
import { motion } from "framer-motion";
import { ShieldCheck, CalendarDays, Wrench, FileCheck, Headphones } from "lucide-react";
import { useState } from "react";

const Warranty = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  const products = [
    { name: "Earbuds", period: "1 Year" },
    { name: "Earphones", period: "1 Year" },
    { name: "Speakers", period: "1 Year" },
    { name: "Gadgets", period: "6 Months" },
  ];

  const coverage = [
    { icon: <Wrench className="w-5 h-5 text-primary" />, title: "Manufacturing Defects", desc: "Covers any factory defects in materials or workmanship." },
    { icon: <Headphones className="w-5 h-5 text-primary" />, title: "Audio Issues", desc: "Sound distortion, one-side audio failure, or connectivity problems." },
    { icon: <CalendarDays className="w-5 h-5 text-primary" />, title: "Battery Issues", desc: "Battery not holding charge or draining unusually fast." },
  ];

  const notCovered = [
    "Physical damage caused by drops or water exposure",
    "Damage from unauthorized repairs or modifications",
    "Normal wear and tear such as scratches or fading",
    "Issues caused by using non-certified chargers or accessories",
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <div className="pt-24 pb-12">
        <section className="container mx-auto px-4 py-12 text-center max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <ShieldCheck className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="font-display text-4xl md:text-6xl font-bold mb-4">
              Warranty <span className="text-gradient">Information</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              We stand behind our products with comprehensive warranty coverage.
            </p>
          </motion.div>
        </section>

        {/* Warranty Periods */}
        <section className="container mx-auto px-4 py-8 max-w-4xl">
          <h2 className="font-display text-xl font-bold mb-4 text-center">Warranty Periods</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {products.map((p, i) => (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 }}
                className="glass rounded-xl p-5 text-center"
              >
                <p className="font-display font-semibold text-lg">{p.name}</p>
                <p className="text-primary text-sm font-medium mt-1">{p.period}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* What's Covered */}
        <section className="container mx-auto px-4 py-8 max-w-3xl">
          <h2 className="font-display text-xl font-bold mb-4 text-center">What is Covered</h2>
          <div className="flex flex-col gap-4">
            {coverage.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-5 flex items-start gap-4"
              >
                <div className="mt-0.5">{item.icon}</div>
                <div>
                  <h3 className="font-display font-semibold text-base">{item.title}</h3>
                  <p className="text-muted-foreground text-sm mt-0.5">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* What's Not Covered */}
        <section className="container mx-auto px-4 py-8 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-xl p-5 border border-destructive/30"
          >
            <div className="flex items-center gap-2 mb-3">
              <FileCheck className="w-5 h-5 text-destructive" />
              <h3 className="font-display font-semibold text-base">Not Covered Under Warranty</h3>
            </div>
            <ul className="list-disc list-inside text-muted-foreground text-sm space-y-1">
              {notCovered.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </motion.div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Warranty;
