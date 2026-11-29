"use client";

import Image from "next/image";
import Link from "next/link";
import {
  LeavesDecoration,
  TomatoesDecoration,
} from "@/components/shared/Decorations";
import { clearCart, useCart, useIsClient } from "@/lib/cart/store";

/** Número exibido ao cliente: os 3 últimos caracteres do id do pedido. */
function formatOrderNumber(orderId: unknown): string {
  if (orderId === null || orderId === undefined || orderId === "") {
    return "---";
  }
  return String(orderId).slice(-3).toUpperCase().padStart(3, "0");
}

export function FinalScreen() {
  const isClient = useIsClient();
  const { orderId } = useCart();

  const orderNumber = isClient ? formatOrderNumber(orderId) : "---";

  return (
    <main className="start-screen done-screen">
      <TomatoesDecoration />
      <LeavesDecoration />

      <div className="start-content">
        <Image
          src="/images/logo.svg"
          alt="PizzaCo"
          width={1200}
          height={500}
          priority
          className="start-logo"
        />

        <p className="done-label">Pedido</p>
        <p
          className="done-number"
          aria-label={`Número do pedido ${orderNumber}`}
        >
          {orderNumber}
        </p>
        <div className="done-divider" aria-hidden="true" />
        <p className="done-label">Volte sempre!</p>
      </div>

      <footer className="done-footer">
        <Link href="/" className="done-button" onClick={() => clearCart()}>
          Iniciar Novo pedido
        </Link>
      </footer>
    </main>
  );
}
