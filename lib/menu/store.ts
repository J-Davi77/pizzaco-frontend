import { useEffect, useSyncExternalStore } from "react";
import { fetchMenu } from "@/lib/api/menu";
import { env } from "@/lib/config/env";
import type { Menu } from "@/lib/types";

/**
 * Cardápio carregado da API uma vez e reaproveitado entre telas.
 * Recarrega em segundo plano quando passa de NEXT_PUBLIC_MENU_TTL_SECONDS.
 */

type MenuState = {
  status: "idle" | "loading" | "ready" | "error";
  menu: Menu | null;
  error: string | null;
  loadedAt: number;
};

const IDLE_STATE: MenuState = {
  status: "idle",
  menu: null,
  error: null,
  loadedAt: 0,
};

let state: MenuState = IDLE_STATE;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

const setState = (next: MenuState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

export const loadMenu = (force = false): Promise<void> => {
  if (inflight) return inflight;

  const isFresh =
    state.menu !== null && Date.now() - state.loadedAt < env.menuTtlMs;
  if (isFresh && !force) return Promise.resolve();

  // Com um cardápio antigo na tela, recarrega sem trocar para "loading".
  setState({ ...state, status: state.menu ? "ready" : "loading", error: null });

  inflight = fetchMenu()
    .then((menu) =>
      setState({ status: "ready", menu, error: null, loadedAt: Date.now() }),
    )
    .catch((error: unknown) => {
      if (state.menu) return; // mantém o cardápio antigo
      setState({
        status: "error",
        menu: null,
        error: error instanceof Error ? error.message : "Erro inesperado.",
        loadedAt: 0,
      });
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
};

export const retryMenu = () => loadMenu(true);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useMenu = (): MenuState => {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => IDLE_STATE,
  );

  useEffect(() => {
    void loadMenu();
  }, []);

  return snapshot;
};
