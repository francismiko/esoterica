// Imperative SVG visualizations. Each factory returns { play(alive), final() }.
// The algorithms drawn here are the real ones (Kruskal / ear clipping /
// Lagrange–Gauss), verified for convergence on this exact data.

const SVGNS = "http://www.w3.org/2000/svg";

function el(tag, attrs, parent) {
  const n = document.createElementNS(SVGNS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const raf = () => new Promise((r) => requestAnimationFrame(r));
const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
function tween(dur, alive, fn) {
  return new Promise((res) => {
    const t0 = performance.now();
    (function step(t) {
      if (!alive()) return res();
      const p = Math.min(1, (t - t0) / dur);
      fn(ease(p));
      p < 1 ? requestAnimationFrame(step) : res();
    })(t0);
  });
}

export const vizzes = {};

/* ================= 之一 minor ================= */
vizzes.minor = (svg) => {
  const gGraph = el("g", {}, svg);
  const shelf = el("g", {}, svg);
  el("text", { x: 380, y: 34, class: "sv-text-ink" }, shelf).textContent =
    "平面图的障碍集（已知，仅两个）";
  const k5c = { x: 440, y: 105, r: 42 };
  const k5pts = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    k5pts.push([k5c.x + k5c.r * Math.cos(a), k5c.y + k5c.r * Math.sin(a)]);
  }
  for (let i = 0; i < 5; i++)
    for (let j = i + 1; j < 5; j++)
      el(
        "line",
        { x1: k5pts[i][0], y1: k5pts[i][1], x2: k5pts[j][0], y2: k5pts[j][1], class: "sv-edge" },
        shelf,
      );
  for (const p of k5pts) el("circle", { cx: p[0], cy: p[1], r: 3.4, class: "sv-node-acc" }, shelf);
  el("text", { x: 440, y: 172, "text-anchor": "middle", class: "sv-text" }, shelf).textContent =
    "K₅";
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      el("line", { x1: 530 + i * 36, y1: 72, x2: 530 + j * 36, y2: 140, class: "sv-edge" }, shelf);
  for (let i = 0; i < 3; i++) {
    el("circle", { cx: 530 + i * 36, cy: 72, r: 3.4, class: "sv-node-acc" }, shelf);
    el("circle", { cx: 530 + i * 36, cy: 140, r: 3.4, class: "sv-node-acc" }, shelf);
  }
  el("text", { x: 566, y: 172, "text-anchor": "middle", class: "sv-text" }, shelf).textContent =
    "K₃,₃";
  el("line", { x1: 380, y1: 200, x2: 620, y2: 200, class: "sv-edge-faint" }, shelf);
  el("text", { x: 380, y: 232, class: "sv-text-ink" }, shelf).textContent =
    "环面图：障碍 ≥ 17,500 个，未穷尽";
  el("text", { x: 380, y: 262, class: "sv-text-acc" }, shelf).textContent =
    "一般图族 𝓕：有限 · 存在 · 未知";
  el("text", { x: 380, y: 292, class: "sv-text" }, shelf).textContent =
    "Obs(𝓕) = { ？, ？, … , ？ }";
  el("text", { x: 30, y: 34, class: "sv-text-ink" }, svg).textContent = "取 minor：反复收缩边";
  const opNote = el("text", { x: 30, y: 340, class: "sv-text-acc" }, svg);

  const N0 = 12,
    CX = 185,
    CY = 195,
    R = 118;
  let nodes, edges, elsE, elsN;
  function build() {
    const rnd = mulberry32(7);
    nodes = [];
    for (let i = 0; i < N0; i++) {
      const a = (i * 2 * Math.PI) / N0 + (rnd() - 0.5) * 0.3;
      const r = R * (0.72 + rnd() * 0.38);
      nodes.push({ x: CX + r * Math.cos(a), y: CY + r * Math.sin(a), alive: true });
    }
    edges = [];
    for (let i = 0; i < N0; i++) edges.push([i, (i + 1) % N0]);
    for (let i = 0; i < N0; i += 3) edges.push([i, (i + 4) % N0]);
    draw();
  }
  function draw() {
    gGraph.textContent = "";
    elsE = edges.map(([u, v]) =>
      el(
        "line",
        { x1: nodes[u].x, y1: nodes[u].y, x2: nodes[v].x, y2: nodes[v].y, class: "sv-edge-strong" },
        gGraph,
      ),
    );
    elsN = nodes.map((n) =>
      n.alive ? el("circle", { cx: n.x, cy: n.y, r: 4.5, class: "sv-node" }, gGraph) : null,
    );
  }
  function refresh() {
    edges.forEach(([u, v], i) => {
      const L = elsE[i];
      L.setAttribute("x1", nodes[u].x);
      L.setAttribute("y1", nodes[u].y);
      L.setAttribute("x2", nodes[v].x);
      L.setAttribute("y2", nodes[v].y);
    });
    nodes.forEach((n, i) => {
      if (elsN[i]) {
        elsN[i].setAttribute("cx", n.x);
        elsN[i].setAttribute("cy", n.y);
      }
    });
  }
  async function play(alive) {
    const rnd = mulberry32(21);
    build();
    while (alive()) {
      const liveCount = nodes.filter((n) => n.alive).length;
      if (liveCount <= 5) {
        opNote.textContent = "…直到只剩一小撮 —— minor 到手";
        await sleep(1800);
        if (!alive()) return;
        await tween(500, alive, (p) => gGraph.setAttribute("opacity", 1 - p));
        build();
        gGraph.setAttribute("opacity", 1);
        continue;
      }
      const cand = edges.filter(([u, v]) => u !== v);
      const [u, v] = cand[Math.floor(rnd() * cand.length)];
      opNote.textContent = `收缩边 (${u}, ${v})`;
      const from = { x: nodes[u].x, y: nodes[u].y },
        to = { x: nodes[v].x, y: nodes[v].y };
      await tween(650, alive, (p) => {
        nodes[u].x = from.x + (to.x - from.x) * p;
        nodes[u].y = from.y + (to.y - from.y) * p;
        refresh();
      });
      if (!alive()) return;
      nodes[u].alive = false;
      const seen = new Set();
      const next = [];
      for (let [a, b] of edges) {
        if (a === u) a = v;
        if (b === u) b = v;
        if (a === b) continue;
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (!seen.has(key)) {
          seen.add(key);
          next.push([a, b]);
        }
      }
      edges = next;
      draw();
      await sleep(420);
    }
  }
  function final() {
    build();
    opNote.textContent = "收缩边 → 得到 minor";
  }
  return { play, final };
};

/* ================= 之二 mst (Kruskal) ================= */
vizzes.mst = (svg) => {
  const rnd = mulberry32(11);
  const pts = [];
  for (let i = 0; i < 42; i++) pts.push({ x: 40 + rnd() * 560, y: 46 + rnd() * 260 });
  const allE = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      allE.push({ i, j, d });
    }
  allE.sort((a, b) => a.d - b.d);
  const parent = pts.map((_, i) => i);
  const find = (x) => {
    let root = x;
    while (parent[root] !== root) root = parent[root];
    while (parent[x] !== root) {
      const next = parent[x];
      parent[x] = root;
      x = next;
    }
    return root;
  };
  const steps = [];
  let accepted = 0;
  for (const e of allE) {
    const a = find(e.i),
      b = find(e.j);
    if (a !== b) {
      parent[a] = b;
      steps.push({ ...e, ok: true });
      accepted++;
    } else if (e.d < 130) steps.push({ ...e, ok: false });
    if (accepted === pts.length - 1) break;
  }
  const gE = el("g", {}, svg);
  for (const p of pts) el("circle", { cx: p.x, cy: p.y, r: 2.8, class: "sv-node" }, svg);
  const counter = el("text", { x: 30, y: 340, class: "sv-text-acc" }, svg);
  el("text", { x: 610, y: 340, "text-anchor": "end", class: "sv-text" }, svg).textContent =
    "T*(m,n) = ?　∈ [ O(m),  O(m·α(m,n)) ]";
  function line(e, cls) {
    return el(
      "line",
      { x1: pts[e.i].x, y1: pts[e.i].y, x2: pts[e.j].x, y2: pts[e.j].y, class: cls },
      gE,
    );
  }
  async function play(alive) {
    while (alive()) {
      gE.textContent = "";
      let acc = 0;
      for (const s of steps) {
        if (!alive()) return;
        if (s.ok) {
          const L = line(s, "sv-edge-acc");
          L.setAttribute("opacity", 0);
          await tween(70, alive, (p) => L.setAttribute("opacity", p));
          acc++;
          counter.textContent = `Kruskal：已接受 ${acc} / ${pts.length - 1} 条`;
        } else {
          const L = line(s, "sv-edge-faint");
          L.setAttribute("stroke-dasharray", "3 4");
          await sleep(46);
          if (!alive()) return;
          L.remove();
        }
      }
      counter.textContent = `完成：n−1 = ${pts.length - 1} 条边，总权重最小`;
      await sleep(2600);
    }
  }
  function final() {
    gE.textContent = "";
    for (const s of steps) if (s.ok) line(s, "sv-edge-acc");
    counter.textContent = `最小生成树：${pts.length - 1} 条边`;
  }
  return { play, final };
};

