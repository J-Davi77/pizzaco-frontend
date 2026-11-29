"use client";

import { MenuHeader } from "@/components/shared/MenuHeader";
import { retryMenu, useMenu } from "@/lib/menu/store";
import { MenuContent } from "./MenuContent";

/** Carrega o cardápio da API e mostra os estados de carregamento e erro. */
export function MenuScreen() {
  const { menu, status, error } = useMenu();

  if (menu) return <MenuContent menu={menu} />;

  return (
    <main className="menu-screen">
      <MenuHeader />

      <div className="menu-state">
        {status === "error" ? (
          <>
            <p className="menu-state__text" role="alert">
              {error}
            </p>
            <button
              type="button"
              className="order-button order-button--confirm menu-state__button"
              onClick={retryMenu}
            >
              Tentar novamente
            </button>
          </>
        ) : (
          <p className="menu-state__text" role="status">
            Carregando cardápio...
          </p>
        )}
      </div>
    </main>
  );
}
