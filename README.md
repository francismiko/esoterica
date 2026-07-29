# 深奥集 · Esoterica

> 代码与公式只是水面之上的部分。这里收集那些水面之下压着整个领域的东西——算法、猜想，与变换。

一个关于深奥算法与数学问题的可视化站点。每一篇包含：一幅**真算法驱动**的动画（不是示意动画）、一段行文、一段"说人话"的白话解释、以及经核实的论文出处（hover 引用卡）。

## 内容

**卷一 · 算法（七则）**：图子式定理 / 最优最小生成树 / SL = L 与 zig-zag 乘积 / 线性时间三角剖分 / 不可区分混淆 / O(n log n) 整数乘法 / LLL 格基约减

**卷二 · 数学（四则）**：三维挂谷猜想（王虹–Zahl 2025）/ 傅里叶变换 / 考拉兹猜想 / 黎曼猜想

图中运行的都是真实算法：Kruskal、耳切三角剖分、Lagrange–Gauss 约减、deltoid 真实切弦、ζ 零点显式公式重建素数台阶、真实 Collatz 轨道。各数值内核在上线前均经离线收敛性验证（面积守恒、|det| = 1、弦长恒定、rms 误差递减）。

## 技术

- **Bun** — 运行时与打包器，`build.ts` 一个脚本完成 SSR + bundle + 内联，产出单文件 `dist/index.html`
- **React 19** — 数据驱动的章节结构与 hash 路由；动画本体是框架无关的命令式模块（`src/vizzes.js`）
- **three.js** — 三维挂谷的 δ-管束场景（可拖动）
- 手写 CSS design token，亮/暗双主题，`prefers-reduced-motion` 降级

## 开发

```bash
bun install
bun run build     # 产出 dist/index.html（单文件，可直接打开）
```

## 部署

Vercel：仓库根目录已含 `vercel.json`（`bun run build.ts` → `dist/`），导入即可。

## License

MIT
