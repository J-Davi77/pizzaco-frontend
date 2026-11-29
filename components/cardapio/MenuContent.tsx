"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MenuHeader } from "@/components/shared/MenuHeader";
import { SizeModal } from "@/components/shared/SizeModal";
import { ORDER_TYPE_LABELS } from "@/lib/config/order";
import { SIZE_OPTIONS } from "@/lib/config/sizes";
import { addItem, clearCart, getCartTotal, useCart } from "@/lib/cart/store";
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

  // null = usa a categoria padrão definida pelos dados (Tradicionais).
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const activeCategory =
    menu.categories.find(
      (category) =>
        category.id === (selectedCategoryId ?? menu.defaultCategoryId),
    ) ?? menu.categories[0];

  if (!activeCategory) {
    return (
      <main className="menu-screen">
        <MenuHeader />
        <div className="menu-state">
          <p className="menu-state__text">Cardápio indisponível no momento.</p>
        </div>
      </main>
    );
  }

  const visibleProducts = menu.products.filter(
    (product) => product.categoryId === activeCategory.id,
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
    if (pendingProduct) addItem(pendingProduct, size);
    setPendingProduct(null);
  };

  const handleConfirmCancel = () => {
    // Reinicia todo o estado da tela: o Next pode manter o componente
    // montado ao navegar, e sem isso o modal reapareceria aberto.
    clearCart();
    setIsCancelOpen(false);
    setPendingProduct(null);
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
    </main>
  );
}
