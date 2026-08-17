import { TestBed } from '@angular/core/testing';
import { ProductDraft } from './product.model';
import { INITIAL_PRODUCTS, ProductStore } from './product.store';

describe('ProductStore', () => {
  let store: ProductStore;
  const draft: ProductDraft = {
    name: '  Etiqueta de inventário  ',
    sku: '  emb-999  ',
    category: 'Embalagem',
    price: 12.5,
    quantity: 40,
    status: 'in_stock',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(ProductStore);
  });

  it('inicia uma nova sessão com os 18 produtos de demonstração', () => {
    expect(store.products()).toHaveLength(18);
    expect(store.products()).not.toBe(INITIAL_PRODUCTS);
  });

  it('cria e normaliza um produto', () => {
    const created = store.create(draft);
    expect(created.name).toBe('Etiqueta de inventário');
    expect(created.sku).toBe('EMB-999');
    expect(store.products()[0]).toEqual(created);
    expect(store.count()).toBe(19);
  });

  it('edita um produto preservando o identificador', () => {
    const original = store.products()[0];
    const updated = store.update(original.id, { ...draft, sku: original.sku, quantity: 3 });
    expect(updated).toBe(true);
    expect(store.products().find((product) => product.id === original.id)).toMatchObject({
      id: original.id,
      name: 'Etiqueta de inventário',
      quantity: 3,
    });
  });

  it('exclui somente o produto solicitado', () => {
    const id = store.products()[0].id;
    expect(store.delete(id)).toBe(true);
    expect(store.products()).toHaveLength(17);
    expect(store.products().some((product) => product.id === id)).toBe(false);
    expect(store.delete('inexistente')).toBe(false);
  });

  it('rejeita SKU duplicado sem diferenciar caixa ou espaços', () => {
    expect(() => store.create({ ...draft, sku: ' arm-030 ' })).toThrowError('SKU_DUPLICATE');
  });

  it('permite manter o SKU do próprio produto durante a edição', () => {
    const original = store.products()[0];
    expect(store.skuExists(original.sku, original.id)).toBe(false);
    expect(() => store.update(original.id, { ...draft, sku: original.sku })).not.toThrow();
  });
});

