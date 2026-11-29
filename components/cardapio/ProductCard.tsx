import Image from "next/image";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

type ProductCardProps = {
  product: Product;
  onSelect: (product: Product) => void;
};

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <button
      type="button"
      className="product-card"
      onClick={() => onSelect(product)}
    >
      <Image
        src={product.image}
        alt=""
        aria-hidden="true"
        fill
        sizes="30vw"
        className="product-card__image"
      />
      <span className="product-card__overlay">
        <span className="product-card__name">{product.name}</span>
        <span className="product-card__price">{formatPrice(product.price)}</span>
      </span>
    </button>
  );
}
