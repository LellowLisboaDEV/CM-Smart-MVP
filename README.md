# CM Smart

Site inicial de e-commerce e assistência técnica para a loja física CM Smart em Prudentópolis, PR.

## Estrutura do projeto

- `app/` - Rotas do Next.js usando App Router.
  - `app/page.tsx` - Página inicial.
  - `app/vendas/` - Catálogo de produtos.
  - `app/vendas/produto/[slug]/page.tsx` - Produto individual.
  - `app/carrinho/` - Carrinho de compras.
  - `app/checkout/` - Checkout.
  - `app/assistencia/` - Assistência técnica / conserto.
  - `app/cliente/login/` e `app/cliente/conta/` - Área do cliente.
  - `app/admin/login/` e `app/admin/dashboard/` - Área de administração.
- `components/` - Componentes reutilizáveis de interface, como `Header` e `Footer`.
- `lib/` - Ponto de partida para integrações futuras com banco de dados e gateway de pagamento.
- `app/globals.css` - Estilo global com Tailwind CSS.

## Como rodar localmente

1. Copie o arquivo de ambiente e preencha as variáveis do Supabase:

```bash
cp .env.local.example .env.local
```

2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente em `.env.local`:

```bash
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
MERCADOPAGO_ACCESS_TOKEN=...
MERCADOPAGO_NOTIFICATION_URL=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_WHATSAPP_NUMBER=5511999999999
```

4. Configure o schema no Supabase usando `supabase/schema.sql` ou pelo editor SQL do painel.

4. Execute o seed para popular categorias e produtos de exemplo:

```bash
npm run seed
```

5. Execute o servidor de desenvolvimento:

```bash
npm run dev
```

6. Abra no navegador:

`http://localhost:3000`

## Observações

- O projeto está preparado para mobile-first com Tailwind CSS.
- Nesta etapa inicial, as páginas são placeholders e a navegação básica já está configurada.
- A lógica de negócio e integrações serão adicionadas nas próximas etapas.
