// Party mode from the console easter egg: a spinning mirror ball throwing light spots, plus confetti.
import { animateOverlay } from './canvas.js';

const COLORS = ['#d2b072', '#f3d9a4', '#f6d3cc', '#e29a90', '#c98e9c', '#9db3a0', '#fffaf0'];
const ROWS = 12;
const LIGHT = [-0.45, -0.55, 0.7];

const random = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function createTiles() {
  const tiles = [];
  for (let row = 0; row < ROWS; row++) {
    const latitude = -Math.PI / 2 + (row + 0.5) * (Math.PI / ROWS);
    const count = Math.max(4, Math.round(2 * ROWS * Math.cos(latitude)));
    for (let i = 0; i < count; i++) {
      tiles.push({ latitude, longitude: (i / count) * Math.PI * 2, width: (Math.PI * 2) / count, phase: random(0, 50), gold: Math.random() < 0.15 });
    }
  }
  return tiles;
}

function drawBall(context, tiles, x, y, radius, turn, time) {
  context.strokeStyle = 'rgba(255, 250, 240, 0.5)';
  context.beginPath();
  context.moveTo(x, 0);
  context.lineTo(x, y - radius);
  context.stroke();
  context.save();
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.clip();
  context.fillStyle = '#2a2730';
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  const tileHeight = (radius * Math.PI) / ROWS;
  for (const tile of tiles) {
    const angle = tile.longitude + turn;
    const depth = Math.cos(tile.latitude) * Math.cos(angle);
    if (depth <= 0) continue;
    const normal = [Math.cos(tile.latitude) * Math.sin(angle), Math.sin(tile.latitude), depth];
    const lit = Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]);
    const twinkle = Math.max(0, Math.sin(time * 0.003 + tile.phase)) ** 30;
    const brightness = Math.min(1, 0.22 + 0.7 * lit * lit + twinkle);
    const [red, green, blue] = tile.gold ? [255, 214, 150] : [235, 235, 245];
    context.fillStyle = `rgb(${red * brightness}, ${green * brightness}, ${blue * brightness})`;
    const width = radius * Math.cos(tile.latitude) * tile.width * Math.cos(angle) * 0.85;
    const height = tileHeight * Math.cos(tile.latitude) * 0.85 + 0.5;
    context.fillRect(x + radius * normal[0] - width / 2, y + radius * normal[1] - height / 2, width, height);
  }
  context.restore();
}

function createSpot() {
  return { longitude: random(0, Math.PI * 2), height: random(0.05, 1), size: random(10, 22), color: pick(COLORS) };
}

function drawSpot(context, spot, x, y, turn) {
  const angle = spot.longitude + turn * 1.5;
  const facing = Math.cos(angle);
  if (facing <= 0.1) return;
  const spotX = x + Math.sin(angle) * innerWidth * 0.8;
  const spotY = y + spot.height * (innerHeight - y);
  const radius = spot.size * facing;
  const glow = context.createRadialGradient(spotX, spotY, 0, spotX, spotY, radius);
  glow.addColorStop(0, spot.color);
  glow.addColorStop(0.45, spot.color);
  glow.addColorStop(1, 'transparent');
  context.globalAlpha = 0.55 + 0.4 * facing;
  context.fillStyle = glow;
  context.fillRect(spotX - radius, spotY - radius, radius * 2, radius * 2);
  context.globalAlpha = 1;
}

function createConfetti(y) {
  return { x: random(0, innerWidth), y, size: random(6, 10), vx: random(-0.5, 0.5), vy: random(1, 2.2), angle: random(0, 6.3), spin: random(-0.1, 0.1), flip: random(0, 6.3), color: pick(COLORS) };
}

function drawConfetti(context, piece) {
  piece.flip += 0.08;
  piece.angle += piece.spin;
  piece.x += piece.vx + Math.sin(piece.flip) * 0.6;
  piece.y += piece.vy;
  if (piece.y > innerHeight + 20) Object.assign(piece, createConfetti(-20));
  context.save();
  context.translate(piece.x, piece.y);
  context.rotate(piece.angle);
  context.scale(1, Math.cos(piece.flip));
  context.fillStyle = piece.color;
  context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
  context.restore();
}

export function start() {
  document.documentElement.classList.add('party');
  const tiles = createTiles();
  const spots = Array.from({ length: 120 }, createSpot);
  const confetti = Array.from({ length: 70 }, () => createConfetti(random(-innerHeight, innerHeight)));
  const stop = animateOverlay((context, time) => {
    const radius = Math.min(46, innerWidth * 0.1);
    const x = innerWidth / 2;
    const y = radius + 16;
    const turn = time * 0.0005;
    context.globalCompositeOperation = 'lighter';
    for (const spot of spots) drawSpot(context, spot, x, y, turn);
    context.globalCompositeOperation = 'source-over';
    for (const piece of confetti) drawConfetti(context, piece);
    drawBall(context, tiles, x, y, radius, turn, time);
  });
  return () => {
    stop();
    document.documentElement.classList.remove('party');
  };
}
