
"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/format";
import { priceForSize } from "@/lib/pricing";
import type { Product, SizeOption } from "@/lib/types";
import styles from "./HalfHalfModal.module.css";

type HalfHalfModalProps = {
  products: Product[];
  sizes: readonly SizeOption[];
  onConfirm: (
    firstProduct: Product,
    secondProduct: Product,
    size: SizeOption,
  ) => void;
  onCancel: () => void;
};

export function HalfHalfModal({
  products,
  sizes,
  onConfirm,
  onCancel,
}: HalfHalfModalProps) {
  const [firstId, setFirstId] = useState(
    products[0]?.id ?? "",
  );

  const [secondId, setSecondId] = useState(
    products[1]?.id ?? "",
  );

  const [selectedSizeId, setSelectedSizeId] = useState(
    sizes[0]?.id ?? "",
  );

  const firstProduct = products.find(
    (product) => product.id === firstId,
  );

  const secondProduct = products.find(
    (product) => product.id === secondId,
  );

  const selectedSize = sizes.find(
    (size) => size.id === selectedSizeId,
  );

  const basePrice = useMemo(() => {
    if (!firstProduct || !secondProduct) return 0;

    return Math.round(
      (firstProduct.price + secondProduct.price) / 2,
    );
  }, [firstProduct, secondProduct]);

  const displayedPrice = selectedSize
    ? priceForSize(basePrice, selectedSize)
    : basePrice;

  const handleFirstChange = (value: string) => {
    setFirstId(value);

    if (value === secondId) {
      const alternative = products.find(
        (product) => product.id !== value,
      );

      setSecondId(alternative?.id ?? "");
    }
  };

  const handleSecondChange = (value: string) => {
    setSecondId(value);
  };

  const handleConfirm = () => {
    if (
      !firstProduct ||
      !secondProduct ||
      !selectedSize ||
      firstProduct.id === secondProduct.id
    ) {
      return;
    }

    onConfirm(firstProduct, secondProduct, selectedSize);
  };

  const canConfirm =
    products.length >= 2 &&
    firstProduct !== undefined &&
    secondProduct !== undefined &&
    selectedSize !== undefined &&
    firstProduct.id !== secondProduct.id;

  return (
    <div
      className={styles.overlay}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="half-half-title"
      >
        <header className={styles.header}>
          <div>
            <h2 id="half-half-title" className={styles.title}>
              Pizza Meio a Meio
            </h2>

            <p className={styles.subtitle}>
              Escolha dois sabores para sua pizza.
            </p>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onCancel}
            aria-label="Fechar"
          >
            ×
          </button>
        </header>

        {products.length < 2 ? (
          <p className={styles.error}>
            Não há sabores suficientes disponíveis para montar
            uma pizza meio a meio.
          </p>
        ) : (
          <>
            <div className={styles.flavors}>
              <div className={styles.field}>
                <label htmlFor="half-half-first">
                  Primeiro sabor
                </label>

                <select
                  id="half-half-first"
                  value={firstId}
                  onChange={(event) =>
                    handleFirstChange(event.target.value)
                  }
                >
                  {products.map((product) => (
                    <option
                      key={product.id}
                      value={product.id}
                      disabled={product.id === secondId}
                    >
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.separator}>+</div>

              <div className={styles.field}>
                <label htmlFor="half-half-second">
                  Segundo sabor
                </label>

                <select
                  id="half-half-second"
                  value={secondId}
                  onChange={(event) =>
                    handleSecondChange(event.target.value)
                  }
                >
                  {products.map((product) => (
                    <option
                      key={product.id}
                      value={product.id}
                      disabled={product.id === firstId}
                    >
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.sizeSection}>
              <h3>Tamanho da pizza</h3>

              <div className={styles.sizeOptions}>
                {sizes.map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    className={`${styles.sizeButton} ${
                      selectedSizeId === size.id
                        ? styles.sizeButtonActive
                        : ""
                    }`}
                    aria-pressed={selectedSizeId === size.id}
                    onClick={() => setSelectedSizeId(size.id)}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.priceArea}>
              <span>Preço da pizza</span>
              <strong>{formatPrice(displayedPrice)}</strong>
              <small>
                Calculado pela média dos preços dos dois sabores.
              </small>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={onCancel}
              >
                Cancelar
              </button>

              <button
                type="button"
                className={styles.confirmButton}
                onClick={handleConfirm}
                disabled={!canConfirm}
              >
                Adicionar ao pedido
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
