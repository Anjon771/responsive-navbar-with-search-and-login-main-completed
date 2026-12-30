// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Binoculars slide over the forest. A leaf, a stick, a leaf, and then a very close toucan
  const ec = [...document.querySelectorAll(".ec")], ST = [[0, 300, 300], [0.1, 236, 400], [0.24, 236, 400], [0.34, 372, 430], [0.47, 372, 430], [0.57, 290, 270], [0.72, 290, 270], [0.79, 300, 330], [1, 300, 330]], AT2 = [["f1", 372, 462], ["f2", 236, 440], ["f3", 426, 332]];
  function scene(p) {
    let i = 0; while (i < ST.length - 2 && p > ST[i + 1][0]) i++; let t = part(p, ST[i][0], ST[i + 1][0]); t = t * t * (3 - 2 * t); const x = ST[i][1] + (ST[i + 1][1] - ST[i][1]) * t + Math.sin(p * 90) * 4, y = ST[i][2] + (ST[i + 1][2] - ST[i][2]) * t + Math.cos(p * 70) * 4;
    ec.forEach((c, n) => { const one = c.parentNode.id === "fg"; c.setAttribute("cx", x + (one ? -172 : n % 2 ? 136 : -136)); c.setAttribute("cy", y - (one ? 40 : 0)); });
    AT2.forEach(([k, a, b], n) => $(k).setAttribute("transform", `translate(${a} ${b}) rotate(${n === 1 ? 0 : Math.sin(p * 80) * 14} 0 0)`));
    const o = part(p, 0.79, 0.84); $("f4").style.opacity = o; $("f4").setAttribute("transform", `translate(300 ${330 + (1 - o) * 260})`);
    const s = p > 0.08 && p < 0.25 ? "Leaf" : p > 0.33 && p < 0.48 ? "Stick" : p > 0.56 && p < 0.73 ? "Leaf" : p > 0.83 ? "OH" : ""; $("tx").style.opacity = s ? 1 : 0; if (s) $("tt").textContent = s;
  }
  const AT = [0, 0.25, 0.48, 0.74]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