/* ================= 之三 zigzag ================= */
vizzes.zigzag = (svg) => {
  const CX = 235,
    CY = 165,
    R = 108,
    N = 16;
  const ring = (i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
    return [CX + R * Math.cos(a), CY + R * Math.sin(a)];
  };
  const panels = [];
  const mk = () => el("g", { opacity: 0 }, svg);
  const A = mk();
  for (let i = 0; i < N; i++) {
    const [x1, y1] = ring(i),
      [x2, y2] = ring((i + 1) % N);
    el("line", { x1, y1, x2, y2, class: "sv-edge-strong" }, A);
  }
  for (let i = 0; i < N; i++) {
    const [x, y] = ring(i);
    el("circle", { cx: x, cy: y, r: 4, class: "sv-node" }, A);
  }
  panels.push({ g: A, gap: 0.08, label: "G：圈图 —— 度数 2，谱隙微小，随机游走极慢" });
  const B = mk();
  for (let i = 0; i < N; i++) {
    for (const step of [1, 2]) {
      const [x1, y1] = ring(i),
        [x2, y2] = ring((i + step) % N);
      el("line", { x1, y1, x2, y2, class: step === 1 ? "sv-edge-strong" : "sv-edge-acc" }, B);
    }
  }
  for (let i = 0; i < N; i++) {
    const [x, y] = ring(i);
    el("circle", { cx: x, cy: y, r: 4, class: "sv-node" }, B);
  }
  panels.push({ g: B, gap: 0.34, label: "G²：谱隙翻倍 —— 代价是度数也翻倍，不能白拿" });
  const C = mk();
  const cluster = (i) => {
    const [cx, cy] = ring(i);
    const pts = [];
    for (let k = 0; k < 3; k++) {
      const a = i * 0.7 + (k * 2 * Math.PI) / 3;
      pts.push([cx + 11 * Math.cos(a), cy + 11 * Math.sin(a)]);
    }
    return pts;
  };
  for (let i = 0; i < N; i++) {
    const p = cluster(i),
      q = cluster((i + 1) % N);
    for (let k = 0; k < 3; k++)
      el(
        "line",
        {
          x1: p[k][0],
          y1: p[k][1],
          x2: p[(k + 1) % 3][0],
          y2: p[(k + 1) % 3][1],
          class: "sv-edge-acc",
        },
        C,
      );
    let best = null;
    for (const a of p)
      for (const b of q) {
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (!best || d < best.d) best = { a, b, d };
      }
    el(
      "line",
      { x1: best.a[0], y1: best.a[1], x2: best.b[0], y2: best.b[1], class: "sv-edge-strong" },
      C,
    );
  }
  for (let i = 0; i < N; i++)
    for (const [x, y] of cluster(i)) el("circle", { cx: x, cy: y, r: 3, class: "sv-node" }, C);
  panels.push({ g: C, gap: 0.3, label: "G² ⓩ H：每点炸成小圈 —— 度数回到常数，谱隙几乎没丢" });

  const label = el("text", { x: 30, y: 34, class: "sv-text-ink" }, svg);
  el("text", { x: 420, y: 296, class: "sv-text" }, svg).textContent = "谱隙 (spectral gap)";
  el("line", { x1: 420, y1: 312, x2: 610, y2: 312, class: "sv-bar-track" }, svg);
  const bar = el("line", { x1: 420, y1: 312, x2: 421, y2: 312, class: "sv-bar-fill" }, svg);
  const iter = el("text", { x: 420, y: 344, class: "sv-text-acc" }, svg);

  let cur = 0;
  async function show(idx, alive) {
    const from = panels[cur],
      to = panels[idx];
    const g0 = parseFloat(bar.getAttribute("x2")) - 420;
    const g1 = (190 * to.gap) / 0.4;
    await tween(600, alive, (p) => {
      from.g.setAttribute("opacity", 1 - p);
      to.g.setAttribute("opacity", p);
      bar.setAttribute("x2", 420 + g0 + (g1 - g0) * p);
    });
    label.textContent = to.label;
    cur = idx;
  }
  async function play(alive) {
    panels.forEach((p, i) => {
      p.g.setAttribute("opacity", i === 0 ? 1 : 0);
    });
    cur = 0;
    label.textContent = panels[0].label;
    bar.setAttribute("x2", 420 + (190 * panels[0].gap) / 0.4);
    let round = 0;
    while (alive()) {
      iter.textContent = `第 ${round + 1} 轮迭代（共 O(log n) 轮）`;
      await sleep(2400);
      if (!alive()) return;
      await show(1, alive);
      if (!alive()) return;
      await sleep(2400);
      if (!alive()) return;
      await show(2, alive);
      if (!alive()) return;
      await sleep(2400);
      if (!alive()) return;
      await show(0, alive);
      round++;
    }
  }
  function final() {
    panels.forEach((p, i) => {
      p.g.setAttribute("opacity", i === 2 ? 1 : 0);
    });
    label.textContent = panels[2].label;
    bar.setAttribute("x2", 420 + (190 * panels[2].gap) / 0.4);
    iter.textContent = "O(log n) 轮后：expander";
    cur = 2;
  }
  return { play, final };
};

