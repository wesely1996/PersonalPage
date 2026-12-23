import type { Project } from './projects-cache.service';

const readme = (repo: string) =>
  `https://raw.githubusercontent.com/wesely1996/${repo}/refs/heads/main/README.md`;

const locked = (id: number, name: string, description: string): Project => ({
  id,
  name,
  yearStarted: 2026,
  component: 'private',
  description,
});

/**
 * Projects that are not in the projects sheet yet, newest first. A sheet row
 * with the same link (or name, if it has none) replaces the entry here.
 */
export const RECENT_PROJECTS: readonly Project[] = [
  {
    id: 1001,
    name: 'Level Up IRL (Android)',
    yearStarted: 2026,
    component: 'article',
    link: readme('level-up-irl'),
  },
  {
    id: 1002,
    name: 'Sudoku (Android Game)',
    yearStarted: 2026,
    component: 'article',
    link: readme('sudoku'),
  },
  {
    id: 1003,
    name: 'Slavian (Co-op Strategy Game)',
    yearStarted: 2026,
    component: 'article',
    link: readme('slavian'),
  },
  {
    id: 1004,
    name: 'Pass the Plate! (Co-op Cooking Game)',
    yearStarted: 2026,
    component: 'article',
    link: readme('cooking-game'),
  },
  {
    id: 1005,
    name: 'Siles Music Mixer',
    yearStarted: 2026,
    yearFinished: 2026,
    component: 'article',
    link: readme('SilesMusicMixer'),
  },
  {
    id: 1006,
    name: 'Once Upon a Time (Story Library)',
    yearStarted: 2026,
    component: 'article',
    link: readme('once-upon-a-time'),
  },
  locked(
    1008,
    'Dinaro (Android)',
    'A personal finance app: plan the year once, and every month\'s budget follows from it. Works offline, with optional cloud sync and encrypted backups.'
  ),
  locked(
    1009,
    'Slavian: The Bridge to Prav',
    'The full version of Slavian, now being designed. A co-op strategy game on a hex map: found villages around the Holy City, hold off the hordes of Nav and raise the Kalinov Bridge before the Black Moon.'
  ),
  locked(
    1010,
    'Dental Practice App',
    'A Windows app that runs a dental clinic\'s day: patient records, doctors\' working hours, a shared calendar that prevents double bookings, and check-up reminders. In Serbian and English.'
  ),
  locked(
    1011,
    'Games in the Shadows',
    'A noir political strategy game for 1 to 4 players. It is 1998 and you sit on the Shadow Council of Serbia: cast sealed votes, read the leaks, and lead the country to greatness or quietly seize it for yourself.'
  ),
  locked(
    1012,
    'King of the Beasts',
    'A card game crossed with chess for Android. Build a 40-card deck of animal armies, deploy it on the board and bring down the enemy King, against the computer or a friend.'
  ),
  {
    id: 1007,
    name: 'Secret Santa Mailer',
    yearStarted: 2025,
    yearFinished: 2025,
    component: 'article',
    link: readme('SecretSanta'),
  },
];
