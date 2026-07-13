# Melhorias no Cadastro de Produtos - CM Smart

## 📋 Resumo das Alterações

Este documento lista todas as alterações implementadas no sistema de cadastro de produtos do painel admin.

---

## 📁 Arquivos Criados

### 1. `lib/product-utils.ts` - Utilitários de Formatação e Validação
**Novo arquivo com funções para:**
- Conversão de preço brasileiro (1.999,90 ↔ 199990 centavos)
- Geração automática de slug
- Validação de preço, estoque, slug e imagens
- Sanitização de entrada do usuário
- Mensagens de erro amigáveis

**Funções principais:**
- `brazilianPriceToNumber()` - Converte "1.999,90" para 199990 centavos
- `formatBrazilianPriceInput()` - Formata para exibição
- `sanitizePriceInput()` - Remove caracteres inválidos do preço
- `sanitizeStock()` - Remove zeros à esquerda (025 → 25)
- `generateSlug()` - Gera slug: "iPhone 14" → "iphone-14"
- `getValidationErrorMessage()` - Retorna mensagem amigável de erro

### 2. `lib/storage.ts` - Gerenciamento de Upload de Imagens
**Novo arquivo com:**
- Upload de imagens para Supabase Storage
- Validação de tipo (JPG, PNG, WEBP) e tamanho (máx 5MB)
- Criação automática do bucket 'product-images'
- Deleção de imagens

**Funções principais:**
- `uploadProductImage()` - Faz upload de uma imagem
- `uploadProductImages()` - Faz upload de múltiplas imagens
- `deleteProductImage()` - Deleta uma imagem
- `ensureProductImagesBucket()` - Cria bucket se não existir

### 3. `app/api/admin/products/upload/route.ts` - Rota de Upload
**Nova rota POST** para fazer upload de imagens:
- Endpoint: `/api/admin/products/upload`
- Recebe: FormData com arquivo
- Retorna: `{ url: "https://..." }`
- Validação: requer autenticação admin

### 4. `app/api/admin/categories/route.ts` - Rota de Categorias
**Nova rota GET** para listar categorias:
- Endpoint: `/api/admin/categories`
- Retorna: `{ categories: [...] }`
- Lista apenas categorias ativas

---

## 📝 Arquivos Alterados

### 1. `app/admin/produtos/page.tsx` - Página Principal
**Alterações:**
- Reescrita completa do formulário
- Adicionado gerenciamento de upload de imagens
- Validação em tempo real dos campos
- Separação visual em seções (Informações, Preço/Estoque, Imagens)
- Estados de loading e erro melhorados
- Preview de imagens antes do upload
- Geração automática de slug a partir do nome

**Novos estados:**
- `categories` - lista de categorias
- `previewImages` - imagens selecionadas para upload
- `formErrors` - erros de validação do formulário
- `uploading` - estado de upload

### 2. `app/api/admin/products/route.ts` - Rota de Produtos
**Alterações:**
- Adicionada validação robusta de dados
- Mensagens de erro específicas (slug duplicado, preço inválido, etc.)
- Tratamento de erros do Supabase
- Validação de preço e estoque
- Sanitização de dados antes de salvar

**Validações:**
- Nome obrigatório
- Slug obrigatório e válido
- Preço > 0
- Estoque >= 0
- Categoria válida
- Descrição obrigatória

---

## ✅ Funcionalidades Implementadas

### 1. Campos Numéricos Inteligentes

**Preço:**
- ✅ Aceita padrão brasileiro: `1.999,90` ou `1999.90`
- ✅ Não zera quando digita ponto ou vírgula
- ✅ Salva como centavos no banco: `199990`
- ✅ Exibe label claro: "Preço (Padrão BR)"

**Estoque:**
- ✅ Aceita apenas números
- ✅ Remove zeros à esquerda: `025` → `25`
- ✅ Salva como inteiro no banco
- ✅ Exibe label claro: "Estoque (Unidades)"

### 2. Slug Automático