/* ================= 之四 ear clipping (real) ================= */
vizzes.ear = (svg) => {
  const CX = 320,
    CY = 190;
  const radii = [150, 95, 160, 105, 88, 150, 120, 165, 92, 140, 100, 155, 90, 130];
  const basePoly = radii.map((r, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / radii.length;
    return { x: CX + Math.cos(a) * r * 1.75, y: CY + Math.sin(a) * r * 0.92, id: i };
  });
  const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const orient = Math.sign(
    basePoly.reduce((s, p, i) => {
      const q = basePoly[(i + 1) % basePoly.length];
      return s + (p.x * q.y - q.x * p.y);
    }, 0),
  );
  const inTri = (p, a, b, c) =>
    orient * cross(a, b, p) >= 0 && orient * cross(b, c, p) >= 0 && orient * cross(c, a, p) >= 0;
  function isEar(poly, i) {
    const n = poly.length;
    const a = poly[(i + n - 1) % n],
      b = poly[i],
      c = poly[(i + 1) % n];
    if (orient * cross(a, b, c) <= 0) return false;
    for (const p of poly) if (p !== a && p !== b && p !== c && inTri(p, a, b, c)) return false;
    return true;
  }
  const clips = [];
  {
    const poly = basePoly.slice();
    let guard = 0;
    while (poly.length > 3 && guard++ < 200) {
      let done = false;
      for (let i = 0; i < poly.length && !done; i++) {
        if (isEar(poly, i)) {
          const n = poly.length;
          clips.push([poly[(i + n - 1) % n], poly[i], poly[(i + 1) % n]]);
          poly.splice(i, 1);
          done = true;
        }
      }
      if (!done) break;
    }
    if (poly.length === 3) clips.push([poly[0], poly[1], poly[2]]);
  }
  const gTri = el("g", {}, svg);
  const outline = el(
    "polygon",
    {
      points: basePoly.map((p) => `${p.x},${p.y}`).join(" "),
      fill: "none",
      class: "sv-edge-strong",
    },
    svg,
  );
  outline.setAttribute("stroke-width", "1.8");
  const note = el("text", { x: 30, y: 340, class: "sv-text-acc" }, svg);
  const tag = el("text", { x: 30, y: 34, class: "sv-text" }, svg);
  tag.textContent = "耳切法 O(n²) — 真实运行";
  const triEl = (t) =>
    el(
      "polygon",
      {
        points: t.map((p) => `${p.x},${p.y}`).join(" "),
        class: "sv-tri",
      },
      gTri,
    );
  async function play(alive) {
    while (alive()) {
      gTri.textContent = "";
      for (let k = 0; k < clips.length; k++) {
        if (!alive()) return;
        note.textContent = `找到耳朵：顶点 v${clips[k][1].id} —— 切`;
        const t = triEl(clips[k]);
        t.setAttribute("class", "sv-tri-hot");
        await sleep(480);
        if (!alive()) return;
        t.setAttribute("class", "sv-tri");
      }
      note.textContent = `完成：${radii.length} 边形 → ${clips.length} 个三角形`;
      await sleep(2600);
    }
  }
  function final() {
    gTri.textContent = "";
    for (const c of clips) triEl(c);
    note.textContent = `${radii.length} 边形 → ${clips.length} 个三角形`;
  }
  return { play, final };
};

