// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Background: chip-layout style routing grid with signal pulses
const canvas = document.getElementById("chip-bg");
const ctx = canvas.getContext("2d");
const GRID = 40;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let traces = [];
let pulses = [];

function buildTraces() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const cols = Math.ceil(canvas.width / GRID);
  const rows = Math.ceil(canvas.height / GRID);
  const count = Math.round((cols * rows) / 18);
  traces = [];
  for (let i = 0; i < count; i++) {
    let x = Math.floor(Math.random() * cols);
    let y = Math.floor(Math.random() * rows);
    const pts = [[x, y]];
    const segs = 2 + Math.floor(Math.random() * 3);
    for (let s = 0; s < segs; s++) {
      const len = 1 + Math.floor(Math.random() * 4);
      if (s % 2 === 0) x += Math.random() < 0.5 ? len : -len;
      else y += Math.random() < 0.5 ? len : -len;
      pts.push([x, y]);
    }
    traces.push(pts.map(([px, py]) => [px * GRID, py * GRID]));
  }
  pulses = traces
    .filter(() => Math.random() < 0.25)
    .map((t) => ({ t, p: Math.random(), speed: 0.002 + Math.random() * 0.004 }));
}

function pathLength(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++)
    len += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
  return len;
}

function pointAt(pts, frac) {
  let target = pathLength(pts) * frac;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const seg = Math.abs(bx - ax) + Math.abs(by - ay);
    if (target <= seg) {
      const r = seg ? target / seg : 0;
      return [ax + (bx - ax) * r, ay + (by - ay) * r];
    }
    target -= seg;
  }
  return pts[pts.length - 1];
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(54, 226, 180, 0.12)";
  ctx.lineWidth = 1.5;
  for (const pts of traces) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = "rgba(54, 226, 180, 0.25)";
    for (const [x, y] of [pts[0], pts[pts.length - 1]]) ctx.fillRect(x - 3, y - 3, 6, 6);
  }
  for (const pulse of pulses) {
    const [x, y] = pointAt(pulse.t, pulse.p);
    ctx.fillStyle = "rgba(245, 185, 66, 0.9)";
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    pulse.p = (pulse.p + pulse.speed) % 1;
  }
  if (!reduceMotion) requestAnimationFrame(draw);
}

buildTraces();
draw();
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    buildTraces();
    if (reduceMotion) draw();
  }, 200);
});

// Floorplan status readout
const status = document.querySelector(".die-status");
const defaultStatus = status ? status.textContent : "";
document.querySelectorAll(".blk").forEach((blk) => {
  const show = () => (status.textContent = "> " + blk.dataset.desc);
  const reset = () => (status.textContent = defaultStatus);
  blk.addEventListener("mouseenter", show);
  blk.addEventListener("focus", show);
  blk.addEventListener("mouseleave", reset);
  blk.addEventListener("blur", reset);
});

// Timing closure: bars go from violated (red) to met (green) when scrolled into view
const timing = document.getElementById("timing");
if (timing) {
  if (!("IntersectionObserver" in window) || reduceMotion) {
    timing.classList.add("closed");
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setTimeout(() => timing.classList.add("closed"), 400);
            io.disconnect();
          }
        });
      },
      { threshold: 0.6 }
    );
    io.observe(timing);
  }
}

// Clock H-tree: start the clock when visible, highlight a leaf's path on hover/focus
const htree = document.getElementById("htree");
if (htree) {
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => entries.forEach((e) => htree.classList.toggle("ticking", e.isIntersecting)),
      { threshold: 0.25 }
    ).observe(htree);
  } else {
    htree.classList.add("ticking");
  }
  // Mobile spine should stop at the last sink pin
  const setSpine = () => {
    const leaves = htree.querySelectorAll(".leaf");
    let last = leaves[0];
    leaves.forEach((l) => { if (l.offsetTop > last.offsetTop) last = l; });
    const end = htree.offsetHeight - (last.offsetTop + last.offsetHeight / 2);
    htree.style.setProperty("--spine-end", end + "px");
  };
  setSpine();
  window.addEventListener("resize", setSpine);
  window.addEventListener("load", setSpine);

  htree.querySelectorAll(".leaf").forEach((leaf) => {
    const wire = htree.querySelector(`.wire[data-leaf="${leaf.dataset.leaf}"]`);
    const on = () => wire && wire.classList.add("hot");
    const off = () => wire && wire.classList.remove("hot");
    leaf.addEventListener("mouseenter", on);
    leaf.addEventListener("focus", on);
    leaf.addEventListener("mouseleave", off);
    leaf.addEventListener("blur", off);
  });
}

// Tap / Enter toggles the CTS card's extra sketch (touch screens have no hover)
const ctsCard = document.querySelector(".leaf-l1");
if (ctsCard) {
  const toggle = () => ctsCard.classList.toggle("open");
  ctsCard.addEventListener("click", toggle);
  ctsCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
  });
}
