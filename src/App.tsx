import { useEffect, useRef, useState, type ReactNode } from "react";
import { vizzes } from "./vizzes.js";
import { kakeya3d } from "./kakeya3d.js";
import { SNIPPETS } from "./snippets.js";
import { REFS } from "./refs.js";

const REGISTRY: Record<string, any> = { ...vizzes, kakeya3d };

/* ---------- Viz: imperative animation inside a React shell ---------- */

type VizSpec = {
  name: string;
  kind?: "svg" | "canvas";
  ariaLabel: string;
  caption: ReactNode;
  viewBox?: string;
  io?: boolean;
};

function Viz({ spec }: { spec: VizSpec }) {
  const figRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const fig = figRef.current!;
    const host = spec.kind === "canvas" ? fig.querySelector("canvas.k3d")! : fig.querySelector("svg")!;
    const viz = REGISTRY[spec.name](host, fig);
    const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gen = 0, running = false;
    const start = () => {
      if (REDUCED) { viz.final(); return; }
      const g = ++gen;
      running = true;
      viz.play(() => g === gen).then(() => { if (g === gen) running = false; });
    };
    const stop = () => { gen++; running = false; };
    const obs = new IntersectionObserver(es => {
      for (const e of es) {
        if (e.isIntersecting && !running) start();
        else if (!e.isIntersecting && running) stop();
      }
    }, { threshold: 0.3 });
    obs.observe(fig);
    const btn = fig.querySelector(".replay")!;
    const onReplay = () => { stop(); if (REDUCED) viz.final(); else start(); };
    btn.addEventListener("click", onReplay);
    return () => {
      stop();
      obs.disconnect();
      btn.removeEventListener("click", onReplay);
      viz.dispose?.();
      if (host.tagName === "svg") host.textContent = "";
    };
  }, [spec.name]);
  return (
    <figure ref={figRef} className={spec.io ? "viz io-flex" : "viz"} data-viz={spec.name}>
      {spec.kind === "canvas"
        ? <><canvas className="k3d" aria-label={spec.ariaLabel} /><div className="k3d-note" aria-hidden="true" /></>
        : <svg viewBox={spec.viewBox ?? "0 0 640 360"} role="img" aria-label={spec.ariaLabel} />}
      {spec.io && (
        <div className="io-out">
          <div className="io-cell"><canvas width={26} height={26} data-io="0" /><span>O₁ = iO(C₁)</span></div>
          <div className="io-cell"><canvas width={26} height={26} data-io="1" /><span>O₂ = iO(C₂)</span></div>
        </div>
      )}
      <button className="replay" type="button">重播</button>
      <figcaption>{spec.caption}</figcaption>
    </figure>
  );
}

/* ---------- PlainTalk: the "说人话" box ---------- */

type Plain = { daily: string; how: string; why: string };

function PlainTalk({ p }: { p: Plain }) {
  return (
    <aside className="plain">
      <div className="plain-tag kai">说人话</div>
      <dl>
        <div className="plain-row"><dt>日常的影子</dt><dd>{p.daily}</dd></div>
        <div className="plain-row"><dt>大白话原理</dt><dd>{p.how}</dd></div>
        <div className="plain-row"><dt>对现实的意义</dt><dd>{p.why}</dd></div>
      </dl>
    </aside>
  );
}

/* ---------- chapter & module data ---------- */

type Chapter = {
  id: string; no: string; title: string; en: string; thesis: string; meta: string;
  vizzes: VizSpec[];
  prose: ReactNode;
  plain: Plain;
  snippet: string;
  codeCaption: string;
};

type Module = {
  key: string; hash: string; vol: string; name: string; count: string;
  tizan: string; tizanSub: string;
  eyebrow: string; lede: ReactNode; note: string;
  chapters: Chapter[];
};

