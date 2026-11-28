(function () {
  const canvas = document.getElementById('smoke-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.spawn(true); }

    spawn(scatter) {
      this.x      = W * Math.random();
      this.y      = scatter ? H * (0.05 + Math.random() * 0.95) : H + 70;
      this.initR  = 22 + Math.random() * 28;
      this.r      = this.initR;
      this.targetR = 110 + Math.random() * 140;
      // Squish horizontally → elongated wisp instead of bubble
      this.scaleX = 0.28 + Math.random() * 0.38;
      this.angle  = (Math.random() - 0.5) * Math.PI;
      this.aSp    = (Math.random() - 0.5) * 0.0018;
      this.vx     = (Math.random() - 0.5) * 0.5;
      this.vy     = -(0.2 + Math.random() * 0.4);
      this.maxLife = 320 + Math.floor(Math.random() * 200);
      // Age scatter particles to match their height
      this.life   = scatter
        ? Math.floor((1 - this.y / H) * this.maxLife * 0.65)
        : 0;
      if (this.life > 0) {
        this.r = this.targetR - (this.targetR - this.initR) * Math.pow(0.998, this.life);
      }
      // Two overlapping sine waves for complex lateral drift
      this.w1  = Math.random() * Math.PI * 2;
      this.w1s = 0.004 + Math.random() * 0.007;
      this.w1a = 0.5  + Math.random() * 0.7;
      this.w2  = Math.random() * Math.PI * 2;
      this.w2s = 0.013 + Math.random() * 0.013;
      this.w2a = 0.12 + Math.random() * 0.28;
      this.luma     = 158 + Math.floor(Math.random() * 72);
      this.maxAlpha = 0.055 + Math.random() * 0.065;
    }

    tick() {
      this.life++;
      const t = this.life / this.maxLife;
      this.w1 += this.w1s;
      this.w2 += this.w2s;
      const drift = Math.sin(this.w1) * this.w1a + Math.sin(this.w2) * this.w2a;
      this.vx += drift * 0.008;
      this.vx *= 0.972;
      this.angle += this.aSp;
      this.x += this.vx;
      this.y += this.vy * (1 - t * 0.5);
      this.r += (this.targetR - this.r) * 0.002;
      if (this.y < -this.r * 2 || this.life >= this.maxLife) this.spawn(false);
    }

    draw() {
      const t = this.life / this.maxLife;
      let a;
      if (t < 0.12)     a = (t / 0.12) * this.maxAlpha;
      else if (t > 0.7) a = ((1 - t) / 0.3) * this.maxAlpha;
      else              a = this.maxAlpha;
      if (a < 0.002) return;

      const c = this.luma;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.scale(this.scaleX, 1);       // squish into ellipse

      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.r);
      g.addColorStop(0,    `rgba(${c},${c},${c},${a.toFixed(3)})`);
      g.addColorStop(0.35, `rgba(${c},${c},${c},${(a * 0.55).toFixed(3)})`);
      g.addColorStop(0.7,  `rgba(${c},${c},${c},${(a * 0.15).toFixed(3)})`);
      g.addColorStop(1,    `rgba(${c},${c},${c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  resize();

  const COUNT = 60;
  const particles = Array.from({ length: COUNT }, () => new Particle());

  window.addEventListener('resize', () => {
    resize();
    particles.forEach(p => p.spawn(true));
  }, { passive: true });

  function loop() {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.tick();
      p.draw();
    }
    requestAnimationFrame(loop);
  }
  loop();
}());
