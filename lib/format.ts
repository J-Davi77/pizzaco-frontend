const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Recebe centavos. */
export const formatPrice = (cents: number): string =>
  priceFormatter.format(cents / 100);
