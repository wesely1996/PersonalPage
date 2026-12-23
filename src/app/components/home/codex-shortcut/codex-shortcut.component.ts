import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-codex-shortcut',
  imports: [RouterLink],
  templateUrl: './codex-shortcut.component.html',
  styleUrl: './codex-shortcut.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodexShortcutComponent {
  readonly avatarUrl = 'images/avatar.png';
  readonly name = 'Nikola Veselinović';
  readonly title = 'Software Development Engineer';
  readonly degree = 'Bachelor in Computer Science';
}