/* ================= 之五 iO ================= */
vizzes.io = (svg, root) => {
  const gate = (x, y, t, g) => {
    el("rect", { x, y, width: 40, height: 26, rx: 2, class: "sv-box" }, g);
    el(
      "text",
      { x: x + 20, y: y + 18, "text-anchor": "middle", class: "sv-text-ink" },
      g,
    ).textContent = t;
  };
  const wire = (x1, y1, x2, y2, g) => el("line", { x1, y1, x2, y2, class: "sv-edge" }, g);
  const gC = el("g", {}, svg);
  el("text", { x: 24, y: 30, class: "sv-text-ink" }, gC).textContent = "C₁ = (a∧b) ∨ ¬a";
  gate(80, 44, "∧", gC);
  gate(80, 84, "¬", gC);
  gate(160, 64, "∨", gC);
  wire(40, 50, 80, 51, gC);
  wire(40, 63, 80, 62, gC);
  wire(40, 97, 80, 97, gC);
  wire(120, 57, 160, 71, gC);
  wire(120, 97, 160, 83, gC);
  wire(200, 77, 250, 77, gC);
  el("text", { x: 30, y: 54, class: "sv-text" }, gC).textContent = "a";
  el("text", { x: 30, y: 68, class: "sv-text" }, gC).textContent = "b";
  el("text", { x: 30, y: 101, class: "sv-text" }, gC).textContent = "a";

  el("text", { x: 24, y: 210, class: "sv-text-ink" }, gC).textContent = "C₂ = ¬a ∨ b";
  gate(80, 224, "¬", gC);
  gate(160, 244, "∨", gC);
  wire(40, 237, 80, 237, gC);
  wire(120, 237, 160, 251, gC);
  wire(40, 264, 160, 263, gC);
  wire(200, 257, 250, 257, gC);
  el("text", { x: 30, y: 241, class: "sv-text" }, gC).textContent = "a";
  el("text", { x: 30, y: 268, class: "sv-text" }, gC).textContent = "b";
  el("text", { x: 24, y: 168, class: "sv-text-acc" }, gC).textContent = "真值表相同，电路不同";

  const iobox = el("rect", { x: 250, y: 40, width: 76, height: 280, class: "sv-box" }, svg);
  iobox.setAttribute("stroke-width", "1.4");
  const iot = el("text", { x: 288, y: 170, "text-anchor": "middle", class: "sv-text-acc" }, svg);
  iot.textContent = "iO";
  iot.setAttribute("font-size", "22");
  el("text", { x: 288, y: 196, "text-anchor": "middle", class: "sv-text" }, svg).textContent =
    "混淆器";
  wire(326, 100, 400, 100, svg);
  wire(326, 260, 400, 260, svg);
  el("text", { x: 396, y: 92, "text-anchor": "end", class: "sv-text" }, svg).textContent = "O₁ →";
  el("text", { x: 396, y: 252, "text-anchor": "end", class: "sv-text" }, svg).textContent = "O₂ →";

  const canvases = root.querySelectorAll("canvas[data-io]");
  const ctxs = [...canvases].map((c) => c.getContext("2d"));
  let frame = 0;
  function paintNoise() {
    const cs = getComputedStyle(document.documentElement);
    const paper = cs.getPropertyValue("--surface").trim();
    const ink = cs.getPropertyValue("--accent").trim();
    const rnd = mulberry32(1000 + frame); // SAME seed for both → indistinguishable
    const cells = [];
    for (let i = 0; i < 26 * 26; i++) cells.push(rnd());
    for (const ctx of ctxs) {
      for (let y = 0; y < 26; y++)
        for (let x = 0; x < 26; x++) {
          const v = cells[y * 26 + x];
          ctx.fillStyle = v > 0.5 ? ink : paper;
          ctx.globalAlpha = v > 0.5 ? 0.25 + v * 0.6 : 1;
          ctx.fillRect(x, y, 1, 1);
        }
      ctx.globalAlpha = 1;
    }
  }
  async function play(alive) {
    while (alive()) {
      frame++;
      paintNoise();
      await sleep(340);
    }
  }
  function final() {
    frame = 7;
    paintNoise();
  }
  return { play, final };
};

