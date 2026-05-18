import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePageTracking } from "@/hooks/usePageTracking";
import { motion } from "framer-motion";
import { BookOpen, Headphones, Zap, Smartphone } from "lucide-react";
import { useState } from "react";

const Blog = () => {
  const [searchQuery, setSearchQuery] = useState("");
  usePageTracking();

  const posts = [
    {
      icon: <Headphones className="w-5 h-5 text-primary" />,
      title: "How to Choose the Perfect Earbuds",
      date: "May 10, 2026",
      excerpt: "A complete guide to finding earbuds that match your lifestyle and sound preferences.",
    },
    {
      icon: <Zap className="w-5 h-5 text-primary" />,
      title: "The Future of Audio Technology",
      date: "April 28, 2026",
      excerpt: "Exploring AI-driven sound personalization and spatial audio trends for 2026.",
    },
    {
      icon: <Smartphone className="w-5 h-5 text-primary" />,
      title: "Top 5 Gadgets for Productivity",
      date: "April 15, 2026",
      excerpt: "Our curated list of smart gadgets that boost focus and efficiency.",
    },
    {
      icon: <BookOpen className="w-5 h-5 text-primary" />,
      title: "Understanding Sound Quality Metrics",
      date: "March 30, 2026",
      excerpt: "Decoding frequency response, impedance, and sensitivity in audio devices.",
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
            Leaf <span className="text-gradient">Blog</span>
          </motion.h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Insights, guides, and stories from the world of premium audio and smart gadgets.
          </p>
        </section>

        <section className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map((post, i) => (
              <motion.article
                key={post.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-6 hover:border-primary/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-3">
                  {post.icon}
                  <span className="text-xs text-muted-foreground">{post.date}</span>
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{post.title}</h3>
                <p className="text-muted-foreground text-sm">{post.excerpt}</p>
              </motion.article>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Blog;
