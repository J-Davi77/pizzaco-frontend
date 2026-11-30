
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearCart } from "@/lib/cart/store";
import "./InactivityGuard.css";

const INACTIVITY_LIMIT = 60;
const WARNING_SECONDS = 10;
const INACTIVITY_MS = INACTIVITY_LIMIT * 1000;

const ACTIVE_ROUTES = [
  "/tipo-pedido",
  "/cardapio",
  "/pedido",
];

type InactivityGuardProps = {
  children: React.ReactNode;
};

type InactivityTimerProps = {
  onExpire: () => void;
};

function InactivityTimer({ onExpire }: InactivityTimerProps) {
  const [remaining, setRemaining] = useState(INACTIVITY_LIMIT);

  const deadlineRef = useRef(0);
  const expiredRef = useRef(false);

  useEffect(() => {
    deadlineRef.current = Date.now() + INACTIVITY_MS;

    const resetTimer = () => {
      if (expiredRef.current) return;

      deadlineRef.current = Date.now() + INACTIVITY_MS;
      setRemaining(INACTIVITY_LIMIT);
    };

    const events = [
      "pointerdown",
      "pointermove",
      "keydown",
      "touchstart",
      "wheel",
      "scroll",
    ] as const;

    events.forEach((event) => {
      window.addEventListener(event, resetTimer, {
        passive: true,
      });
    });

    const interval = window.setInterval(() => {
      const seconds = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      );

      setRemaining((current) =>
        current === seconds ? current : seconds,
      );

      if (seconds === 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpire();
      }
    }, 250);

    return () => {
      window.clearInterval(interval);

      events.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [onExpire]);

  const continueOrder = () => {
    if (expiredRef.current) return;

    deadlineRef.current = Date.now() + INACTIVITY_MS;
    setRemaining(INACTIVITY_LIMIT);
  };

  return (
    <>
      {remaining <= WARNING_SECONDS && remaining > 0 && (
        <div
          className="inactivity-warning"
          role="alert"
          aria-live="assertive"
        >
          <div className="inactivity-warning__content">
            <p className="inactivity-warning__title">
              Seu pedido será reiniciado!
            </p>

            <p className="inactivity-warning__message">
              Por inatividade, você retornará à tela inicial em{" "}
              <strong>{remaining} segundos</strong>.
            </p>

            <button
              type="button"
              className="inactivity-warning__button"
              onClick={continueOrder}
            >
              Continuar pedido
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function InactivityGuard({
  children,
}: InactivityGuardProps) {
  const pathname = usePathname();
  const router = useRouter();

  const enabled = ACTIVE_ROUTES.includes(pathname);

  const handleExpire = useCallback(() => {
    clearCart();
    router.replace("/");
  }, [router]);

  return (
    <>
      {children}

      {enabled && (
        <InactivityTimer
          key={pathname}
          onExpire={handleExpire}
        />
      )}
    </>
  );
}