/* ================= 之六 fft butterfly ================= */
vizzes.fft = (svg) => {
  const cols = [120, 270, 420, 570],
    rows = [];
  for (let i = 0; i < 8; i++) rows.push(52 + i * 34);
  el("text", { x: 30, y: 34, class: "sv-text-ink" }, svg).textContent = "8 点 FFT · 3 级蝶形";
  const stageNote = el("text", { x: 30, y: 340, class: "sv-text-acc" }, svg);
  el("text", { x: 610, y: 340, "text-anchor": "end", class: "sv-text" }, svg).textContent =
    "HvdH：同构操作 × 1729 维";
  const stages = [];
  for (let s = 0; s < 3; s++) {
    const g = el("g", {}, svg);
    const lines = [];
    for (let i = 0; i < 8; i++) {
      lines.push(
        el("line", { x1: cols[s], y1: rows[i], x2: cols[s + 1], y2: rows[i], class: "sv-edge" }, g),
      );
      lines.push(
        el(
          "line",
          { x1: cols[s], y1: rows[i], x2: cols[s + 1], y2: rows[i ^ (1 << s)], class: "sv-edge" },
          g,
        ),
      );
    }
    stages.push({ g, lines });
  }
  for (const x of cols)
    for (const y of rows) el("circle", { cx: x, cy: y, r: 3.2, class: "sv-node" }, svg);
  const pulses = el("g", {}, svg);
  async function play(alive) {
    while (alive()) {
      for (const s of stages) for (const L of s.lines) L.setAttribute("class", "sv-edge");
      for (let s = 0; s < 3; s++) {
        if (!alive()) return;
        stageNote.textContent = `第 ${s + 1} 级：配对距离 ${1 << s}`;
        pulses.textContent = "";
        const dots = stages[s].lines.map(() =>
          el("circle", { r: 2.6, class: "sv-fill-acc" }, pulses),
        );
        await tween(900, alive, (p) => {
          stages[s].lines.forEach((L, k) => {
            const x1 = +L.getAttribute("x1"),
              y1 = +L.getAttribute("y1");
            const x2 = +L.getAttribute("x2"),
              y2 = +L.getAttribute("y2");
            dots[k].setAttribute("cx", x1 + (x2 - x1) * p);
            dots[k].setAttribute("cy", y1 + (y2 - y1) * p);
          });
        });
        pulses.textContent = "";
        for (const L of stages[s].lines) L.setAttribute("class", "sv-edge-acc");
        if (!alive()) return;
        await sleep(340);
      }
      stageNote.textContent = "3 级 = log₂ 8 —— 这就是 n log n 里的 log";
      await sleep(2400);
    }
  }
  function final() {
    for (const s of stages) for (const L of s.lines) L.setAttribute("class", "sv-edge-acc");
    stageNote.textContent = "3 级 = log₂ 8";
  }
  return { play, final };
};

