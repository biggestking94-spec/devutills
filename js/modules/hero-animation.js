const canvas = document.getElementById("heroMatrix");
if (canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  const host = canvas.parentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0, height = 0, drops = [], raf = 0, last = 0;
  const fontSize = 13;
  function resize() {
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const columns = Math.ceil(width / fontSize);
    drops = Array.from({ length: columns }, (_, i) => ({
      x: i * fontSize, y: Math.random() * -height / fontSize,
      speed: .45 + Math.random() * 1.15, trail: 7 + Math.floor(Math.random() * 15)
    }));
    if (reduceMotion) draw(0);
  }
  function draw(time) {
    ctx.fillStyle = "rgba(4, 20, 17, 0.105)";
    ctx.fillRect(0, 0, width, height);
    ctx.font = '12px "IBM Plex Mono", monospace';
    drops.forEach(drop => {
      const digit = Math.random() > .5 ? "1" : "0";
      const alpha = .24 + Math.random() * .55;
      ctx.fillStyle = `rgba(48, 221, 190, ${alpha})`;
      ctx.fillText(digit, drop.x, drop.y * fontSize);
      if (Math.random() > .965) {
        ctx.fillStyle = "rgba(190, 255, 239, .9)";
        ctx.fillText(digit, drop.x, drop.y * fontSize - fontSize * drop.trail);
      }
      drop.y += drop.speed;
      if (drop.y * fontSize > height + drop.trail * fontSize) {
        drop.y = -Math.random() * 18;
        drop.speed = .45 + Math.random() * 1.15;
      }
    });
  }
  function animate(time) {
    if (time - last > 45) { draw(time); last = time; }
    raf = requestAnimationFrame(animate);
  }
  resize();
  if (!reduceMotion) raf = requestAnimationFrame(animate);
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduceMotion) raf = requestAnimationFrame(animate);
  });
}
