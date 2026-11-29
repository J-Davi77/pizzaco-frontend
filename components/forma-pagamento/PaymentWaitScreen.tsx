"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MenuHeader } from "@/components/shared/MenuHeader";
import { useCart } from "@/lib/cart/store";
import { ORDER_TYPE_LABELS } from "@/lib/config/order";
import { PAYMENT_WAIT_MS, PROCESSING_ROUTE } from "@/lib/config/payment";

type PaymentWaitScreenProps = {
  /** Nome da forma de pagamento (ex.: "Débito"). */
  label: string;
  /** Ícone da forma de pagamento. */
  iconSrc: string;
  /** Só o PIX tem QR Code. */
  qrSrc?: string;
};

export function PaymentWaitScreen({
  label,
  iconSrc,
  qrSrc,
}: PaymentWaitScreenProps) {
  const router = useRouter();
  const { orderType } = useCart();

  // Depois de alguns segundos, segue para "Processando pagamento".
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace(PROCESSING_ROUTE);
    }, PAYMENT_WAIT_MS);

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
          <h1 className="processing-title pay-title">
            Selecione o Método de Pagamento
          </h1>

          <div className="pay-card" role="status" aria-live="polite">
            <div className="pay-card__method">
              <Image
                src={iconSrc}
                alt=""
                aria-hidden="true"
                width={400}
                height={400}
                className="pay-card__icon"
              />
              <span className="pay-card__label">{label}</span>
            </div>

            <div className="pay-card__status">
              {qrSrc && (
                <Image
                  src={qrSrc}
                  alt="QR Code para pagamento via Pix"
                  width={400}
                  height={400}
                  className="pay-card__qr"
                />
              )}
              <p className="pay-card__text">Aguardando pagamento...</p>
            </div>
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
