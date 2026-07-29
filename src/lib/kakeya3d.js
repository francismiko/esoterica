// 3D Kakeya tube family — three.js. A thin tube for (almost) every direction
// on the hemisphere; Wang–Zahl 2025: no matter how you pack them, the union
// has Hausdorff dimension 3.
import {
  AmbientLight,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { mulberry32 } from "./vizzes.js";

const raf = () => new Promise((r) => requestAnimationFrame(r));

export function kakeya3d(canvas, root) {
  const N = 140;
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 16 / 9, 0.1, 100);
  camera.position.set(0, 0.6, 4.6);
  camera.lookAt(0, 0, 0);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  scene.add(new AmbientLight(0xffffff, 1.1));
  const dir = new DirectionalLight(0xffffff, 1.6);
  dir.position.set(2, 3, 4);
  scene.add(dir);

  const group = new Group();
  scene.add(group);
  const geo = new CylinderGeometry(0.028, 0.028, 2.4, 6, 1, true);
  const up = new Vector3(0, 1, 0);
  const rnd = mulberry32(77);
  const mats = [];
  const tubes = [];
  // Fibonacci hemisphere: one direction per tube, small seeded offsets
  const GA = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const z = (i + 0.5) / N; // hemisphere only (tubes are symmetric)
    const r = Math.sqrt(1 - z * z),
      a = GA * i;
    const d = new Vector3(r * Math.cos(a), z, r * Math.sin(a));
    const m = new MeshLambertMaterial({ transparent: true, opacity: 0.82 });
    mats.push(m);
    const mesh = new Mesh(geo, m);
    mesh.quaternion.copy(new Quaternion().setFromUnitVectors(up, d));
    mesh.position.set((rnd() - 0.5) * 0.55, (rnd() - 0.5) * 0.55, (rnd() - 0.5) * 0.55);
    mesh.visible = false;
    tubes.push(mesh);
    group.add(mesh);
  }

  const note = root.querySelector(".k3d-note");
  let dragging = false,
    px0 = 0,
    py0 = 0,
    userSpun = false;
  const onDown = (e) => {
    dragging = true;
    px0 = e.clientX;
    py0 = e.clientY;
  };
  const onMove = (e) => {
    if (!dragging) return;
    userSpun = true;
    group.rotation.y += (e.clientX - px0) * 0.008;
    group.rotation.x += (e.clientY - py0) * 0.008;
    px0 = e.clientX;
    py0 = e.clientY;
  };
  const onUp = () => {
    dragging = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  addEventListener("pointermove", onMove);
  addEventListener("pointerup", onUp);

  function fit() {
    const w = canvas.clientWidth || 640;
    const h = Math.round((w * 9) / 16);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(dpr);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function theme() {
    const cs = getComputedStyle(document.documentElement);
    const acc = new Color(cs.getPropertyValue("--accent").trim() || "#1b365d");
    mats.forEach((m, i) => {
      m.color.copy(acc).offsetHSL(0, 0, (i % 7) * 0.015);
    });
  }

  async function play(alive) {
    fit();
    theme();
    let shown = 0,
      t = 0;
    while (alive()) {
      t += 0.016;
      if (shown < N && t > 0.5) {
        shown = Math.min(N, shown + 2);
        for (let i = 0; i < shown; i++) tubes[i].visible = true;
        if (note) note.textContent = `方向 ${shown} / ${N} —— 每个方向一根 δ-管`;
      } else if (shown >= N && note) {
        note.textContent =
          "王虹 & Joshua Zahl (2025)：无论怎么挪动这些管子，它们并集的维数必须 = 3（可拖动旋转）";
      }
      if (!dragging && !userSpun) group.rotation.y += 0.004;
      else if (!dragging) group.rotation.y += 0.0012;
      renderer.render(scene, camera);
      await raf();
    }
  }
  function final() {
    fit();
    theme();
    tubes.forEach((m) => {
      m.visible = true;
    });
    if (note) note.textContent = "140 个方向的 δ-管：并集维数 = 3（Wang–Zahl 2025）";
    renderer.render(scene, camera);
  }
  function dispose() {
    canvas.removeEventListener("pointerdown", onDown);
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerup", onUp);
    geo.dispose();
    for (const m of mats) m.dispose();
    renderer.dispose();
  }
  return { play, final, dispose };
}
