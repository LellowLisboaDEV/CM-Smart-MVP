/**
 * Utilitários para upload de imagens no Supabase Storage
 */

import { getSupabaseClient } from './supabaseClient';
import { isValidImageType, isValidImageSize } from './product-utils';

const BUCKET_NAME = 'product-images';
const MAX_IMAGE_SIZE_MB = 5;

/**
 * Inicializa o bucket de imagens de produtos (se não existir)
 * Deve ser rodado uma vez no setup do servidor
 */
export async function ensureProductImagesBucket() {
  const supabase = getSupabaseClient();
  
  try {
    // Tenta listar buckets para verificar se existe
    const { data: buckets } = await supabase.storage.listBuckets();
    
    if (!buckets || !buckets.some(b => b.name === BUCKET_NAME)) {
      // Criar bucket se não existir
      const { error } = await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: MAX_IMAGE_SIZE_MB * 1024 * 1024,
      });
      
      if (error && !error.message.includes('already exists')) {
        throw error;
      }
    }
  } catch (error) {
    console.error('Error ensuring product images bucket:', error);
    // Não lança erro, apenas loga - o bucket pode já existir
  }
}

/**
 * Faz upload de uma imagem para Supabase Storage
 * Retorna a URL pública da imagem
 */
export async function uploadProductImage(file: File): Promise<string> {
  // Validar arquivo
  if (!isValidImageType(file)) {
    throw new Error('invalid_image_type');
  }
  
  if (!isValidImageSize(file, MAX_IMAGE_SIZE_MB)) {
    throw new Error('image_too_large');
  }
  
  const supabase = getSupabaseClient();
  
  // Gerar nome único para o arquivo
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  const ext = file.name.split('.').pop() || 'jpg';
  const fileName = `${timestamp}-${random}.${ext}`;
  
  try {
    // Fazer upload
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });
    
    if (error) {
      console.error('Upload error:', error);
      throw new Error('image_upload_failed');
    }
    
    if (!data) {
      throw new Error('image_upload_failed');
    }
    
    // Construir URL pública
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);
    
    return publicUrl;
  } catch (error: any) {
    console.error('Upload error:', error);
    throw new Error('image_upload_failed');
  }
}

/**
 * Delete uma imagem do Supabase Storage pela URL pública
 */
export async function deleteProductImage(imageUrl: string) {
  try {
    // Extrair caminho do arquivo da URL
    const urlParts = imageUrl.split(`${BUCKET_NAME}/`);
    if (!urlParts[1]) return;
    
    const filePath = decodeURIComponent(urlParts[1]);
    
    const supabase = getSupabaseClient();
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);
    
    if (error) {
      console.error('Delete error:', error);
    }
  } catch (error) {
    console.error('Error deleting image:', error);
  }
}

/**
 * Faz upload de múltiplas imagens
 * Retorna array de URLs públicas
 */
export async function uploadProductImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  
  for (const file of files) {
    try {
      const url = await uploadProductImage(file);
      urls.push(url);
    } catch (error) {
      console.error(`Failed to upload ${file.name}:`, error);
      // Continua com próximas imagens mesmo se uma falhar
    }
  }
  
  return urls;
}
