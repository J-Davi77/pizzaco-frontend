
import { env } from "@/lib/config/env";
import { ENDPOINTS } from "@/lib/config/endpoints";
import type { Menu } from "@/lib/types";
import type {
  CardapioDto,
  CategoriaDto,
  ProdutoDto,
} from "./dto";
import { apiRequest } from "./http";
import { mapMenu } from "./mappers";
import { mockCardapio } from "./mock";

export async function fetchMenu(): Promise<Menu> {
  if (env.useMockApi) {
    return mapMenu(await mockCardapio());
  }

  const [categories, products] = await Promise.all([
    apiRequest<CategoriaDto[]>(ENDPOINTS.categories),
    apiRequest<ProdutoDto[]>(ENDPOINTS.products),
  ]);

  const menu: CardapioDto = {
    categories,
    products,
  };

  return mapMenu(menu);
}
