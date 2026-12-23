import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { TerminalDialogComponent } from '../terminal-dialog/terminal-dialog.component';
import { StudyService, StudyTopic } from '../../services/study/study.service';
import { LoadingGateComponent } from '../common/loading-gate/loading-gate.component';

export interface StudyTrack {
  readonly name: string;
  // Index of the track's first module in the flat topic list.
  readonly offset: number;
  readonly topics: readonly StudyTopic[];
}

export function groupByTrack(topics: readonly StudyTopic[]): StudyTrack[] {
  const groups = new Map<string, StudyTopic[]>();
  topics.forEach((topic) => {
    const group = groups.get(topic.track) ?? [];
    group.push(topic);
    groups.set(topic.track, group);
  });
  let offset = 0;
  return Array.from(groups, ([name, grouped]) => {
    const track = { name, offset, topics: grouped };
    offset += grouped.length;
    return track;
  });
}

@Component({
  selector: 'app-study',
  imports: [LoadingGateComponent, TerminalDialogComponent],
  templateUrl: './study.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './study.component.scss',
})
export class StudyComponent implements OnInit {
  readonly tracks = signal<readonly StudyTrack[]>([]);
  readonly selected = signal<StudyTopic | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  private readonly moduleButtons =
    viewChildren<ElementRef<HTMLButtonElement>>('moduleButton');
  private readonly study = inject(StudyService);

  ngOnInit() {
    this.study.getTopics().subscribe({
      next: (topics) => {
        // Keep tracks contiguous so the flat index used for keyboard
        // navigation matches the on-screen order.
        this.tracks.set(groupByTrack(topics));
        this.loading.set(false);
      },
      error: () => {
        this.error.set(
          'Could not load the study modules. Check your connection and reload the page.'
        );
        this.loading.set(false);
      },
    });
  }

  onMenuKeydown(event: KeyboardEvent, index: number) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const count = this.moduleButtons().length;
    let next: number | null = null;
    switch (event.key) {
      case 'ArrowDown':
      case 'j':
        next = (index + 1) % count;
        break;
      case 'ArrowUp':
      case 'k':
        next = (index - 1 + count) % count;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
    }
    if (next !== null) {
      event.preventDefault();
      this.moduleButtons()[next]?.nativeElement.focus();
    }
  }

  order(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
