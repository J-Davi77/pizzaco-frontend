/** Caminhos relativos a NEXT_PUBLIC_API_URL. Ajuste aqui se o backend usar outros nomes. */
export const ENDPOINTS = {
  /** GET: categorias, produtos e tipos de borda em uma única resposta. */
  menu: "cardapio.php",
  /** POST: cria o pedido. */
  orders: "pedidos.php",
} as const;
