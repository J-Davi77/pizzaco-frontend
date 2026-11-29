"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MenuHeader } from "@/components/shared/MenuHeader";
import { useCart } from "@/lib/cart/store";
import { ORDER_TYPE_LABELS } from "@/lib/config/order";
import { PAYMENT_DONE_ROUTE, PROCESSING_MS } from "@/lib/config/payment";

export function ProcessingScreen() {
  const router = useRouter();
  const { orderType } = useCart();

  // Depois de alguns segundos, segue para a tela final.
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace(PAYMENT_DONE_ROUTE);
    }, PROCESSING_MS);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="menu-screen processing-screen">
      <MenuHeader />

      <div className="processing-main">
        <p className="processing-label">
          Seu Pedido - {ORDER_TYPE_LABELS[orderType]}
        </p>

        <div className="processing-body">
          <h1 className="processing-title">Processando pagamento</h1>

          <div className="processing-card" role="status" aria-live="polite">
            <span className="processing-spinner" aria-hidden="true" />
            <p className="processing-card__text">
              Aguarde, estamos confirmando seu pagamento...
            </p>
          </div>
        </div>
      </div>

      <footer className="order-bar">
        <div className="order-bar__body">
          <div className="order-bar__actions">
            <Link
              href="/forma-pagamento"
              className="order-button order-button--cancel"
            >
              Retornar
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