/* ================= 数学·之一 kakeya2d (real deltoid tangent chords) ================= */
vizzes.kakeya2d = (svg) => {
  // --- panel A: needle spinning in a disc ---
  const AC = { x: 150, y: 178 },
    RA = 62; // needle length = 2·RA
  el("circle", { cx: AC.x, cy: AC.y, r: RA, class: "sv-edge-strong", fill: "none" }, svg);
  const needleA = el("line", { class: "sv-edge-acc" }, svg);
  el("text", { x: 150, y: 300, "text-anchor": "middle", class: "sv-text-ink" }, svg).textContent =
    "圆盘：面积 0.785·L²";

  // --- panel B: needle sliding along real tangent chords of a deltoid ---
  const a = 31,
    BC = { x: 460, y: 178 }; // needle length = 4a = 124
  const D = (f) => [
    BC.x + 2 * a * Math.cos(f) + a * Math.cos(2 * f),
    BC.y + 2 * a * Math.sin(f) - a * Math.sin(2 * f),
  ];
  const Dp = (f) => [-2 * Math.sin(f) - 2 * Math.sin(2 * f), 2 * Math.cos(f) - 2 * Math.cos(2 * f)];
  const path = [];
  for (let i = 0; i <= 240; i++) path.push(D((i / 240) * 2 * Math.PI));
  el(
    "polygon",
    { points: path.map((p) => `${p[0]},${p[1]}`).join(" "), class: "sv-edge-strong", fill: "none" },
    svg,
  );
  // precompute needle positions (tangent chords) — same numeric core verified offline
  const chords = [];
  {
    const M = 1200,
      N = 1500;
    const tang = [];
    for (let i = 0; i < M; i++) {
      const f = (i / M) * 2 * Math.PI;
      const [dx, dy] = Dp(f);
      if (Math.hypot(dx, dy) < 1e-3) {
        tang.push(null);
        continue;
      }
      tang.push(((Math.atan2(dy, dx) % Math.PI) + Math.PI) % Math.PI);
    }
    for (let s = 0; s < 90; s++) {
      const th = (s / 90) * Math.PI + 0.011;
      let bi = -1,
        bd = 1e9;
      for (let i = 0; i < M; i++) {
        if (tang[i] == null) continue;
        let d = Math.abs(tang[i] - (th % Math.PI));
        d = Math.min(d, Math.PI - d);
        if (d < bd) {
          bd = d;
          bi = i;
        }
      }
      const f0 = (bi / M) * 2 * Math.PI;
      const P = D(f0),
        u = [Math.cos(th), Math.sin(th)];
      const g = (f) => {
        const Q = D(f);
        return (Q[0] - P[0]) * u[1] - (Q[1] - P[1]) * u[0];
      };
      const pts = [P];
      let prev = g(0);
      for (let i = 1; i <= N; i++) {
        const f = (i / N) * 2 * Math.PI;
        const cur = g(f);
        if (prev < 0 !== cur < 0) {
          let lo = ((i - 1) / N) * 2 * Math.PI,
            hi = f;
          for (let k = 0; k < 26; k++) {
            const mid = (lo + hi) / 2;
            if (g(lo) < 0 !== g(mid) < 0) hi = mid;
            else lo = mid;
          }
          const fr = (lo + hi) / 2;
          const dd = Math.min(Math.abs(fr - f0), 2 * Math.PI - Math.abs(fr - f0));
          if (dd > 0.05) pts.push(D(fr));
        }
        prev = cur;
      }
      const proj = pts.map((p) => p[0] * u[0] + p[1] * u[1]);
      const A2 = pts[proj.indexOf(Math.min(...proj))],
        B2 = pts[proj.indexOf(Math.max(...proj))];
      chords.push([A2, B2]);
    }
  }
  const needleB = el("line", { class: "sv-edge-acc" }, svg);
  el("text", { x: 460, y: 300, "text-anchor": "middle", class: "sv-text-ink" }, svg).textContent =
    "deltoid：面积 0.393·L²";
  el("text", { x: 30, y: 34, class: "sv-text-ink" }, svg).textContent =
    "针长 L，原地掉头 180°，最少扫过多大面积？";
  const note = el("text", { x: 320, y: 344, "text-anchor": "middle", class: "sv-text-acc" }, svg);
  note.textContent = "Besicovitch (1919)：二维面积可任意小 —— 但三维的「维数」直到 2025 年才有答案";

  function draw(th) {
    const c = Math.cos(th) * RA,
      s = Math.sin(th) * RA;
    needleA.setAttribute("x1", AC.x - c);
    needleA.setAttribute("y1", AC.y - s);
    needleA.setAttribute("x2", AC.x + c);
    needleA.setAttribute("y2", AC.y + s);
    const [P, Q] = chords[Math.floor(((((th / Math.PI) % 1) + 1) % 1) * 90) % 90];
    needleB.setAttribute("x1", P[0]);
    needleB.setAttribute("y1", P[1]);
    needleB.setAttribute("x2", Q[0]);
    needleB.setAttribute("y2", Q[1]);
  }
  async function play(alive) {
    let th = 0;
    while (alive()) {
      th += 0.012;
      draw(th);
      await raf();
    }
  }
  function final() {
    draw(0.6);
  }
  return { play, final };
};

/* ================= 数学·之二 fourier (real partial sums) ================= */
vizzes.fourier = (svg) => {
  const C = { x: 150, y: 175 },
    S = 62;
  const gChain = el("g", {}, svg);
  const wave = el("polyline", { class: "sv-edge-acc", fill: "none" }, svg);
  const link = el("line", { class: "sv-edge-faint", "stroke-dasharray": "3 4" }, svg);
  el("text", { x: 30, y: 34, class: "sv-text-ink" }, svg).textContent =
    "方波 = 奇次正弦的无穷和（真实部分和）";
  const note = el("text", { x: 30, y: 344, class: "sv-text-acc" }, svg);
  el("line", { x1: 300, y1: 175, x2: 620, y2: 175, class: "sv-edge-faint" }, svg);
  const buf = [];
  function draw(t, N) {
    gChain.textContent = "";
    let x = C.x,
      y = C.y;
    for (let i = 0; i < N; i++) {
      const k = 2 * i + 1,
        r = (4 / Math.PI / k) * S;
      el("circle", { cx: x, cy: y, r, class: "sv-edge", fill: "none" }, gChain);
      const nx = x + r * Math.cos(k * t),
        ny = y + r * Math.sin(k * t);
      el("line", { x1: x, y1: y, x2: nx, y2: ny, class: "sv-edge-strong" }, gChain);
      x = nx;
      y = ny;
    }
    el("circle", { cx: x, cy: y, r: 3, class: "sv-fill-acc" }, gChain);
    buf.unshift(y);
    if (buf.length > 320) buf.pop();
    wave.setAttribute("points", buf.map((v, i) => `${300 + i},${v}`).join(" "));
    link.setAttribute("x1", x);
    link.setAttribute("y1", y);
    link.setAttribute("x2", 300);
    link.setAttribute("y2", buf[0]);
  }
  async function play(alive) {
    let t = 0,
      N = 1,
      tick = 0;
    buf.length = 0;
    while (alive()) {
      t += 0.045;
      tick++;
      if (tick % 300 === 0) {
        N = (N % 5) + 1;
        buf.length = 0;
      }
      draw(t, N);
      note.textContent = `前 ${N} 项：k = ${Array.from({ length: N }, (_, i) => 2 * i + 1).join(", ")}　${N >= 4 ? "—— 越来越方，但角上 9% 的 Gibbs 过冲永不消失" : ""}`;
      await raf();
    }
  }
  function final() {
    buf.length = 0;
    for (let i = 0; i < 320; i++) buf.push(0);
    for (let i = 319; i >= 0; i--) {
      let y = C.y;
      for (let k = 1; k <= 9; k += 2)
        y += (4 / Math.PI / k) * S * Math.sin(k * (0.045 * (320 - i)));
      buf[i] = y;
    }
    draw(0.045 * 320, 5);
    note.textContent = "前 5 项：k = 1, 3, 5, 7, 9";
  }
  return { play, final };
};

