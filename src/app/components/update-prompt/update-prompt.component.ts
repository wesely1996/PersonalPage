import { ChangeDetectionStrategy, Component, output } from '@angular/core';

/** Offers a reload once a newer version of the site has been downloaded. */
@Component({
  selector: 'app-update-prompt',
  templateUrl: './update-prompt.component.html',
  styleUrl: './update-prompt.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'status' },
})
export class UpdatePromptComponent {
  readonly reload = output<void>();
  readonly dismissed = output<void>();
}
