import { Link } from "react-router-dom";
import { Instagram, Twitter, Facebook, Youtube } from "lucide-react";

const productLinks = [
  { label: "Earbuds", category: "earbuds" },
  { label: "Earphones", category: "earphones" },
  { label: "Speakers", category: "speakers" },
  { label: "Gadgets", category: "gadgets" },
];

const companyLinks = [
  { label: "About Us", route: "/about" },
  { label: "Careers", route: "/careers" },
  { label: "Press", route: "/press" },
  { label: "Blog", route: "/blog" },
];

const supportLinks = [
  { label: "Help Center", route: "/help-center" },
  { label: "Returns", route: "/returns" },
  { label: "Warranty", route: "/warranty" },
  { label: "Contact", route: "/contact" },
];

const Footer = () => (
  <footer id="contact" className="border-t border-border/30 py-12">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <Link to="/" className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
              <img 
                src="/images/leaf.png"
                alt="logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-display font-bold text-foreground">
              Leaf<span className="text-primary"></span>
            </span>
          </Link>
          <p className="text-sm text-muted-foreground">Premium audio & smart gadgets for the modern audiophile.</p>
          <div className="flex items-center gap-3 mt-4">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Instagram">
              <Instagram size={20} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Twitter/X">
              <Twitter size={20} />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Facebook">
              <Facebook size={20} />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label="YouTube">
              <Youtube size={20} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-display font-semibold text-foreground mb-3">Products</h4>
          <ul className="space-y-2">
            {productLinks.map((link) => (
              <li key={link.label}>
                <Link
                  to={`/products?category=${link.category}`}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold text-foreground mb-3">Company</h4>
          <ul className="space-y-2">
            {companyLinks.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.route}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold text-foreground mb-3">Support</h4>
          <ul className="space-y-2">
            {supportLinks.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.route}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-border/30 pt-6 text-center text-sm text-muted-foreground">
        © 2026 Leaf. All rights reserved.
        <p>Designed and Developed by Anurag kumar.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
