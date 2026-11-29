import type { SizeOption } from "./types";

/** Preço de exibição de um tamanho (centavos). O valor cobrado é calculado pelo backend. */
export const priceForSize = (basePrice: number, size?: SizeOption): number =>
  size ? Math.round(basePrice * size.priceFactor) : basePrice;
