// Party mode until the page reloads: disco lights and tumbling confetti, started from the console easter egg.
import { createOverlayCanvas } from './canvas.js';

const COLORS = ['#d2b072', '#f3d9a4', '#f6d3cc', '#e29a90', '#c98e9c', '#9db3a0', '#fffaf0'];
let isRunning = false;

const random = (min, max) => min + Math.random() * (max - min);

function confetti(y) {
  return {
    x: random(0, innerWidth),
    y,
    size: random(7, 12),
    vx: random(-0.6, 0.6),
    vy: random(1.2, 2.6),
    angle: random(0, Math.PI * 2),
    spin: random(-0.1, 0.1),
    flip: random(0, Math.PI * 2),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  };
}

export function startParty() {
  if (isRunning) return;
  isRunning = true;
  document.documentElement.classList.add('party');
  const lights = document.createElement('div');
  lights.className = 'disco';
  document.body.append(lights);

  const context = createOverlayCanvas();
  const pieces = Array.from({ length: 150 }, () => confetti(random(-innerHeight, innerHeight)));
  const tick = () => {
    context.clearRect(0, 0, innerWidth, innerHeight);
    for (const piece of pieces) {
      piece.flip += 0.08;
      piece.angle += piece.spin;
      piece.x += piece.vx + Math.sin(piece.flip) * 0.6;
      piece.y += piece.vy;
      if (piece.y > innerHeight + 20) Object.assign(piece, confetti(-20));
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.angle);
      context.scale(1, Math.cos(piece.flip));
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      context.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
