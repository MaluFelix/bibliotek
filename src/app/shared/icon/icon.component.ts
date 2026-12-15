import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName =
  | 'book'
  | 'grid'
  | 'sparkle'
  | 'bars'
  | 'user'
  | 'plus'
  | 'chevron'
  | 'back'
  | 'refresh'
  | 'mail'
  | 'star';

@Component({
  selector: 'app-icon',
  standalone: true,
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(22);
}
