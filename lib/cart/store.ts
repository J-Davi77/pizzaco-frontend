import { useSyncExternalStore } from "react";
import { priceForSize } from "@/lib/pricing";
import type {
  CartItem,
  OrderRequest,
  OrderType,
  Product,
  SizeOption,
} from "@/lib/types";

/**
 * Carrinho compartilhado entre as telas. Fica em memória e é espelhado no
 * sessionStorage: sobrevive a navegações e a recarregamentos, mas não a fechar a aba.
 *
 * Não depende de onde os produtos vêm (mock, API...): cada item guarda o que precisa.
 */

type CartState = {
  items: readonly CartItem[];
  orderType: OrderType;
  /** Id do pedido já criado no backend para o carrinho atual (null = ainda não enviado). */
  orderId: string | null;
  /** Evita pedidos duplicados em reenvios. Gerada sob demanda e renovada a cada mudança no carrinho. */
  idempotencyKey: string;
};

// v2: formato novo dos itens (basePrice, image). Chave nova evita ler dados antigos.
const STORAGE_KEY = "pizzaco:cart:v2";

const EMPTY_STATE: CartState = {
  items: [],
  orderType: "local",
  orderId: null,
  idempotencyKey: "",
};

let state: CartState = EMPTY_STATE;
let isHydrated = false;
const listeners = new Set<() => void>();

const isStoredCart = (value: unknown): value is Partial<CartState> & {
  items: CartItem[];
  orderType: OrderType;
} => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<CartState>;
  return (
    Array.isArray(candidate.items) &&
    (candidate.orderType === "local" || candidate.orderType === "viagem")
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
        orderId: typeof parsed.orderId === "string" ? parsed.orderId : null,
        idempotencyKey:
          typeof parsed.idempotencyKey === "string" ? parsed.idempotencyKey : "",
      };
    }
  } catch {
    // Dados inválidos ou storage indisponível: segue com o carrinho vazio.
  }
};

const commit = (next: CartState) => {
  state = next;

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Sem storage: o carrinho continua funcionando só em memória.
  }

  listeners.forEach((listener) => listener());
};

/** Qualquer mudança nos itens invalida o pedido já criado e a chave de idempotência. */
const commitItems = (items: readonly CartItem[]) =>
  commit({ ...state, items, orderId: null, idempotencyKey: "" });

const keyFor = (productId: string, sizeId?: string): string =>
  sizeId ? `${productId}:${sizeId}` : productId;

const generateKey = (): string =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/* ---------- Ações ---------- */

export const addItem = (product: Product, size?: SizeOption) => {
  hydrate();
  const key = keyFor(product.id, size?.id);
  const existing = state.items.find((item) => item.key === key);

  commitItems(
    existing
      ? state.items.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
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

export const removeItem = (key: string) => {
  hydrate();
  commitItems(state.items.filter((item) => item.key !== key));
};

/** Troca o tamanho de um item; se já existir o mesmo item/tamanho, soma as quantidades. */
export const changeItemSize = (key: string, size: SizeOption) => {
  hydrate();
  const current = state.items.find((item) => item.key === key);
  if (!current) return;

  const newKey = keyFor(current.productId, size.id);
  if (newKey === key) return;

  const updated: CartItem = {
    ...current,
    key: newKey,
    sizeId: size.id,
    sizeLabel: size.label,
    unitPrice: priceForSize(current.basePrice, size),
  };

  const hasDuplicate = state.items.some((item) => item.key === newKey);

  commitItems(
    hasDuplicate
      ? state.items
          .filter((item) => item.key !== key)
          .map((item) =>
            item.key === newKey
              ? { ...item, quantity: item.quantity + current.quantity }
              : item,
          )
      : state.items.map((item) => (item.key === key ? updated : item)),
  );
};

export const clearCart = () => {
  hydrate();
  commitItems([]);
};

export const setOrderType = (orderType: OrderType) => {
  hydrate();
  if (state.orderType === orderType) return;
  commit({ ...state, orderType });
};

export const setOrderId = (orderId: string | null) => {
  hydrate();
  commit({ ...state, orderId });
};

/** Monta o payload do pedido (só ids e quantidades). Gera a chave de idempotência se preciso. */
export const buildOrderRequest = (): OrderRequest => {
  hydrate();

  if (!state.idempotencyKey) {
    commit({ ...state, idempotencyKey: generateKey() });
  }

  return {
    orderType: state.orderType,
    idempotencyKey: state.idempotencyKey,
    items: state.items.map(({ productId, sizeId, quantity }) => ({
      productId,
      sizeId,
      quantity,
    })),
  };
};

export const getCartTotal = (items: readonly CartItem[]): number =>
  items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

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
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

/** false no servidor e na hidratação; true depois. Evita "piscar" o estado vazio. */
export const useIsClient = (): boolean =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
