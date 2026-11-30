
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MenuHeader } from "@/components/shared/MenuHeader";
import { SizeModal } from "@/components/shared/SizeModal";
import { createOrder } from "@/lib/api/orders";
import {
  buildOrderRequest,
  changeItemSize,
  getCartTotal,
  removeItem,
  setOrderData,
  useCart,
  useIsClient,
} from "@/lib/cart/store";
import { ORDER_TYPE_LABELS } from "@/lib/config/order";
import { SIZE_OPTIONS } from "@/lib/config/sizes";
import { formatPrice } from "@/lib/format";
import type { SizeOption } from "@/lib/types";
import { OrderItem } from "./OrderItem";

export function OrderScreen() {
  const router = useRouter();
  const isClient = useIsClient();
  const { items, orderType, orderId } = useCart();

  const [customizingKey, setCustomizingKey] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isEmpty = items.length === 0;
  const customizingItem = items.find((item) => item.key === customizingKey);

  const handleSelectSize = (size: SizeOption) => {
    if (customizingKey) changeItemSize(customizingKey, size);
    setCustomizingKey(null);
  };

  const handleGoToPayment = async () => {
    // Pedido já criado e carrinho inalterado: segue direto para o pagamento.
    if (orderId) {
      router.push("/forma-pagamento");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const order = await createOrder(buildOrderRequest());

      // Guarda o ID e a senha retornados pelo backend.
      setOrderData(order.id, order.password);

      router.push("/forma-pagamento");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Não foi possível enviar o pedido.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="menu-screen order-screen">
      <MenuHeader />

      <div className="order-main">
        <div className="order-heading">
          <h1 className="order-title">Seu Pedido</h1>
          <p className="order-subtitle">{ORDER_TYPE_LABELS[orderType]}</p>
        </div>

        {/* Só renderiza a lista depois da hidratação, para não piscar "vazio". */}
        {isClient &&
          (isEmpty ? (
            <p className="order-empty">Seu pedido está vazio</p>
          ) : (
            <ul className="order-list">
              {items.map((item) => (
                <OrderItem
                  key={item.key}
                  item={item}
                  onCustomize={item.sizeId ? setCustomizingKey : undefined}
                  onRemove={removeItem}
                />
              ))}
            </ul>
          ))}
      </div>

      <footer className="order-bar">
        <div className="order-bar__body">
          <p className="order-bar__total">
            <span>Total</span>
            <span>{formatPrice(isClient ? getCartTotal(items) : 0)}</span>
          </p>

          {submitError && (
            <p className="order-error" role="alert">
              {submitError}
            </p>
          )}

          <div className="order-bar__actions">
            <Link href="/cardapio" className="order-button order-button--back">
              Voltar ao cardápio
            </Link>
            <button
              type="button"
              className="order-button order-button--confirm"
              disabled={!isClient || isEmpty || isSubmitting}
              onClick={handleGoToPayment}
            >
              {isSubmitting ? "Enviando..." : "Ir para pagamento"}
            </button>
          </div>
        </div>
      </footer>

      {customizingItem && (
        <SizeModal
          image={customizingItem.image}
          basePrice={customizingItem.basePrice}
          sizes={SIZE_OPTIONS}
          onSelect={handleSelectSize}
          onCancel={() => setCustomizingKey(null)}
        />
      )}
    </main>
  );
}
