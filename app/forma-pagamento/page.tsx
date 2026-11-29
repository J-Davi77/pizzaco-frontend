import Image from "next/image";
import { LeavesDecoration, TomatoesDecoration } from "@/components/shared/Decorations";
import { TypeCard } from "@/components/forma-pagamento/TypeCard";
import "./forma-pagamento.css"

type TypeOption = {
  id: "pix" | "debito" | "credito";
  title: string;
  imageSrc: string;
};

const TYPES: readonly TypeOption[] = [
  { id: "pix", title: "Pix", imageSrc: "/images/pix.svg" },
  { id: "debito", title: "Débito", imageSrc: "/images/debito.svg" },
  { id: "credito", title: "Crédito", imageSrc: "/images/credito.svg" }
];

export default function FormaPagamentoPage() {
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
  
          <h1 className="choice-title">Escolha o tipo de pagamento</h1>
  
          <ul className="choice-list">
            {TYPES.map(({ id, title, imageSrc }) => (
              <li key={id}>
                <TypeCard
                  href={`/forma-pagamento/${id}`}
                  title={title}
                  imageSrc={imageSrc}
                />
              </li>
            ))}
          </ul>
        </div>
      </main> 
      );
}