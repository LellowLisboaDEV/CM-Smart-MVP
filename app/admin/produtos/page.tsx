'use client';

import { useEffect, useState } from 'react';
import {
  generateSlug,
  sanitizePriceInput,
  brazilianPriceToNumber,
  sanitizeStock,
  isValidPrice,
  isValidStock,
  isValidSlug,
  getValidationErrorMessage,
  formatBrazilianPriceInput,
} from '@/lib/product-utils';
import { isValidProductCategorySlug, VALID_PRODUCT_CATEGORIES } from '@/lib/categories';

interface Product {
  id: number;
  slug: string;
  name: string;
  category_id: number;
  price: number;
  description: string;
  images: string[];
  stock: number;
  active: boolean;
  featured: boolean;
  is_on_promotion?: boolean;
  promotion_price?: number | null;
  promotion_ends_at?: string | null;
  categories?: {
    id: number;
    name: string;
  } | null;
}

interface Category {
  id: number | null;
  name: string;
  slug: string;
}

const FALLBACK_CATEGORIES: Category[] = VALID_PRODUCT_CATEGORIES.map((category) => ({
  ...category,
  id: null,
}));

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getValidCategories(categories: Category[]) {
  return categories.filter((category): category is Category & { id: number } => {
    return (
      Number.isInteger(category.id) &&
      Number(category.id) > 0 &&
      isValidProductCategorySlug(category.slug)
    );
  });
}

function createEmptyFormData(categoryId = '') {
  return {
    name: '',
    slug: '',
    category_id: categoryId,
    price: '',
    description: '',
    images: [] as string[],
    stock: '',
    featured: false,
    active: true,
    is_on_promotion: false,
    promotion_price: '',
    promotion_duration: '24h',
    promotion_ends_at: '',
  };
}

