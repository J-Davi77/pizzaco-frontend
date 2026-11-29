import "../../cardapio/cardapio.css";
import "../processando/processando.css";
import "../pagamento.css";
import { PaymentWaitScreen } from "@/components/forma-pagamento/PaymentWaitScreen";

export default function CreditoPage() {
  return <PaymentWaitScreen label="Crédito" iconSrc="/images/credito.svg" />;
}
