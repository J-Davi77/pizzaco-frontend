import "../../cardapio/cardapio.css";
import "../processando/processando.css";
import "../pagamento.css";
import { PaymentWaitScreen } from "@/components/forma-pagamento/PaymentWaitScreen";

export default function DebitoPage() {
  return <PaymentWaitScreen label="Débito" iconSrc="/images/debito.svg" />;
}
