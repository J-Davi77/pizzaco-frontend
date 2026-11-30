
/**
 * Regras de apresentação das categorias, indexadas pelo slug.
 */

export const DEFAULT_CATEGORY_SLUG = "tradicionais";

type CategoryPresentation = {
  heading: string;
  hasSizes: boolean;
};

export const CATEGORY_PRESENTATION: Record<
  string,
  CategoryPresentation
> = {
  especiais: { heading: "Pizzas", hasSizes: true },
  especias: { heading: "Pizzas", hasSizes: true },
  tradicionais: { heading: "Pizzas", hasSizes: true },
  bebidas: { heading: "Bebidas", hasSizes: false },
  brotos: { heading: "Brotos", hasSizes: false },
  doces: { heading: "Pizzas Doces", hasSizes: true },
  sobremesas: { heading: "Sobremesas", hasSizes: false },
};

/**
 * Ordem de exibição das categorias.
 * Slugs desconhecidos aparecem no final.
 */
export const CATEGORY_SLUG_ORDER: readonly string[] = [
  "especiais",
  "especias",
  "tradicionais",
  "brotos",
  "doces",
  "sobremesas",
  "bebidas",
];
