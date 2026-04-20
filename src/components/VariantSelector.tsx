import { Product, ProductVariant } from "@/data/products";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Props = {
  product: Product;
  selected: ProductVariant | undefined;
  onSelect: (variant: ProductVariant) => void;
};

export const VariantSelector = ({ product, selected, onSelect }: Props) => {
  if (!product.variants || product.variants.length === 0) return null;

  const colors = Array.from(
    new Map(
      product.variants
        .filter((v) => v.color)
        .map((v) => [v.color!, { color: v.color!, hex: v.colorHex }])
    ).values()
  );

  const sizesForSelectedColor = selected?.color
    ? product.variants.filter((v) => v.color === selected.color && v.size)
    : product.variants.filter((v) => v.size);

  const hasSizes = product.variants.some((v) => v.size);

  return (
    <div className="space-y-4">
      {colors.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-display font-semibold text-foreground">Color:</span>
            <span className="text-sm text-muted-foreground">{selected?.color}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {colors.map(({ color, hex }) => {
              const isSelected = selected?.color === color;
              const variantForColor =
                product.variants!.find((v) => v.color === color && (!hasSizes || v.size === selected?.size)) ||
                product.variants!.find((v) => v.color === color)!;
              const outOfStock = product.variants!.filter((v) => v.color === color).every((v) => v.stock === 0);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onSelect(variantForColor)}
                  disabled={outOfStock}
                  title={color}
                  className={cn(
                    "relative w-10 h-10 rounded-full border-2 transition-all",
                    isSelected ? "border-primary ring-2 ring-primary/30" : "border-border/50 hover:border-primary/50",
                    outOfStock && "opacity-40 cursor-not-allowed"
                  )}
                  style={{ backgroundColor: hex || "#888" }}
                >
                  {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow">×</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {hasSizes && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-display font-semibold text-foreground">Size:</span>
            <span className="text-sm text-muted-foreground">{selected?.size}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizesForSelectedColor.map((v) => {
              const isSelected = selected?.id === v.id;
              const outOfStock = v.stock === 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onSelect(v)}
                  disabled={outOfStock}
                  className={cn(
                    "px-4 py-2 rounded-lg border text-sm font-medium transition-all",
                    isSelected
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border/50 text-muted-foreground hover:border-primary/50",
                    outOfStock && "opacity-40 cursor-not-allowed line-through"
                  )}
                >
                  {v.size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selected && (
        <div className="text-xs">
          {selected.stock === 0 ? (
            <Badge variant="destructive">Out of Stock</Badge>
          ) : selected.stock <= 5 ? (
            <Badge variant="secondary" className="text-orange-500">Only {selected.stock} left!</Badge>
          ) : (
            <span className="text-muted-foreground">In Stock ({selected.stock} available)</span>
          )}
        </div>
      )}
    </div>
  );
};
