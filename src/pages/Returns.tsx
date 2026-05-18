import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";
import { motion } from "framer-motion";
import { ArrowLeftRight, Clock, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { useState } from "react";

const Returns = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  const steps = [
    { icon: <RefreshCw className="w-5 h-5 text-primary" />, title: "Initiate Return", desc: "Go to your profile and select the order you want to return." },
    { icon: <CheckCircle className="w-5 h-5 text-primary" />, title: "Approval", desc: "Our team will review and approve your return request within 24 hours." },
    { icon: <ArrowLeftRight className="w-5 h-5 text-primary" />, title: "Pickup", desc: "A courier will collect the product from your address." },
    { icon: <Clock className="w-5 h-5 text-primary" />, title: "Refund", desc: "Refund is processed within 5-7 business days after product inspection." },
  ];

  const policies = [
    { label: "Return Window", value: "7 days from delivery" },
    { label: "Product Condition", value: "Must be unused with original packaging" },
    { label: "Refund Method", value: "Original payment method" },
    { label: "Exchange", value: "Available for same or higher value product" },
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
            <ArrowLeftRight className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="font-display text-4xl md:text-6xl font-bold mb-4">
              Returns & <span className="text-gradient">Exchanges</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Hassle-free returns within 7 days. We make it simple and quick.
            </p>
          </motion.div>
        </section>

        {/* Policy Cards */}
        <section className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {policies.map((policy, i) => (
              <motion.div
                key={policy.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-5"
              >
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{policy.label}</p>
                <p className="font-display font-semibold text-lg mt-1">{policy.value}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section className="container mx-auto px-4 py-8 max-w-3xl">
          <h2 className="font-display text-2xl font-bold mb-6 text-center">How It Works</h2>
          <div className="flex flex-col gap-4">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-5 flex items-start gap-4"
              >
                <div className="mt-0.5">{step.icon}</div>
                <div>
                  <h3 className="font-display font-semibold text-base">{step.title}</h3>
                  <p className="text-muted-foreground text-sm mt-0.5">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Non-returnable */}
        <section className="container mx-auto px-4 py-8 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-xl p-5 border border-destructive/30"
          >
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-destructive" />
              <h3 className="font-display font-semibold text-base">Non-Returnable Items</h3>
            </div>
            <p className="text-muted-foreground text-sm">
              Products that are damaged due to misuse, missing original packaging, or returned after 7 days are not eligible for returns.
            </p>
          </motion.div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Returns;
