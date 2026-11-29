# Integração com o backend PHP

## 1. Arquitetura

```
Tela (components/*)  ->  stores (lib/cart, lib/menu)  ->  API (lib/api)  ->  PHP
                                                           |
                                      http.ts  (fetch, timeout, erros)
                                      mappers.ts (formato do PHP <-> domínio)
                                      dto.ts   (formato bruto do PHP)
                                      mock.ts  (backend de mentira p/ desenvolvimento)
```

- **Telas não conhecem o PHP.** Só usam tipos de `lib/types.ts`.
- **Mudou uma coluna ou o nome de um endpoint?** Mexa só em `lib/api/dto.ts`,
  `lib/api/mappers.ts` ou `lib/config/endpoints.ts`.
- **Regras de interface** (título da categoria, quais categorias têm tamanhos,
  categoria inicial "Tradicionais", Bebidas por último) ficam em
  `lib/config/categories.ts`, não no banco.
- **Preços:** o front mostra valores só para exibição. O backend deve recalcular
  tudo ao criar o pedido (o front envia apenas ids e quantidades).

## 2. ATENÇÃO: hospedagem gratuita da InfinityFree

A InfinityFree (plano gratuito) protege os sites com uma verificação que exige
JavaScript e cookies. Isso bloqueia:

- requisições **de outro servidor** (ex.: o servidor do Next/Vercel chamando o PHP);
- requisições **do navegador a partir de outro domínio** (erro de CORS /
  `Access-Control-Allow-Origin`);
- apps e scripts (curl, fetch no servidor).

Continua funcionando: JavaScript do navegador chamando endpoints **do mesmo domínio**.

Opções, da mais simples à mais robusta:

| Opção | Como | Observação |
|---|---|---|
| **A. Mesmo domínio (estático)** | `npm run build:static` gera a pasta `out/`. Envie o conteúdo para `htdocs/` e deixe o PHP em `htdocs/api/`. Use `NEXT_PUBLIC_API_URL=/api`. | Funciona no plano gratuito. Sem Node.js no servidor. |
| **B. API em outra hospedagem** | Hospede o PHP em um serviço sem essa verificação e use `NEXT_PUBLIC_API_URL=https://api.seudominio.com`. | O PHP precisa liberar CORS (veja abaixo). O front pode ficar na Vercel. |
| **C. Plano pago da InfinityFree** | Segundo respostas no fórum deles, resolve o bloqueio. | Confirme com o suporte antes de contar com isso. |

Se a API devolver HTML em vez de JSON, o app mostra um erro apontando para este
documento (sinal clássico dessa verificação).

## 3. Variáveis de ambiente

Copie `.env.example` para `.env.local`. Todas são `NEXT_PUBLIC_*` (visíveis no
navegador, **não coloque segredos**).

| Variável | Para quê |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL base do PHP (`/api` ou `https://...`) |
| `NEXT_PUBLIC_USE_MOCK_API` | `true` = dados de exemplo, nada vai ao backend. Em produção use `false` |
| `NEXT_PUBLIC_ASSETS_URL` | Base das imagens com caminho relativo vindas do banco |
| `NEXT_PUBLIC_MENU_TTL_SECONDS` | De quanto em quanto tempo o cardápio é recarregado (padrão 300) |
| `NEXT_PUBLIC_API_TIMEOUT_MS` | Timeout das requisições (padrão 10000) |

Na Vercel, cadastre-as em *Project Settings > Environment Variables*.

## 4. Contrato da API (o que o front espera)

Erros: status 4xx/5xx com JSON `{ "erro": "mensagem para o usuário" }`.
Sempre `Content-Type: application/json; charset=utf-8`.

### GET `/api/cardapio.php`

```json
{
  "categorias": [{ "id": 1, "nome": "Especiais", "ordem": 1 }],
  "produtos": [
    { "id": 5, "categoria_id": 2, "nome": "Mussarela", "preco": "42.90",
      "imagem": "uploads/mussarela.png", "ativo": 1 }
  ],
  "tipos_borda": [{ "id": 2, "nome": "Catupiry", "preco_adicional": "8.00" }]
}
```

- `ordem` e `ativo` são opcionais. Sem `ordem`, o front usa a ordem de `lib/config/categories.ts`.
- `imagem` pode ser URL completa, caminho absoluto (`/img/x.png`) ou relativo (usa `NEXT_PUBLIC_ASSETS_URL`). Vazio = imagem padrão.

### POST `/api/pedidos.php`

Request:

```json
{
  "tipo": "local",
  "chave_idempotencia": "b3f1c6de-...",
  "itens": [{ "produto_id": 5, "tamanho": "grande", "quantidade": 2 }]
}
```

Response `201`:

```json
{ "id": 123, "total": "85.80" }
```

Regras que o backend deve cumprir:

1. **Recalcular** preço de cada item e o total no servidor (nunca confiar no front).
   Tamanhos hoje: `meio`, `grande` (100% do preço), `media` (75%).
2. **Idempotência:** se chegar a mesma `chave_idempotencia`, devolver o pedido já
   criado em vez de criar outro (coluna `UNIQUE` em `pedidos`).
3. Gravar `pedidos` + `itens_pedido` em **transação**.
4. Validar `tipo` (`local` | `viagem`), quantidades (1 a 99) e ids existentes.

### CORS (só se a API estiver em outro domínio)

```php
header('Access-Control-Allow-Origin: https://seu-front.com');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
header('Content-Type: application/json; charset=utf-8');
```

## 5. Mudanças prováveis no banco

- `pedidos.chave_idempotencia` (VARCHAR, UNIQUE).
- `itens_pedido.tamanho` (VARCHAR) para guardar o tamanho escolhido.
- `categorias.ordem` (INT), se quiser controlar a ordem pelo banco.
- Trocar `MyISAM` por `InnoDB` (necessário para transações e chaves estrangeiras).

## 6. Pendências conhecidas

- **Colunas assumidas:** `dto.ts` assume `nome`, `preco`, `imagem`, `categoria_id`,
  `preco_adicional`. Ajuste conforme a estrutura real das tabelas.
- **"Personalizar" hoje troca o tamanho.** A tabela `tipos_borda` já é carregada
  (`menu.crusts`), mas ainda não há tela para escolher a borda.
- **Pagamento:** a criação do pedido está pronta; falta o endpoint e a tela de
  `pagamentos`. Use `useCart().orderId` na tela de pagamento.
- Os preços por tamanho (fator `priceFactor`) precisam bater com a regra do PHP.
