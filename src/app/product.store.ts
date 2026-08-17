import { Injectable, computed, signal } from '@angular/core';
import { Product, ProductDraft } from './product.model';

export const INITIAL_PRODUCTS: Product[] = [
  { id: 'p-001', name: 'Caixa organizadora 30 L', sku: 'ARM-030', category: 'Armazenagem', price: 68.9, quantity: 48, status: 'in_stock' },
  { id: 'p-002', name: 'Estante modular de aço', sku: 'ARM-120', category: 'Armazenagem', price: 489, quantity: 9, status: 'low_stock' },
  { id: 'p-003', name: 'Gaveteiro técnico 24 nichos', sku: 'ARM-024', category: 'Armazenagem', price: 219.5, quantity: 16, status: 'in_stock' },
  { id: 'p-004', name: 'Leitor de código de barras', sku: 'ELE-101', category: 'Eletrônicos', price: 329.9, quantity: 12, status: 'in_stock' },
  { id: 'p-005', name: 'Impressora térmica', sku: 'ELE-205', category: 'Eletrônicos', price: 799, quantity: 4, status: 'low_stock' },
  { id: 'p-006', name: 'Coletor de dados portátil', sku: 'ELE-340', category: 'Eletrônicos', price: 1890, quantity: 0, status: 'out_of_stock' },
  { id: 'p-007', name: 'Rolo de etiqueta 100×50', sku: 'EMB-150', category: 'Embalagem', price: 34.8, quantity: 126, status: 'in_stock' },
  { id: 'p-008', name: 'Filme stretch 500 mm', sku: 'EMB-500', category: 'Embalagem', price: 52.4, quantity: 72, status: 'in_stock' },
  { id: 'p-009', name: 'Fita adesiva reforçada', sku: 'EMB-048', category: 'Embalagem', price: 14.9, quantity: 8, status: 'low_stock' },
  { id: 'p-010', name: 'Envelope de segurança A4', sku: 'EMB-214', category: 'Embalagem', price: 1.85, quantity: 0, status: 'out_of_stock' },
  { id: 'p-011', name: 'Papel sulfite A4 500 folhas', sku: 'ESC-500', category: 'Escritório', price: 31.9, quantity: 64, status: 'in_stock' },
  { id: 'p-012', name: 'Caneta marcadora permanente', sku: 'ESC-090', category: 'Escritório', price: 8.7, quantity: 37, status: 'in_stock' },
  { id: 'p-013', name: 'Prancheta industrial', sku: 'ESC-310', category: 'Escritório', price: 27.5, quantity: 6, status: 'low_stock' },
  { id: 'p-014', name: 'Capacete de segurança', sku: 'SEG-110', category: 'Segurança', price: 46.9, quantity: 22, status: 'in_stock' },
  { id: 'p-015', name: 'Luva anticorte nível 5', sku: 'SEG-505', category: 'Segurança', price: 39.9, quantity: 7, status: 'low_stock' },
  { id: 'p-016', name: 'Óculos de proteção incolor', sku: 'SEG-210', category: 'Segurança', price: 18.5, quantity: 41, status: 'in_stock' },
  { id: 'p-017', name: 'Colete refletivo laranja', sku: 'SEG-310', category: 'Segurança', price: 32.9, quantity: 0, status: 'out_of_stock' },
  { id: 'p-018', name: 'Protetor auricular tipo plug', sku: 'SEG-015', category: 'Segurança', price: 6.4, quantity: 95, status: 'in_stock' },
];

@Injectable({ providedIn: 'root' })
export class ProductStore {
  private readonly state = signal<Product[]>(INITIAL_PRODUCTS.map((product) => ({ ...product })));
  private sequence = INITIAL_PRODUCTS.length + 1;

  readonly products = this.state.asReadonly();
  readonly count = computed(() => this.state().length);

  create(draft: ProductDraft): Product {
    this.assertUniqueSku(draft.sku);
    const product: Product = {
      ...this.normalizeDraft(draft),
      id: `p-${String(this.sequence++).padStart(3, '0')}`,
    };
    this.state.update((products) => [product, ...products]);
    return product;
  }

  update(id: string, draft: ProductDraft): boolean {
    if (!this.state().some((product) => product.id === id)) return false;
    this.assertUniqueSku(draft.sku, id);
    const normalized = this.normalizeDraft(draft);
    this.state.update((products) =>
      products.map((product) => (product.id === id ? { ...normalized, id } : product)),
    );
    return true;
  }

  delete(id: string): boolean {
    const previousLength = this.state().length;
    this.state.update((products) => products.filter((product) => product.id !== id));
    return this.state().length < previousLength;
  }

  skuExists(sku: string, excludeId?: string): boolean {
    const normalizedSku = sku.trim().toLocaleUpperCase('pt-BR');
    return this.state().some(
      (product) => product.id !== excludeId && product.sku.toLocaleUpperCase('pt-BR') === normalizedSku,
    );
  }

  private assertUniqueSku(sku: string, excludeId?: string): void {
    if (this.skuExists(sku, excludeId)) throw new Error('SKU_DUPLICATE');
  }

  private normalizeDraft(draft: ProductDraft): ProductDraft {
    return {
      ...draft,
      name: draft.name.trim(),
      sku: draft.sku.trim().toLocaleUpperCase('pt-BR'),
      category: draft.category.trim(),
    };
  }
}

