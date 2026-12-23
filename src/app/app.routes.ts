import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Nikola Veselinović',
    loadComponent: () =>
      import('./components/home/home.component').then(
        (m) => m.HomeComponent
      ),
  },
  {
    path: 'codex',
    title: 'Codex | Nikola Veselinović',
    loadComponent: () =>
      import('./components/codex/codex.component').then(
        (m) => m.CodexComponent
      ),
  },
  {
    path: 'projects',
    title: 'Projects | Nikola Veselinović',
    loadComponent: () =>
      import('./components/projects/projects.component').then(
        (m) => m.ProjectsComponent
      ),
  },
  {
    path: 'archive',
    title: 'Archive | Nikola Veselinović',
    loadComponent: () =>
      import('./components/archive/archive.component').then(
        (m) => m.ArchiveComponent
      ),
  },
  {
    path: 'archive/cookbook',
    title: 'Cookbook | Nikola Veselinović',
    loadComponent: () =>
      import('./components/cookbook/cookbook.component').then(
        (m) => m.CookbookComponent
      ),
  },
  {
    path: 'archive/blog',
    title: 'Blog | Nikola Veselinović',
    loadComponent: () =>
      import('./components/blog/blog.component').then((m) => m.BlogComponent),
  },
  {
    path: 'archive/movies',
    title: 'Movies | Nikola Veselinović',
    loadComponent: () =>
      import('./components/movies/movies.component').then(
        (m) => m.MoviesComponent
      ),
  },
  {
    path: 'archive/library',
    title: 'Library | Nikola Veselinović',
    loadComponent: () =>
      import('./components/library/library.component').then(
        (m) => m.LibraryComponent
      ),
  },
  {
    path: 'archive/games',
    title: 'Games | Nikola Veselinović',
    loadComponent: () =>
      import('./components/games/games.component').then(
        (m) => m.GamesComponent
      ),
  },
  {
    path: 'archive/tv-shows',
    title: 'TV Shows | Nikola Veselinović',
    loadComponent: () =>
      import('./components/tv-shows/tv-shows.component').then(
        (m) => m.TvShowsComponent
      ),
  },
  {
    path: 'archive/study',
    title: 'Study | Nikola Veselinović',
    loadComponent: () =>
      import('./components/study/study.component').then(
        (m) => m.StudyComponent
      ),
  },
  { path: '**', redirectTo: '' },
];
