/* The order slip. A camera over two photos of the same sofa model in two fabrics: a band of fabric samples sweeps
   right to left and the new fabric is revealed behind it; the camera then moves in on the seat cushion and the leg
   (translate + scale toward a focus point given as a fraction of the photo, converted through object-fit: cover),
   and pulls back. Slip entries appear at their data-at progress; the stamp lands at the end. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const cam = hero && hero.querySelector("[data-cam]");
  if (!cam) return;
  const stage = hero.querySelector(".hero__stage");
  const b = cam.querySelector("[data-b]"), sweep = hero.querySelector("[data-sweep]");
  const caps = [...hero.querySelectorAll("[data-caps] li")];
  const marks = [...hero.querySelectorAll("[data-at]")], was = hero.querySelector(".slip .was"), stamp = hero.querySelector("[data-stamp]");
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (p, a, z) => clamp((p - a) / (z - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const mix = (a, z, t) => a + (z - a) * t;
  const IA = 2200 / 1375;
  // keyframes: [p, focus x, focus y (photo fractions), scale, screen x, screen y (stage fractions)]
  const KD = [[0.34, .5, .5, 1, .5, .5], [0.46, .33, .6, 2.3, .36, .64], [0.56, .33, .6, 2.3, .36, .64], [0.68, .2, .79, 3.1, .3, .66], [0.78, .2, .79, 3.1, .3, .66], [0.9, .5, .5, 1, .5, .5]];
  const KM = [[0.34, .5, .5, 1, .5, .5], [0.46, .4, .6, 1.8, .5, .66], [0.56, .4, .6, 1.8, .5, .66], [0.68, .22, .79, 2.4, .45, .68], [0.78, .22, .79, 2.4, .45, .68], [0.9, .5, .5, 1, .5, .5]];
  let W = 0, H = 0, last = -1;
  const measure = () => { W = stage.clientWidth; H = stage.clientHeight; };
  function toScreen(fx, fy) {
    const ea = W / H, dw = ea > IA ? W : H * IA, dh = ea > IA ? W / IA : H;
    return [(W - dw) / 2 + fx * dw, (H - dh) / 2 + fy * dh];
  }
  function camAt(p) {
    const K = W < 900 ? KM : KD;
    let i = 0; while (i < K.length - 1 && p > K[i + 1][0]) i++;
    const A = K[i], Z = K[Math.min(i + 1, K.length - 1)];
    const t = p <= A[0] ? 0 : ease(ramp(p, A[0], Z[0]));
    return A.slice(1).map((v, j) => mix(v, Z[j + 1], t));
  }
  function update(p) {
    if (!W) measure();
    stage.style.setProperty("--p", p.toFixed(4));
    // fabric sweep
    const s = ease(ramp(p, 0.13, 0.32));
    const edge = 100 * (1 - s);
    b.style.clipPath = `inset(0 0 0 ${edge.toFixed(2)}%)`;
    sweep.style.left = edge + "%";
    sweep.style.opacity = s > 0 && s < 1 ? 1 : 0;
    // camera
    const [fx, fy, sc, cx, cy] = camAt(p);
    const [px, py] = toScreen(fx, fy);
    cam.style.transform = `translate(${(cx * W - px * sc).toFixed(1)}px, ${(cy * H - py * sc).toFixed(1)}px) scale(${sc.toFixed(4)})`;
    // slip
    marks.forEach((m) => m.classList.toggle("is-on", p >= +m.dataset.at));
    was.classList.toggle("is-struck", p >= 0.3);
    stamp.classList.toggle("is-on", p >= 0.9);
    const cap = p < 0.2 ? 0 : p < 0.4 ? 1 : p < 0.6 ? 2 : p < 0.82 ? 3 : 4;
    if (cap !== last) { last = cap; caps.forEach((li, i) => li.classList.toggle("is-now", i === cap)); }
  }
  window.HERO = { update };
  addEventListener("resize", () => { measure(); update(+stage.style.getPropertyValue("--p") || 0); });
  update(0);
})();