- ✅ Gera automaticamente do nome do produto
- ✅ Exemplo: "Apple iPhone 14 Pro" → "apple-iphone-14-pro"
- ✅ Permite editar manualmente
- ✅ Valida caracteres inválidos (rejeita @, #, etc.)
- ✅ Detecta slug duplicado no banco

### 3. Upload de Imagens

- ✅ Arrasta e solta ou clica para selecionar
- ✅ Aceita múltiplas imagens
- ✅ Formatos suportados: JPG, JPEG, PNG, WEBP
- ✅ Máximo 5MB por imagem
- ✅ Preview antes de criar o produto
- ✅ Permite remover imagens individuais
- ✅ Valida tipo e tamanho antes do upload
- ✅ Usa Supabase Storage para armazenamento

### 4. Mensagens de Erro Amigáveis

- ✅ "Este slug já está em uso"
- ✅ "O preço deve ser maior que zero"
- ✅ "O estoque deve ser um número inteiro"
- ✅ "Formato de imagem inválido"
- ✅ "Imagem muito grande (máximo 5MB)"
- ✅ Erros exibidos ao lado dos campos

### 5. Visual Melhorado

- ✅ Formulário organizado em seções
- ✅ Labels claros e em português
- ✅ Campos com placeholders descritivos
- ✅ Estado de loading durante upload
- ✅ Botão desabilitado durante processamento
- ✅ Consistente com design do CM Smart

---

## 🗄️ Banco de Dados

### Estrutura Existente (sem alterações)

A tabela `products` já tem a estrutura necessária:

```sql
create table products (
  id serial primary key,
  slug text not null unique,
  name text not null,
  category_id integer not null references categories(id),
  price numeric(10,2) not null,        -- armazena centavos dividido por 100
  description text not null,
  images text[] not null,              -- array de URLs
  stock integer not null default 0,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
```

### Supabase Storage

O bucket `product-images` será criado automaticamente na primeira vez que alguém faz upload de uma imagem.

**Configuração automática:**
- Nome: `product-images`
- Público: sim (URLs retornam acessíveis)
- Tamanho máximo: 5MB por imagem
- Tipos aceitos: JPEG, PNG, WEBP

---

## 🧪 Como Testar

### Teste 1: Preço com padrão brasileiro
1. Vá para `/admin/produtos`
2. Clique em "Novo Produto"
3. Digite no campo Preço: `1.999,90`
4. Verifique se não zera e aceita
5. Crie o produto e verifique se salvou como `199990` centavos
6. Esperado: Exibe como "R$ 1.999,90"

### Teste 2: Preço com ponto como decimal
1. Digite no campo Preço: `1999.90`
2. Verifique se aceita
3. Crie o produto
4. Esperado: Salva como `199990` centavos

### Teste 3: Estoque com zeros à esquerda
1. Digite no campo Estoque: `025`
2. Crie o produto
3. Verifique se salvou como `25`, não `025`
4. Esperado: Exibe "Estoque: 25"

### Teste 4: Slug automático
1. Digite Nome: "Apple iPhone 14 Pro"
2. Verifique se o slug gerou automaticamente como `apple-iphone-14-pro`
3. Crie o produto
4. Esperado: Slug salvo corretamente

### Teste 5: Slug duplicado
1. Crie um primeiro produto com slug `iphone-14`
2. Tente criar outro com o mesmo slug
3. Verifique a mensagem de erro
4. Esperado: "Este slug já está em uso"

### Teste 6: Upload de imagem válida
1. Clique em "Adicionar imagens"
2. Selecione uma imagem JPG/PNG com menos de 5MB
3. Verifique o preview
4. Crie o produto
5. Esperado: Imagem exibida na listagem (se implementar exibição)

### Teste 7: Upload acima do limite
1. Clique em "Adicionar imagens"
2. Selecione uma imagem acima de 5MB
3. Verifique a mensagem de erro
4. Esperado: "Imagem muito grande (máximo 5MB)"

### Teste 8: Formato inválido
1. Clique em "Adicionar imagens"
2. Tente selecionar um arquivo .gif ou .bmp
3. Verifique a mensagem de erro
4. Esperado: "Formato de imagem inválido. Use JPG, PNG ou WEBP"

### Teste 9: Validação de campo obrigatório
1. Deixe o campo "Nome do Produto" vazio
2. Tente criar o produto
3. Verifique a mensagem de erro
4. Esperado: "Nome do produto é obrigatório"

### Teste 10: Múltiplas imagens
1. Selecione 3 imagens válidas
2. Verifique se todas aparecem no preview
3. Remova uma imagem
4. Crie o produto
5. Esperado: Apenas 2 imagens são uploaded

---

## 📊 Fluxo de Criação de Produto

```
1. Admin entra em /admin/produtos
   ↓
2. Clica "Novo Produto"
   ↓
3. Preenche formulário:
   - Nome (gera slug automaticamente)
   - Slug (editável)
   - Categoria
   - Descrição
   - Preço (padrão BR: 1.999,90)
   - Estoque (inteiro)
   - Imagens (múltiplas)
   - Destaque (checkbox)
   ↓
4. Validação no frontend:
   - Campos obrigatórios preenchidos?
   - Preço > 0?
   - Estoque >= 0?
   - Slug válido?
   ↓
5. Upload de imagens:
   - POST /api/admin/products/upload
   - Retorna URLs públicas
   ↓
6. Criar produto:
   - POST /api/admin/products
   - Backend valida novamente
   - Salva no Supabase
   ↓
7. Sucesso:
   - Limpa formulário
   - Fecha modal
   - Recarrega lista
```

---

## 🔧 Como o Backend Valida

Quando você clica "Criar Produto", o backend (`app/api/admin/products/route.ts`) valida:

1. **Nome** - não pode estar vazio
2. **Slug** - não pode estar vazio, deve ser válido (letras, números, hífen)
3. **Descrição** - não pode estar vazio
4. **Preço** - deve ser maior que 0
5. **Estoque** - deve ser inteiro >= 0
6. **Categoria** - deve ser ID válido
7. **Slug duplicado** - se já existe, retorna erro 409

Se alguma validação falhar, retorna erro específico como:
```json
{
  "error": "duplicate_slug",
  "message": "Este slug já está em uso."
}
```

---

## 💾 Resumo de Arquivos

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `lib/product-utils.ts` | ✅ Novo | Utilitários de formatação e validação |
| `lib/storage.ts` | ✅ Novo | Upload de imagens no Supabase Storage |
| `app/api/admin/products/upload/route.ts` | ✅ Novo | Rota de upload |
| `app/api/admin/categories/route.ts` | ✅ Novo | Rota de categorias |
| `app/admin/produtos/page.tsx` | 📝 Alterado | Página principal (reescrita) |
| `app/api/admin/products/route.ts` | 📝 Alterado | Validação robusta adicionada |

---

## 🚀 Próximos Passos (Opcional)

Se quiser melhorar mais:

1. **Edição de Produtos** - permitir editar produtos existentes
2. **Galeria de Imagens** - exibir imagens na listagem de produtos
3. **Reorder de Imagens** - drag & drop para ordenar imagens
4. **Bulk Upload** - importar produtos via CSV/Excel
5. **Variações** - cores, tamanhos (SKU)

---

## ❓ Dúvidas?

Todas as funções têm comentários explicativos. Se precisar de ajuda:
- Verifique o console do navegador (F12) para erros
- Verifique o terminal do servidor para logs
- Verifique o SQL Editor do Supabase para dados
