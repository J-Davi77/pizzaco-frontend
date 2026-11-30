
/**
 * Backend simulado para desenvolvimento
 * (NEXT_PUBLIC_USE_MOCK_API=true).
 *
 * Os produtos, IDs e preços acompanham o banco MySQL local.
 */

import type {
  CardapioDto,
  CategoriaDto,
  PedidoCriadoDto,
  PedidoRequestDto,
  ProdutoDto,
} from "./dto";

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

const categoria = (id: number, name: string): CategoriaDto => ({
  id,
  name,
});

const produto = (
  id: number,
  categoryId: number,
  name: string,
  price: string,
): ProdutoDto => ({
  id,
  categoryId,
  name,
  price,
  image: null,
  available: true,
});

const CATEGORIAS: CategoriaDto[] = [
  categoria(1, "Bebidas"),
  categoria(2, "Especias"),
  categoria(3, "Tradicionais"),
  categoria(4, "Brotos"),
  categoria(5, "Doces"),
  categoria(6, "Sobremesas"),
];

const PRODUTOS: ProdutoDto[] = [
  // Especiais — categoria 2
  produto(5, 2, "Pepperoni", "56.90"),
  produto(6, 2, "Quatro Queijos", "55.90"),
  produto(7, 2, "Camarão", "68.90"),
  produto(8, 2, "Strogonoff", "62.90"),

  // Tradicionais — categoria 3
  produto(1, 3, "Mussarela", "44.90"),
  produto(2, 3, "Calabresa", "47.90"),
  produto(3, 3, "Frango com Catupiry", "51.90"),
  produto(4, 3, "Calabresa com Catupiry", "52.90"),

  // Brotos — categoria 4
  produto(9, 4, "Mussarela", "29.90"),
  produto(10, 4, "Calabresa", "32.90"),
  produto(11, 4, "Frango com Catupiry", "35.90"),
  produto(12, 4, "Calabresa com Catupiry", "36.90"),

  // Doces — categoria 5
  produto(13, 5, "Chocolate", "46.90"),
  produto(14, 5, "Banoffee", "48.90"),
  produto(15, 5, "Chocolate Branco", "47.90"),

  // Bebidas — categoria 1
  produto(16, 1, "Coca-Cola Lata", "6.50"),
  produto(17, 1, "Coca-Cola 2L", "14.90"),
  produto(18, 1, "Guaraná Antarctica Lata", "6.00"),
  produto(19, 1, "Guaraná Antarctica 2L", "12.90"),
  produto(20, 1, "Fanta Laranja", "6.00"),
  produto(21, 1, "Sprite", "6.00"),
  produto(22, 1, "Suco de Laranja", "8.50"),
  produto(23, 1, "Suco de Uva", "8.50"),
  produto(24, 1, "Água Mineral", "4.00"),
  produto(25, 1, "Água com Gás", "4.50"),
  produto(26, 1, "H2OH!", "7.50"),
  produto(27, 1, "Schweppes Citrus", "6.50"),

  // Sobremesas — categoria 6
  produto(28, 6, "Pudim", "12.90"),
  produto(29, 6, "Brownie", "14.90"),
  produto(30, 6, "Petit Gateau", "22.90"),
  produto(31, 6, "Sorvete", "11.90"),
  produto(32, 6, "Mousse de Maracujá", "12.90"),
];

const PIZZA_CATEGORY_IDS = new Set([2, 3, 5]);

const toCents = (price: string | number): number =>
  Math.round(Number(price) * 100);

const getUnitPrice = (
  item: PedidoRequestDto["items"][number],
): number => {
  const firstProduct = PRODUTOS.find(
    (candidate) => candidate.id === Number(item.productId),
  );

  if (!firstProduct) {
    throw new Error("Produto não encontrado.");
  }

  const firstCategoryId = Number(firstProduct.categoryId);

  if (!PIZZA_CATEGORY_IDS.has(firstCategoryId)) {
    if (item.secondaryProductId || item.sizeId) {
      throw new Error(
        "Este produto não aceita tamanho nem composição meio a meio.",
      );
    }

    return toCents(firstProduct.price ?? 0);
  }

  let basePrice = toCents(firstProduct.price ?? 0);

  if (item.secondaryProductId) {
    const secondProduct = PRODUTOS.find(
      (candidate) =>
        candidate.id === Number(item.secondaryProductId),
    );

    if (
      !secondProduct ||
      !secondProduct.available ||
      !PIZZA_CATEGORY_IDS.has(Number(secondProduct.categoryId))
    ) {
      throw new Error("Segundo sabor inválido.");
    }

    basePrice = Math.round(
      (basePrice + toCents(secondProduct.price ?? 0)) / 2,
    );
  }

  if (item.sizeId === "media") {
    return Math.round(basePrice * 0.75);
  }

  if (item.sizeId === "grande") {
    return basePrice;
  }

  throw new Error("Selecione um tamanho válido para a pizza.");
};

export async function mockCardapio(): Promise<CardapioDto> {
  await wait(400);

  return {
    categories: CATEGORIAS,
    products: PRODUTOS,
  };
}

export async function mockCreateOrder(
  request: PedidoRequestDto,
): Promise<PedidoCriadoDto> {
  await wait(400);

  if (request.items.length === 0) {
    throw new Error("O pedido precisa ter pelo menos um item.");
  }

  const totalInCents = request.items.reduce((sum, item) => {
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 50
    ) {
      throw new Error("Quantidade inválida.");
    }

    return sum + getUnitPrice(item) * item.quantity;
  }, 0);

  return {
    id: `MOCK-${Date.now()}`,
    password: String(Math.floor(100000 + Math.random() * 900000)),
    status: "Aguardando Pagamento",
    total: (totalInCents / 100).toFixed(2),
  };
}