const ALGO_CHAPTERS: Chapter[] = [
  {
    id: "a1", no: "之一",
    title: "图子式定理", en: "Robertson–Seymour Graph Minors",
    thesis: "我们数学上确定算法存在——但人类可能永远写不出它的代码。",
    meta: "1983–2004 · Robertson & Seymour · 《Graph Minors》I–XXIII · 判定 O(n³)，非构造",
    vizzes: [{
      name: "minor",
      ariaLabel: "左侧：一张图不断做边收缩，演示 minor 操作；右侧：平面图的障碍集 K5 与 K3,3，以及未知的一般障碍集",
      caption: <>左：对一张图反复做「边收缩」——这就是取 minor。右：判定平面性只需检查两个禁用 minor（Wagner 定理），这是人类运气好的特例；一般情形的障碍集，存在、有限、未知。</>,
    }],
    prose: <>
      <p>图子式定理说：任何对「取 minor」封闭的图族（比如"能嵌入某个曲面的图"），都由一个<strong>有限障碍集</strong>刻画——图属于该族，当且仅当它不含障碍集中任何一个图作为 minor。配合 O(n³) 的 minor 检测，这直接导出：每个这样的图族都有多项式判定算法。</p>
      <p>但二十三篇论文给出的证明是<strong>非构造性</strong>的：它保证障碍集存在，却不告诉你障碍集是什么，也没有任何通用方法能把它算出来。于是出现了计算机科学里最荒诞的局面之一——我们能证明某个 O(n³) 算法存在，却写不出它。「算法」这个概念在这里第一次脱离了「可写下来的程序」。</p>
    </>,
    plain: {
      daily: "地铁线路图能不能画在纸上不交叉？高速路网能不能不建立交桥？——这类「图能不能摆成某种样子」的问题，就是它的地盘。",
      how: "定理保证：每一族「好图」都有一份有限的违禁品清单，逐一查违禁品就能判定。荒诞在于——清单被证明存在，却没有人能把它开出来。",
      why: "它是芯片布线、网络设计背后的元定理：告诉工程师「这类判定问题原则上都是可解的」，同时也是数学史上「存在但不可得」的最著名标本。",
    },
    snippet: "minor",
    codeCaption: "一段被数学担保存在、却填不上关键常量的程序。",
  },
  {
    id: "a2", no: "之二",
    title: "最优最小生成树", en: "Pettie–Ramachandran optimal MST",
    thesis: "可证明最优——但它的运行时间是多少，没人知道。",
    meta: "2002 · Pettie & Ramachandran · 运行时间 = T*(m,n)，数值未知 · 介于 O(m) 与 O(m·α(m,n)) 之间",
    vizzes: [{
      name: "mst",
      ariaLabel: "Kruskal 算法在随机点集上逐边构造最小生成树；被拒绝的边闪烁后消失",
      caption: <>图中跑的是真实的 Kruskal（教科书算法，O(m log m)）：按权重逐边尝试，成环则弃。Pettie–Ramachandran 解决的是另一层问题——所有可能算法里最快的那一个。</>,
    }],
    prose: <>
      <p>2002 年的这个算法被证明：其运行时间等于 MST 问题的<strong>决策树复杂度下界</strong> T*(m,n)——也就是说，它可证明最优，任何比较型算法都不可能更快。手法近乎作弊：把图切成极小的微簇，簇小到可以<strong>暴力枚举「所有可能的决策树」</strong>并直接选用最优的那棵——不知道最优决策树长什么样，不妨碍从有限候选里把它选出来。</p>
      <p>代价是认识论上的眩晕：T*(m,n) 到底是多少？可能是 O(m)，也可能带一个反阿克曼因子，无人知晓。一个「最优、但复杂度未知」的算法，逻辑上无懈可击，直觉上极其别扭——我们造出了最快的车，却读不出它的时速表。</p>
    </>,
    plain: {
      daily: "给所有小区铺光纤、让总里程最省——这就是最小生成树，市政规划每天都在解。",
      how: "把大问题切成极小的碎块；碎块小到能把「所有可能的解法」全部列出来挑最好的。挑出来的一定最优——虽然我们说不出它到底有多快。",
      why: "「做到最优」和「知道多快」原来是两件事。这条分界线划出来之后，理论计算机科学对「复杂度」这个词的理解都变了。",
    },
    snippet: "mst",
    codeCaption: "用「枚举所有算法」的方式达到最优——于是最优性与可知性脱钩了。",
  },
  {
    id: "a3", no: "之三",
    title: "SL = L 与 zig-zag 乘积", en: "Reingold's undirected connectivity in log-space",
    thesis: "只用「一页草稿纸」，判定任意大图的连通性。",
    meta: "2004 · Omer Reingold · SL = L · 空间 O(log n) · Gödel Prize 2009",
    vizzes: [{
      name: "zigzag",
      ariaLabel: "三个阶段循环展示：圈图、平方后的图、zig-zag 乘积后的图，下方谱隙条随之变化",
      caption: <>循环演示核心迭代：平方（G²）让谱隙翻倍但度数暴涨；与小图 H 做 zig-zag 乘积把度数压回常数、谱隙几乎不丢。O(log n) 轮后，任意图被改造成 expander。</>,
    }],
    prose: <>
      <p>问题本身小学生能懂：无向图里 s 和 t 连不连通？用 BFS 判定很容易，但那要 O(n) 空间。Reingold 证明 <strong>O(log n) 空间就够</strong>——相当于处理十亿节点的图，草稿纸只准写三十个字。</p>
      <p>核心构造是 zig-zag 图乘积：反复「平方提谱隙、zig-zag 降度数」，把任意图原地改造成常数度的 expander——而 expander 的直径只有 O(log n)，穷举所有短路径恰好只需对数空间。证明不长，但每一步背后压着谱图论十几年的积累，属于那种<strong>每个符号都认识、连起来完全不知道为什么会想到</strong>的构造。</p>
    </>,
    plain: {
      daily: "在一座巨大迷宫里判断「从 A 到底能不能走到 B」，但你身上只有一张便利贴可以做笔记。",
      how: "先把糟糕的迷宫原地改造成「哪儿都离哪儿不远」的迷宫（不用把新迷宫画下来，走到哪儿现算哪儿），改造完穷举短路径就够了。",
      why: "内存极小的设备——路由器、芯片验证器——也能做全局判断。它还是「随机性不是必需品」这一信念的里程碑证据。",
    },
    snippet: "zigzag",
    codeCaption: "整张改造后的图从未被写下来：它只在旋转映射的递归展开里瞬时存在。",
  },
  {
    id: "a4", no: "之四",
    title: "线性时间三角剖分", en: "Chazelle's linear-time triangulation",
    thesis: "正确、发表、被引用无数次——在实践中是幽灵。",
    meta: "1991 · Bernard Chazelle · O(n) · 40+ 页 · 至今无公认完整实现",
    vizzes: [{
      name: "ear",
      ariaLabel: "一个简单多边形被耳切法逐步三角剖分：候选耳朵高亮，随后切下",
      caption: <>你看到的是真实运行的 O(n²) 耳切法——因为 O(n) 的那一个，三十多年没人成功实现。工业界全部用 O(n log n) 或随机化算法绕行。</>,
    }],
    prose: <>
      <p>简单多边形三角剖分能否线性时间完成，曾是计算几何的圣杯。Chazelle 在 1991 年给出肯定回答：确定性 O(n)，四十多页的构造，精巧到近乎病态——多层次的梯形分解、可合并的可见性结构，每一层都依赖上一层的脆弱不变量。</p>
      <p>三十多年过去，<strong>公认没有一个完整忠实的实现存在</strong>。这揭开了理论与实践之间一道罕见的裂缝：一个算法可以在数学上完全正确，同时在工程上不可触及。它的价值反而因此清晰——证明「线性时间是可能的」这件事本身，就是它全部的用途。</p>
    </>,
    plain: {
      daily: "把一块不规则的地皮切成三角形好丈量、好施工——游戏渲染和地图测绘每秒都在做这件事。",
      how: "理论最快的切法像一台四十页图纸的钟表：图纸完全正确，但没有一个工匠成功把它装出来过。大家用的都是「慢一点点、但装得出来」的方案。",
      why: "「数学上正确」和「工程上可得」之间有一道真实的裂缝。给所有迷信「理论最优」的工程师的一剂清醒剂。",
    },
    snippet: "ear",
    codeCaption: "能写下来的那个不是最优的；最优的那个写不下来。与「之一」互为镜像。",
  },
  {
    id: "a5", no: "之五",
    title: "不可区分混淆", en: "Indistinguishability Obfuscation (iO)",
    thesis: "若它存在，几乎整座密码学大厦都能从它一个原语造出。",
    meta: "2020 · Jain, Lin & Sahai · 首次基于良好假设的构造 · 距实用相隔天文数字的常数",
    vizzes: [{
      name: "io", io: true, viewBox: "0 0 420 360",
      ariaLabel: "两个写法不同但功能相同的电路，输入混淆器后输出两块无法区分的噪声",
      caption: <>C₁ 与 C₂ 写法不同、真值表相同。右侧两块输出在每一帧都逐像素一致——「不可区分」的字面演示：你永远无法判断哪块来自哪个电路。</>,
    }],
    prose: <>
      <p>混淆器把程序变成功能等价、但内部结构不可读的形式。iO 的定义看似很弱：只要求<strong>两个功能相同的程序，混淆后计算不可区分</strong>。但这个"弱"定义被证明是密码学的枢纽——由 iO 出发，几乎所有已知密码原语（函数加密、见证加密、可否认加密……）都能被构造出来，因此得名"crypto-complete"。</p>
      <p>2020 年 Jain–Lin–Sahai 首次把 iO 立在了公认的困难性假设上：双线性配对上的 DLIN、大域 LPN、NC⁰ 中的 PRG，层层归约七八级。全世界能完整读通这座归约塔的人以两位数计，而其构造离实用还差着天文数字的多项式常数——它此刻的意义是存在性的：<strong>这个世界允许 iO 存在</strong>。</p>
    </>,
    plain: {
      daily: "把独家配方锁进保险箱，但任何人照样能用它做菜——吃得到菜，偷不走方子。",
      how: "只承诺一件事：两个功能一样的程序，混淆之后你分不清谁是谁。就这么一条看似很弱的承诺，被证明足以拼出几乎所有密码工具。",
      why: "软件知识产权保护、云端委托计算的理论天花板。2020 年那篇论文宣布的不是产品，而是一条宇宙法则：这样的保险箱允许存在。",
    },
    snippet: "io",
    codeCaption: "定义两行，构造七层。深不在代码，在“为什么这样就够了”。",
  },
  {
    id: "a6", no: "之六",
    title: "O(n log n) 整数乘法", en: "Harvey–van der Hoeven multiplication",
    thesis: "五十年的猜想，闭合在一个 1729 维的环面上。",
    meta: "2019 · Harvey & van der Hoeven · O(n log n) · d = 1729 · 仅在天文数字规模后胜出",
    vizzes: [{
      name: "fft",
      ariaLabel: "八点 FFT 蝶形网络，信号脉冲逐级传播点亮各阶段",
      caption: <>示意为 8 点、3 级的一维 FFT 蝶形网络。Harvey–van der Hoeven 在 1729 维环面上做同一件事——是的，1729，那个出租车数。</>,
    }],
    prose: <>
      <p>1971 年 Schönhage–Strassen 达到 O(n log n · log log n) 后猜想：O(n log n) 应是整数乘法的终点。此后近五十年无人撼动那个 log log n。2019 年，Harvey 与 van der Hoeven 把大整数嵌进 <strong>1729 维环面</strong>，用多维 FFT 加高斯重采样（Gaussian resampling）抹掉了最后一个因子。</p>
      <p>深奥之处在于严重的不对称：目标（乘法学龄前儿童都懂）与手段（多维调和分析）之间隔着整个数学系。而且它纯属理论——只有当 n 大到天文数字时才开始胜出，宇宙里没有那么多位可乘。但「乘法的真复杂度是 n log n」这个命题，从此从猜想变成了上界。</p>
    </>,
    plain: {
      daily: "小学竖式乘法，数字翻倍、工作量翻四倍。数大到几百万位（密码学天天在算）时，这个差距就是生死。",
      how: "把数变成波，乘法就变成波的叠加——叠加可以快到 n log n。最后一块顽固的开销，要到 1729 维的空间里才能抹平。",
      why: "大数乘法是所有加密和科学计算的地基。这项工作宣布了地基的理论极限在哪里——虽然那个极限本身永远不会被实际踩到。",
    },
    snippet: "fft",
    codeCaption: "四行骨架人人会写；抹掉 log log n 用了四十八年。",
  },
  {
    id: "a7", no: "之七",
    title: "LLL 格基约减", en: "Lenstra–Lenstra–Lovász lattice reduction",
    thesis: "不到百行的代码，威力至今有点“超出解释”。",
    meta: "1982 · Lenstra, Lenstra & Lovász · 多项式时间 · 破背包密码 / 求代数关系 / 辅助数论证明",
    vizzes: [{
      name: "lll",
      ariaLabel: "二维格上的基向量经过逐步约减，从两个近平行的长向量变成两个短的正交向量",
      caption: <>真实运行的 Lagrange–Gauss 约减（LLL 的二维原型）：初始基 b₁=(13,8)、b₂=(8,5) 又长又近乎平行；逐步「减去整数倍、交换」后露出真相——这个格其实就是整点格 ℤ²。</>,
    }],
    prose: <>
      <p>格是基向量整系数组合出的点阵。同一个格有无数组基：给你一组又长又斜的，问最短向量在哪，是出了名的难题。LLL 用一个简单到不安的循环——<strong>减去整数倍、不满足条件就交换</strong>——在多项式时间里把任意基磨成一组接近正交的短基。</p>
      <p>诡异的是它的适用面：同一段代码，破解了背包公钥密码，找出了代数数的极小多项式，辅助证明了数论定理，今天又站在后量子密码的攻防两端。一个 1982 年为分解有理系数多项式而生的子程序，为什么恰好是这么多不相干问题的钥匙？这种普适性至今缺少一个统一解释——它是七则里唯一一个<strong>你今晚就能亲手写出、却依然说不清为何如此有效</strong>的算法。</p>
    </>,
    plain: {
      daily: "一张被拉歪的方格纸，你反复「对齐、换边」，格子自己回到横平竖直——LLL 干的就是这件事，只是在几百维里干。",
      how: "两步循环到底：向量太斜就减掉另一个的整数倍；顺序不对就交换。数学保证这个笨办法多项式时间内必然收敛。",
      why: "它破解过一代密码，也正在守护下一代——后量子加密的安全性就赌在「连 LLL 的后代也解不动」上。你手机里可能正跑着它的对手。",
    },
    snippet: "lll",
    codeCaption: "七则里唯一能全文抄录的主角。深奥有时不是读不懂，而是懂了也解释不了。",
  },
];

