import { env } from "@/lib/config/env";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
};

const extractMessage = (data: unknown): string | undefined => {
  if (typeof data !== "object" || data === null) return undefined;
  const { erro, mensagem } = data as { erro?: unknown; mensagem?: unknown };
  const message = erro ?? mensagem;
  return typeof message === "string" ? message : undefined;
};

/** Cliente HTTP único da aplicação: timeout, JSON e erros padronizados. */
export async function apiRequest<T>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.requestTimeoutMs);

  try {
    const response = await fetch(`${env.apiUrl}/${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const isJson = response.headers
      .get("content-type")
      ?.includes("application/json");

    if (!isJson) {
      // Hospedagens gratuitas costumam devolver uma página HTML de verificação.
      throw new ApiError(
        "Resposta inválida do servidor. Confira NEXT_PUBLIC_API_URL e se a hospedagem não bloqueia a API (veja docs/backend-integration.md).",
        response.status,
      );
    }

    const data: unknown = await response.json();

    if (!response.ok) {
      throw new ApiError(
        extractMessage(data) ?? `Erro ${response.status} no servidor.`,
        response.status,
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("O servidor demorou demais para responder.", 0);
    }

    throw new ApiError("Não foi possível conectar ao servidor.", 0);
  } finally {
    clearTimeout(timeout);
  }
}
