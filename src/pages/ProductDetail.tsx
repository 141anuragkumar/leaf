import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ShoppingCart, Star, Check, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/context/CartContext";
import { products } from "@/data/products";
import { ProductReviews } from "@/components/ProductReviews";
import { VariantSelector } from "@/components/VariantSelector";
import { toast } from "sonner";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const product = products.find((p) => p.id === id);
  const [selectedVariant, setSelectedVariant] = useState(product?.variants?.[0]);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-display font-bold text-foreground">Product Not Found</h1>
          <Button onClick={() => navigate("/")} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const displayPrice = selectedVariant?.price ?? product.price;
  const displayOriginal = selectedVariant?.originalPrice ?? product.originalPrice;
  const stock = selectedVariant?.stock;
  const outOfStock = stock === 0;
  const discount = displayOriginal && displayOriginal > displayPrice
    ? Math.round(((displayOriginal - displayPrice) / displayOriginal) * 100)
    : 0;

  const handleAddToCart = (buyNow = false) => {
    if (product.variants && !selectedVariant) {
      toast.error("Please select a variant");
      return;
    }
    if (outOfStock) {
      toast.error("This variant is out of stock");
      return;
    }
    addToCart(product, selectedVariant, quantity);
    if (buyNow) navigate("/checkout");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 glass border-b border-border/30">
        <div className="container mx-auto px-4 h-14 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <span className="font-display font-bold text-lg text-foreground">
            LEAF<span className="text-primary">PREMIUM</span>
          </span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="relative rounded-2xl overflow-hidden bg-secondary/30 border border-border/50"
          >
            {product.badge && (
              <Badge className="absolute top-4 left-4 z-10 bg-primary text-primary-foreground font-display">
                {product.badge}
              </Badge>
            )}
            <img
              src={product.image}
              alt={product.name}
              className="w-full aspect-square object-cover"
            />
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col justify-center space-y-6"
          >
            {/* Category */}
            <Badge variant="secondary" className="w-fit capitalize font-display">
              {product.category}
            </Badge>

            {/* Name */}
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(product.rating)
                        ? "text-primary fill-primary"
                        : "text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground font-medium">
                {product.rating} / 5.0
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-display font-bold text-foreground">
                ₹{displayPrice}
              </span>
              {displayOriginal && displayOriginal > displayPrice && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    ₹{displayOriginal}
                  </span>
                  <Badge variant="destructive" className="font-display">
                    {discount}% OFF
                  </Badge>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed text-base">
              {product.description}
            </p>

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <VariantSelector
                product={product}
                selected={selectedVariant}
                onSelect={(v) => {
                  setSelectedVariant(v);
                  setQuantity(1);
                }}
              />
            )}

            {/* Features */}
            <div className="space-y-3">
              <h3 className="font-display font-semibold text-foreground">Key Features</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <span className="text-sm font-display font-semibold text-foreground">Quantity</span>
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-border/50 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-secondary transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(stock ?? 99, q + 1))}
                    disabled={stock !== undefined && quantity >= stock}
                    className="w-10 h-10 flex items-center justify-center hover:bg-secondary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-sm text-muted-foreground">
                  Subtotal: <span className="text-foreground font-bold">₹{(displayPrice * quantity).toFixed(2)}</span>
                </span>
              </div>
            </div>

            {/* Add to Cart */}
            <div className="flex gap-3 pt-2">
              <Button
                size="lg"
                className="flex-1 gap-2 font-display"
                onClick={() => handleAddToCart(false)}
                disabled={outOfStock}
              >
                <ShoppingCart className="w-5 h-5" />
                {outOfStock ? "Out of Stock" : "Add to Cart"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => handleAddToCart(true)}
                disabled={outOfStock}
                className="font-display"
              >
                Buy Now
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Reviews */}
        <ProductReviews productId={product.id} />

        {/* Related Products */}
        {(() => {
          const related = products.filter(
            (p) => p.category === product.category && p.id !== product.id
          );
          if (related.length === 0) return null;
          return (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-16"
            >
              <h2 className="text-2xl font-display font-bold text-foreground mb-6">
                Related Products
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 * i }}
                    whileHover={{ y: -6 }}
                    onClick={() => navigate(`/product/${item.id}`)}
                    className="group cursor-pointer rounded-xl bg-card border border-border/50 overflow-hidden hover:border-primary/30 hover:glow-border transition-all duration-500"
                  >
                    <div className="aspect-square overflow-hidden bg-secondary/30">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-1 mb-1">
                        {Array.from({ length: 5 }).map((_, j) => (
                          <Star
                            key={j}
                            className={`w-3 h-3 ${j < Math.floor(item.rating) ? "text-primary fill-primary" : "text-muted-foreground/30"}`}
                          />
                        ))}
                      </div>
                      <h3 className="font-display font-semibold text-foreground text-sm">{item.name}</h3>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-display font-bold text-foreground">₹{item.price}</span>
                        {item.originalPrice && (
                          <span className="text-xs text-muted-foreground line-through">₹{item.originalPrice}</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          );
        })()}
      </div>
    </div>
  );
};

export default ProductDetail;
