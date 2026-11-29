/**
 * Formato bruto devolvido/esperado pelo backend PHP (colunas em snake_case,
 * decimais como string). COLUNAS ASSUMIDAS: confirme com a estrutura real das
 * tabelas e ajuste aqui e em mappers.ts. Veja docs/backend-integration.md.
 */

type Id = number | string;
type Decimal = number | string;
type Flag = boolean | 0 | 1 | "0" | "1";

export type CategoriaDto = {
  id: Id;
  nome: string;
  ordem?: number | string | null;
  ativo?: Flag;
};

export type ProdutoDto = {
  id: Id;
  categoria_id: Id;
  nome: string;
  preco: Decimal;
  imagem?: string | null;
  ativo?: Flag;
};

export type TipoBordaDto = {
  id: Id;
  nome: string;
  preco_adicional?: Decimal | null;
};

export type CardapioDto = {
  categorias: CategoriaDto[];
  produtos: ProdutoDto[];
  tipos_borda: TipoBordaDto[];
};

export type PedidoRequestDto = {
  tipo: "local" | "viagem";
  chave_idempotencia: string;
  itens: { produto_id: Id; tamanho: string | null; quantidade: number }[];
};

export type PedidoCriadoDto = {
  id: Id;
  total: Decimal;
};
