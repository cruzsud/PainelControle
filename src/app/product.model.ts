export type ProductStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  quantity: number;
  status: ProductStatus;
}

export type ProductDraft = Omit<Product, 'id'>;

export const PRODUCT_CATEGORIES = [
  'Armazenagem',
  'Eletrônicos',
  'Embalagem',
  'Escritório',
  'Segurança',
] as const;

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  in_stock: 'Em estoque',
  low_stock: 'Estoque baixo',
  out_of_stock: 'Esgotado',
};

