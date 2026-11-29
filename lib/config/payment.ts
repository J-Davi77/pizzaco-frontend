/* Tempos e rotas do fluxo de pagamento. Ajuste aqui. */

/** Tempo (ms) que a tela de PIX/débito/crédito fica esperando. */
export const PAYMENT_WAIT_MS = 3000;

/** Tempo (ms) que a tela "Processando pagamento" fica visível. */
export const PROCESSING_MS = 4000;

/** Para onde ir depois da tela individual de cada forma de pagamento. */
export const PROCESSING_ROUTE = "/forma-pagamento/processando";

/** Tela final, depois do processamento. Troque quando ela existir. */
export const PAYMENT_DONE_ROUTE = "/finalizado";