const MATH_CHAPTERS: Chapter[] = [
  {
    id: "m1", no: "之一",
    title: "三维挂谷猜想", en: "Kakeya conjecture in ℝ³",
    thesis: "让一根针指向所有方向，最少需要多大的空间？三维的答案，2025 年才落地。",
    meta: "1917 挂谷宗一设问 · 2025 年 2 月 王虹 & Joshua Zahl 证明 · 127 页 · 调和分析半世纪的塔基",
    vizzes: [
      {
        name: "kakeya2d",
        ariaLabel: "左：针在圆盘内旋转掉头；右：针沿三尖 deltoid 的真实切弦滑动，扫过面积更小",
        caption: <>针掉头 180°：在圆盘里要 0.785·L²；在三尖 deltoid 里只要 0.393·L²——右侧的针沿数值求出的真实切弦滑动（切弦长度恒等于针长，已验证）。Besicovitch 1919：二维面积可以压到任意小。</>,
      },
      {
        name: "kakeya3d", kind: "canvas",
        ariaLabel: "三维空间中一族指向各个方向的细管，可拖动旋转",
        caption: <>三维版本（three.js 渲染，可拖动）：每个方向放一根 δ-细管。猜想问：这团管子能压缩到多"薄"？王虹与 Zahl 的回答：怎么压，Hausdorff 维数都必须是 3——一点也省不下来。</>,
      },
    ],
    prose: <>
      <p>1917 年挂谷宗一问：长度为 1 的针在平面上掉个头，最少扫过多大面积？答案出人意料——Besicovitch 证明<strong>面积可以任意小</strong>（但 Davies 证明维数必须是 2）。真正的困兽是三维版本：包含所有方向线段的集合，Hausdorff 维数是否必须等于 3？这个表述一行的问题卡了调和分析五十年。</p>
      <p>2025 年 2 月，王虹与 Joshua Zahl 贴出 127 页的证明，解决三维挂谷猜想。核心是对"黏聚"管族的多尺度归纳：管子要么疏散（体积必增），要么跨尺度自相似地聚拢——而聚拢会逼出更低维的子结构，递归导致矛盾。陶哲轩称其为"过去几十年调和分析最激动人心的进展之一"；它上游连着限制性猜想、波动方程、乃至素数分布的估计。</p>
    </>,
    plain: {
      daily: "在多窄的巷子里能把一根长竹竿掉个头？巷子可以修得七拐八绕来省地皮——挂谷问的就是「省地皮」的极限在哪里。",
      how: "二维里可以耍赖：把扫过的区域修成极尖的花瓣，面积压到几乎为零。三维里王虹与 Zahl 证明耍赖到头了——方向太多，管子彼此逃不开，「体积维度」一分都省不掉。",
      why: "它不是孤立趣题，而是一座塔的地基：波如何聚焦、CT 如何从各角度投影重建人体、信号如何从少量方向恢复——都压在「方向覆盖需要多少空间」这一几何极限上。",
    },
    snippet: "kakeya",
    codeCaption: "一行设问，127 页回答。证明的骨架本身就值得抄录。",
  },
  {
    id: "m2", no: "之二",
    title: "傅里叶变换", en: "Fourier transform & FFT",
    thesis: "任何信号都是圆周运动之和——1807 年的这个念头，如今运行在每一部手机里。",
    meta: "1807 Fourier · 1965 Cooley–Tukey FFT O(n log n) · 高斯 1805 年手稿已有雏形 · 数字世界的通用底座",
    vizzes: [{
      name: "fourier",
      ariaLabel: "五个转速不同的圆首尾相接，笔尖描出方波；圆的数量周期性增加，波形越来越方",
      caption: <>真实的傅里叶级数部分和：转速为 1、3、5、7、9 的圆首尾相接，笔尖画出方波。圆越多波越方——但每个直角上 9% 的过冲（Gibbs 现象）永不消失，这是逼近理论亲手立下的碑。</>,
    }],
    prose: <>
      <p>傅里叶 1807 年的断言在当时近乎狂妄：<strong>任何周期信号都能拆成正弦波的和</strong>——连方波这种带直角的东西也不例外。拉格朗日当场反对。两百年后我们知道：他基本是对的，而且这个分解是数字文明的通用语言。</p>
      <p>真正让它落地的是 1965 年的 FFT：把朴素的 n² 次乘法折叠成 n log n——上一卷「之六」里 1729 维环面上的那场狂欢，正是这个蝶形结构的极限延伸。一个优雅到能画在一张图里的思想，同时是最深理论（调和分析）与最广应用（每秒十亿次的信号处理）的交点，数学史上没有几个。</p>
    </>,
    plain: {
      daily: "均衡器把一首歌拆成低音、人声、高音各自调节——那就是傅里叶分解，把混在一起的波拆回「配方」。",
      how: "任何波形都能看成很多个「匀速转圈的点」叠出来的影子；变换就是反推出每个圈的大小和转速。FFT 是把这笔账从 n² 砍到 n log n 的算盘。",
      why: "JPEG 压图、MP3 压音、5G 调制、MRI 成像、地震勘探——你此刻看到这行字，途中至少经过了三次傅里叶变换。",
    },
    snippet: "fourier",
    codeCaption: "二十行真实可运行的 FFT——上图每一帧都在做的事。",
  },
  {
    id: "m3", no: "之三",
    title: "考拉兹猜想", en: "Collatz conjecture (3n+1)",
    thesis: "规则一行，小学生会算；证明悬置 88 年，数学家没辙。",
    meta: "1937 Lothar Collatz · 未解 · 已验证至 2⁶⁸ · Tao 2019：“几乎所有”轨道趋于任意小",
    vizzes: [{
      name: "collatz",
      ariaLabel: "四条真实计算的考拉兹轨道在对数刻度下起伏，最终都落到 1",
      caption: <>真实计算的"冰雹轨道"（对数刻度）：偶数减半，奇数变 3n+1。27 要冲到 9232 才肯落回 1；6171 一路飞到 975,400。规则谁都懂，"必然落地"却没人能证。</>,
    }],
    prose: <>
      <p>取任何正整数：偶数除以 2，奇数乘 3 加 1，重复。猜想说<strong>所有起点最终都会落到 1</strong>。规则简单到能教给小学生，反例一个没有——计算机已经验证到 2⁶⁸——但证明始终不存在。Erdős 的评价成了名言："数学还没有准备好回答这样的问题。"</p>
      <p>启发式论证很诱人：平均每一步把数变成原来的约 3/4，所以"应该"下落。但"平均"与"全部"之间隔着一道深渊——万一存在一条永远上扬的轨道、或一个躲开 1 的循环呢？陶哲轩 2019 年用测度论证明"几乎所有"轨道会跌到任意小，是八十年来最大的进展，而距离"所有"两个字，仍然隔着整个未知。</p>
    </>,
    plain: {
      daily: "一个谁都能玩的数字游戏：偶数砍半，奇数乘三加一。你随便试一个数，它蹦跶一阵总会掉回 1——试到宇宙热寂也找不到反例。",
      how: "直觉上除以 2 出现得更频繁，数「平均」在缩水，所以该掉下来。但数学要的不是「平均」，是「每一个」——而恰恰是这两个字，88 年没人写得出来。",
      why: "它是一面镜子：最简单的规则也能产生现有数学工具够不着的混沌。费马大定理好歹撑了 358 年等到了工具；考拉兹的工具，可能还没被发明。",
    },
    snippet: "collatz",
    codeCaption: "全部规则四行写完。悬赏、验证、名言——都替代不了那个不存在的证明。",
  },
  {
    id: "m4", no: "之四",
    title: "黎曼猜想", en: "Riemann Hypothesis",
    thesis: "素数的杂音，可能全部来自同一根弦。",
    meta: "1859 Riemann · 千禧年大奖 $1,000,000 · 未解 · 前 10¹³ 个零点全部落在临界线上",
    vizzes: [{
      name: "riemann",
      ariaLabel: "素数计数台阶与显式公式曲线：随着零点逐个叠加，光滑曲线逐渐贴合台阶",
      caption: <>全部真实计算：墨色是素数台阶 ψ(x)（埃拉托斯特尼筛 + von Mangoldt 权重），蓝色是黎曼显式公式。每个 ζ 零点贡献一列波；15 个零点逐一叠加，光滑直线长出台阶——素数的位置真的"写"在零点里。</>,
    }],
    prose: <>
      <p>黎曼 1859 年只写过一篇数论论文，八页，顺手留下一个猜想：ζ 函数所有非平凡零点的实部都等于 ½。这句话为什么值一百万美元？因为<strong>零点的位置决定素数的分布</strong>——上图的显式公式不是比喻，是恒等式：每个零点是一列波，全部波叠加起来，严丝合缝地长出素数的台阶。</p>
      <p>猜想若真，素数分布的误差项就被压到理论最小——素数会"尽可能均匀"地出现。数百条定理以"设 RH 成立"开头运行了一个世纪；计算机验证了前 10¹³ 个零点无一偏离。但正如数论学家 Bombieri 所说：没有证明，我们甚至不真正理解自己为什么相信它。</p>
    </>,
    plain: {
      daily: "听一个和弦，猜出按了哪几个琴键——素数的分布就是那个和弦，ζ 零点就是琴键。黎曼给出了乐谱，猜想说：所有琴键排在同一排上。",
      how: "素数出现的位置看似杂乱，其实等于「一条光滑曲线 + 无穷多列波」。猜想断言每列波的振幅都规规矩矩（实部全是 ½），杂音因此有最优的界。",
      why: "RSA 加密对大素数的信任、无数以「若 RH 成立」开头的定理、解析数论的半壁江山——都押在这句 1859 年的旁注上。它是数学中赔率最高的一张欠条。",
    },
    snippet: "riemann",
    codeCaption: "上图蓝线的真实代码。K→∞ 时不是近似，是恒等式。",
  },
];

