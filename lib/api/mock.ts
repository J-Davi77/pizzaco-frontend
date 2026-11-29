/**
 * Backend de mentira para desenvolvimento (NEXT_PUBLIC_USE_MOCK_API=true).
 * Devolve exatamente o formato do PHP (DTOs), então o mesmo mapper é exercitado.
 */
import { SIZE_OPTIONS } from "@/lib/config/sizes";
import type {
  CardapioDto,
  CategoriaDto,
  PedidoCriadoDto,
  PedidoRequestDto,
  ProdutoDto,
  TipoBordaDto,
} from "./dto";

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

const categoria = (id: number, nome: string): CategoriaDto => ({ id, nome });

const produto = (
  id: number,
  categoria_id: number,
  nome: string,
  preco: string,
): ProdutoDto => ({ id, categoria_id, nome, preco, imagem: null, ativo: 1 });

const CATEGORIAS: CategoriaDto[] = [
  categoria(1, "Especiais"),
  categoria(2, "Tradicionais"),
  categoria(3, "Bebidas"),
  categoria(4, "Brotos"),
  categoria(5, "Doces"),
  categoria(6, "Sobremesas"),
];

const PRODUTOS: ProdutoDto[] = [
  produto(1, 1, "Pepperoni", "54.90"),
  produto(2, 1, "Quatro Queijos", "52.90"),
  produto(3, 1, "Camarão", "64.90"),
  produto(4, 1, "Strogonoff", "56.90"),

  produto(5, 2, "Mussarela", "42.90"),
  produto(6, 2, "Calabresa", "45.90"),
  produto(7, 2, "Portuguesa", "48.90"),
  produto(8, 2, "Margherita", "46.90"),
  produto(9, 2, "Frango com Catupiry", "49.90"),
  produto(10, 2, "Napolitana", "46.90"),

  produto(11, 3, "Coca-Cola 2L", "12.90"),
  produto(12, 3, "Guaraná 2L", "11.90"),
  produto(13, 3, "Suco de Laranja", "8.90"),
  produto(14, 3, "Água", "5.00"),

  produto(15, 4, "Mussarela", "24.90"),
  produto(16, 4, "Calabresa", "26.90"),
  produto(17, 4, "Frango com Catupiry", "28.90"),
  produto(18, 4, "Margherita", "27.90"),

  produto(19, 5, "Chocolate", "42.90"),
  produto(20, 5, "Banana com Canela", "39.90"),
  produto(21, 5, "Romeu e Julieta", "41.90"),

  produto(22, 6, "Pudim", "12.90"),
  produto(23, 6, "Brownie", "14.90"),
  produto(24, 6, "Petit Gâteau", "17.90"),
];

const TIPOS_BORDA: TipoBordaDto[] = [
  { id: 1, nome: "Sem borda", preco_adicional: "0.00" },
  { id: 2, nome: "Catupiry", preco_adicional: "8.00" },
  { id: 3, nome: "Cheddar", preco_adicional: "8.00" },
  { id: 4, nome: "Chocolate", preco_adicional: "9.00" },
  { id: 5, nome: "Cream cheese", preco_adicional: "8.50" },
];

export async function mockCardapio(): Promise<CardapioDto> {
  await wait(400);
  return { categorias: CATEGORIAS, produtos: PRODUTOS, tipos_borda: TIPOS_BORDA };
}

export async function mockCreateOrder(
  request: PedidoRequestDto,
): Promise<PedidoCriadoDto> {
  await wait(400);

  const totalInCents = request.itens.reduce((sum, item) => {
    const product = PRODUTOS.find((candidate) => candidate.id === item.produto_id);
    const factor =
      SIZE_OPTIONS.find((size) => size.id === item.tamanho)?.priceFactor ?? 1;
    const unitCents = Math.round(Number(product?.preco ?? 0) * 100 * factor);
    return sum + unitCents * item.quantidade;
  }, 0);

  return { id: `MOCK-${Date.now()}`, total: (totalInCents / 100).toFixed(2) };
}
