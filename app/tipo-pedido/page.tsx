import "./tipo-pedido.css";
import Image from "next/image";
import { LeavesDecoration, TomatoesDecoration } from "@/components/shared/Decorations";
import { TypeCard } from "@/components/tipo-pedido/TypeCard";
import type { OrderType } from "@/lib/types";

type OrderTypeOption = {
  id: OrderType;
  title: string;
  imageSrc: string;
};

const ORDER_TYPES: readonly OrderTypeOption[] = [
  { id: "local", title: "Para Comer aqui", imageSrc: "/images/pizza.svg" },
  { id: "viagem", title: "Para Levar", imageSrc: "/images/caixa.svg" },
];

export default function TipoPedidoPage() {
  return (
    <main className="start-screen choice-screen">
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

        <h1 className="choice-title">Escolha</h1>

        <ul className="choice-list">
          {ORDER_TYPES.map(({ id, title, imageSrc }) => (
            <li key={id}>
              <TypeCard
                href="/cardapio"
                title={title}
                imageSrc={imageSrc}
                orderType={id}
              />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
