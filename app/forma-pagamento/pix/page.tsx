import "../../cardapio/cardapio.css";
import "../processando/processando.css";
import "../pagamento.css";
import { PaymentWaitScreen } from "@/components/forma-pagamento/PaymentWaitScreen";

export default function PixPage() {
  return (
    <PaymentWaitScreen
      label="PIX"
      iconSrc="/images/pix.svg"
      qrSrc="/images/qrcode.svg"
    />
  );
}
