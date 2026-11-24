"use client";

import Image from "next/image";
import { useEffect } from "react";
import {
  SIZE_OPTIONS,
  formatPrice,
  type Product,
  type SizeOption,
} from "../menu-data";

type SizeModalProps = {
  product: Product;
  onSelect: (size: SizeOption) => void;
  onCancel: () => void;
};

export function SizeModal({ product, onSelect, onCancel }: SizeModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <div className="size-modal">
      <div className="size-modal__backdrop" onClick={onCancel} />

      <div
        className="size-modal__sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-modal-title"
      >
        <div className="size-modal__header">
          <h2 id="size-modal-title" className="size-modal__title">
            Faça sua escolha
          </h2>
          <button
            type="button"
            className="order-button order-button--cancel size-modal__cancel"
            onClick={onCancel}
          >
            Cancelar
          </button>
        </div>

        <ul className="size-modal__options">
          {SIZE_OPTIONS.map((size) => (
            <li key={size.id}>
              <button
                type="button"
                className="size-option"
                data-size={size.id}
                onClick={() => onSelect(size)}
              >
                <span className="size-option__icon">
                  <Image
                    src={product.image}
                    alt=""
                    aria-hidden="true"
                    width={400}
                    height={400}
                    className="size-option__pizza"
                  />
                </span>
                <span className="size-option__label">{size.label}</span>
                <span className="size-option__price">
                  {formatPrice(Math.round(product.price * size.priceFactor))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
