import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  viewChild,
} from '@angular/core';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890@#$%^&*()*&^%';
const FONT_SIZE = 16;
const FRAME_MS = 50;
// Frames drawn up front when motion is reduced, giving a still picture.
const STILL_FRAMES = 120;

@Component({
  selector: 'app-matrix-background',
  templateUrl: './matrix-background.component.html',
  styleUrl: './matrix-background.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MatrixBackgroundComponent implements OnInit, OnDestroy {
  private readonly canvasRef =
    viewChild.required<ElementRef<HTMLCanvasElement>>('matrixCanvas');
  private readonly motion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  private ctx!: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private drops: number[] = [];
  private frameId = 0;
  private lastFrame = 0;

  ngOnInit(): void {
    this.ctx = this.canvasRef().nativeElement.getContext('2d')!;
    window.addEventListener('resize', this.resize);
    this.motion.addEventListener('change', this.start);
    this.resize();
    this.start();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.resize);
    this.motion.removeEventListener('change', this.start);
  }

  private readonly resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    // Mobile browsers fire resize whenever the address bar slides away. Only
    // grow for those, so the rain is not wiped mid-scroll.
    if (width === this.width && height <= this.height) {
      return;
    }
    this.width = width;
    this.height = height;

    const canvas = this.canvasRef().nativeElement;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    this.ctx.scale(ratio, ratio);
    this.ctx.font = `${FONT_SIZE}px monospace`;

    const rows = height / FONT_SIZE;
    this.drops = Array.from({ length: Math.ceil(width / FONT_SIZE) }, () =>
      Math.floor(Math.random() * rows)
    );
    if (this.motion.matches) {
      this.drawStill();
    }
  };

  private readonly start = () => {
    cancelAnimationFrame(this.frameId);
    if (this.motion.matches) {
      this.drawStill();
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private readonly tick = (now: number) => {
    if (now - this.lastFrame >= FRAME_MS) {
      this.lastFrame = now;
      this.draw();
    }
    this.frameId = requestAnimationFrame(this.tick);
  };

  private drawStill() {
    for (let i = 0; i < STILL_FRAMES; i++) {
      this.draw();
    }
  }

  private draw() {
    const { ctx, drops, width, height } = this;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'; // Trail effect
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(0, 255, 0, 0.8)'; // Matrix green
    for (let i = 0; i < drops.length; i++) {
      const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      ctx.fillText(glyph, i * FONT_SIZE, drops[i] * FONT_SIZE);

      if (drops[i] * FONT_SIZE > height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }
}