/* ================= 数学·之三 collatz (real trajectories) ================= */
vizzes.collatz = (svg) => {
  const STARTS = [27, 97, 871, 6171];
  const trajs = STARTS.map((s) => {
    let n = s;
    const a = [n];
    while (n !== 1) {
      n = n % 2 ? 3 * n + 1 : n / 2;
      a.push(n);
    }
    return a;
  });
  const maxStep = Math.max(...trajs.map((t) => t.length - 1));
  const maxVal = Math.max(...trajs.map((t) => Math.max(...t)));
  const px = (i) => 40 + (i / maxStep) * 580;
  const py = (v) => 320 - (Math.log(v) / Math.log(maxVal)) * 275;
  el("text", { x: 30, y: 34, class: "sv-text-ink" }, svg).textContent =
    "冰雹轨道：偶数 ÷2，奇数 ×3+1（对数刻度，真实计算）";
  el("line", { x1: 40, y1: py(1), x2: 620, y2: py(1), class: "sv-edge-faint" }, svg);
  el("text", { x: 626, y: py(1) + 4, class: "sv-text" }, svg).textContent = "1";
  const gLines = el("g", {}, svg);
  const note = el("text", { x: 30, y: 344, class: "sv-text-acc" }, svg);
  const mkLine = (t, cls) =>
    el(
      "polyline",
      { points: t.map((v, i) => `${px(i)},${py(v)}`).join(" "), class: cls, fill: "none" },
      gLines,
    );
  async function play(alive) {
    while (alive()) {
      gLines.textContent = "";
      for (let k = 0; k < trajs.length; k++) {
        if (!alive()) return;
        const t = trajs[k];
        const L = el("polyline", { class: "sv-edge-acc", fill: "none" }, gLines);
        note.textContent = `n = ${STARTS[k]}：${t.length - 1} 步，最高冲到 ${Math.max(...t).toLocaleString()}`;
        for (let i = 2; i <= t.length; i += 2) {
          if (!alive()) return;
          L.setAttribute(
            "points",
            t
              .slice(0, i)
              .map((v, j) => `${px(j)},${py(v)}`)
              .join(" "),
          );
          await raf();
        }
        L.setAttribute("class", "sv-edge");
        await sleep(600);
      }
      note.textContent = "四条轨道全部落回 1 —— 但「所有数都会落回」至今无人能证明";
      await sleep(3000);
    }
  }
  function final() {
    gLines.textContent = "";
    for (const t of trajs) mkLine(t, "sv-edge");
    mkLine(trajs[0], "sv-edge-acc");
    note.textContent = "n = 27：111 步，峰值 9232";
  }
  return { play, final };
};

/* ================= 数学·之四 riemann (real ψ + explicit formula) ================= */
vizzes.riemann = (svg) => {
  const XMAX = 300;
  const lam = new Float64Array(XMAX + 1);
  const isC = new Uint8Array(XMAX + 1);
  for (let p = 2; p <= XMAX; p++) {
    if (isC[p]) continue;
    for (let q = 2 * p; q <= XMAX; q += p) isC[q] = 1;
    for (let q = p; q <= XMAX; q *= p) lam[q] = Math.log(p);
  }
  const psiV = new Float64Array(XMAX + 1);
  for (let n = 2; n <= XMAX; n++) psiV[n] = psiV[n - 1] + lam[n];
  const T = [
    14.134725, 21.02204, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073,
    48.005151, 49.773832, 52.970321, 56.446248, 59.347044, 60.831779, 65.112544,
  ];
  const px = (x) => 40 + ((x - 2) / (XMAX - 2)) * 580;
  const py = (v) => 322 - (Math.max(0, v) / XMAX) * 278;
  // exact staircase
  const stair = [];
  for (let n = 2; n <= XMAX; n++) {
    stair.push(`${px(n)},${py(psiV[n - 1])}`);
    stair.push(`${px(n)},${py(psiV[n])}`);
  }
  el("polyline", { points: stair.join(" "), class: "sv-edge-strong", fill: "none" }, svg);
  const approxLine = el("polyline", { class: "sv-edge-acc", fill: "none" }, svg);
  el("text", { x: 30, y: 34, class: "sv-text-ink" }, svg).textContent =
    "素数台阶 ψ(x)（墨）vs 零点显式公式（蓝）";
  const note = el("text", { x: 30, y: 344, class: "sv-text-acc" }, svg);
  el("text", { x: 610, y: 344, "text-anchor": "end", class: "sv-text" }, svg).textContent =
    "ψ(x) ≈ x − Σρ 2√x·cos(t·ln x − φ)/|ρ|";
  function approxPts(K) {
    const pts = [];
    for (let x = 2; x <= XMAX; x += 0.75) {
      let s = x - Math.log(2 * Math.PI) - 0.5 * Math.log(1 - x ** -2);
      for (let k = 0; k < K; k++) {
        const t = T[k],
          mod = Math.sqrt(0.25 + t * t),
          ph = Math.atan2(t, 0.5);
        s -= (2 * Math.sqrt(x) * Math.cos(t * Math.log(x) - ph)) / mod;
      }
      pts.push(`${px(x)},${py(s)}`);
    }
    return pts.join(" ");
  }
  async function play(alive) {
    while (alive()) {
      for (let K = 0; K <= T.length; K++) {
        if (!alive()) return;
        approxLine.setAttribute("points", approxPts(K));
        note.textContent =
          K === 0
            ? "0 个零点：只有光滑的 x —— 素数的位置无从谈起"
            : `已叠加 ${K} 个零点的波 —— 台阶正在浮现`;
        await sleep(K === 0 ? 1600 : 700);
      }
      note.textContent = "15 个零点：光滑曲线长出了素数台阶。黎曼猜想：所有零点都站在同一条线上";
      await sleep(3400);
    }
  }
  function final() {
    approxLine.setAttribute("points", approxPts(T.length));
    note.textContent = "15 个零点重建的素数台阶";
  }
  return { play, final };
};

