import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const WELCOME_DISMISSED_KEY = "leaf_welcome_dismissed";

const WelcomeCard = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(WELCOME_DISMISSED_KEY);
    if (!dismissed) {
      const timer = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem(WELCOME_DISMISSED_KEY, "true");
  };

  const handleShopNow = () => {
    handleDismiss();
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md"
        >
          <div className="glass rounded-2xl p-6 glow-border relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

            <button
              onClick={handleDismiss}
              className="absolute top-3 right-3 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors z-10"
              aria-label="Close welcome message"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative z-10 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>

              <div className="flex-1">
                <h3 className="font-display font-bold text-lg text-foreground mb-1">
                  Welcome to LEAF!
                </h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  New here? Explore premium audio and smart gadgets curated just for you. Enjoy exclusive launch deals!
                </p>

                <div className="flex items-center gap-3">
                  <Button variant="hero" size="sm" onClick={handleShopNow}>
                    Shop Now <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleDismiss}>
                    Maybe later
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeCard;
