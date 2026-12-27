import photo from "./src/assets/img/Ashish_Photo.jpg?inline";
const c = document.querySelector("canvas");
if (c) {
  const ctx = c.getContext("2d"),
    src = new Image(),
    mask = new Path2D(
      "M0 480 L12 413 Q16 390 40 384 L84 362 L147 342 L155 323 Q131 305 127 270 Q120 269 120 251 L117 219 L123 207 L118 194 L117 166 Q106 161 117 144 L122 125 L135 105 L150 98 L167 85 L178 87 L200 77 L220 87 Q231 69 242 87 L252 86 L274 102 L298 118 L313 148 L305 146 L308 164 L302 204 Q310 204 308 219 L310 254 Q310 269 298 266 L294 292 L314 328 L346 345 L404 365 L426 375 L426 570 L0 570Z",
    );
  const layer = () =>
    Object.assign(document.createElement("canvas"), {
      width: 1278,
      height: 1350,
    });
  const ink = layer(),
    real = layer(),
    p = real.getContext("2d"),
    g = ink.getContext("2d");
  let state = "ascii",
    point = null,
    f = 0;
  const buttons = document.querySelectorAll("[data-mode]");
  function render() {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(state === "ascii" ? ink : real, 0, 0);
    if (point) {
      const [x, y] = point;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 175, 0, 7);
      ctx.clip();
      ctx.drawImage(state === "ascii" ? real : ink, 0, 0);
      ctx.restore();
      ctx.strokeStyle = "#ff5520";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
  function update(e) {
    const r = c.getBoundingClientRect();
    point = e
      ? [
          ((e.clientX - r.left) * c.width) / r.width,
          ((e.clientY - r.top) * c.height) / r.height,
        ]
      : null;
    cancelAnimationFrame(f);
    f = requestAnimationFrame(render);
  }
  src.onload = () => {
    p.save();
    p.scale(3, 3);
    p.translate(0, -48);
    p.clip(mask);
    p.drawImage(src, 0, 0, 426, 640);
    p.restore();
    const pixels = p.getImageData(0, 0, 1278, 1350).data;
    let seed = 87;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.font = "bold 15px monospace";
    const ramp = "@@%#8WB$&kao+=:,. ";
    for (let y = 6; y < 1350; y += 12)
      for (let x = 4; x < 1278; x += 8) {
        const i = 4 * (y * 1278 + x),
          v =
            (pixels[i] * 0.29 + pixels[i + 1] * 0.59 + pixels[i + 2] * 0.12) /
            255;
        const fade = Math.max(0, (y - 1040) / 300),
          edge = Math.max(0, (Math.abs(x - 639) - 455) / 180);
        if (!pixels[i + 3] || rand() < fade * fade + edge * edge) continue;
        const t = Math.min(
          0.999,
          Math.max(0, (v - 0.065) * 1.08 + rand() * 0.09 - 0.045),
        );
        g.fillStyle =
          rand() < 0.013 + ((y * y) / 1350 / 1350) * 0.032
            ? "#fa5420"
            : "#171814";
        g.globalAlpha = Math.min(1, 1.12 - t * 0.89);
        if (t < 0.34) {
          g.globalAlpha = (0.34 - t) * 1.15;
          g.fillRect(x - 4, y - 6, 8, 12);
          g.globalAlpha = 1;
        }
        g.fillText(
          t < 0.12
            ? "@#%&MW"[Math.floor(rand() * 6)]
            : ramp[Math.floor(t * ramp.length)],
          x,
          y,
        );
      }
    const grad = p.createLinearGradient(0, 1090, 0, 1350);
    grad.addColorStop(0, "#000");
    grad.addColorStop(1, "transparent");
    p.globalCompositeOperation = "destination-in";
    p.fillStyle = grad;
    p.fillRect(0, 0, 1278, 1350);
    render();
    c.parentElement.classList.add("loaded");
    c.onpointermove = update;
    c.onpointerdown = update;
    c.onpointerleave = () => update();
    c.onpointercancel = () => update();
    buttons.forEach(
      (btn) =>
        (btn.onclick = () => {
          state = btn.dataset.mode;
          buttons.forEach((b) =>
            b.setAttribute("aria-pressed", String(btn === b)),
          );
          update();
        }),
    );
  };
  src.src = photo;
}
