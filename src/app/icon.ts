import { Component, HostBinding, Input } from '@angular/core';

const ICON_FILES = {
  'arrow-left-right': 'arrow-left-right',
  boxes: 'boxes',
  check: 'check',
  'chevron-down': 'chevron-down',
  'chevron-left': 'chevron-left',
  'chevron-right': 'chevron-right',
  help: 'circle-help',
  dollar: 'dollar-sign',
  dashboard: 'layout-dashboard',
  layers: 'layers-3',
  more: 'more-horizontal',
  package: 'package',
  'package-open': 'package-open',
  pencil: 'pencil',
  plus: 'plus',
  search: 'search',
  settings: 'settings',
  filters: 'sliders-horizontal',
  trash: 'trash-2',
  alert: 'triangle-alert',
  truck: 'truck',
  x: 'x',
} as const;

export type IconName = keyof typeof ICON_FILES;

@Component({
  selector: 'app-icon',
  template: '',
  styles: `
    :host {
      display: inline-block;
      flex: none;
      background: currentColor;
      mask: var(--icon-url) center / contain no-repeat;
      -webkit-mask: var(--icon-url) center / contain no-repeat;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class IconComponent {
  private iconName!: IconName;

  @Input({ required: true })
  set name(value: IconName) {
    this.iconName = value;
    this.iconUrl = `url('/lucide/${ICON_FILES[value]}.svg')`;
  }

  @Input() size = 18;
  @Input() strokeWidth = 1.8;
  @HostBinding('style.--icon-url') protected iconUrl = '';
  @HostBinding('style.width.px') get width(): number { return this.size; }
  @HostBinding('style.height.px') get height(): number { return this.size; }
}
