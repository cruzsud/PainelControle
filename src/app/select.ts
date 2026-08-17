import { Component, ElementRef, HostListener, input, output, signal } from '@angular/core';
import { IconComponent } from './icon';

export interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-select',
  imports: [IconComponent],
  template: `
    <button
      type="button"
      class="select-trigger"
      [class.placeholder]="!value()"
      [attr.aria-expanded]="open()"
      aria-haspopup="listbox"
      [attr.aria-label]="ariaLabel()"
      [disabled]="disabled()"
      (click)="toggle()"
    >
      <span>{{ selectedLabel() }}</span>
      <app-icon name="chevron-down" [size]="15" />
    </button>
    @if (open()) {
      <div class="select-menu" role="listbox" [attr.aria-label]="ariaLabel()">
        @for (option of options(); track option.value) {
          <button
            type="button"
            role="option"
            [attr.aria-selected]="option.value === value()"
            [class.selected]="option.value === value()"
            (click)="choose(option.value)"
          >
            <span>{{ option.label }}</span>
            @if (option.value === value()) { <app-icon name="check" [size]="15" /> }
          </button>
        }
      </div>
    }
  `,
  styleUrl: './select.scss',
  host: { '[class.is-open]': 'open()' },
})
export class SelectComponent {
  readonly options = input.required<readonly SelectOption[]>();
  readonly value = input('');
  readonly placeholder = input('Selecione');
  readonly ariaLabel = input('Selecionar opção');
  readonly disabled = input(false);
  readonly valueChange = output<string>();
  readonly open = signal(false);

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  selectedLabel(): string {
    return this.options().find((option) => option.value === this.value())?.label ?? this.placeholder();
  }

  toggle(): void {
    if (!this.disabled()) this.open.update((value) => !value);
  }

  choose(value: string): void {
    this.valueChange.emit(value);
    this.open.set(false);
  }

  @HostListener('document:click', ['$event'])
  closeFromOutside(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) this.open.set(false);
  }

  @HostListener('document:keydown.escape')
  closeFromKeyboard(): void {
    this.open.set(false);
  }
}

