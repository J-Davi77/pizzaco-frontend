
import { useSyncExternalStore } from "react";
import { priceForSize } from "@/lib/pricing";
import type {
  CartItem,
  OrderRequest,
  OrderType,
  Product,
  SizeOption,
} from "@/lib/types";

type CartState = {
  items: readonly CartItem[];
  orderType: OrderType;
  orderId: string | null;
  orderPassword: string | null;
  idempotencyKey: string;
};

const STORAGE_KEY = "pizzaco:cart:v2";

const EMPTY_STATE: CartState = {
  items: [],
  orderType: "local",
  orderId: null,
  orderPassword: null,
  idempotencyKey: "",
};

let state: CartState = EMPTY_STATE;
let isHydrated = false;

const listeners = new Set<() => void>();

const isStoredCart = (
  value: unknown,
): value is Partial<CartState> & {
  items: CartItem[];
  orderType: OrderType;
} => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Partial<CartState>;

  return (
    Array.isArray(candidate.items) &&
    (candidate.orderType === "local" ||
      candidate.orderType === "viagem")
  );
};

const hydrate = () => {
  if (isHydrated || typeof window === "undefined") return;

  isHydrated = true;

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;

    if (isStoredCart(parsed)) {
      state = {
        items: parsed.items,
        orderType: parsed.orderType,
        orderId:
          typeof parsed.orderId === "string"
            ? parsed.orderId
            : null,
        orderPassword:
          typeof parsed.orderPassword === "string"
            ? parsed.orderPassword
            : null,
        idempotencyKey:
          typeof parsed.idempotencyKey === "string"
            ? parsed.idempotencyKey
            : "",
      };
    }
  } catch {
    // Se o armazenamento estiver inválido, inicia com carrinho vazio.
  }
};

const commit = (next: CartState) => {
  state = next;

  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(next),
    );
  } catch {
    // O carrinho continua funcionando em memória.
  }

  listeners.forEach((listener) => listener());
};

const commitItems = (items: readonly CartItem[]) => {
  commit({
    ...state,
    items,
    orderId: null,
    orderPassword: null,
    idempotencyKey: "",
  });
};

const keyFor = (
  productId: string,
  sizeId?: string,
  secondaryProductId?: string,
): string => {
  if (secondaryProductId) {
    return `${productId}+${secondaryProductId}:${sizeId ?? ""}`;
  }

  return sizeId ? `${productId}:${sizeId}` : productId;
};

const generateKey = (): string => {
  const bytes = globalThis.crypto.getRandomValues(
    new Uint8Array(32),
  );

  return Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

/* ---------- Adicionar produtos ---------- */

export const addItem = (
  product: Product,
  size?: SizeOption,
) => {
  hydrate();

  const key = keyFor(product.id, size?.id);

  const existing = state.items.find(
    (item) => item.key === key,
  );

  commitItems(
    existing
      ? state.items.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      : [
          ...state.items,
          {
            key,
            productId: product.id,
            name: product.name,
            image: product.image,
            basePrice: product.price,
            sizeId: size?.id,
            sizeLabel: size?.label,
            unitPrice: priceForSize(product.price, size),
            quantity: 1,
          },
        ],
  );
};

/**
 * Adiciona uma pizza com dois sabores como um único item.
 * O preço-base é a média dos preços dos dois sabores.
 */
export const addHalfHalfItem = (
  firstProduct: Product,
  secondProduct: Product,
  size: SizeOption,
) => {
  hydrate();

  if (firstProduct.id === secondProduct.id) {
    throw new Error("Escolha dois sabores diferentes.");
  }

  const basePrice = Math.round(
    (firstProduct.price + secondProduct.price) / 2,
  );

  const key = keyFor(
    firstProduct.id,
    size.id,
    secondProduct.id,
  );

  const existing = state.items.find(
    (item) => item.key === key,
  );

  commitItems(
    existing
      ? state.items.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      : [
          ...state.items,
          {
            key,
            productId: firstProduct.id,
            secondaryProductId: secondProduct.id,
            name: `${firstProduct.name} / ${secondProduct.name}`,
            image: firstProduct.image,
            basePrice,
            sizeId: size.id,
            sizeLabel: size.label,
            unitPrice: priceForSize(basePrice, size),
            quantity: 1,
          },
        ],
  );
};

/* ---------- Remover e personalizar ---------- */

export const removeItem = (key: string) => {
  hydrate();

  commitItems(
    state.items.filter((item) => item.key !== key),
  );
};

export const changeItemSize = (
  key: string,
  size: SizeOption,
) => {
  hydrate();

  const current = state.items.find(
    (item) => item.key === key,
  );

  if (!current) return;

  const newKey = keyFor(
    current.productId,
    size.id,
    current.secondaryProductId,
  );

  if (newKey === key) return;

  const updated: CartItem = {
    ...current,
    key: newKey,
    sizeId: size.id,
    sizeLabel: size.label,
    unitPrice: priceForSize(current.basePrice, size),
  };

  const hasDuplicate = state.items.some(
    (item) => item.key === newKey,
  );

  commitItems(
    hasDuplicate
      ? state.items
          .filter((item) => item.key !== key)
          .map((item) =>
            item.key === newKey
              ? {
                  ...item,
                  quantity: item.quantity + current.quantity,
                }
              : item,
          )
      : state.items.map((item) =>
          item.key === key ? updated : item,
        ),
  );
};

/* ---------- Pedido ---------- */

export const clearCart = () => {
  hydrate();
  commitItems([]);
};

export const setOrderType = (orderType: OrderType) => {
  hydrate();

  if (state.orderType === orderType) return;

  commit({
    ...state,
    orderType,
  });
};

export const setOrderData = (
  orderId: string,
  orderPassword: string,
) => {
  hydrate();

  commit({
    ...state,
    orderId,
    orderPassword,
  });
};

export const buildOrderRequest = (): OrderRequest => {
  hydrate();

  if (!state.idempotencyKey) {
    commit({
      ...state,
      idempotencyKey: generateKey(),
    });
  }

  return {
    orderType: state.orderType,
    idempotencyKey: state.idempotencyKey,
    items: state.items.map(
      ({
        productId,
        secondaryProductId,
        sizeId,
        quantity,
      }) => ({
        productId,
        ...(secondaryProductId
          ? { secondaryProductId }
          : {}),
        ...(sizeId ? { sizeId } : {}),
        quantity,
      }),
    ),
  };
};

export const getCartTotal = (
  items: readonly CartItem[],
): number =>
  items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

/* ---------- Hooks ---------- */

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = (): CartState => {
  hydrate();
  return state;
};

const getServerSnapshot = (): CartState => EMPTY_STATE;

export const useCart = (): CartState =>
  useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

export const useIsClient = (): boolean =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
