# 深奥集 · Fugue

> 代码与公式只是水面之上的部分。这里收集那些水面之下压着整个领域的东西——算法、猜想，与变换。

**为什么叫 Fugue**：赋格是巴赫式的严格对位——公认最"数学"的音乐形式，也是《哥德尔、艾舍尔、巴赫》的核心意象。多个声部各自独立、彼此交织，最终合成一个整体：正如这里的各卷各篇——算法、猜想、变换——用不同的声部反复陈述同一个主题：*最深的东西藏在水面之下*。

一个关于深奥算法与数学问题的可视化站点。每一篇包含：一幅**真算法驱动**的动画（不是示意动画）、一段行文、一段"说人话"的白话解释、以及经核实的论文出处（hover 引用卡）。

## 内容

**卷一 · 算法（七则）**：图子式定理 / 最优最小生成树 / SL = L 与 zig-zag 乘积 / 线性时间三角剖分 / 不可区分混淆 / O(n log n) 整数乘法 / LLL 格基约减

**卷二 · 数学（四则）**：三维挂谷猜想（王虹–Zahl 2025）/ 傅里叶变换 / 考拉兹猜想 / 黎曼猜想

图中运行的都是真实算法：Kruskal、耳切三角剖分、Lagrange–Gauss 约减、deltoid 真实切弦、ζ 零点显式公式重建素数台阶、真实 Collatz 轨道。各数值内核在上线前均经离线收敛性验证（面积守恒、|det| = 1、弦长恒定、rms 误差递减）。

## 技术

- **Astro 6** — Content Collections（每章一个 MDX + Zod 校验）、View Transitions 翻页、纯静态输出；文字页零 JS
- **Bun** — 包管理 / 脚本 / 测试三合一
- **three.js** — 三维挂谷的 δ-管束场景（可拖动），`dynamic import` 懒加载，只有挂谷页付这份带宽
- **Biome** — 单工具承担 lint + 格式化（含 `.astro`）；**lefthook** 管 git hooks（commit 轻查，push 重验）
- 手写 CSS design token，亮/暗双主题，`prefers-reduced-motion` 降级；动画本体是框架无关的命令式模块（`src/lib/vizzes.js`）

## 开发

```bash
bun install
bun run dev       # 本地开发
bun run build     # 静态构建 → dist/
bun test          # 算法内核 ground-truth 测试
bun run lint      # biome check
bun run check     # astro check（.astro 类型检查）
```

新增一章：在 `src/content/chapters/<卷>/` 下新建 `.mdx`（frontmatter 按 `src/content.config.ts` 的 schema），无需改任何布局代码。

## 部署

Vercel：导入仓库即可（`vercel.json` 已配置 `bun install` + `astro build` → `dist/`），纯静态输出。

## License

MIT
