// Small feel systems: water droplets, harvest sparkles, and floating
// coin text that answer the gardener's actions at once.

export class ParticleField {
  constructor() {
    this.particles = [];
    this.floaters = [];
  }

  spawnWater(x, y, count = 16) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        kind: 'drop',
        x: x + (Math.random() - 0.5) * 90,
        y: y - 30 - Math.random() * 20,
        vx: (Math.random() - 0.5) * 30,
        vy: 90 + Math.random() * 70,
        life: 0.55,
        age: 0,
      });
    }
  }

  spawnSparkle(x, y, colour = '#f7d774', count = 14) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count;
      this.particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * (40 + Math.random() * 50),
        vy: Math.sin(angle) * (40 + Math.random() * 50) - 30,
        life: 0.7,
        age: 0,
        colour,
      });
    }
  }

  spawnFloatText(x, y, text, colour = '#5b3a1e') {
    this.floaters.push({ x, y, text, colour, age: 0, life: 1.4 });
  }

  update(dt) {
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'spark') p.vy += 60 * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const f of this.floaters) {
      f.age += dt;
      f.y -= 26 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.age < f.life);
  }

  draw(ctx) {
    for (const p of this.particles) {
      const fade = 1 - p.age / p.life;
      if (p.kind === 'drop') {
        ctx.fillStyle = `rgba(74, 144, 196, ${0.85 * fade})`;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 2.4, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.colour;
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.font = '700 17px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    for (const f of this.floaters) {
      ctx.globalAlpha = 1 - f.age / f.life;
      ctx.fillStyle = f.colour;
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    }
  }
}