const MODULES: Module[] = [
  {
    key: "algo", hash: "#/algo", vol: "卷一", name: "算法 · 深奥七则", count: "七篇",
    tizan: "深奥七则", tizanSub: "露出水面的证明",
    eyebrow: "算法 · 认识论的边界",
    lede: <>最深的算法，难点从不在代码行数，而在于它背后压缩了<em>整个领域的势能</em>——代码只是那个证明露出水面的部分。</>,
    note: "七则按“深”的程度排序。每一则配一幅活的图——图里跑的是真算法，不是示意动画；另附一段说人话的白话，给不写代码的读者。",
    chapters: ALGO_CHAPTERS,
  },
  {
    key: "math", hash: "#/math", vol: "卷二", name: "数学 · 未证与优雅", count: "四篇",
    tizan: "未证与优雅", tizanSub: "素数、针与圆周",
    eyebrow: "数学 · 未证与优雅",
    lede: <>有的命题一行就能写下，却让三代数学家空手而归；有的工具优雅得<em>像是被发现，而不是被发明</em>。</>,
    note: "四则里：一则 2025 年刚刚证明（三维挂谷），两则仍然悬置（考拉兹、黎曼），一则每天在你手机里运行十亿次（傅里叶）。图依旧全是真的——针沿真实切弦滑动，零点真的在修出素数台阶。",
    chapters: MATH_CHAPTERS,
  },
];

