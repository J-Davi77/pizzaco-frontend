import Image from "next/image";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/lib/types";

type OrderItemProps = {
  item: CartItem;
  /** Sem esta função o botão "Personalizar" não é exibido (item sem tamanhos). */
  onCustomize?: (key: string) => void;
  onRemove: (key: string) => void;
};

export function OrderItem({ item, onCustomize, onRemove }: OrderItemProps) {
  return (
    <li className="order-item">
      <div className="order-item__thumb">
        <Image
          src={item.image}
          alt=""
          aria-hidden="true"
          fill
          sizes="20vw"
          className="order-item__image"
        />
      </div>

      <div className="order-item__info">
        <span className="order-item__name">
          {item.quantity}x {item.name}
        </span>
        {item.sizeLabel && (
          <span className="order-item__detail">{item.sizeLabel}</span>
        )}
        <span className="order-item__price">
          {formatPrice(item.unitPrice * item.quantity)}
        </span>
      </div>

      <div className="order-item__actions">
        {onCustomize && (
          <button
            type="button"
            className="order-item__button"
            aria-label={`Personalizar ${item.name}`}
            onClick={() => onCustomize(item.key)}
          >
            Personalizar
          </button>
        )}
        <button
          type="button"
          className="order-item__button order-item__button--danger"
          aria-label={`Excluir ${item.name}`}
          onClick={() => onRemove(item.key)}
        >
          Excluir
        </button>
      </div>
    </li>
  );
}
