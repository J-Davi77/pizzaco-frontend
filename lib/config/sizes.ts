import type { SizeOption } from "../types";

/** Tamanhos disponíveis. Não existe tabela de tamanhos no banco; se passar a existir, mova para o Menu. */
export const SIZE_OPTIONS: readonly SizeOption[] = [
  { id: "meio", label: "Meio a meio", priceFactor: 1 },
  { id: "grande", label: "Grande", priceFactor: 1 },
  { id: "media", label: "Média", priceFactor: 0.75 },
];