/* ---------- citations: hover cards ---------- */

type Ref = { label: string; title: string; authors: string; venue: string; url: string; note?: string };

function Cite({ r }: { r: Ref }) {
  return (
    <span className="cite">
      <a className="cite-chip" href={r.url} target="_blank" rel="noreferrer">◈ {r.label}</a>
      <span className="cite-card" role="tooltip">
        <span className="cite-title">{r.title}</span>
        <span className="cite-authors">{r.authors} · {r.venue}</span>
        <span className="cite-url">{r.url}</span>
        {r.note && <span className="cite-note">{r.note}</span>}
      </span>
    </span>
  );
}

/* ---------- layout ---------- */

function Sidebar({ mod, active }: { mod: Module; active: string }) {
  return (
    <aside className="sidebar">
      <div className="side-top">
        <a className="side-brand kai" href="#/">深奥集</a>
        <nav className="side-tabs" aria-label="领域">
          {MODULES.map(m => (
            <a key={m.key} href={m.hash} className={"side-tab" + (m.key === mod.key ? " on" : "")}>
              {m.name.split(" ")[0]}
            </a>
          ))}
          <span className="side-tab dis" title="留给下一次对话">待续</span>
        </nav>
      </div>
      <nav className="side-list" aria-label="篇目">
        <a href={mod.hash} className={active === "" ? "on" : ""}>
          <span className="kai">卷首</span>
          <span>目录</span>
        </a>
        {mod.chapters.map(c => (
          <a key={c.id} href={`${mod.hash}/${c.id}`} className={active === c.id ? "on" : ""}>
            <span className="kai">{c.no}</span>
            <span>{c.title}</span>
          </a>
        ))}
      </nav>
      <p className="side-foot">图中算法皆真实运行</p>
    </aside>
  );
}

