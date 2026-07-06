import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const CTASection = () => (
  <section className="py-20">
    <div className="container mx-auto px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="relative rounded-2xl overflow-hidden p-12 md:p-20 text-center"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-card to-primary/10" />
        <div className="absolute inset-0 border border-primary/20 rounded-2xl" />
        <div className="relative z-10">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="font-display text-3xl md:text-5xl font-bold mb-4"
          >
            Ready to Upgrade Your <span className="text-gradient">Sound</span>?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-muted-foreground max-w-md mx-auto mb-8"
          >
            Join 100,000+ audiophiles who trust Leaf for their premium audio experience.
          </motion.p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="hero" size="lg" onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>
              Shop Now <ArrowRight className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="lg">
              Get 10% Off
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default CTASection;
