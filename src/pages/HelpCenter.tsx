import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";
import { motion } from "framer-motion";
import { HelpCircle, Package, Wrench, MessageCircle, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const HelpCenter = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  const faqs = [
    { q: "How do I track my order?", a: "Once your order ships, you will receive a tracking number via email and SMS. You can also track it from your profile page." },
    { q: "What is the delivery time?", a: "Orders within metro cities are delivered in 2-4 business days. For other locations, it takes 4-7 business days." },
    { q: "How do I apply a coupon code?", a: "You can enter your coupon code on the checkout page before making payment. The discount will be applied automatically." },
    { q: "Do you offer Cash on Delivery?", a: "Yes, Cash on Delivery (COD) is available for orders below Rs 10,000." },
    { q: "How do I reset my password?", a: "Go to the login page and click 'Forgot Password'. Enter your email and follow the instructions sent to your inbox." },
  ];

  const quickLinks = [
    { icon: <Package className="w-5 h-5 text-primary" />, label: "Returns", href: "/returns", desc: "Return or exchange your product" },
    { icon: <Wrench className="w-5 h-5 text-primary" />, label: "Warranty", href: "/warranty", desc: "Check warranty status & claims" },
    { icon: <MessageCircle className="w-5 h-5 text-primary" />, label: "Contact Us", href: "/contact", desc: "Get in touch with our team" },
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
            <HelpCircle className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="font-display text-4xl md:text-6xl font-bold mb-4">
              Help <span className="text-gradient">Center</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Find answers to common questions or reach out to us for support.
            </p>
          </motion.div>
        </section>

        {/* Quick Links */}
        <section className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {quickLinks.map((link, i) => (
              <motion.div
                key={link.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link
                  to={link.href}
                  className="glass rounded-xl p-5 block hover:border-primary/40 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-2">
                    {link.icon}
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h3 className="font-display font-semibold text-base">{link.label}</h3>
                  <p className="text-muted-foreground text-xs mt-1">{link.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="container mx-auto px-4 py-8 max-w-3xl">
          <h2 className="font-display text-2xl font-bold mb-6 text-center">Frequently Asked Questions</h2>
          <div className="flex flex-col gap-4">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass rounded-xl p-5"
              >
                <h3 className="font-display font-semibold text-base mb-1">{faq.q}</h3>
                <p className="text-muted-foreground text-sm">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default HelpCenter;
