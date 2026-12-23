import { Component, ChangeDetectionStrategy } from '@angular/core';

import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-codex-shortcut',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './codex-shortcut.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./codex-shortcut.component.scss'],
})
export class CodexShortcutComponent {
  avatarUrl: string = 'images/avatar.png';
  name: string = 'Nikola Veselinović';
  title: string = 'Software Development Engineer';
  degree: string = 'Bachelor in Computer Science';
}
