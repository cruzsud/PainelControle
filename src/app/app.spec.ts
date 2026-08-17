import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('Dashboard de estoque', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('renderiza o resumo, os gráficos e cinco produtos na primeira página', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('Controle de estoque');
    expect(page.querySelector('.metric-strip')?.textContent).toContain('18');
    expect(page.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(page.querySelector('.bar-chart')?.textContent).toContain('Embalagem');
    expect(page.querySelector('.status-legend')?.textContent).toContain('Estoque baixo');
  });

  it('busca por SKU sem diferenciar caixa e reinicia a paginação', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('[aria-label="Próxima página"]')!.click();
    fixture.detectChanges();
    expect(page.querySelector('.page-controls')?.textContent).toContain('Página 2');

    const search = page.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = 'ele-340';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelector('.page-controls')?.textContent).toContain('Página 1');
    expect(page.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(page.querySelector('tbody')?.textContent).toContain('Coletor de dados portátil');
  });

  it('mostra o estado vazio e permite limpar uma busca sem resultados', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const search = page.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = 'produto que não existe';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelector('.empty-state')?.textContent).toContain('Nenhum produto encontrado');
    page.querySelector<HTMLButtonElement>('.empty-state button')!.click();
    fixture.detectChanges();
    expect(page.querySelectorAll('tbody tr')).toHaveLength(5);
  });

  it('valida campos obrigatórios no cadastro', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('.page-header .primary-button')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLFormElement>('.product-drawer form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(page.querySelector('.product-drawer')?.textContent).toContain('Informe um nome');
    expect(page.querySelector('.product-drawer')?.textContent).toContain('Informe um SKU');
    expect(page.querySelector('.product-drawer')?.textContent).toContain('Selecione uma categoria');
  });

  it('impede o cadastro de um SKU já existente', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('.page-header .primary-button')!.click();
    fixture.detectChanges();
    const setInput = (selector: string, value: string): void => {
      const input = page.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    setInput('#product-name', 'Produto repetido');
    setInput('#product-sku', 'arm-030');
    const categorySelect = page.querySelectorAll<HTMLElement>('.product-drawer app-select')[0];
    categorySelect.querySelector<HTMLButtonElement>('.select-trigger')!.click();
    fixture.detectChanges();
    Array.from(categorySelect.querySelectorAll<HTMLButtonElement>('.select-menu button'))
      .find((button) => button.textContent?.includes('Armazenagem'))!
      .click();
    fixture.detectChanges();
    page.querySelector<HTMLFormElement>('.product-drawer form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(page.querySelector('.product-drawer')?.textContent).toContain('Este SKU já está em uso');
    expect(page.querySelector('.product-drawer')).toBeTruthy();
  });
});
