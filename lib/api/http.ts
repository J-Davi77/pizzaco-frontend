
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
  headers?: Record<string, string>;
};

const extractMessage = (data: unknown): string | undefined => {
  if (typeof data !== "object" || data === null) return undefined;

  const response = data as {
    error?: { message?: unknown };
    erro?: unknown;
    mensagem?: unknown;
  };

  const message =
    response.error?.message ??
    response.erro ??
    response.mensagem;

  return typeof message === "string" ? message : undefined;
};

export async function apiRequest<T>(
  path: string,
  { method = "GET", body, headers = {} }: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    env.requestTimeoutMs,
  );

  try {
    const response = await fetch(`${env.apiUrl}/${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && {
          "Content-Type": "application/json",
        }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const isJson = response.headers
      .get("content-type")
      ?.includes("application/json");

    if (!isJson) {
      throw new ApiError(
        "Resposta inválida do servidor. Confira a URL da API.",
        response.status,
      );
    }

    const result: unknown = await response.json();

    if (!response.ok) {
      throw new ApiError(
        extractMessage(result) ?? `Erro ${response.status} no servidor.`,
        response.status,
      );
    }

    if (
      typeof result === "object" &&
      result !== null &&
      "data" in result
    ) {
      return (result as { data: T }).data;
    }

    return result as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError(
        "O servidor demorou demais para responder.",
        0,
      );
    }

    throw new ApiError(
      "Não foi possível conectar ao servidor.",
      0,
    );
  } finally {
    clearTimeout(timeout);
  }
}
