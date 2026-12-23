import { Injectable } from '@angular/core';
import { GoogleSheetsService } from '../google-sheets/google-sheets-service.service';
import { RECENT_PROJECTS } from './recent-projects';
import { environment } from '../../../environments/environment';

export interface Project {
  id: number;
  name: string;
  yearStarted: number;
  yearFinished?: number;
  /** Window that shows the project; 'private' shows a locked notice instead. */
  component: string;
  link?: string;
  /** What a private project is about, shown in its locked notice. */
  description?: string;
}

const CACHE_KEY = 'projectsCache:v1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const PROJECTS_CSV_URL = environment.projectsCsvUrl;

@Injectable({ providedIn: 'root' })
export class ProjectsCacheService {
  constructor(private sheets: GoogleSheetsService) {}

  async getProjects(): Promise<Project[]> {
    const sheet = await this.getSheet();
    const listed = new Set(sheet.map((p) => p.link || p.name));
    return [
      ...RECENT_PROJECTS.filter((p) => !listed.has(p.link ?? p.name)),
      ...sheet,
    ].sort((a, b) => Number(b.yearStarted) - Number(a.yearStarted));
  }

  private async getSheet(): Promise<Project[]> {
    const cached = this.readCache();
    if (cached) {
      return cached;
    }
    const projects: Project[] = await this.sheets.fetchBooksFromSheet(
      PROJECTS_CSV_URL
    );
    this.writeCache(projects);
    return projects;
  }

  prefetch(): void {
    // Fire and forget; ignore errors to avoid UI disruption
    this.getProjects().catch(() => {});
  }

  private readCache(): Project[] | null {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { ts: number; data: Project[] };
      if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
      return parsed.data;
    } catch {
      return null;
    }
  }

  private writeCache(data: Project[]): void {
    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ ts: Date.now(), data })
      );
    } catch {
      // ignore storage errors (e.g., quota)
    }
  }
}
