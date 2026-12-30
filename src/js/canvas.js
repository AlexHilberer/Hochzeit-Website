// Full-viewport animation loop for the console easter-egg effects; returns a function that removes it again.
export function animateOverlay(drawFrame) {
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
  let frame = requestAnimationFrame(function tick(time) {
    context.clearRect(0, 0, innerWidth, innerHeight);
    drawFrame(context, time);
    frame = requestAnimationFrame(tick);
  });
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener('resize', resize);
    canvas.remove();
  };
}