/* ================= 之七 LLL / Lagrange–Gauss (real) ================= */
vizzes.lll = (svg) => {
  const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
  const states = [];
  {
    let b1 = [13, 8],
      b2 = [8, 5];
    states.push({ b1: [...b1], b2: [...b2], note: "初始基：又长，又近乎平行" });
    let guard = 0;
    while (guard++ < 30) {
      const r = Math.round(dot2(b2, b1) / dot2(b1, b1));
      if (r !== 0) {
        b2 = [b2[0] - r * b1[0], b2[1] - r * b1[1]];
        states.push({ b1: [...b1], b2: [...b2], note: `尺寸约减：b₂ ← b₂ − (${r})·b₁` });
      }
      if (dot2(b2, b2) < dot2(b1, b1)) {
        [b1, b2] = [b2, b1];
        states.push({ b1: [...b1], b2: [...b2], note: "b₂ 更短了 —— 交换 b₁ ↔ b₂" });
      } else if (r === 0) break;
    }
    states.push({ b1: [...b1], b2: [...b2], note: "约减完成：这其实就是 ℤ²" });
  }
  const S = 21,
    OX = 175,
    OY = 272;
  const toScr = (v) => [OX + v[0] * S, OY - v[1] * S];
  for (let i = -8; i <= 23; i++)
    for (let j = -4; j <= 12; j++) {
      const [x, y] = toScr([i, j]);
      if (x > 14 && x < 626 && y > 14 && y < 346)
        el("circle", { cx: x, cy: y, r: 1.4, class: "sv-dot-faint" }, svg);
    }
  el("circle", { cx: OX, cy: OY, r: 3.2, class: "sv-node-acc" }, svg);
  const mkVec = (cls) => {
    const g = el("g", {}, svg);
    const L = el("line", { x1: OX, y1: OY, class: cls }, g);
    const head = el(
      "circle",
      { r: 3.6, class: cls === "sv-edge-acc" ? "sv-fill-acc" : "sv-node" },
      g,
    );
    return { L, head };
  };
  const v1 = mkVec("sv-edge-acc"),
    v2 = mkVec("sv-edge-strong");
  const lab1 = el("text", { class: "sv-text-acc" }, svg);
  const lab2 = el("text", { class: "sv-text-ink" }, svg);
  const note = el("text", { x: 30, y: 340, class: "sv-text-acc" }, svg);
  const norms = el("text", { x: 610, y: 340, "text-anchor": "end", class: "sv-text" }, svg);
  el("text", { x: 30, y: 34, class: "sv-text-ink" }, svg).textContent =
    "Lagrange–Gauss 约减（LLL 的二维原型）";
  function render(b1, b2) {
    const [x1, y1] = toScr(b1),
      [x2, y2] = toScr(b2);
    v1.L.setAttribute("x2", x1);
    v1.L.setAttribute("y2", y1);
    v1.head.setAttribute("cx", x1);
    v1.head.setAttribute("cy", y1);
    v2.L.setAttribute("x2", x2);
    v2.L.setAttribute("y2", y2);
    v2.head.setAttribute("cx", x2);
    v2.head.setAttribute("cy", y2);
    lab1.setAttribute("x", x1 + 8);
    lab1.setAttribute("y", y1 - 6);
    lab1.textContent = "b₁";
    lab2.setAttribute("x", x2 + 8);
    lab2.setAttribute("y", y2 - 6);
    lab2.textContent = "b₂";
    norms.textContent = `‖b₁‖ = ${Math.hypot(...b1).toFixed(2)}　‖b₂‖ = ${Math.hypot(...b2).toFixed(2)}`;
  }
  const lerpV = (a, b, p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  async function play(alive) {
    while (alive()) {
      render(states[0].b1, states[0].b2);
      note.textContent = states[0].note;
      await sleep(1500);
      for (let k = 1; k < states.length; k++) {
        if (!alive()) return;
        const A = states[k - 1],
          B = states[k];
        note.textContent = B.note;
        await tween(620, alive, (p) => render(lerpV(A.b1, B.b1, p), lerpV(A.b2, B.b2, p)));
        if (!alive()) return;
        await sleep(760);
      }
      await sleep(2600);
    }
  }
  function final() {
    const last = states[states.length - 1];
    render(last.b1, last.b2);
    note.textContent = last.note;
  }
  return { play, final };
};
