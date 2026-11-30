
import { env } from "@/lib/config/env";
import {
  CATEGORY_PRESENTATION,
  CATEGORY_SLUG_ORDER,
  DEFAULT_CATEGORY_SLUG,
} from "@/lib/config/categories";
import type {
  Category,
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

export const toCents = (
  value: number | string | null | undefined,
): number => Math.round(Number(value ?? 0) * 100);

const resolveImageUrl = (image?: string | null): string => {
  if (!image) return FALLBACK_IMAGE;

  if (/^(https?:)?\/\//.test(image) || image.startsWith("/")) {
    return image;
  }

  return env.assetsUrl ? `${env.assetsUrl}/${image}` : `/${image}`;
};

const toApiId = (id: string): number | string =>
  /^\d+$/.test(id) ? Number(id) : id;

/* ---------- Cardápio ---------- */

const mapCategory = (dto: CategoriaDto): Category => {
  const slug = slugify(dto.name);

  const presentation = CATEGORY_PRESENTATION[slug] ?? {
    heading: dto.name,
    hasSizes: false,
  };

  return {
    id: String(dto.id),
    slug,
    label: dto.name,
    ...presentation,
  };
};

const mapProduct = (dto: ProdutoDto): Product => ({
  id: String(dto.id),
  categoryId: String(dto.categoryId),
  name: dto.name,
  price: toCents(dto.price),
  image: resolveImageUrl(dto.image),
});

const sortCategories = (
  categories: CategoriaDto[],
): CategoriaDto[] =>
  [...categories].sort((a, b) => {
    const indexA = CATEGORY_SLUG_ORDER.indexOf(slugify(a.name));
    const indexB = CATEGORY_SLUG_ORDER.indexOf(slugify(b.name));

    return (
      (indexA === -1 ? CATEGORY_SLUG_ORDER.length : indexA) -
      (indexB === -1 ? CATEGORY_SLUG_ORDER.length : indexB)
    );
  });

export const mapMenu = (dto: CardapioDto): Menu => {
  const categories = sortCategories(dto.categories).map(mapCategory);

  const defaultCategory =
    categories.find(
      (category) => category.slug === DEFAULT_CATEGORY_SLUG,
    ) ?? categories[0];

  return {
    categories,
    products: dto.products
      .filter((product) => product.available)
      .map(mapProduct),
    defaultCategoryId: defaultCategory?.id ?? "",
  };
};

/* ---------- Pedidos ---------- */

export const toPedidoRequestDto = (
  request: OrderRequest,
): PedidoRequestDto => ({
  items: request.items.map((item) => ({
    productId: toApiId(item.productId),
    ...(item.secondaryProductId
      ? {
          secondaryProductId: toApiId(item.secondaryProductId),
        }
      : {}),
    ...(item.sizeId ? { sizeId: item.sizeId } : {}),
    quantity: item.quantity,
  })),
});

export const mapOrderResponse = (
  dto: PedidoCriadoDto,
): OrderResponse => ({
  id: String(dto.id),
  password: String(dto.password),
  status: String(dto.status),
  total: toCents(dto.total),
});
