interface Rocket {
  x: number;
  y: number;
  vy: number;
  hue: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fade: number;
  hue: number;
}

interface Confetti {
  x: number;
  y: number;
  speed: number;
  angle: number;
  hue: number;
}

const GRAVITY = 0.09;
const MAX_CONFETTI = 90;

const random = (min: number, max: number) => min + Math.random() * (max - min);

/** Полотно на весь екран: сніг завжди, салют і конфеті під час свята. */
export class Sky {
  private readonly context: CanvasRenderingContext2D;
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly snow = Array.from({ length: this.calm ? 30 : 110 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: random(0.5, 2.5),
    speed: random(0.2, 0.8),
  }));
  private rockets: Rocket[] = [];
  private sparks: Spark[] = [];
  private confetti: Confetti[] = [];
  private width = 0;
  private height = 0;
  private previousTime = 0;
  private nextRocket = 0;
  private celebrating = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onBurst: () => void,
  ) {
    this.context = canvas.getContext('2d')!;
    addEventListener('resize', () => this.resize());
    this.resize();
    requestAnimationFrame((time) => this.frame(time));
  }

  celebrate(on: boolean): void {
    this.celebrating = on;
    if (!on) {
      this.rockets = [];
      this.sparks = [];
      this.confetti = [];
    }
  }

  private resize(): void {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.width = innerWidth;
    this.height = innerHeight;
    this.canvas.width = this.width * ratio;
    this.canvas.height = this.height * ratio;
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private frame(time: number): void {
    requestAnimationFrame((next) => this.frame(next));
    // крок відносно 60 fps, обмежений, щоб після паузи все не стрибало
    const step = Math.min(3, (time - this.previousTime) / 16.67 || 1);
    this.previousTime = time;

    this.context.clearRect(0, 0, this.width, this.height);
    this.drawSnow(time, step);
    if (this.celebrating) this.spawn(time);

    this.context.globalCompositeOperation = 'lighter';
    this.drawRockets(step);
    this.drawSparks(step);
    this.context.globalCompositeOperation = 'source-over';
    this.drawConfetti(step);
  }

  private spawn(time: number): void {
    if (time > this.nextRocket) {
      this.launch();
      if (!this.calm && Math.random() < 0.45) this.launch();
      this.nextRocket = time + (this.calm ? 1500 : random(220, 650));
    }
    if (!this.calm && this.confetti.length < MAX_CONFETTI && Math.random() < 0.4) {
      this.confetti.push({
        x: random(0, this.width),
        y: -10,
        speed: random(1, 3),
        angle: random(0, 6),
        hue: random(0, 360),
      });
    }
  }

  private launch(): void {
    const peak = random(this.height * 0.08, this.height * 0.45);
    this.rockets.push({
      x: random(this.width * 0.1, this.width * 0.9),
      y: this.height,
      vy: -Math.sqrt(2 * GRAVITY * (this.height - peak)),
      hue: random(0, 360),
    });
  }

  private burst({ x, y, hue }: Rocket): void {
    const count = this.calm ? 40 : Math.floor(random(90, 150));
    const ring = Math.random() < 0.3;
    const power = random(3.5, 7) * Math.min(1, Math.max(0.6, this.width / 900));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + random(-0.05, 0.05);
      const velocity = ring ? power : power * Math.sqrt(Math.random());
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life: 1,
        fade: random(0.008, 0.018),
        hue: hue + random(-20, 20),
      });
    }
    this.onBurst();
  }

  private drawSnow(time: number, step: number): void {
    const context = this.context;
    context.fillStyle = 'rgba(255,255,255,.55)';
    for (const flake of this.snow) {
      flake.y += (flake.speed * step) / this.height;
      if (flake.y > 1) {
        flake.y = 0;
        flake.x = Math.random();
      }
      const sway = Math.sin(time / 1500 + flake.radius * 9) * 12;
      context.beginPath();
      context.arc(flake.x * this.width + sway, flake.y * this.height, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  private drawRockets(step: number): void {
    this.rockets = this.rockets.filter((rocket) => {
      rocket.y += rocket.vy * step;
      rocket.vy += GRAVITY * step;
      this.context.fillStyle = `hsl(${rocket.hue} 100% 80%)`;
      this.context.fillRect(rocket.x - 1.5, rocket.y, 3, 12);
      if (rocket.vy < -0.5) return true;
      this.burst(rocket);
      return false;
    });
  }

  private drawSparks(step: number): void {
    const context = this.context;
    context.lineWidth = 2.4;
    context.lineCap = 'round';
    this.sparks = this.sparks.filter((spark) => {
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
      spark.vy += 0.05 * step;
      spark.vx *= 0.982 ** step;
      spark.vy *= 0.982 ** step;
      spark.life -= spark.fade * step;
      if (spark.life <= 0) return false;
      context.strokeStyle = `hsla(${spark.hue},100%,65%,${spark.life})`;
      context.beginPath();
      context.moveTo(spark.x, spark.y);
      context.lineTo(spark.x - spark.vx * 3, spark.y - spark.vy * 3);
      context.stroke();
      return true;
    });
  }

  private drawConfetti(step: number): void {
    this.confetti = this.confetti.filter((piece) => {
      piece.y += piece.speed * step;
      piece.angle += 0.08 * step;
      piece.x += Math.sin(piece.angle) * step;
      this.context.fillStyle = `hsl(${piece.hue} 90% 65%)`;
      this.context.fillRect(piece.x, piece.y, 8 * Math.abs(Math.cos(piece.angle)) + 1, 5);
      return piece.y <= this.height;
    });
  }
}
