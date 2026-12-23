import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

interface WeatherResponse {
  readonly location: { readonly name: string };
  readonly current: {
    readonly condition: { readonly icon: string; readonly text?: string };
    readonly temp_c: number;
    readonly feelslike_c: number;
    readonly wind_kph: number;
    readonly humidity: number;
    readonly last_updated: string;
  };
}

const LOCATION_STORAGE_KEY = 'app-weather-location';
const WEATHER_URL = 'https://api.weatherapi.com/v1/current.json';

@Component({
  selector: 'app-weather',
  templateUrl: './weather.component.html',
  styleUrl: './weather.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeatherComponent implements OnInit {
  readonly weather = signal<WeatherResponse | null>(null);
  readonly failed = signal(false);
  location = 'Belgrade'; // Used until the visitor shares a location

  private readonly apiKey = '536a50aa17e8463dbe0165247252903';
  private readonly http = inject(HttpClient);

  ngOnInit() {
    const cachedLocation = this.getCachedLocation();

    if (cachedLocation) {
      this.location = cachedLocation;
      this.fetchWeather();
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          this.location = `${coords.latitude},${coords.longitude}`;
          this.cacheLocation(this.location);
          this.fetchWeather();
        },
        () => this.fetchWeather()
      );
    } else {
      this.fetchWeather();
    }
  }

  fetchWeather() {
    const params = new HttpParams({
      fromObject: { key: this.apiKey, q: this.location, aqi: 'yes' },
    });
    this.http.get<WeatherResponse>(WEATHER_URL, { params }).subscribe({
      next: (data) => this.weather.set(data),
      error: () => this.failed.set(true),
    });
  }

  private getCachedLocation(): string | null {
    try {
      return localStorage.getItem(LOCATION_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  private cacheLocation(location: string): void {
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, location);
    } catch {
      // Without storage we still fetch for the current location.
    }
  }
}
