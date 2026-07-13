import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { uploadProductImage } from '@/lib/storage';

export async function POST(request: NextRequest) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'Nenhum arquivo enviado' },
        { status: 400 }
      );
    }

    const imageUrl = await uploadProductImage(file);
    return NextResponse.json({ url: imageUrl }, { status: 200 });
  } catch (error: any) {
    console.error('Image upload error:', error);

    const errorMessages: Record<string, string> = {
      'invalid_image_type': 'Formato inválido. Use JPG, PNG ou WEBP.',
      'image_too_large': 'Imagem muito grande. Máximo 5MB.',
      'image_upload_failed': 'Erro ao fazer upload da imagem.',
    };

    const message = errorMessages[error.message] || 'Erro ao fazer upload da imagem.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