function ChapterSection({ ch }: { ch: Chapter }) {
  const refs: Ref[] = REFS[ch.id] ?? [];
  return (
    <section className="chapter pagein" id={ch.id}>
      <header className="ch-head">
        <div className="ch-no kai">{ch.no}</div>
        <div>
          <h2>{ch.title}<span className="ch-en">{ch.en}</span></h2>
          <p className="ch-thesis">{ch.thesis}</p>
          <p className="ch-meta">{ch.meta}</p>
          {refs.length > 0 && (
            <p className="refs">{refs.map(r => <Cite key={r.url} r={r} />)}</p>
          )}
        </div>
      </header>
      {ch.vizzes.map(v => <Viz key={v.name} spec={v} />)}
      <div className="prose">{ch.prose}</div>
      <PlainTalk p={ch.plain} />
      <figure className="code">
        <pre><code dangerouslySetInnerHTML={{ __html: SNIPPETS[ch.snippet] }} /></pre>
        <figcaption>{ch.codeCaption}</figcaption>
      </figure>
    </section>
  );
}

function Pager({ mod, idx }: { mod: Module; idx: number }) {
  const prev = idx > 0 ? mod.chapters[idx - 1] : null;
  const next = idx < mod.chapters.length - 1 ? mod.chapters[idx + 1] : null;
  return (
    <nav className="pager" aria-label="翻页">
      <a className="pg-prev" href={prev ? `${mod.hash}/${prev.id}` : mod.hash}>
        ← {prev ? `${prev.no} · ${prev.title}` : "卷首 · 目录"}
      </a>
      <span className="pg-pos">{idx + 1} ／ {mod.chapters.length}</span>
      <a className="pg-next" href={next ? `${mod.hash}/${next.id}` : mod.hash}>
        {next ? `${next.no} · ${next.title}` : "回到卷首"} →
      </a>
    </nav>
  );
}

