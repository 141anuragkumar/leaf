import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";
import { motion } from "framer-motion";
import { Newspaper, Megaphone, Award } from "lucide-react";
import { useState } from "react";

const Press = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  const pressReleases = [
    {
      icon: <Megaphone className="w-5 h-5 text-primary" />,
      title: "Leaf Premium Launches Next-Gen Earbuds",
      date: "May 2026",
      desc: "Our latest earbuds feature adaptive noise cancellation and 40-hour battery life.",
    },
    {
      icon: <Award className="w-5 h-5 text-primary" />,
      title: "Leaf Wins Best Audio Brand 2026",
      date: "March 2026",
      desc: "Recognized for excellence in audio engineering and design innovation.",
    },
    {
      icon: <Newspaper className="w-5 h-5 text-primary" />,
      title: "Expansion into Smart Home Gadgets",
      date: "January 2026",
      desc: "Leaf announces a new lineup of smart home devices for 2026.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <div className="pt-24 pb-12">
        <section className="container mx-auto px-4 py-12 text-center max-w-3xl">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl md:text-6xl font-bold mb-6"
          >
            Press & <span className="text-gradient">Media</span>
          </motion.h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Latest news, press releases, and media coverage about Leaf Premium.
          </p>
        </section>

        <section className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="flex flex-col gap-6">
            {pressReleases.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
                className="glass rounded-xl p-6 flex items-start gap-4"
              >
                <div className="mt-1">{item.icon}</div>
                <div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wide">{item.date}</span>
                  <h3 className="font-display font-semibold text-lg mt-1">{item.title}</h3>
                  <p className="text-muted-foreground text-sm mt-1">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Press;
