import { env } from "@/lib/config/env";
import { ENDPOINTS } from "@/lib/config/endpoints";
import type { Menu } from "@/lib/types";
import type { CardapioDto } from "./dto";
import { apiRequest } from "./http";
import { mapMenu } from "./mappers";
import { mockCardapio } from "./mock";

export async function fetchMenu(): Promise<Menu> {
  const dto = env.useMockApi
    ? await mockCardapio()
    : await apiRequest<CardapioDto>(ENDPOINTS.menu);

  return mapMenu(dto);
}
