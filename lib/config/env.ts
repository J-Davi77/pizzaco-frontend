/**
 * Leitura centralizada das variáveis de ambiente.
 * Só NEXT_PUBLIC_* chega ao navegador, e cada uma precisa ser referenciada
 * literalmente (process.env.NEXT_PUBLIC_X) para o Next substituir no build.
 */

const toNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return value && Number.isFinite(parsed) ? parsed : fallback;
};

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

export const env = {
  apiUrl: stripTrailingSlash(process.env.NEXT_PUBLIC_API_URL || "/api"),
  assetsUrl: stripTrailingSlash(process.env.NEXT_PUBLIC_ASSETS_URL ?? ""),
  /** Só liga com "true" explícito: esquecer a variável em produção falha alto em vez de gravar pedidos de mentira. */
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API === "true",
  menuTtlMs: toNumber(process.env.NEXT_PUBLIC_MENU_TTL_SECONDS, 300) * 1000,
  requestTimeoutMs: toNumber(process.env.NEXT_PUBLIC_API_TIMEOUT_MS, 10000),
} as const;
