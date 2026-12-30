// Leaves and petals drifting left to right with the same wind as the swaying corner flowers.
const KINDS = ['leaf', 'leaf', 'petal'];
const between = (min, max) => min + Math.random() * (max - min);

function createLeaf(kind) {
  const leaf = document.createElement('div');
  leaf.className = 'leaf';
  const duration = between(14, 24);
  leaf.style.setProperty('--top', `${between(-5, 92)}%`);
  leaf.style.setProperty('--fall', `${between(15, 40)}vh`);
  leaf.style.setProperty('--fly', `${duration}s`);
  leaf.style.setProperty('--delay', `${-between(0, duration)}s`);
  leaf.style.setProperty('--bob', `${between(2.5, 4.5)}s`);
  leaf.style.setProperty('--spin', `${between(4, 9)}s`);
  leaf.style.setProperty('--size', `${kind === 'leaf' ? between(22, 34) : between(12, 18)}px`);
  const bob = document.createElement('div');
  const image = document.createElement('img');
  image.src = `/images/${kind}.svg`;
  image.alt = '';
  bob.append(image);
  leaf.append(bob);
  return leaf;
}

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const sky = document.createElement('div');
  sky.className = 'leaves';
  const pixelsPerLeaf = window.matchMedia('(max-width: 760px)').matches ? 260 : 140;
  const count = Math.min(24, Math.max(5, Math.round(document.body.scrollHeight / pixelsPerLeaf)));
  for (let i = 0; i < count; i++) sky.append(createLeaf(KINDS[i % KINDS.length]));
  document.body.prepend(sky);
}
