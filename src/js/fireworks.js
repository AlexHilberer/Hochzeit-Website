// Session-only fireworks over a night sky, started from the console easter egg.
const COLORS = ['#f3d9a4', '#d2b072', '#f6d3cc', '#e29a90', '#fffaf0'];
const GRAVITY = 0.045;
let canvas = null;
let frame = 0;
let resize = null;

const random = (min, max) => min + Math.random() * (max - min);

function launch(rockets) {
  rockets.push({ x: innerWidth * random(0.15, 0.85), y: innerHeight, vy: -random(8, 11), peak: innerHeight * random(0.12, 0.45) });
}

function burst(particles, x, y) {
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  for (let i = 0; i < 130; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = random(1, 5.5);
    particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
  }
}

function draw(context, x, y, radius, color, alpha) {
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

export function startFireworks() {
  if (canvas) return;
  document.documentElement.classList.add('nacht');
  canvas = document.createElement('canvas');
  canvas.className = 'fireworks';
  document.body.append(canvas);
  const context = canvas.getContext('2d');
  resize = () => {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  };
  resize();
  addEventListener('resize', resize);

  const rockets = [];
  let particles = [];
  let nextLaunch = 0;
  const tick = (time) => {
    if (time > nextLaunch) {
      launch(rockets);
      nextLaunch = time + random(250, 800);
    }
    context.clearRect(0, 0, innerWidth, innerHeight);
    context.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i];
      rocket.y += rocket.vy;
      rocket.vy *= 0.985;
      draw(context, rocket.x, rocket.y, 2.2, '#fff3d6', 0.9);
      if (rocket.y <= rocket.peak || rocket.vy > -2) {
        burst(particles, rocket.x, rocket.y);
        rockets.splice(i, 1);
      }
    }
    for (const particle of particles) {
      particle.vx *= 0.985;
      particle.vy = particle.vy * 0.985 + GRAVITY;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life -= 0.008;
      draw(context, particle.x, particle.y, 2.6 * particle.life + 0.6, particle.color, Math.max(0, particle.life));
    }
    particles = particles.filter((particle) => particle.life > 0);
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}

export function stopFireworks() {
  if (!canvas) return;
  cancelAnimationFrame(frame);
  removeEventListener('resize', resize);
  canvas.remove();
  canvas = null;
  document.documentElement.classList.remove('nacht');
}
