"use client";

import Image from "next/image";
import { useEffect } from "react";
import { formatPrice } from "@/lib/format";
import { priceForSize } from "@/lib/pricing";
import type { SizeOption } from "@/lib/types";

type SizeModalProps = {
  image: string;
  /** Preço base do produto (centavos), antes do fator de tamanho. */
  basePrice: number;
  sizes: readonly SizeOption[];
  onSelect: (size: SizeOption) => void;
  onCancel: () => void;
};

export function SizeModal({
  image,
  basePrice,
  sizes,
  onSelect,
  onCancel,
}: SizeModalProps) {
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
          {sizes.map((size) => (
            <li key={size.id}>
              <button
                type="button"
                className="size-option"
                data-size={size.id}
                onClick={() => onSelect(size)}
              >
                <span className="size-option__icon">
                  <Image
                    src={image}
                    alt=""
                    aria-hidden="true"
                    width={400}
                    height={400}
                    className="size-option__pizza"
                  />
                </span>
                <span className="size-option__label">{size.label}</span>
                <span className="size-option__price">
                  {formatPrice(priceForSize(basePrice, size))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
