/* The unveiling. A cloth of draped velvet covers the stage; scroll lifts it from its hem like a curtain at a launch.
   The hem is a curve, higher at the middle where it is "pulled", drawn as a clip-path polygon; a drop-shadow on the
   wrapper follows it. The room underneath settles from a slight zoom. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const fab = hero && hero.querySelector("[data-cloth]");
  if (!fab) return;
  const stage = hero.querySelector(".hero__stage");
  const caps = [...hero.querySelectorAll("[data-caps] li")];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (p, a, z) => clamp((p - a) / (z - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const N = 36;
  let last = -1;
  function update(p) {
    const st = stage.style;
    st.setProperty("--p", p.toFixed(4));
    const t = ease(ramp(p, 0.06, 0.84));
    const base = 112 - t * 160;          // hem at the edges, % of stage height
    const lift = 6 + 20 * Math.sin(Math.PI * Math.min(1, t * 1.2)); // how far the middle is pulled above the edges
    const pts = ["0% 0%", "100% 0%"];
    for (let i = N; i >= 0; i--) {
      const x = i / N;
      const y = base - lift * Math.sin(Math.PI * x) - 4 * t * x;
      pts.push(`${(x * 100).toFixed(2)}% ${y.toFixed(2)}%`);
    }
    fab.style.clipPath = `polygon(${pts.join(",")})`;
    st.setProperty("--b", (base - lift).toFixed(2) + "%");
    st.setProperty("--cy", (-t * 18).toFixed(2) + "%");
    st.setProperty("--rz", (1.14 - 0.14 * ease(ramp(p, 0.06, 0.95))).toFixed(4));
    const cap = p < 0.22 ? 0 : p < 0.48 ? 1 : p < 0.78 ? 2 : 3;
    if (cap !== last) { last = cap; caps.forEach((li, i) => li.classList.toggle("is-now", i === cap)); }
  }
  window.HERO = { update };
  update(0);
})();
