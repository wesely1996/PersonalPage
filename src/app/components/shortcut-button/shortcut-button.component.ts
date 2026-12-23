import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-shortcut-button',
  imports: [RouterLink],
  templateUrl: './shortcut-button.component.html',
  styleUrl: './shortcut-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShortcutButtonComponent {
  readonly image = input('project-folder-icon');
  readonly text = input('');
  readonly src = input('');

  readonly iconUrl = computed(() => `url("icons/${this.image()}.png")`);
}
