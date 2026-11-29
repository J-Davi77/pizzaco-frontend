/** Tipos de domínio do front. Independentes do formato do backend (veja lib/api/dto.ts). */

export type OrderType = "local" | "viagem";

export type Category = {
  id: string;
  slug: string;
  label: string;
  /** Título exibido acima da lista de categorias. */
  heading: string;
  /** Se true, tocar no produto abre o modal de tamanhos. */
  hasSizes: boolean;
};

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  /** Preço em centavos. */
  price: number;
  image: string;
};

/** Tipos de borda (tabela tipos_borda). Ainda sem tela de seleção. */
export type CrustType = {
  id: string;
  name: string;
  /** Acréscimo em centavos. */
  extraPrice: number;
};

export type Menu = {
  categories: Category[];
  products: Product[];
  crusts: CrustType[];
  defaultCategoryId: string;
};

export type SizeOption = {
  id: string;
  label: string;
  priceFactor: number;
};

export type CartItem = {
  key: string;
  productId: string;
  name: string;
  image: string;
  /** Preço do produto antes do fator de tamanho (centavos). */
  basePrice: number;
  sizeId?: string;
  sizeLabel?: string;
  /** Preço unitário já com o tamanho (centavos), só para exibição. */
  unitPrice: number;
  quantity: number;
};

/** O que o front envia ao criar um pedido: só ids e quantidades. O backend recalcula os preços. */
export type OrderRequest = {
  orderType: OrderType;
  idempotencyKey: string;
  items: { productId: string; sizeId?: string; quantity: number }[];
};

export type OrderResponse = {
  id: string;
  /** Total calculado pelo backend, em centavos. */
  total: number;
};
