
import { env } from "@/lib/config/env";
import { ENDPOINTS } from "@/lib/config/endpoints";
import type { OrderRequest, OrderResponse } from "@/lib/types";
import type { PedidoCriadoDto } from "./dto";
import { apiRequest } from "./http";
import { mapOrderResponse, toPedidoRequestDto } from "./mappers";
import { mockCreateOrder } from "./mock";

/** Cria o pedido no backend. O PHP recalcula preços e total. */
export async function createOrder(
  request: OrderRequest,
): Promise<OrderResponse> {
  const body = toPedidoRequestDto(request);

  const dto = env.useMockApi
    ? await mockCreateOrder(body)
    : await apiRequest<PedidoCriadoDto>(ENDPOINTS.orders, {
        method: "POST",
        body,
        headers: {
          "Idempotency-Key": request.idempotencyKey,
        },
      });

  return mapOrderResponse(dto);
}

