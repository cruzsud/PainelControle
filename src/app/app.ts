import { Component, ElementRef, HostListener, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IconComponent } from './icon';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUS_LABELS,
  Product,
  ProductDraft,
  ProductStatus,
} from './product.model';
import { ProductStore } from './product.store';
import { SelectComponent, SelectOption } from './select';

interface CategoryStat {
  label: string;
  quantity: number;
  percent: number;
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, IconComponent, SelectComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly store = inject(ProductStore);
  private readonly formBuilder = inject(FormBuilder);
  private toastTimer?: ReturnType<typeof setTimeout>;

  @ViewChild('nameInput') private nameInput?: ElementRef<HTMLInputElement>;

  protected readonly products = this.store.products;
  protected readonly search = signal('');
  protected readonly categoryFilter = signal('');
  protected readonly statusFilter = signal('');
  protected readonly pageSize = signal(5);
  protected readonly currentPage = signal(1);
  protected readonly drawerOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly pendingDelete = signal<Product | null>(null);
  protected readonly skuDuplicate = signal(false);
  protected readonly toast = signal<string | null>(null);

  protected readonly categoryOptions: readonly SelectOption[] = [
    { value: '', label: 'Todas as categorias' },
    ...PRODUCT_CATEGORIES.map((category) => ({ value: category, label: category })),
  ];
  protected readonly formCategoryOptions: readonly SelectOption[] = PRODUCT_CATEGORIES.map((category) => ({
    value: category,
    label: category,
  }));
  protected readonly statusOptions: readonly SelectOption[] = [
    { value: '', label: 'Todos os status' },
    { value: 'in_stock', label: 'Em estoque' },
    { value: 'low_stock', label: 'Estoque baixo' },
    { value: 'out_of_stock', label: 'Esgotado' },
  ];
  protected readonly formStatusOptions = this.statusOptions.slice(1);
  protected readonly pageSizeOptions: readonly SelectOption[] = [
    { value: '5', label: '5 por página' },
    { value: '10', label: '10 por página' },
    { value: '20', label: '20 por página' },
  ];

