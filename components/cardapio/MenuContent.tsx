
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MenuHeader } from "@/components/shared/MenuHeader";
import { SizeModal } from "@/components/shared/SizeModal";
import { HalfHalfModal } from "@/components/shared/HalfHalfModal";
import { ORDER_TYPE_LABELS } from "@/lib/config/order";
import { SIZE_OPTIONS } from "@/lib/config/sizes";
import {
  addItem,
  addHalfHalfItem,
  clearCart,
  getCartTotal,
  useCart,
} from "@/lib/cart/store";
import type { Menu, Product, SizeOption } from "@/lib/types";
import { CancelOrderModal } from "./CancelOrderModal";
import { CategoryList } from "./CategoryList";
import { OrderBar } from "./OrderBar";
import { ProductCard } from "./ProductCard";

type MenuContentProps = {
  menu: Menu;
};

export function MenuContent({ menu }: MenuContentProps) {
  const router = useRouter();
  const productsRef = useRef<HTMLUListElement>(null);

  const { items: cart, orderType } = useCart();

  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string | null>(null);

  const [pendingProduct, setPendingProduct] =
    useState<Product | null>(null);

  const [isHalfHalfOpen, setIsHalfHalfOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const activeCategory =
    menu.categories.find(
      (category) =>
        category.id ===
        (selectedCategoryId ?? menu.defaultCategoryId),
    ) ?? menu.categories[0];

  if (!activeCategory) {
    return (
      <main className="menu-screen">
        <MenuHeader />
        <div className="menu-state">
          <p className="menu-state__text">
            Cardápio indisponível no momento.
          </p>
        </div>
      </main>
    );
  }

  const visibleProducts = menu.products.filter(
    (product) => product.categoryId === activeCategory.id,
  );

  // Apenas categorias configuradas como pizzas podem participar
  // da composição meio a meio. Brotos ficam de fora.
  const halfHalfProducts = menu.products.filter((product) =>
    menu.categories.some(
      (category) =>
        category.id === product.categoryId &&
        category.hasSizes,
    ),
  );

  const handleSelectCategory = (id: string) => {
    setSelectedCategoryId(id);
    productsRef.current?.scrollTo({ top: 0 });
  };

  const handleSelectProduct = (product: Product) => {
    if (activeCategory.hasSizes) {
      setPendingProduct(product);
      return;
    }

    addItem(product);
  };

  const handleSelectSize = (size: SizeOption) => {
    if (pendingProduct) {
      addItem(pendingProduct, size);
    }

    setPendingProduct(null);
  };

  const handleConfirmHalfHalf = (
    firstProduct: Product,
    secondProduct: Product,
    size: SizeOption,
  ) => {
    addHalfHalfItem(firstProduct, secondProduct, size);
    setIsHalfHalfOpen(false);
  };

  const handleConfirmCancel = () => {
    clearCart();
    setIsCancelOpen(false);
    setPendingProduct(null);
    setIsHalfHalfOpen(false);
    setSelectedCategoryId(null);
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
          categories={menu.categories}
          activeId={activeCategory.id}
          onSelect={handleSelectCategory}
        />

        <ul
          key={activeCategory.id}
          ref={productsRef}
          className="menu-products"
        >
          {activeCategory.hasSizes && (
            <li>
              <button
                type="button"
                className="product-card"
                onClick={() => setIsHalfHalfOpen(true)}
                aria-label="Montar pizza meio a meio"
                style={{
                  background:
                    "linear-gradient(135deg, #2f8f5b, #174d35)",
                }}
              >
                <span
                  className="product-card__overlay"
                  style={{
                    inset: 0,
                    justifyContent: "center",
                    alignItems: "center",
                    textAlign: "center",
                    background: "transparent",
                    padding: "1rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "clamp(2rem, 7vw, 4rem)",
                      marginBottom: "0.4rem",
                    }}
                    aria-hidden="true"
                  >
                    🍕
                  </span>

                  <span className="product-card__name">
                    Pizza Meio a Meio
                  </span>

                  <span className="product-card__price">
                    Escolha dois sabores
                  </span>
                </span>
              </button>
            </li>
          )}

          {visibleProducts.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                onSelect={handleSelectProduct}
              />
            </li>
          ))}
        </ul>
      </div>

      <OrderBar
        label={ORDER_TYPE_LABELS[orderType]}
        items={cart}
        total={getCartTotal(cart)}
        onCancel={() => setIsCancelOpen(true)}
        onConfirm={() => router.push("/pedido")}
      />

      {isCancelOpen && (
        <CancelOrderModal
          onConfirm={handleConfirmCancel}
          onDismiss={() => setIsCancelOpen(false)}
        />
      )}

      {pendingProduct && (
        <SizeModal
          image={pendingProduct.image}
          basePrice={pendingProduct.price}
          sizes={SIZE_OPTIONS}
          onSelect={handleSelectSize}
          onCancel={() => setPendingProduct(null)}
        />
      )}

      {isHalfHalfOpen && (
        <HalfHalfModal
          products={halfHalfProducts}
          sizes={SIZE_OPTIONS}
          onConfirm={handleConfirmHalfHalf}
          onCancel={() => setIsHalfHalfOpen(false)}
        />
      )}
    </main>
  );
}
