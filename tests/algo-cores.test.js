// The site's promise is "every animation runs the real algorithm".
// These tests pin the numeric cores to their mathematical ground truth.
import { describe, expect, test } from "bun:test";

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("ear clipping (a4 viz)", () => {
  const CX = 320;
  const CY = 190;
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
    const a = poly[(i + n - 1) % n];
    const b = poly[i];
    const c = poly[(i + 1) % n];
    if (orient * cross(a, b, c) <= 0) return false;
    for (const p of poly) if (p !== a && p !== b && p !== c && inTri(p, a, b, c)) return false;
    return true;
  }
  const clips = [];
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

  test("n-gon yields exactly n-2 triangles", () => {
    expect(clips.length).toBe(radii.length - 2);
  });

  test("triangle areas sum to polygon area", () => {
    const triA = (t) => Math.abs(cross(t[0], t[1], t[2])) / 2;
    const polyA =
      Math.abs(
        basePoly.reduce((s, p, i) => {
          const q = basePoly[(i + 1) % basePoly.length];
          return s + (p.x * q.y - q.x * p.y);
        }, 0),
      ) / 2;
    const sum = clips.reduce((s, t) => s + triA(t), 0);
    expect(Math.abs(sum - polyA)).toBeLessThan(1e-6 * polyA);
  });
});

describe("Lagrange–Gauss reduction (a7 viz)", () => {
  test("basis (13,8),(8,5) reduces to Z² (|det| = 1, unit vectors)", () => {
    const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
    let b1 = [13, 8];
    let b2 = [8, 5];
    let guard = 0;
    while (guard++ < 30) {
      const r = Math.round(dot2(b2, b1) / dot2(b1, b1));
      if (r !== 0) b2 = [b2[0] - r * b1[0], b2[1] - r * b1[1]];
      if (dot2(b2, b2) < dot2(b1, b1)) [b1, b2] = [b2, b1];
      else if (r === 0) break;
    }
    const det = b1[0] * b2[1] - b1[1] * b2[0];
    expect(Math.abs(det)).toBe(1);
    expect(Math.max(dot2(b1, b1), dot2(b2, b2))).toBe(1);
  });
});

describe("Kruskal on the seeded point set (a2 viz)", () => {
  test("accepts exactly n-1 edges into a spanning tree", () => {
    const rnd = mulberry32(11);
    const pts = [];
    for (let i = 0; i < 42; i++) pts.push({ x: 40 + rnd() * 560, y: 46 + rnd() * 260 });
    const allE = [];
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++)
        allE.push({ i, j, d: Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) });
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
    let accepted = 0;
    for (const e of allE) {
      const a = find(e.i);
      const b = find(e.j);
      if (a !== b) {
        parent[a] = b;
        accepted++;
      }
      if (accepted === pts.length - 1) break;
    }
    expect(accepted).toBe(pts.length - 1);
  });
});
