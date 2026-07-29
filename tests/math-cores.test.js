// Math-volume visualization cores pinned to ground truth.
import { describe, expect, test } from "bun:test";

describe("deltoid tangent chords (m1 viz)", () => {
  test("every tangent chord has length 4a (the needle fits exactly)", () => {
    const a = 1;
    const D = (f) => [
      2 * a * Math.cos(f) + a * Math.cos(2 * f),
      2 * a * Math.sin(f) - a * Math.sin(2 * f),
    ];
    const Dp = (f) => [
      -2 * Math.sin(f) - 2 * Math.sin(2 * f),
      2 * Math.cos(f) - 2 * Math.cos(2 * f),
    ];
    const M = 3000;
    const phiOf = (th) => {
      let best = null;
      for (let i = 0; i < M; i++) {
        const f = (i / M) * 2 * Math.PI;
        const [dx, dy] = Dp(f);
        if (Math.hypot(dx, dy) < 1e-3) continue;
        let d = Math.atan2(dy, dx) - th;
        d = Math.abs(((d % Math.PI) + Math.PI) % Math.PI);
        d = Math.min(d, Math.PI - d);
        if (!best || d < best.d) best = { f, d };
      }
      return best.f;
    };
    const chordLen = (th) => {
      const f0 = phiOf(th);
      const P = D(f0);
      const u = [Math.cos(th), Math.sin(th)];
      const g = (f) => {
        const Q = D(f);
        return (Q[0] - P[0]) * u[1] - (Q[1] - P[1]) * u[0];
      };
      const N = 4000;
      const roots = [];
      let prev = g(0);
      for (let i = 1; i <= N; i++) {
        const f = (i / N) * 2 * Math.PI;
        const cur = g(f);
        if (prev === 0 || prev < 0 !== cur < 0) {
          let lo = ((i - 1) / N) * 2 * Math.PI;
          let hi = f;
          for (let k = 0; k < 40; k++) {
            const mid = (lo + hi) / 2;
            if (g(lo) < 0 !== g(mid) < 0) hi = mid;
            else lo = mid;
          }
          roots.push((lo + hi) / 2);
        }
        prev = cur;
      }
      const far = roots.filter((f) => {
        const d = Math.abs((((f - f0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
        return Math.min(d, 2 * Math.PI - d) > 0.05;
      });
      if (far.length < 2) return null;
      const pts = far.map(D).concat([P]);
      const proj = pts.map((p) => p[0] * u[0] + p[1] * u[1]);
      const A = pts[proj.indexOf(Math.min(...proj))];
      const B = pts[proj.indexOf(Math.max(...proj))];
      return Math.hypot(A[0] - B[0], A[1] - B[1]);
    };
    let min = 1e9;
    let max = 0;
    let misses = 0;
    for (let k = 0; k < 60; k++) {
      const len = chordLen((k / 60) * Math.PI + 0.013);
      if (len === null) {
        misses++;
        continue;
      }
      min = Math.min(min, len);
      max = Math.max(max, len);
    }
    expect(misses).toBeLessThanOrEqual(3);
    expect(Math.abs(min - 4)).toBeLessThan(0.05);
    expect(Math.abs(max - 4)).toBeLessThan(0.05);
  });
});

describe("Riemann explicit formula (m4 viz)", () => {
  test("adding zeta zeros monotonically tightens the fit to ψ(x)", () => {
    const XMAX = 300;
    const lam = new Float64Array(XMAX + 1);
    const isC = new Uint8Array(XMAX + 1);
    for (let p = 2; p <= XMAX; p++) {
      if (isC[p]) continue;
      for (let q = 2 * p; q <= XMAX; q += p) isC[q] = 1;
      for (let q = p; q <= XMAX; q *= p) lam[q] = Math.log(p);
    }
    const psi = (x) => {
      let s = 0;
      for (let n = 2; n <= x; n++) s += lam[n];
      return s;
    };
    const T = [
      14.134725, 21.02204, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073,
      48.005151, 49.773832, 52.970321, 56.446248, 59.347044, 60.831779, 65.112544,
    ];
    const approx = (x, K) => {
      let s = x - Math.log(2 * Math.PI) - 0.5 * Math.log(1 - x ** -2);
      for (let k = 0; k < K; k++) {
        const t = T[k];
        const mod = Math.sqrt(0.25 + t * t);
        const ph = Math.atan2(t, 0.5);
        s -= (2 * Math.sqrt(x) * Math.cos(t * Math.log(x) - ph)) / mod;
      }
      return s;
    };
    const rms = (K) => {
      let e = 0;
      let n = 0;
      for (let x = 5; x <= XMAX; x += 0.5) {
        const d = approx(x, K) - psi(x);
        e += d * d;
        n++;
      }
      return Math.sqrt(e / n);
    };
    const e0 = rms(0);
    const e5 = rms(5);
    const e15 = rms(15);
    expect(e5).toBeLessThan(e0);
    expect(e15).toBeLessThan(e5);
    expect(e15).toBeLessThan(0.6 * e0);
  });
});

describe("Collatz trajectories (m3 viz)", () => {
  const traj = (n) => {
    const a = [n];
    while (n !== 1) {
      n = n % 2 ? 3 * n + 1 : n / 2;
      a.push(n);
    }
    return a;
  };

  test("27 reaches 1 in 111 steps with peak 9232", () => {
    const t = traj(27);
    expect(t.length - 1).toBe(111);
    expect(Math.max(...t)).toBe(9232);
  });

  test("all displayed starts terminate", () => {
    for (const s of [27, 97, 871, 6171]) {
      const t = traj(s);
      expect(t.at(-1)).toBe(1);
    }
  });
});

describe("radix-2 FFT (m2 snippet)", () => {
  test("matches naive DFT within 1e-9", () => {
    function fft(re, im) {
      const n = re.length;
      for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) {
          [re[i], re[j]] = [re[j], re[i]];
          [im[i], im[j]] = [im[j], im[i]];
        }
      }
      for (let len = 2; len <= n; len <<= 1) {
        const ang = (-2 * Math.PI) / len;
        for (let i = 0; i < n; i += len)
          for (let k = 0; k < len / 2; k++) {
            const c = Math.cos(ang * k);
            const s = Math.sin(ang * k);
            const vr = re[i + k + len / 2] * c - im[i + k + len / 2] * s;
            const vi = re[i + k + len / 2] * s + im[i + k + len / 2] * c;
            const ur = re[i + k];
            const ui = im[i + k];
            re[i + k] = ur + vr;
            im[i + k] = ui + vi;
            re[i + k + len / 2] = ur - vr;
            im[i + k + len / 2] = ui - vi;
          }
      }
    }
    const n = 64;
    const x = Array.from({ length: n }, (_, i) => Math.sin(i * 0.7) + 0.3 * Math.cos(i * 2.1));
    const re = Float64Array.from(x);
    const im = new Float64Array(n);
    fft(re, im);
    let maxErr = 0;
    for (let k = 0; k < n; k++) {
      let sr = 0;
      let si = 0;
      for (let t = 0; t < n; t++) {
        sr += x[t] * Math.cos((-2 * Math.PI * k * t) / n);
        si += x[t] * Math.sin((-2 * Math.PI * k * t) / n);
      }
      maxErr = Math.max(maxErr, Math.hypot(re[k] - sr, im[k] - si));
    }
    expect(maxErr).toBeLessThan(1e-9);
  });
});
