import { env } from "@/lib/config/env";
import {
  CATEGORY_PRESENTATION,
  CATEGORY_SLUG_ORDER,
  DEFAULT_CATEGORY_SLUG,
} from "@/lib/config/categories";
import type {
  Category,
  CrustType,
  Menu,
  OrderRequest,
  OrderResponse,
  Product,
} from "@/lib/types";
import type {
  CardapioDto,
  CategoriaDto,
  PedidoCriadoDto,
  PedidoRequestDto,
  ProdutoDto,
  TipoBordaDto,
} from "./dto";

const FALLBACK_IMAGE = "/images/pizza.svg";

/* ---------- Helpers ---------- */

export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** "42.90" ou 42.9 -> 4290 */
export const toCents = (value: number | string | null | undefined): number =>
  Math.round(Number(value ?? 0) * 100);

const isActive = (item: { ativo?: unknown }): boolean =>
  item.ativo === undefined ||
  item.ativo === true ||
  item.ativo === 1 ||
  item.ativo === "1";

const resolveImageUrl = (image?: string | null): string => {
  if (!image) return FALLBACK_IMAGE;
  if (/^(https?:)?\/\//.test(image) || image.startsWith("/")) return image;
  return env.assetsUrl ? `${env.assetsUrl}/${image}` : `/${image}`;
};

const toApiId = (id: string): number | string =>
  /^\d+$/.test(id) ? Number(id) : id;

/* ---------- Cardápio: DTO -> domínio ---------- */

const mapCategory = (dto: CategoriaDto): Category => {
  const slug = slugify(dto.nome);
  const presentation = CATEGORY_PRESENTATION[slug] ?? {
    heading: dto.nome,
    hasSizes: false,
  };

  return {
    id: String(dto.id),
    slug,
    label: dto.nome,
    ...presentation,
  };
};

const mapProduct = (dto: ProdutoDto): Product => ({
  id: String(dto.id),
  categoryId: String(dto.categoria_id),
  name: dto.nome,
  price: toCents(dto.preco),
  image: resolveImageUrl(dto.imagem),
});

const mapCrust = (dto: TipoBordaDto): CrustType => ({
  id: String(dto.id),
  name: dto.nome,
  extraPrice: toCents(dto.preco_adicional),
});

const sortCategories = (categorias: CategoriaDto[]): CategoriaDto[] => {
  const hasExplicitOrder = categorias.every(
    (categoria) =>
      categoria.ordem != null && Number.isFinite(Number(categoria.ordem)),
  );

  const orderOf = (categoria: CategoriaDto): number => {
    if (hasExplicitOrder) return Number(categoria.ordem);
    const index = CATEGORY_SLUG_ORDER.indexOf(slugify(categoria.nome));
    return index === -1 ? CATEGORY_SLUG_ORDER.length : index;
  };

  return [...categorias].sort((a, b) => orderOf(a) - orderOf(b));
};

export const mapMenu = (dto: CardapioDto): Menu => {
  const categories = sortCategories(dto.categorias.filter(isActive)).map(
    mapCategory,
  );

  const defaultCategory =
    categories.find((category) => category.slug === DEFAULT_CATEGORY_SLUG) ??
    categories[0];

  return {
    categories,
    products: dto.produtos.filter(isActive).map(mapProduct),
    crusts: dto.tipos_borda.map(mapCrust),
    defaultCategoryId: defaultCategory?.id ?? "",
  };
};

/* ---------- Pedido: domínio -> DTO e DTO -> domínio ---------- */

export const toPedidoRequestDto = (
  request: OrderRequest,
): PedidoRequestDto => ({
  tipo: request.orderType,
  chave_idempotencia: request.idempotencyKey,
  itens: request.items.map((item) => ({
    produto_id: toApiId(item.productId),
    tamanho: item.sizeId ?? null,
    quantidade: item.quantity,
  })),
});

export const mapOrderResponse = (dto: PedidoCriadoDto): OrderResponse => ({
  id: String(dto.id),
  total: toCents(dto.total),
});
