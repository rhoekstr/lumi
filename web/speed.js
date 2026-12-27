// A small readout for measuring on real devices. Open the page with ?speed.
export function showSpeed(api) {
  const box = document.createElement('p');
  box.id = 'speed';
  document.body.append(box);
  const gl = api.gl(),
    info = gl.getExtension('WEBGL_debug_renderer_info');
  const card = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  let last = 0,
    times = [];
  document.addEventListener('visibilitychange', () => {
    last = 0;
    times = [];
  });
  requestAnimationFrame(function count(now) {
    requestAnimationFrame(count);
    if (last) times.push(now - last);
    last = now;
    if (times.length < 60) return;
    times.sort((a, b) => a - b);
    const { width, height } = gl.canvas;
    box.textContent =
      `${Math.round(1000 / times[30])} frames a second. Slowest of 60: ${Math.round(times[59])} ms. ` +
      `Drawing ${width} × ${height} for a ${innerWidth} × ${innerHeight} window. ${card}`;
    times = [];
  });
}
