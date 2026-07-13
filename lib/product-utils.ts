/**
 * Utilitarios para formatacao e validacao de dados de produtos.
 */

/**
 * Converte preco digitado em formato BR/decimal para valor em reais.
 * Exemplos: "8550,00" -> 8550; "8550.00" -> 8550; "8.550,00" -> 8550.
 */
export function brazilianPriceToNumber(price: string): number {
  if (!price) return 0;

  let cleaned = price.trim();

  if (cleaned.includes(',')) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else {
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      const decimalPart = parts.pop();
      cleaned = `${parts.join('')}.${decimalPart}`;
    }
  }

  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : Math.round(num * 100) / 100;
}

/**
 * Formata reais para o padrao brasileiro (1500.5 -> 1.500,50).
 */
export function numberToBrazilianPrice(value: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Formata um numero para o padrao de entrada brasileiro.
 */
export function formatBrazilianPriceInput(value: number): string {
  if (!value) return '';
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Remove caracteres invalidos de entrada de preco, mantendo apenas numeros, virgula e ponto.
 */
export function sanitizePriceInput(value: string): string {
  return value.replace(/[^\d,\.]/g, '');
}

/**
 * Valida se o preco e valido (maior que 0).
 */
export function isValidPrice(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

/**
 * Remove zeros a esquerda do estoque (025 -> 25).
 * Aceita apenas numeros inteiros positivos.
 */
export function sanitizeStock(value: string): number {
  const num = parseInt(value.replace(/\D/g, ''), 10);
  return isNaN(num) ? 0 : Math.max(0, num);
}

/**
 * Valida se o estoque e valido (numero inteiro nao negativo).
 */
export function isValidStock(stock: number): boolean {
  return Number.isInteger(stock) && stock >= 0;
}

/**
 * Gera um slug a partir do nome do produto.
 * Exemplo: "Apple iPhone 14 Pro" -> "apple-iphone-14-pro".
 */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]/g, '')
    .replace(/\-+/g, '-')
    .replace(/^\-|\-$/g, '');
}

/**
 * Valida slug (so permite letras, numeros e hifen).
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

/**
 * Valida tipo de imagem (apenas JPG, JPEG, PNG, WEBP).
 */
export function isValidImageType(file: File): boolean {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  return allowedTypes.includes(file.type);
}

/**
 * Valida tamanho da imagem (max 5MB por padrao).
 */
export function isValidImageSize(file: File, maxMB: number = 5): boolean {
  const maxBytes = maxMB * 1024 * 1024;
  return file.size <= maxBytes;
}

/**
 * Gera mensagem de erro amigavel para validacao.
 */
export function getValidationErrorMessage(error: string): string {
  const messages: Record<string, string> = {
    duplicate_slug: 'Este slug ja esta em uso. Escolha outro.',
    invalid_price: 'O preco deve ser maior que zero.',
    invalid_stock: 'O estoque deve ser um numero inteiro nao negativo.',
    invalid_slug: 'O slug so pode conter letras, numeros e hifen.',
    image_too_large: 'A imagem e muito grande. Maximo 5MB por imagem.',
    invalid_image_type: 'Formato de imagem invalido. Use JPG, PNG ou WEBP.',
    image_upload_failed: 'Erro ao fazer upload da imagem.',
    product_creation_failed: 'Erro ao criar produto. Tente novamente.',
    name_required: 'O nome do produto e obrigatorio.',
    description_required: 'A descricao e obrigatoria.',
    category_required: 'A categoria e obrigatoria.',
  };
  return messages[error] || error;
}
