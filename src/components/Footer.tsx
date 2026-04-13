import { Headphones } from "lucide-react";

const Footer = () => (
  <footer id="contact" className="border-t border-border/30 py-12">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            {/* replace image with own image */}
            {/* <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Headphones className="w-4 h-4 text-primary-foreground" />
            </div> */}

            {/* here another code */}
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
          </div>
          <p className="text-sm text-muted-foreground">Premium audio & smart gadgets for the modern audiophile.</p>
        </div>
        {[
          { title: "Products", links: ["Earbuds", "Earphones", "Speakers", "Gadgets"] },
          { title: "Company", links: ["About Us", "Careers", "Press", "Blog"] },
          { title: "Support", links: ["Help Center", "Returns", "Warranty", "Contact"] },
        ].map((col) => (
          <div key={col.title}>
            <h4 className="font-display font-semibold text-foreground mb-3">{col.title}</h4>
            <ul className="space-y-2">
              {col.links.map((link) => (
                <li key={link}>
                  <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/30 pt-6 text-center text-sm text-muted-foreground">
        © 2026 Leaf. All rights reserved.
        <p>Designed and Developed by Anurag kumar.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