function Landing({ mod }: { mod: Module }) {
  return (
    <div className="page pagein">
      <header className="hero">
        <div>
          <p className="hero-eyebrow">{mod.eyebrow}</p>
          <p className="hero-lede">{mod.lede}</p>
          <p className="hero-note">{mod.note}</p>
          <nav className="toc" aria-label="目录">
            {mod.chapters.map(c => (
              <a key={c.id} href={`${mod.hash}/${c.id}`}>
                <span className="toc-no kai">{c.no}</span>
                <span>
                  <span className="toc-title">{c.title}</span>
                  <span className="toc-thesis">{c.thesis}</span>
                </span>
              </a>
            ))}
          </nav>
        </div>
        <div className="tizan kai" aria-hidden="true">{mod.tizan}<small>{mod.tizanSub}</small></div>
      </header>
      <footer className="ba">
        {mod.key === "algo"
          ? <p className="kai">七则同一条规律：最深的算法，其代码或者写不出（之一、之四），或者写出来也读不出所以然（之五、之七）。水面之上是程序，水面之下是证明——而证明才是那座冰山。</p>
          : <p className="kai">四则同一条规律：命题越短，水下越深。一行的设问要 127 页作答，一行的规则悬置 88 年——而最优雅的那个变换，早已悄悄搬进了每个人的口袋。</p>}
        <p className="colophon">深奥集 · 楷题宋文 · 图中算法皆真实运行 · 引用悬停可见出处 · React + Bun{mod.key === "math" ? " + three.js" : ""} · 生于一次对话</p>
      </footer>
    </div>
  );
}