function toDatetimeLocal(value?: string | null) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [categoryLoadError, setCategoryLoadError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [formData, setFormData] = useState(() => createEmptyFormData());
  const [previewImages, setPreviewImages] = useState<{ file: File; preview: string }[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchData();
  }, []);

  const getFirstValidCategoryId = () => {
    const firstCategory = getValidCategories(categories)[0];
    return firstCategory ? String(firstCategory.id) : '';
  };

  const resetForm = () => {
    setFormData(createEmptyFormData(getFirstValidCategoryId()));
    setPreviewImages([]);
    setFormErrors({});
    setEditingProductId(null);
  };

  const handleEditProduct = (product: Product) => {
    const categoryId = product.category_id ?? product.categories?.id;

    setFormData({
      name: product.name || '',
      slug: product.slug || '',
      category_id: categoryId ? String(categoryId) : '',
      price: formatBrazilianPriceInput(Number(product.price)),
      description: product.description || '',
      images: Array.isArray(product.images) ? product.images : [],
      stock: String(product.stock ?? 0),
      featured: product.featured === true,
      active: product.active === true,
      is_on_promotion: product.is_on_promotion === true,
      promotion_price:
        product.promotion_price !== undefined && product.promotion_price !== null
          ? formatBrazilianPriceInput(Number(product.promotion_price))
          : '',
      promotion_duration: product.promotion_ends_at ? 'custom' : '24h',
      promotion_ends_at: toDatetimeLocal(product.promotion_ends_at),
    });
    setPreviewImages([]);
    setFormErrors({});
    setError('');
    setSuccessMessage('');
    setEditingProductId(product.id);
    setShowForm(true);
  };

  const removeExistingImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, imageIndex) => imageIndex !== index),
    }));
  };

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/admin/categories'),
      ]);

      if (!productsRes.ok) throw new Error('Erro ao carregar produtos');
      const productsData = await productsRes.json();
      setProducts(Array.isArray(productsData) ? productsData : []);

      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json().catch(() => null);
        const loadedCategories = Array.isArray(categoriesData?.categories)
          ? categoriesData.categories
          : [];
        const validLoadedCategories = getValidCategories(loadedCategories);

        if (validLoadedCategories.length > 0) {
          setCategories(validLoadedCategories);
          setCategoryLoadError('');
          setFormData((prev) => ({
            ...prev,
            category_id: validLoadedCategories.some((category) => String(category.id) === prev.category_id)
              ? prev.category_id
              : String(validLoadedCategories[0].id),
          }));
        } else {
          setCategories(FALLBACK_CATEGORIES);
          setCategoryLoadError('Nenhuma categoria valida foi encontrada no banco. Verifique o cadastro de categorias antes de criar produtos.');
          setFormData((prev) => ({ ...prev, category_id: '' }));
        }
      } else {
        setCategories(FALLBACK_CATEGORIES);
        setCategoryLoadError('Nao foi possivel carregar categorias. Tente novamente antes de criar produtos.');
        setFormData((prev) => ({ ...prev, category_id: '' }));
      }
    } catch (err: any) {
      console.error('Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name,
      slug: generateSlug(name),
    }));
    if (formErrors.name) {
      setFormErrors((prev) => ({ ...prev, name: '' }));
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const slug = e.target.value.toLowerCase();
    setFormData((prev) => ({ ...prev, slug }));
    if (formErrors.slug) {
      setFormErrors((prev) => ({ ...prev, slug: '' }));
    }
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = sanitizePriceInput(e.target.value);
    setFormData((prev) => ({ ...prev, price: value }));
    if (formErrors.price) {
      setFormErrors((prev) => ({ ...prev, price: '' }));
    }
  };

  const handleStockChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const stock = String(sanitizeStock(e.target.value));
    setFormData((prev) => ({ ...prev, stock }));
    if (formErrors.stock) {
      setFormErrors((prev) => ({ ...prev, stock: '' }));
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles: File[] = [];

    for (const file of files) {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
        setError('Formato de imagem inválido. Use JPG, PNG ou WEBP.');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} é muito grande (máximo 5MB).`);
        continue;
      }
      validFiles.push(file);
    }

    for (const file of validFiles) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const preview = event.target?.result;
        if (typeof preview === 'string') {
          setPreviewImages((prev) => [
            ...prev,
            { file, preview },
          ]);
        }
      };
      reader.readAsDataURL(file);
    }

    e.target.value = '';
  };

  const removePreviewImage = (index: number) => {
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (files: File[]): Promise<string[]> => {
    const urls: string[] = [];
    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/admin/products/upload', {
          method: 'POST',
          body: formData,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Erro ao fazer upload');
        }

        const data = await res.json();
        urls.push(data.url);
      } catch (err: any) {
        console.error(`Failed to upload ${file.name}:`, err);
        throw err;
      }
    }
    return urls;
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    const priceValue = brazilianPriceToNumber(formData.price);
    const validCategories = getValidCategories(categories);

    if (!formData.name.trim()) {
      errors.name = 'Nome do produto é obrigatório';
    }

    if (!formData.slug.trim()) {
      errors.slug = 'Slug é obrigatório';
    } else if (!isValidSlug(formData.slug)) {
      errors.slug = 'Slug contém caracteres inválidos';
    }

    if (!formData.description.trim()) {
      errors.description = 'Descrição é obrigatória';
    }

    if (!isValidPrice(priceValue)) {
      errors.price = 'Preço deve ser maior que zero';
    }

    const stock = parseInt(formData.stock, 10);
    if (!isValidStock(stock)) {
      errors.stock = 'Estoque inválido';
    }

    if (!formData.category_id || !validCategories.some((category) => String(category.id) === formData.category_id)) {
      errors.category_id = 'Selecione uma categoria válida';
    }

    if (formData.is_on_promotion) {
      if (formData.promotion_price.trim()) {
        const promotionPriceValue = brazilianPriceToNumber(formData.promotion_price);
        if (!isValidPrice(promotionPriceValue)) {
          errors.promotion_price = 'Preço promocional inválido';
        } else if (promotionPriceValue >= priceValue) {
          errors.promotion_price = 'O preço promocional deve ser menor que o preço normal';
        }
      }

      if (formData.promotion_duration === 'custom') {
        const customDate = new Date(formData.promotion_ends_at);
        if (Number.isNaN(customDate.getTime()) || customDate <= new Date()) {
          errors.promotion_ends_at = 'Escolha uma data futura para a promoção';
        }
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const getPromotionEndDate = (duration: string) => {
    const now = new Date();
    if (duration === '24h') {
      return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    }
    if (duration === '48h') {
      return new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString();
    }
    if (duration === '7d') {
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    }
    return null;
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      setError('Verifique os erros no formulário');
      setSuccessMessage('');
      return;
    }

    setUploading(true);
    setError('');
    setSuccessMessage('');

    try {
      let imageUrls = formData.images;
      if (previewImages.length > 0) {
        const uploadedImages = await uploadImages(previewImages.map((p) => p.file));
        imageUrls = [...imageUrls, ...uploadedImages];
      }

      const priceValue = brazilianPriceToNumber(formData.price);
      const stock = parseInt(formData.stock, 10);
      const promotionPriceValue = formData.promotion_price.trim()
        ? brazilianPriceToNumber(formData.promotion_price)
        : null;

      let promotionEndsAt: string | null = null;
      if (formData.is_on_promotion) {
        if (formData.promotion_duration === 'custom') {
          const customDate = new Date(formData.promotion_ends_at);
          promotionEndsAt = customDate.toISOString();
        } else {
          promotionEndsAt = getPromotionEndDate(formData.promotion_duration);
        }
      }

      const isEditing = editingProductId !== null;
      const res = await fetch(isEditing ? `/api/admin/products/${editingProductId}` : '/api/admin/products', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          slug: formData.slug.toLowerCase(),
          category_id: parseInt(formData.category_id, 10),
          price: priceValue,
          description: formData.description.trim(),
          images: imageUrls,
          stock,
          featured: formData.featured,
          active: formData.active,
          is_on_promotion: formData.is_on_promotion,
          promotion_price: promotionPriceValue,
          promotion_ends_at: promotionEndsAt,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          getValidationErrorMessage(data.error) || data.message || 'Erro ao salvar produto'
        );
      }

      resetForm();
      setShowForm(false);

      await fetchData();
      setError('');
      setSuccessMessage(isEditing ? 'Produto atualizado com sucesso.' : 'Produto criado com sucesso.');
    } catch (err: any) {
      console.error('Save product error:', err);
      setError(err.message || 'Erro ao salvar produto');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleActive = async (id: number, active: boolean) => {
    try {
      setError('');
      setSuccessMessage('');

      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !active }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || 'Erro ao atualizar produto');

      await fetchData();
      setSuccessMessage(!active ? 'Produto ativado com sucesso.' : 'Produto inativado com sucesso.');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (product.active) {
      setError('Inative o produto antes de excluir.');
      setSuccessMessage('');
      return;
    }

    const confirmed = window.confirm(`Excluir definitivamente o produto "${product.name}"?`);
    if (!confirmed) return;

    try {
      setError('');
      setSuccessMessage('');
      setUploading(true);

      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || 'Erro ao excluir produto');
      }

      if (editingProductId === product.id) {
        resetForm();
        setShowForm(false);
      }

      await fetchData();
      setSuccessMessage('Produto inativo excluido com sucesso.');
    } catch (err: any) {
      setError(err.message || 'Erro ao excluir produto');
    } finally {
      setUploading(false);
    }
  };

  const validCategories = getValidCategories(categories);
  const canSaveProduct = validCategories.length > 0 && !uploading;

  if (loading) {
    return <div className="p-6 text-center text-text-secondary">Carregando...</div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-space-grotesk text-3xl font-700 text-text-primary">Produtos</h1>
          <p className="mt-2 font-inter text-text-secondary">Gerenciar catálogo de produtos</p>
        </div>
        <button
          onClick={() => {
            if (showForm) {
              resetForm();
              setShowForm(false);
              setFormErrors({});
              setError('');
              setSuccessMessage('');
              return;
            }

            resetForm();
            setShowForm(true);
            setError('');
            setSuccessMessage('');
          }}
          className="rounded-lg bg-accent-red px-4 py-2.5 font-inter font-600 text-text-primary transition hover:bg-accent-red/90 disabled:opacity-50"
          disabled={uploading}
        >
          {showForm ? 'Cancelar' : 'Novo Produto'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-accent-red/10 px-4 py-3 font-inter text-sm text-accent-red">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg bg-green-500/10 px-4 py-3 font-inter text-sm text-green-400">
          {successMessage}
        </div>
      )}

      {categoryLoadError && (
        <div className="rounded-lg bg-accent-red/10 px-4 py-3 font-inter text-sm text-accent-red">
          {categoryLoadError}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSaveProduct} className="space-y-6 rounded-lg border border-border-dark bg-bg-card p-6">
          <div className="space-y-4">
            <h2 className="font-space-grotesk text-lg font-600 text-text-primary">
              {editingProductId ? 'Editar Produto' : 'Informações do Produto'}
            </h2>

            <div>
              <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Nome do Produto *</label>
              <input
                type="text"
                value={formData.name}
                onChange={handleNameChange}
                placeholder="Ex: Apple iPhone 14 Pro 256GB"
                className={`w-full rounded-lg border ${formErrors.name ? 'border-accent-red' : 'border-border-dark'} bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none`}
              />
              {formErrors.name && <p className="mt-1 text-xs text-accent-red">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Slug *</label>
              <input
                type="text"
                value={formData.slug}
                onChange={handleSlugChange}
                placeholder="Ex: apple-iphone-14-pro-256gb"
                className={`w-full rounded-lg border ${formErrors.slug ? 'border-accent-red' : 'border-border-dark'} bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none font-jetbrains-mono text-sm`}
              />
              {formErrors.slug && <p className="mt-1 text-xs text-accent-red">{formErrors.slug}</p>}
              <p className="mt-1 text-xs text-text-tertiary">Gerado automaticamente a partir do nome</p>
            </div>

            <div>
              <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Categoria *</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData((prev) => ({ ...prev, category_id: e.target.value }))}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 font-inter text-text-primary focus:border-accent-red focus:outline-none"
              >
                <option value="">Selecione uma categoria</option>
                {categories.filter((cat) => isValidProductCategorySlug(cat.slug)).map((cat) => {
                  const isValidCategory =
                    Number.isInteger(cat.id) &&
                    Number(cat.id) > 0 &&
                    isValidProductCategorySlug(cat.slug);
                  return (
                    <option
                      key={cat.id || cat.slug}
                      value={isValidCategory ? String(cat.id) : `fallback-${cat.slug}`}
                      disabled={!isValidCategory}
                    >
                      {cat.name}
                    </option>
                  );
                })}
              </select>
              {formErrors.category_id && <p className="mt-1 text-xs text-accent-red">{formErrors.category_id}</p>}
              {validCategories.length === 0 && (
                <p className="mt-1 text-xs text-accent-red">
                  Cadastre ou carregue categorias validas antes de criar produtos.
                </p>
              )}
            </div>

            <div>
              <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Descrição *</label>
              <textarea
                value={formData.description}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, description: e.target.value }));
                  if (formErrors.description) {
                    setFormErrors((prev) => ({ ...prev, description: '' }));
                  }
                }}
                placeholder="Descreva o produto em detalhes..."
                className={`w-full rounded-lg border ${formErrors.description ? 'border-accent-red' : 'border-border-dark'} bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none`}
                rows={4}
              />
              {formErrors.description && <p className="mt-1 text-xs text-accent-red">{formErrors.description}</p>}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-space-grotesk text-lg font-600 text-text-primary">Preço e Estoque</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Preço (Padrão BR) *</label>
                <input
                  type="text"
                  value={formData.price}
                  onChange={handlePriceChange}
                  placeholder="Ex: 1.999,90"
                  className={`w-full rounded-lg border ${formErrors.price ? 'border-accent-red' : 'border-border-dark'} bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none`}
                />
                {formErrors.price && <p className="mt-1 text-xs text-accent-red">{formErrors.price}</p>}
                <p className="mt-1 text-xs text-text-tertiary">Aceita 1.999,90 ou 1999.90</p>
              </div>

              <div>
                <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Estoque (Unidades) *</label>
                <input
                  type="text"
                  value={formData.stock}
                  onChange={handleStockChange}
                  placeholder="Ex: 25"
                  className={`w-full rounded-lg border ${formErrors.stock ? 'border-accent-red' : 'border-border-dark'} bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none`}
                />
                {formErrors.stock && <p className="mt-1 text-xs text-accent-red">{formErrors.stock}</p>}
                <p className="mt-1 text-xs text-text-tertiary">Apenas número inteiro</p>
              </div>
            </div>

            <label className="flex items-center gap-2 font-inter text-text-primary">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData((prev) => ({ ...prev, featured: e.target.checked }))}
                className="h-4 w-4 rounded border-border-dark bg-bg-dark"
              />
              <span className="text-sm">Destaque na página inicial</span>
            </label>

            <label className="flex items-center gap-2 font-inter text-text-primary">
              <input
                type="checkbox"
                checked={formData.active}
                onChange={(e) => setFormData((prev) => ({ ...prev, active: e.target.checked }))}
                className="h-4 w-4 rounded border-border-dark bg-bg-dark"
              />
              <span className="text-sm">Produto ativo na loja</span>
            </label>
          </div>

          <div className="space-y-4">
            <h2 className="font-space-grotesk text-lg font-600 text-text-primary">Promoção</h2>

            <label className="flex items-center gap-2 font-inter text-text-primary">
              <input
                type="checkbox"
                checked={formData.is_on_promotion}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    is_on_promotion: e.target.checked,
                    promotion_duration: e.target.checked ? prev.promotion_duration : '24h',
                    promotion_price: e.target.checked ? prev.promotion_price : '',
                    promotion_ends_at: e.target.checked ? prev.promotion_ends_at : '',
                  }))
                }
                className="h-4 w-4 rounded border-border-dark bg-bg-dark"
              />
              <span className="text-sm">Produto em promoção</span>
            </label>

            <div className="space-y-4 rounded-2xl border border-border-dark bg-bg-dark p-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Duração da promoção</label>
                  <select
                    disabled={!formData.is_on_promotion}
                    value={formData.promotion_duration}
                    onChange={(e) => setFormData((prev) => ({ ...prev, promotion_duration: e.target.value }))}
                    className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 font-inter text-text-primary focus:border-accent-red focus:outline-none"
                  >
                    <option value="24h">24 horas</option>
                    <option value="48h">48 horas</option>
                    <option value="7d">7 dias</option>
                    <option value="custom">Personalizado</option>
                  </select>
                </div>

                <div>
                  <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Preço promocional</label>
                  <input
                    type="text"
                    disabled={!formData.is_on_promotion}
                    value={formData.promotion_price}
                    onChange={(e) => setFormData((prev) => ({ ...prev, promotion_price: sanitizePriceInput(e.target.value) }))}
                    placeholder="Ex: 1.699,90"
                    className={`w-full rounded-lg border ${formErrors.promotion_price ? 'border-accent-red' : 'border-border-dark'} bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none`}
                  />
                  {formErrors.promotion_price && <p className="mt-1 text-xs text-accent-red">{formErrors.promotion_price}</p>}
                </div>
              </div>

              {formData.is_on_promotion && formData.promotion_duration === 'custom' && (
                <div>
                  <label className="block font-inter text-sm font-medium text-text-secondary mb-2">Expiração da promoção</label>
                  <input
                    type="datetime-local"
                    value={formData.promotion_ends_at}
                    onChange={(e) => setFormData((prev) => ({ ...prev, promotion_ends_at: e.target.value }))}
                    className={`w-full rounded-lg border ${formErrors.promotion_ends_at ? 'border-accent-red' : 'border-border-dark'} bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none`}
                  />
                  {formErrors.promotion_ends_at && <p className="mt-1 text-xs text-accent-red">{formErrors.promotion_ends_at}</p>}
                </div>
              )}

              {!formData.is_on_promotion && (
                <p className="text-sm text-text-secondary">Marque a promoção para ativar os campos de duração e preço promocional.</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-space-grotesk text-lg font-600 text-text-primary">Imagens do Produto</h2>

            <div className="rounded-lg border-2 border-dashed border-border-dark p-6 text-center">
              <input
                type="file"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleImageSelect}
                disabled={uploading}
                className="hidden"
                id="image-input"
              />
              <label htmlFor="image-input" className={`cursor-pointer font-inter text-sm ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <p className="font-600 text-text-primary">Clique para adicionar imagens</p>
                <p className="mt-1 text-xs text-text-tertiary">JPG, PNG ou WEBP até 5MB cada</p>
              </label>
            </div>

            {formData.images.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {formData.images.map((image, index) => (
                  <div key={`${image}-${index}`} className="relative overflow-hidden rounded-lg border border-border-dark">
                    <img src={image} alt={`Imagem ${index + 1}`} className="h-24 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      disabled={uploading}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition hover:opacity-100 disabled:opacity-50"
                    >
                      <span className="text-sm font-600 text-white">Remover</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {previewImages.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {previewImages.map((item, index) => (
                  <div key={index} className="relative rounded-lg border border-border-dark overflow-hidden">
                    <img src={item.preview} alt={`Preview ${index}`} className="h-24 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePreviewImage(index)}
                      disabled={uploading}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition rounded-lg"
                    >
                      <span className="text-white text-sm font-600">× Remover</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSaveProduct}
            className="w-full rounded-lg bg-accent-red px-4 py-2.5 font-space-grotesk font-600 text-text-primary transition hover:bg-accent-red/90 disabled:opacity-50"
          >
            {uploading
              ? 'Salvando produto...'
              : editingProductId
                ? 'Salvar Alterações'
                : 'Criar Produto'}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {products.length === 0 ? (
          <div className="text-center py-8 text-text-secondary">Nenhum produto criado ainda</div>
        ) : (
          products.map((product) => (
            <div key={product.id} className="flex items-center justify-between rounded-lg border border-border-dark bg-bg-card p-4">
              <div className="flex-1">
                <p className="font-inter font-600 text-text-primary">{product.name}</p>
                <p className="font-jetbrains-mono text-sm text-text-secondary">R$ {formatCurrency(product.price)} • Estoque: {product.stock}</p>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  onClick={() => handleEditProduct(product)}
                  disabled={uploading}
                  className="rounded bg-bg-dark px-3 py-1.5 font-inter text-sm font-600 text-text-secondary transition hover:text-text-primary disabled:opacity-50"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleToggleActive(product.id, product.active)}
                  disabled={uploading}
                  className={`rounded px-3 py-1.5 font-inter text-sm font-600 transition ${product.active ? 'bg-accent-red/10 text-accent-red hover:bg-accent-red/20' : 'bg-text-tertiary/10 text-text-tertiary hover:bg-text-tertiary/20'} disabled:opacity-50`}
                >
                  {product.active ? 'Ativo' : 'Inativo'}
                </button>
                {!product.active && (
                  <button
                    onClick={() => handleDeleteProduct(product)}
                    disabled={uploading}
                    className="rounded bg-accent-red px-3 py-1.5 font-inter text-sm font-600 text-text-primary transition hover:bg-accent-red/90 disabled:opacity-50"
                  >
                    Excluir
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