  protected readonly productForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    sku: ['', [Validators.required, Validators.maxLength(24)]],
    category: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    quantity: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    status: ['in_stock' as ProductStatus, Validators.required],
  });

  protected readonly summary = computed(() => {
    const products = this.products();
    return {
      products: products.length,
      units: products.reduce((sum, product) => sum + product.quantity, 0),
      value: products.reduce((sum, product) => sum + product.price * product.quantity, 0),
      critical: products.filter((product) => product.status !== 'in_stock').length,
    };
  });

  protected readonly statusCounts = computed(() => {
    const products = this.products();
    return {
      in_stock: products.filter((product) => product.status === 'in_stock').length,
      low_stock: products.filter((product) => product.status === 'low_stock').length,
      out_of_stock: products.filter((product) => product.status === 'out_of_stock').length,
    } satisfies Record<ProductStatus, number>;
  });

  protected readonly categoryStats = computed<CategoryStat[]>(() => {
    const quantities = PRODUCT_CATEGORIES.map((category) => ({
      label: category,
      quantity: this.products()
        .filter((product) => product.category === category)
        .reduce((sum, product) => sum + product.quantity, 0),
    })).sort((a, b) => b.quantity - a.quantity);
    const maximum = Math.max(...quantities.map((item) => item.quantity), 1);
    return quantities.map((item) => ({ ...item, percent: (item.quantity / maximum) * 100 }));
  });

  protected readonly filteredProducts = computed(() => {
    const term = this.normalizeSearch(this.search());
    return this.products().filter((product) => {
      const matchesTerm =
        !term ||
        this.normalizeSearch(product.name).includes(term) ||
        this.normalizeSearch(product.sku).includes(term);
      const matchesCategory = !this.categoryFilter() || product.category === this.categoryFilter();
      const matchesStatus = !this.statusFilter() || product.status === this.statusFilter();
      return matchesTerm && matchesCategory && matchesStatus;
    });
  });

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize())),
  );
  protected readonly pagedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredProducts().slice(start, start + this.pageSize());
  });
  protected readonly visibleStart = computed(() =>
    this.filteredProducts().length ? (this.currentPage() - 1) * this.pageSize() + 1 : 0,
  );
  protected readonly visibleEnd = computed(() =>
    Math.min(this.currentPage() * this.pageSize(), this.filteredProducts().length),
  );
  protected readonly donutBackground = computed(() => {
    const healthy = this.statusPercent('in_stock');
    const low = this.statusPercent('low_stock');
    return `conic-gradient(var(--stock-healthy) 0 ${healthy}%, var(--stock-low) ${healthy}% ${healthy + low}%, var(--stock-empty) ${healthy + low}% 100%)`;
  });

  constructor() {
    effect(() => {
      const lastPage = this.pageCount();
      if (this.currentPage() > lastPage) this.currentPage.set(lastPage);
    });
  }

  protected statusPercent(status: ProductStatus): number {
    return (this.statusCounts()[status] / (this.products().length || 1)) * 100;
  }

  protected updateSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
    this.currentPage.set(1);
  }

  protected setCategory(value: string): void {
    this.categoryFilter.set(value);
    this.currentPage.set(1);
  }

  protected setStatus(value: string): void {
    this.statusFilter.set(value);
    this.currentPage.set(1);
  }

  protected setPageSize(value: string): void {
    this.pageSize.set(Number(value));
    this.currentPage.set(1);
  }

  protected clearFilters(): void {
    this.search.set('');
    this.categoryFilter.set('');
    this.statusFilter.set('');
    this.currentPage.set(1);
  }

  protected hasActiveFilters(): boolean {
    return Boolean(this.search() || this.categoryFilter() || this.statusFilter());
  }

  protected previousPage(): void {
    this.currentPage.update((page) => Math.max(1, page - 1));
  }

  protected nextPage(): void {
    this.currentPage.update((page) => Math.min(this.pageCount(), page + 1));
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.skuDuplicate.set(false);
    this.productForm.reset({ name: '', sku: '', category: '', price: 0, quantity: 0, status: 'in_stock' });
    this.drawerOpen.set(true);
    this.focusNameInput();
  }

  protected openEdit(product: Product): void {
    this.editingId.set(product.id);
    this.skuDuplicate.set(false);
    this.productForm.reset({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: product.price,
      quantity: product.quantity,
      status: product.status,
    });
    this.drawerOpen.set(true);
    this.focusNameInput();
  }

  protected closeDrawer(): void {
    this.drawerOpen.set(false);
    this.skuDuplicate.set(false);
  }

  protected setFormCategory(value: string): void {
    this.productForm.controls.category.setValue(value);
    this.productForm.controls.category.markAsTouched();
  }

  protected setFormStatus(value: string): void {
    this.productForm.controls.status.setValue(value as ProductStatus);
    this.productForm.controls.status.markAsTouched();
  }

  protected normalizeSkuInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const normalized = input.value.toLocaleUpperCase('pt-BR');
    this.productForm.controls.sku.setValue(normalized, { emitEvent: false });
    input.value = normalized;
    this.skuDuplicate.set(false);
  }

  protected saveProduct(): void {
    this.productForm.markAllAsTouched();
    const editingId = this.editingId();
    const raw = this.productForm.getRawValue();
    if (this.store.skuExists(raw.sku, editingId ?? undefined)) {
      this.skuDuplicate.set(true);
      return;
    }
    if (this.productForm.invalid) return;
    const draft: ProductDraft = raw;
    if (editingId) {
      this.store.update(editingId, draft);
      this.showToast('Produto atualizado com sucesso.');
    } else {
      this.store.create(draft);
      this.currentPage.set(1);
      this.showToast('Produto criado com sucesso.');
    }
    this.closeDrawer();
  }

  protected requestDelete(product: Product): void {
    this.pendingDelete.set(product);
  }

  protected cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  protected confirmDelete(): void {
    const product = this.pendingDelete();
    if (!product) return;
    this.store.delete(product.id);
    this.pendingDelete.set(null);
    this.showToast('Produto excluído do estoque.');
  }

  protected statusLabel(status: ProductStatus): string {
    return PRODUCT_STATUS_LABELS[status];
  }

  protected formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }

  @HostListener('document:keydown.escape')
  protected closeOverlays(): void {
    if (this.pendingDelete()) this.cancelDelete();
    else if (this.drawerOpen()) this.closeDrawer();
  }

  private focusNameInput(): void {
    setTimeout(() => this.nameInput?.nativeElement.focus());
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(null), 3200);
  }

  private normalizeSearch(value: string): string {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
  }
}

