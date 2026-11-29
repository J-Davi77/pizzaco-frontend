#!/usr/bin/env bash
# Rode na RAIZ do projeto (pasta que contém app/), ANTES de copiar os arquivos novos por cima.
# Faça um commit antes, para poder desfazer com git.
set -euo pipefail

[ -d app ] || { echo "Rode este script na raiz do projeto (a pasta com app/)."; exit 1; }

mkdir -p components/shared components/cardapio components/pedido components/tipo-pedido \
         lib/api lib/cart lib/config lib/menu docs

# 1) Move os componentes que não mudam
[ -f app/components/Decorations.tsx ] && mv app/components/Decorations.tsx components/shared/Decorations.tsx
[ -f app/components/CancelOrderModal.tsx ] && mv app/components/CancelOrderModal.tsx components/cardapio/CancelOrderModal.tsx

# 2) Remove os arquivos antigos que serão substituídos pelas versões novas
rm -f app/components/{CartStore,CategoryList,MenuHeader,MenuScreen,OrderBar,OrderItem,OrderScreen,ProductCard,SizeModal,TypeCard}.tsx
rm -f app/menu-data.ts
rmdir app/components 2>/dev/null || echo "Aviso: app/components ainda tem arquivos; confira o que sobrou."

# 3) Atualiza os imports de Decorations nas páginas (ex.: app/page.tsx)
grep -rlE 'Decorations"' app --include='*.tsx' \
  | xargs -r sed -i -E 's#from "(\.{1,2}/)+([A-Za-z_/]*/)?Decorations"#from "@/components/shared/Decorations"#'

echo "Estrutura preparada. Agora copie o conteúdo da pasta pizzaco-refactor por cima do projeto."
