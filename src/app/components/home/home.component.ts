import { Component, ChangeDetectionStrategy } from '@angular/core';
import { WeatherComponent } from './weather/weather.component';
import { ShortcutButtonComponent } from '../shortcut-button/shortcut-button.component';
import { CodexShortcutComponent } from './codex-shortcut/codex-shortcut.component';
import { AnalogClockComponent } from './analog-clock/analog-clock.component';
import { HackerRunGameComponent } from './hacker-run-game/hacker-run-game.component';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

@Component({
  selector: 'app-home',
  imports: [
    LoadingGateComponent,
    WeatherComponent,
    CodexShortcutComponent,
    ShortcutButtonComponent,
    AnalogClockComponent,
    HackerRunGameComponent,
  ],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './home.component.scss',
})
export class HomeComponent {}
