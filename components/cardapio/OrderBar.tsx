import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/lib/types";

type OrderBarProps = {
  label: string;
  items: readonly CartItem[];
  total: number;
  onCancel: () => void;
  onConfirm: () => void;
};

export function OrderBar({
  label,
  items,
  total,
  onCancel,
  onConfirm,
}: OrderBarProps) {
  const isEmpty = items.length === 0;

  return (
    <section className="order-bar" aria-label="Seu pedido">
      <h2 className="order-bar__label">Seu Pedido - {label}</h2>

      <div className="order-bar__body">
        {isEmpty ? (
          <p className="order-bar__empty">Vazio</p>
        ) : (
          <>
            <ul className="order-bar__items">
              {items.map((cartItem) => (
                <li key={cartItem.key} className="order-bar__item">
                  <span>
                    {cartItem.quantity}x {cartItem.name}
                    {cartItem.sizeLabel ? ` (${cartItem.sizeLabel})` : ""}
                  </span>
                  <span>{formatPrice(cartItem.unitPrice * cartItem.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="order-bar__total">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </p>
          </>
        )}

        <div className="order-bar__actions">
          <button
            type="button"
            className="order-button order-button--cancel"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="order-button order-button--confirm"
            disabled={isEmpty}
            onClick={onConfirm}
          >
            Concluir Pedido
          </button>
        </div>
      </div>
    </section>
  );
}