function ModuleView({ mod, ch }: { mod: Module; ch: Chapter | null }) {
  const idx = ch ? mod.chapters.findIndex(c => c.id === ch.id) : -1;
  useEffect(() => { window.scrollTo(0, 0); }, [mod.key, ch?.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (ch) {
        if (e.key === "ArrowLeft") location.hash = idx > 0 ? `${mod.hash}/${mod.chapters[idx - 1].id}` : mod.hash;
        else location.hash = idx < mod.chapters.length - 1 ? `${mod.hash}/${mod.chapters[idx + 1].id}` : mod.hash;
      } else if (e.key === "ArrowRight") {
        location.hash = `${mod.hash}/${mod.chapters[0].id}`;
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [mod.key, ch?.id, idx]);

  return (
    <div className="shell">
      <Sidebar mod={mod} active={ch?.id ?? ""} />
      <main>
        {ch
          ? <div className="page">
              <ChapterSection key={ch.id} ch={ch} />
              <Pager mod={mod} idx={idx} />
            </div>
          : <Landing mod={mod} />}
      </main>
    </div>
  );
}

function Home() {
  return (
    <div className="home pagein">
      <div className="home-tizan kai">深奥集<small>露出水面的证明</small></div>
      <p className="home-lede">代码与公式只是水面之上的部分。这里收集那些水面之下压着整个领域的东西——算法、猜想，与变换。每一篇：一幅真算法驱动的活图、一段行文、一段说人话的白话、一段可考的出处。</p>
      <div className="home-cards">
        {MODULES.map(m => (
          <a key={m.key} className="home-card" href={m.hash}>
            <span className="hc-vol kai">{m.vol}</span>
            <span className="hc-name">{m.name}</span>
            <span className="hc-desc">{m.key === "algo"
              ? "写不出的算法、读不懂的最优、装不出的钟表 —— 七则"
              : "刚落地的挂谷、悬置的考拉兹与黎曼、优雅的傅里叶 —— 四则"}</span>
            <span className="hc-meta">{m.count} · 进入 →</span>
          </a>
        ))}
        <div className="home-card ghost" aria-disabled="true">
          <span className="hc-vol kai">卷三</span>
          <span className="hc-name">待续</span>
          <span className="hc-desc">物理？博弈？留给下一次对话。</span>
          <span className="hc-meta">虚位以待</span>
        </div>
      </div>
      <p className="home-foot colophon">楷题宋文 · 图中算法皆真实运行 · ←→ 键盘翻页 · React + Bun + three.js · 单文件</p>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState("#/");
  useEffect(() => {
    const sync = () => setRoute(location.hash || "#/");
    sync();
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
  }, []);
  const seg = route.replace(/^#\//, "").split("/");
  const mod = MODULES.find(m => m.key === seg[0]);
  if (!mod) return <Home />;
  const ch = mod.chapters.find(c => c.id === seg[1]) ?? null;
  return <ModuleView key={mod.key} mod={mod} ch={ch} />;
}
