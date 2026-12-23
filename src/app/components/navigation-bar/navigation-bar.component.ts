
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navigation-bar',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './navigation-bar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './navigation-bar.component.scss',
})
export class NavigationBarComponent {}
