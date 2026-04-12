import { motion } from "framer-motion";
import { Shield, Truck, Headphones, Award } from "lucide-react";

const features = [
  { icon: Shield, title: "1-Year Warranty", desc: "All products come with a comprehensive warranty." },
  { icon: Truck, title: "Free Shipping", desc: "Free delivery on all orders above Rs.1000." },
  { icon: Headphones, title: "24/7 Support", desc: "Our expert team is always here to help." },
  { icon: Award, title: "Premium Quality", desc: "Tested and certified to the highest standards." },
];

const AboutSection = () => {
  return (
    <section id="about" className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">
            Why Choose <span className="text-gradient">LeafPremium</span>?
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            We're obsessed with delivering cutting-edge technology that looks incredible and sounds even better.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              whileHover={{ y: -5 }}
              className="p-6 rounded-xl bg-card border border-border/50 text-center group hover:border-primary/30 transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
