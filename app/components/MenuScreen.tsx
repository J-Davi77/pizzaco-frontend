"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CATEGORIES,
  DEFAULT_CATEGORY_ID,
  ORDER_TYPE_LABELS,
  PRODUCTS,
  type CartItem,
  type CategoryId,
  type OrderType,
  type Product,
  type SizeOption,
} from "../menu-data";
import { CancelOrderModal } from "./CancelOrderModal";
import { CategoryList } from "./CategoryList";
import { MenuHeader } from "./MenuHeader";
import { OrderBar } from "./OrderBar";
import { ProductCard } from "./ProductCard";
import { SizeModal } from "./SizeModal";

type MenuScreenProps = {
  orderType: OrderType;
};

export function MenuScreen({ orderType }: MenuScreenProps) {
  const router = useRouter();
  const productsRef = useRef<HTMLUListElement>(null);

  const [categoryId, setCategoryId] = useState<CategoryId>(DEFAULT_CATEGORY_ID);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const activeCategory =
    CATEGORIES.find((category) => category.id === categoryId) ?? CATEGORIES[0];
  const visibleProducts = PRODUCTS.filter(
    (product) => product.categoryId === activeCategory.id,
  );
  const total = cart.reduce(
    (sum, cartItem) => sum + cartItem.unitPrice * cartItem.quantity,
    0,
  );

  const handleSelectCategory = (id: CategoryId) => {
    setCategoryId(id);
    productsRef.current?.scrollTo({ top: 0 });
  };

  const addToCart = (product: Product, size?: SizeOption) => {
    const key = size ? `${product.id}:${size.id}` : product.id;
    const unitPrice = size
      ? Math.round(product.price * size.priceFactor)
      : product.price;

    setCart((previous) => {
      const existing = previous.find((cartItem) => cartItem.key === key);

      if (existing) {
        return previous.map((cartItem) =>
          cartItem.key === key
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem,
        );
      }

      return [
        ...previous,
        { key, name: product.name, sizeLabel: size?.label, unitPrice, quantity: 1 },
      ];
    });
  };

  const handleSelectProduct = (product: Product) => {
    if (activeCategory.hasSizes) {
      setPendingProduct(product);
      return;
    }
    addToCart(product);
  };

  const handleSelectSize = (size: SizeOption) => {
    if (pendingProduct) addToCart(pendingProduct, size);
    setPendingProduct(null);
  };

  const handleConfirmCancel = () => {
    setCart([]);
    router.push("/");
  };

  return (
    <main className="menu-screen">
      <MenuHeader />

      <div className="menu-main">
        <div className="menu-title-box">
          <h1
            className="menu-title"
            data-long={activeCategory.heading.length > 7}
          >
            {activeCategory.heading}
          </h1>
        </div>

        <CategoryList
          categories={CATEGORIES}
          activeId={activeCategory.id}
          onSelect={handleSelectCategory}
        />

        {/* key reinicia a animação de entrada a cada troca de categoria */}
        <ul key={activeCategory.id} ref={productsRef} className="menu-products">
          {visibleProducts.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} onSelect={handleSelectProduct} />
            </li>
          ))}
        </ul>
      </div>

      <OrderBar
        label={ORDER_TYPE_LABELS[orderType]}
        items={cart}
        total={total}
        onCancel={() => setIsCancelOpen(true)}
        onConfirm={() => router.push("/forma-pagamento")}
      />

      {isCancelOpen && (
        <CancelOrderModal
          onConfirm={handleConfirmCancel}
          onDismiss={() => setIsCancelOpen(false)}
        />
      )}

      {pendingProduct && (
        <SizeModal
          product={pendingProduct}
          onSelect={handleSelectSize}
          onCancel={() => setPendingProduct(null)}
        />
      )}
    </main>
  );
}
