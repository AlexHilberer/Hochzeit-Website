// Full-viewport drawing surface for the console easter-egg effects.
export function createOverlayCanvas() {
  const canvas = document.createElement('canvas');
  canvas.className = 'effect-canvas';
  document.body.append(canvas);
  const context = canvas.getContext('2d');
  const resize = () => {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  };
  resize();
  addEventListener('resize', resize);
  return context;
}
