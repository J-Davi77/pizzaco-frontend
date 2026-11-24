import "./cardapio.css";
import { MenuScreen } from "../components/MenuScreen";
import type { OrderType } from "../menu-data";

type CardapioPageProps = {
  searchParams: Promise<{ tipo?: string }>;
};

export default async function CardapioPage({
  searchParams,
}: CardapioPageProps) {
  const { tipo } = await searchParams;
  const orderType: OrderType = tipo === "viagem" ? "viagem" : "local";

  return <MenuScreen orderType={orderType} />;
}
