import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Product, ProductVariant } from "@/data/products";

export type CartItem = {
  cartId: string; // unique per product+variant
  productId: string;
  variantId?: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  variantLabel?: string;
  colorHex?: string;
  stock?: number;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextType | null>(null);

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};

const buildCartItem = (product: Product, variant?: ProductVariant, quantity = 1): CartItem => {
  const v = variant ?? product.variants?.[0];
  const price = v?.price ?? product.price;
  const originalPrice = v?.originalPrice ?? product.originalPrice;
  const variantLabel = v ? [v.color, v.size].filter(Boolean).join(" / ") : undefined;
  return {
    cartId: v ? `${product.id}-${v.id}` : product.id,
    productId: product.id,
    variantId: v?.id,
    name: product.name,
    image: product.image,
    price,
    originalPrice,
    variantLabel,
    colorHex: v?.colorHex,
    stock: v?.stock,
    quantity,
  };
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem("cart_items");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("cart_items", JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items]);

  const addToCart = useCallback((product: Product, variant?: ProductVariant, quantity = 1) => {
    const newItem = buildCartItem(product, variant, quantity);
    setItems((prev) => {
      const existing = prev.find((i) => i.cartId === newItem.cartId);
      if (existing) {
        const max = newItem.stock ?? Infinity;
        const nextQty = Math.min(existing.quantity + quantity, max);
        return prev.map((i) => (i.cartId === newItem.cartId ? { ...i, quantity: nextQty } : i));
      }
      return [...prev, newItem];
    });
    setIsOpen(true);
  }, []);

  const removeFromCart = useCallback((cartId: string) => {
    setItems((prev) => prev.filter((i) => i.cartId !== cartId));
  }, []);

  const updateQuantity = useCallback((cartId: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => i.cartId !== cartId);
      return prev.map((i) =>
        i.cartId === cartId ? { ...i, quantity: Math.min(qty, i.stock ?? Infinity) } : i
      );
    });
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
  const totalPrice = items.reduce((acc, i) => acc + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, isOpen, setIsOpen }}>
      {children}
    </CartContext.Provider>
  );
};
