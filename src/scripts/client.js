// Viz lifecycle + keyboard paging, View-Transitions-aware.
// three.js stays in its own lazy chunk: only pages with a canvas viz fetch it.
import { navigate } from "astro:transitions/client";

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

const loadFactory = async (name, kind) => {
  if (kind === "canvas") {
    const m = await import("../lib/kakeya3d.js");
    return m[name];
  }
  const m = await import("../lib/vizzes.js");
  return m.vizzes[name];
};

// Active instances of the current page, torn down on swap.
let active = [];

async function mountViz(fig) {
  const name = fig.dataset.viz;
  const kind = fig.dataset.kind ?? "svg";
  const host = kind === "canvas" ? fig.querySelector("canvas.k3d") : fig.querySelector("svg");
  if (!host) return;
  const factory = await loadFactory(name, kind);
  if (!factory) return;
  const viz = factory(host, fig);
  let gen = 0;
  let running = false;
  const start = () => {
    if (REDUCED) {
      viz.final();
      return;
    }
    const g = ++gen;
    running = true;
    viz
      .play(() => g === gen)
      .then(() => {
        if (g === gen) running = false;
      });
  };
  const stop = () => {
    gen++;
    running = false;
  };
  const obs = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (e.isIntersecting && !running) start();
        else if (!e.isIntersecting && running) stop();
      }
    },
    { threshold: 0.3 },
  );
  obs.observe(fig);
  const btn = fig.querySelector(".replay");
  const onReplay = () => {
    stop();
    if (REDUCED) viz.final();
    else start();
  };
  btn?.addEventListener("click", onReplay);
  active.push(() => {
    stop();
    obs.disconnect();
    btn?.removeEventListener("click", onReplay);
    viz.dispose?.();
  });
}

function onKey(e) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  const sel = e.key === "ArrowLeft" ? "[data-key-prev]" : "[data-key-next]";
  const link = document.querySelector(sel);
  if (link?.href) navigate(link.href);
}

document.addEventListener("astro:page-load", () => {
  for (const fig of document.querySelectorAll("[data-viz]")) mountViz(fig);
});

document.addEventListener("astro:before-swap", () => {
  for (const teardown of active) teardown();
  active = [];
});

addEventListener("keydown", onKey);
