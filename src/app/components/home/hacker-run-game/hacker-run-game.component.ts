
import {
  ViewChild,
  ElementRef,
  OnInit,
  ChangeDetectorRef,
  inject,
  OnDestroy,
  AfterViewInit,
  Component,
  Inject,
  ChangeDetectionStrategy
} from '@angular/core';
import { Subscription } from 'rxjs';
import {
  HackerRunHighscoreService,
  HighscoreResponse,
  SubmitScorePayload,
} from '../../../services/hacker-run-highscore/hacker-run-highscore.service';
import { ScreenSizeService } from '../../../services/screen-size/screen-size.service';
import {
  Enemy,
  GROUND,
  PLAYER_SIZE,
  PLAYER_X,
  SPRITES,
  WAVE_GAP,
  createWave,
  hits,
  newPlayer,
  press,
  release,
  stepEnemies,
  stepPlayer,
  waveEnd,
} from './hacker-run-engine';

const SPAWN_X = 520; // Just past the right edge
const STEP_MS = 1000 / 60;

@Component({
  selector: 'app-hacker-run-game',
  imports: [],
  templateUrl: './hacker-run-game.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./hacker-run-game.component.scss'],
})
export class HackerRunGameComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('gameCanvas', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private animationFrameId = 0;
  private lastFrame = 0;
  private lag = 0;
  private readonly changes = inject(ChangeDetectorRef);

  private player = newPlayer();
  private enemies: Enemy[] = [];

  score = 0;
  highScore = 0;
  highScoreName = '---';
  currentHighScore = 0;
  isLoadingHighScore = false;
  scoreInterval?: ReturnType<typeof setInterval>;
  gameRunning = false;
  baseSpeed = 1;
  private speedModifier = 1;
  private screenSizeSub?: Subscription;

  dinoImg = new Image();

  baseColor = '#00ff00';
  backgorundColor = 'rgba(0,0,0,0.6)';

  constructor(
    @Inject(ElementRef) private el: ElementRef,
    private readonly screenSizeService: ScreenSizeService,
    private readonly highscoreService: HackerRunHighscoreService
  ) {}

  ngOnInit() {
    document.addEventListener('click', this.handleDocumentClick);
    this.dinoImg.src = 'images/dino-player.png';
    this.updateSpeedModifier(this.screenSizeService.isMobile());
    this.screenSizeSub = this.screenSizeService.isMobile$.subscribe(
      (isMobile) => this.updateSpeedModifier(isMobile)
    );
    void this.loadHighScoreFromApi();
  }

  ngAfterViewInit() {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.clearGame();
  }

  resetGame() {
    this.player = newPlayer();
    this.enemies = [];
    this.score = 0;
    this.baseSpeed = 1;
    clearInterval(this.scoreInterval);
  }

  startGame() {
    this.gameRunning = true;
    this.score = 0;
    this.baseSpeed = 1;
    this.lag = 0;
    this.lastFrame = 0;
    this.animationFrameId = requestAnimationFrame(this.loop);
    this.scoreInterval = setInterval(
      () => (this.score += Math.max(1, this.effectiveSpeed)),
      100
    );
  }

  stopGame() {
    if (!this.gameRunning) {
      this.clearGame();
      return;
    }

    this.clearGame();
    void this.handleGameOver();
  }

  clearGame() {
    this.gameRunning = false;
    this.changes.markForCheck(); // Usually called from the animation loop
    cancelAnimationFrame(this.animationFrameId);
    clearInterval(this.scoreInterval);
  }

  // Physics advance in fixed 60 Hz steps, so the game runs at the same speed
  // on 60, 120 and 144 Hz screens.
  loop = (now: number) => {
    if (!this.gameRunning) return;
    this.lag += Math.min(now - (this.lastFrame || now), 100);
    this.lastFrame = now;
    while (this.lag >= STEP_MS && this.gameRunning) {
      this.update();
      this.lag -= STEP_MS;
    }
    this.draw();
    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  update() {
    const speed = this.effectiveSpeed;

    stepPlayer(this.player, speed);
    stepEnemies(this.enemies, speed);
    this.enemies = this.enemies.filter((enemy) => enemy.x + enemy.width > 0);

    if (!this.enemies.length || waveEnd(this.enemies) < SPAWN_X - WAVE_GAP) {
      this.enemies.push(...createWave(SPAWN_X, this.score, speed));
    }

    if (this.enemies.some((enemy) => hits(this.player, enemy))) {
      this.stopGame();
    }

    if (this.score % 100 < 1) {
      this.baseSpeed += 0.01;
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 500, 250);

    // Background
    ctx.fillStyle = this.backgorundColor;
    ctx.fillRect(0, 0, 500, 250);

    // Dino sprite
    ctx.drawImage(
      this.dinoImg,
      PLAYER_X,
      this.player.y,
      PLAYER_SIZE,
      PLAYER_SIZE
    );

    ctx.fillStyle = this.baseColor;
    this.enemies.forEach((enemy) => this.drawEnemy(ctx, enemy));

    // Ground Line
    ctx.fillRect(0, GROUND, 500, 2);

    // Score
    ctx.font = '14px monospace';
    ctx.fillText(`Score: ${Math.floor(this.score)}`, 10, 20);
    const highScoreLabel = `${this.currentHighScore}`;
    ctx.fillText(`High: ${highScoreLabel}`, 330, 20);
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, enemy: Enemy) {
    const x = Math.round(enemy.x);
    const y = Math.round(enemy.y);

    if (enemy.sprite === 'server') {
      // A cabinet with as many 8px racks as its height holds.
      ctx.fillRect(x, y, enemy.width, enemy.height);
      for (let rack = y + 4; rack + 8 <= y + enemy.height; rack += 8) {
        ctx.clearRect(x + 3, rack, enemy.width - 6, 5);
        ctx.fillRect(x + 5, rack + 1, 2, 2);
        ctx.fillRect(x + 9, rack + 1, 7, 2);
      }
      return;
    }

    const rows = SPRITES[enemy.sprite];
    const pixel = enemy.height / rows.length;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '#') {
          ctx.fillRect(x + i * pixel, y + j * pixel, pixel, pixel);
        }
      }
    });
  }

  onKeydown(event: KeyboardEvent) {
    if (![' ', 'ArrowUp', 'Enter'].includes(event.key)) return;
    event.preventDefault(); // Space and arrows would scroll the page
    if (!event.repeat) this.press();
  }

  press() {
    if (this.isLoadingHighScore) return;

    if (!this.gameRunning) {
      this.resetGame();
      this.startGame();
    } else {
      press(this.player);
    }
  }

  release() {
    release(this.player);
  }

  handleDocumentClick = (event: MouseEvent) => {
    const clickedInside = this.el.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.stopGame();
    }
  };

  private async handleGameOver() {
    const roundedScore = Math.floor(this.score);
    if (roundedScore <= 0) return;

    if (roundedScore > this.currentHighScore) {
      this.currentHighScore = roundedScore;
    }

    if (roundedScore > this.highScore) {
      const playerName =
        prompt(
          'New High Score! Enter your name to submit:',
          this.highScoreName
        )?.trim() || '';

      if (playerName) {
        await this.submitHighScore({
          name: playerName,
          score: roundedScore,
        });
      }
    }
  }

  private async submitHighScore(payload: SubmitScorePayload) {
    try {
      const response = await this.highscoreService.submitScore(payload);
      this.updateHighScoreState(response.best);
    } catch (error) {
      console.error('Failed to submit high score', error);
    }
  }

  private async loadHighScoreFromApi() {
    this.isLoadingHighScore = true;
    try {
      const response = await this.highscoreService.fetchHighscore();
      this.updateHighScoreState(response);
    } catch (error) {
      console.error('Failed to load high score', error);
      this.loadHighScoreFromLocal();
    } finally {
      this.isLoadingHighScore = false;
      this.changes.markForCheck();
    }
  }

  private loadHighScoreFromLocal() {
    const prevScore = localStorage.getItem('dinoHighScore');
    const prevName = localStorage.getItem('dinoHighScoreName');

    if (prevScore) {
      this.updateHighScoreState({
        name: prevName ?? this.highScoreName,
        highscore: +prevScore,
      });
    }
  }

  private updateHighScoreState(response: HighscoreResponse) {
    this.highScore = response.highscore;
    this.highScoreName = response.name;
    this.changes.markForCheck();
    this.persistHighScoreLocally();
  }

  private persistHighScoreLocally() {
    localStorage.setItem('dinoHighScore', this.highScore.toString());
    localStorage.setItem('dinoHighScoreName', this.highScoreName);
  }

  ngOnDestroy() {
    this.stopGame();
    this.screenSizeSub?.unsubscribe();
    document.removeEventListener('click', this.handleDocumentClick);
  }

  private get effectiveSpeed(): number {
    return this.baseSpeed * this.speedModifier;
  }

  private updateSpeedModifier(isMobile: boolean) {
    this.speedModifier = isMobile ? 0.75 : 1;
  }
}
