
type Id = number | string;
type Decimal = number | string;

export type CategoriaDto = {
  id: Id;
  name: string;
};

export type ProdutoDto = {
  id: Id;
  categoryId: Id;
  name: string;
  price: Decimal | null;
  image: string | null;
  available: boolean;
};

export type CardapioDto = {
  categories: CategoriaDto[];
  products: ProdutoDto[];
};

export type PedidoRequestDto = {
  items: {
    productId: Id;
    secondaryProductId?: Id;
    sizeId?: string;
    quantity: number;
  }[];
};

export type PedidoCriadoDto = {
  id: Id;
  password: string;
  status: string;
  total: Decimal;
};
