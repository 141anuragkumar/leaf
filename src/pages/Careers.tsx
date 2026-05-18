import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";
import { motion } from "framer-motion";
import { Briefcase, Users, Rocket, Heart } from "lucide-react";
import { useState } from "react";

const Careers = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  const perks = [
    { icon: <Rocket className="w-6 h-6 text-primary" />, title: "Innovation First", desc: "Work on cutting-edge audio and smart gadget technology." },
    { icon: <Users className="w-6 h-6 text-primary" />, title: "Great Team", desc: "Collaborate with passionate engineers and designers." },
    { icon: <Briefcase className="w-6 h-6 text-primary" />, title: "Growth", desc: "Clear career paths and learning opportunities." },
    { icon: <Heart className="w-6 h-6 text-primary" />, title: "Benefits", desc: "Health insurance, flexible hours, and more." },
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
            Join <span className="text-gradient">Leaf</span>
          </motion.h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Be part of a team that is redefining premium audio and smart gadgets.
            We are always looking for passionate talent.
          </p>
        </section>

        <section className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {perks.map((perk, i) => (
              <motion.div
                key={perk.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-6 text-center"
              >
                <div className="flex justify-center mb-4">{perk.icon}</div>
                <h3 className="font-display font-semibold text-lg mb-2">{perk.title}</h3>
                <p className="text-muted-foreground text-sm">{perk.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 py-12 text-center">
          <p className="text-muted-foreground">
            No open positions right now. Check back soon or send your resume to{" "}
            <a href="mailto:careers@leafpremium.com" className="text-primary hover:underline">
              careers@leafpremium.com
            </a>
          </p>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Careers;
