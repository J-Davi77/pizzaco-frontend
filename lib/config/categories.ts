/**
 * Regras de apresentação das categorias, indexadas pelo slug (nome sem acento,
 * minúsculo). O backend manda só os dados; o resto é decisão de interface.
 */

export const DEFAULT_CATEGORY_SLUG = "tradicionais";

type CategoryPresentation = { heading: string; hasSizes: boolean };

export const CATEGORY_PRESENTATION: Record<string, CategoryPresentation> = {
  especiais: { heading: "Pizzas", hasSizes: true },
  tradicionais: { heading: "Pizzas", hasSizes: true },
  bebidas: { heading: "Bebidas", hasSizes: false },
  brotos: { heading: "Brotos", hasSizes: false },
  doces: { heading: "Pizzas Doces", hasSizes: true },
  sobremesas: { heading: "Sobremesas", hasSizes: false },
};

/**
 * Ordem de exibição quando o banco não tem coluna `ordem`
 * (Bebidas por último). Slugs desconhecidos vão para o fim.
 */
export const CATEGORY_SLUG_ORDER: readonly string[] = [
  "especiais",
  "tradicionais",
  "brotos",
  "doces",
  "sobremesas",
  "bebidas",
];
