export type OrderType = "local" | "viagem";

export type CategoryId =
  | "especiais"
  | "tradicionais"
  | "bebidas"
  | "brotos"
  | "doces"
  | "sobremesas";

export type Category = {
  id: CategoryId;
  label: string;
  /** Título exibido acima da lista de categorias. */
  heading: string;
  /** Se true, ao tocar no produto abre o modal "Faça sua escolha". */
  hasSizes: boolean;
};

export type Product = {
  id: string;
  categoryId: CategoryId;
  name: string;
  /** Preço em centavos (evita erros de ponto flutuante). */
  price: number;
  image: string;
};

export type SizeOption = {
  id: "meio" | "grande" | "media";
  label: string;
  priceFactor: number;
};

export type CartItem = {
  key: string;
  name: string;
  sizeLabel?: string;
  unitPrice: number;
  quantity: number;
};

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  local: "Comer aqui",
  viagem: "Para levar",
};

/** Ordem de exibição (Bebidas por último). A categoria inicial é sempre "tradicionais". */
export const CATEGORIES: readonly Category[] = [
  { id: "especiais", label: "Especiais", heading: "Pizzas", hasSizes: true },
  { id: "tradicionais", label: "Tradicionais", heading: "Pizzas", hasSizes: true },
  { id: "brotos", label: "Brotos", heading: "Brotos", hasSizes: false },
  { id: "doces", label: "Doces", heading: "Pizzas", hasSizes: true },
  { id: "sobremesas", label: "Sobremesas", heading: "Sobremesas", hasSizes: false },
  { id: "bebidas", label: "Bebidas", heading: "Bebidas", hasSizes: false },
];

export const DEFAULT_CATEGORY_ID: CategoryId = "tradicionais";

export const SIZE_OPTIONS: readonly SizeOption[] = [
  { id: "meio", label: "Meio a meio", priceFactor: 1 },
  { id: "grande", label: "Grande", priceFactor: 1 },
  { id: "media", label: "Média", priceFactor: 0.75 },
];

// Troque pelas imagens reais de cada produto quando existirem.
const PLACEHOLDER_IMAGE = "/images/pizza.svg";

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\W+/g, "-");

const item = (categoryId: CategoryId, name: string, price: number): Product => ({
  id: `${categoryId}-${slugify(name)}`,
  categoryId,
  name,
  price,
  image: PLACEHOLDER_IMAGE,
});

export const PRODUCTS: readonly Product[] = [
  item("especiais", "Pepperoni", 5490),
  item("especiais", "Quatro Queijos", 5290),
  item("especiais", "Camarão", 6490),
  item("especiais", "Strogonoff", 5690),

  item("tradicionais", "Mussarela", 4290),
  item("tradicionais", "Calabresa", 4590),
  item("tradicionais", "Portuguesa", 4890),
  item("tradicionais", "Margherita", 4690),
  item("tradicionais", "Frango com Catupiry", 4990),
  item("tradicionais", "Napolitana", 4690),

  item("bebidas", "Coca-Cola 2L", 1290),
  item("bebidas", "Guaraná 2L", 1190),
  item("bebidas", "Suco de Laranja", 890),
  item("bebidas", "Água", 500),

  item("brotos", "Mussarela", 2490),
  item("brotos", "Calabresa", 2690),
  item("brotos", "Frango com Catupiry", 2890),
  item("brotos", "Margherita", 2790),

  item("doces", "Chocolate", 4290),
  item("doces", "Banana com Canela", 3990),
  item("doces", "Romeu e Julieta", 4190),

  item("sobremesas", "Pudim", 1290),
  item("sobremesas", "Brownie", 1490),
  item("sobremesas", "Petit Gâteau", 1790),
];

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatPrice = (cents: number): string =>
  priceFormatter.format(cents / 100);
