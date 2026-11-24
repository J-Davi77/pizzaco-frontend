"use client";

import { useEffect } from "react";

type CancelOrderModalProps = {
  onConfirm: () => void;
  onDismiss: () => void;
};

export function CancelOrderModal({
  onConfirm,
  onDismiss,
}: CancelOrderModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onDismiss]);

  return (
    <div className="confirm-modal">
      <div className="confirm-modal__backdrop" onClick={onDismiss} />

      <div
        className="confirm-modal__dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
        aria-describedby="cancel-order-text"
      >
        <h2 id="cancel-order-title" className="confirm-modal__title">
          Cancelar pedido?
        </h2>
        <p id="cancel-order-text" className="confirm-modal__text">
          Todos os itens serão removidos e você voltará para o início.
        </p>

        <div className="confirm-modal__actions">
          <button
            type="button"
            className="order-button order-button--cancel"
            onClick={onConfirm}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="order-button order-button--confirm"
            onClick={onDismiss}
            autoFocus
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}