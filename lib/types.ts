
/** Tipos de domínio do frontend, independentes dos DTOs do backend. */

export type OrderType = "local" | "viagem";

export type Category = {
  id: string;
  slug: string;
  label: string;
  heading: string;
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

export type Menu = {
  categories: Category[];
  products: Product[];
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
  /** Segundo sabor. Presente somente em pizzas meio a meio. */
  secondaryProductId?: string;
  name: string;
  image: string;
  /** Preço-base ou média dos preços-base, em centavos. */
  basePrice: number;
  sizeId?: string;
  sizeLabel?: string;
  /** Preço unitário com o tamanho aplicado, em centavos. */
  unitPrice: number;
  quantity: number;
};

export type OrderRequest = {
  orderType: OrderType;
  idempotencyKey: string;
  items: {
    productId: string;
    secondaryProductId?: string;
    sizeId?: string;
    quantity: number;
  }[];
};

export type OrderResponse = {
  id: string;
  password: string;
  status: string;
  /** Total calculado pelo backend, em centavos. */
  total: number;
};
