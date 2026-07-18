import { motion, useInView, useMotionValue, animate } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";

const AnimatedNumber = ({ value, suffix = "", format, start }: { value: number; suffix?: string; format?: (n: number) => string; start: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const count = useMotionValue(0);

  useEffect(() => {
    if (!start) return;
    const controls = animate(count, value, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) {
          const n = Math.floor(v);
          ref.current.textContent = `${format ? format(n) : n.toLocaleString()}${suffix}`;
        }
      },
    });
    return controls.stop;
  }, [start, value]);

  return <span ref={ref}>0{suffix}</span>;
};

const slideUp = {
  initial: { opacity: 0, y: 60 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.8, ease: "easeOut" },
};

const HeroSection = () => {
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-100px" });

  return (
    <section id="home" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img src="/images/hero-bg.jpg" alt="" className="w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background" />
      </div>

      <div className="container mx-auto px-4 relative z-10 pt-20">
        <div className="max-w-3xl">
          <motion.div
            {...slideUp}
            transition={{ ...slideUp.transition, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6"
          >
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">New Collection 2026</span>
          </motion.div>

          <motion.h1
            {...slideUp}
            transition={{ ...slideUp.transition, delay: 0.2 }}
            className="font-display text-5xl md:text-7xl font-bold leading-tight mb-6"
          >
            Sound Beyond
            <br />
            <span className="text-gradient">Imagination</span>
          </motion.h1>

          <motion.p
            {...slideUp}
            transition={{ ...slideUp.transition, delay: 0.3 }}
            className="text-lg md:text-xl text-muted-foreground max-w-xl mb-8"
          >
            Discover premium audio devices and smart gadgets engineered for those who demand perfection.
          </motion.p>

          <motion.div
            {...slideUp}
            transition={{ ...slideUp.transition, delay: 0.4 }}
            className="flex flex-wrap gap-4"
          >
            <Button variant="hero" size="lg" onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>
              Shop Now <ArrowRight className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}>
              Learn More
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            ref={statsRef}
            {...slideUp}
            transition={{ ...slideUp.transition, delay: 0.5 }}
            className="flex gap-12 mt-16"
          >
            {[
              { label: "Products", value: 50, suffix: "+" },
              { label: "Happy Users", value: 100, suffix: "K+" },
              { label: "Awards", value: 15, suffix: "+" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-display text-2xl md:text-3xl font-bold text-primary">
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} start={statsInView} />
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
