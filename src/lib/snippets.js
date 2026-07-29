// Hand-highlighted code snippets (static HTML). The pseudocode IS the argument
// in several chapters, so highlighting stays editorial, not tokenizer-driven.

export const SNIPPETS = {
  minor: `<span class="c">// Robertson–Seymour 保证：对每个 minor-closed 族 𝓕，</span>
<span class="c">// 存在有限集 Obs(𝓕)，使  G ∈ 𝓕 ⇔ ∀H∈Obs(𝓕)，H 不是 G 的 minor</span>
<span class="k">function</span> <span class="f">belongsTo</span>(G, 𝓕):
    <span class="k">for</span> H <span class="k">in</span> Obs(𝓕):          <span class="c">// 有限。存在。未知。</span>
        <span class="k">if</span> <span class="f">hasMinor</span>(G, H):     <span class="c">// O(n³)，Robertson–Seymour XIII</span>
            <span class="k">return</span> <span class="k">false</span>
    <span class="k">return</span> <span class="k">true</span>

<span class="c">// 平面图：Obs = { K₅, K₃,₃ }        —— Wagner 1937，人类的运气</span>
<span class="c">// 环面图：已找出 17,500+ 个障碍，仍未证明穷尽</span>
<span class="c">// 一般 𝓕：这段代码"存在"，但第 4 行永远填不上</span>`,

  mst: `<span class="c">// Pettie–Ramachandran (2002)：运行时间 = 决策树复杂度 T*(m,n)</span>
<span class="k">function</span> <span class="f">optimalMST</span>(G):
    把 G 分解为大小 ≤ log log log n 的微簇
    <span class="k">for each</span> 簇 C:
        <span class="c">// 簇足够小 ⇒ 该规模下"所有可能的比较决策树"只有有限棵，</span>
        <span class="c">// 可以全部枚举、逐棵评估，直接取最优 —— 无需知道它长什么样</span>
        T ← <span class="f">precomputedOptimalTree</span>(|C|)
        用 T 求出 C 的 MST
    收缩所有微簇；对余图用软堆 (soft heap) 跑 Borůvka 收尾

<span class="c">// 已证明：总代价 = Θ(T*(m,n))，即"最优"</span>
<span class="c">// T*(m,n) 究竟是多少？—— 开放问题</span>`,

  zigzag: `<span class="c">// Reingold (2004)：无向 s–t 连通性，空间 O(log n)</span>
<span class="k">function</span> <span class="f">connected</span>(G, s, t):
    G ← <span class="f">regularize</span>(G)                <span class="c">// 变成常数度正则图</span>
    <span class="k">repeat</span> O(log n) <span class="k">次</span>:
        G ← (G²) ⓩ H                 <span class="c">// 平方：谱隙 ↑，度数 ↑↑</span>
                                      <span class="c">// zig-zag 乘 H：度数 ↓ 回常数，谱隙保住</span>
    <span class="c">// 此时 G 的每个连通分量都是 expander：直径 O(log n)</span>
    <span class="k">for</span> 每条长度 O(log n) 的路径 p:   <span class="c">// 枚举路径只需 O(log n) 空间</span>
        <span class="k">if</span> p 从 s 走到 t: <span class="k">return</span> <span class="k">true</span>
    <span class="k">return</span> <span class="k">false</span>

<span class="c">// 全程不存储改造后的图 —— 每条边都在需要时用旋转映射现场重算</span>`,

  ear: `<span class="c">// 上图跑的：耳切法 O(n²) —— 任何教科书都会写</span>
<span class="k">function</span> <span class="f">earClip</span>(poly):
    <span class="k">while</span> |poly| &gt; 3:
        i ← 找一只"耳朵"       <span class="c">// 凸顶点，且 △(i−1,i,i+1) 内无其他顶点</span>
        输出三角形 (i−1, i, i+1)
        从 poly 中删除顶点 i
    输出最后一个三角形

<span class="c">// Chazelle (1991) 的 O(n)：</span>
<span class="c">//   多边形 → 分层梯形分解 → 可见性图的可合并表示 → …</span>
<span class="c">//   （此处省略人类尚未成功转写为代码的四十页）</span>`,

  io: `<span class="c">// 功能相同的两个电路（(a∧b) ∨ ¬a ≡ ¬a ∨ b）</span>
<span class="k">const</span> C₁ = (a, b) =&gt; (a &amp;&amp; b) || !a
<span class="k">const</span> C₂ = (a, b) =&gt; !a || b

<span class="k">const</span> O₁ = <span class="f">iO</span>(C₁),  O₂ = <span class="f">iO</span>(C₂)

<span class="c">// 安全性：对任意多项式时间的区分器 D，</span>
<span class="c">//   |Pr[D(O₁)=1] − Pr[D(O₂)=1]|  ≤  negl(λ)</span>

<span class="c">// Jain–Lin–Sahai 2020 的归约塔（自下而上）：</span>
<span class="c">//   配对上的 DLIN  +  大域 LPN  +  NC⁰ 伪随机发生器</span>
<span class="c">//     ⇒ 函数加密 (FE)  ⇒ … ⇒  iO</span>`,

  fft: `<span class="c">// 一维 FFT 乘法骨架（Schönhage–Strassen 一脉）</span>
<span class="k">function</span> <span class="f">multiply</span>(a, b):
    â ← <span class="f">FFT</span>(a);   b̂ ← <span class="f">FFT</span>(b)
    ĉ ← â ⊙ b̂                     <span class="c">// 逐点相乘</span>
    <span class="k">return</span> <span class="f">carry</span>(<span class="f">IFFT</span>(ĉ))          <span class="c">// 逆变换 + 进位</span>

<span class="c">// Harvey–van der Hoeven (2019)：</span>
<span class="c">//   数 ↦ 1729 维环面上的函数</span>
<span class="c">//   FFT ↦ 多维 FFT + Gaussian resampling（关键新工具）</span>
<span class="c">//   ⇒ O(n log n)。五十年猜想就此闭合——</span>
<span class="c">//   代价：n 要大到宇宙装不下，它才开始更快</span>`,

  kakeya: `<span class="c">// Wang–Zahl (2025) 证明骨架 —— 127 页的"多尺度归纳"</span>
<span class="c">// 反设：存在 Hausdorff 维数 &lt; 3 的三维挂谷集 K</span>
<span class="k">for</span> 每个尺度 δ:
    把 K 盖成 δ-管的族 T_δ        <span class="c">// 每个方向一根细管</span>
    结构二分:
      <span class="k">case</span> 疏散:  管子几乎不重叠 ⇒ 体积必须变大 ⇒ 矛盾
      <span class="k">case</span> 黏聚 (sticky):  管子跨尺度自相似地聚拢
          ⇒ 用 graininess（粒度）与 planiness（平面性）
            逼出一个更低维的子结构
          ⇒ 对该子结构<span class="f">递归</span>本论证        <span class="c">// 尺度归纳</span>
⇒ 两个分支都矛盾 ∴ dim K = 3   ∎

<span class="c">// 1917 年的"针怎么掉头"，答案压着调和分析、PDE、数论——</span>
<span class="c">// 陶哲轩称其为"过去几十年最激动人心的进展之一"</span>`,

  fourier: `<span class="c">// 真实可运行的 radix-2 FFT —— O(n log n)，上图动画的数学本体</span>
<span class="k">function</span> <span class="f">fft</span>(re, im) {
  <span class="k">const</span> n = re.length;
  <span class="k">for</span> (<span class="k">let</span> i = 1, j = 0; i &lt; n; i++) {          <span class="c">// 位反转置换</span>
    <span class="k">let</span> bit = n &gt;&gt; 1;
    <span class="k">for</span> (; j &amp; bit; bit &gt;&gt;= 1) j ^= bit;
    j ^= bit;
    <span class="k">if</span> (i &lt; j) { [re[i],re[j]]=[re[j],re[i]]; [im[i],im[j]]=[im[j],im[i]]; }
  }
  <span class="k">for</span> (<span class="k">let</span> len = 2; len &lt;= n; len &lt;&lt;= 1)        <span class="c">// 蝶形合并，log n 层</span>
    <span class="k">for</span> (<span class="k">let</span> i = 0; i &lt; n; i += len)
      <span class="k">for</span> (<span class="k">let</span> k = 0; k &lt; len/2; k++) {
        <span class="c">/* u ± ω·v —— 每层 n 次乘法，共 n·log n */</span>
      }
}
<span class="c">// 1965 年 Cooley–Tukey 重新发现它；高斯 1805 年的手稿里已有雏形</span>`,

  collatz: `<span class="c">// 规则的全部 —— 真实可运行，上图轨道由它算出</span>
<span class="k">function</span> <span class="f">collatz</span>(n) {
  <span class="k">let</span> steps = 0;
  <span class="k">while</span> (n !== 1) { n = n % 2 ? 3*n + 1 : n/2; steps++; }
  <span class="k">return</span> steps;
}

<span class="c">// 猜想：对所有正整数 n，循环必然终止</span>
<span class="c">// 已验证：n &lt; 2⁶⁸ 无一例外；证明：悬置 88 年</span>
<span class="c">// Tao (2019)："几乎所有"轨道最终跌到任意小 —— 距"所有"一步之遥</span>
<span class="c">// Erdős："数学还没有准备好回答这样的问题"</span>`,

  riemann: `<span class="c">// 上图蓝线的真实代码：用 ζ 零点重建素数台阶 ψ(x)</span>
<span class="k">const</span> T = [14.1347, 21.0220, 25.0109, /* … 前 15 个零点纵坐标 */];
<span class="k">function</span> <span class="f">psiApprox</span>(x, K) {
  <span class="k">let</span> s = x - Math.log(2*Math.PI) - 0.5*Math.log(1 - x**-2);
  <span class="k">for</span> (<span class="k">let</span> k = 0; k &lt; K; k++) {           <span class="c">// 每个零点 ½+it 贡献一列波</span>
    <span class="k">const</span> t = T[k], mod = Math.sqrt(0.25 + t*t), ph = Math.atan2(t, 0.5);
    s -= 2 * Math.sqrt(x) * Math.cos(t*Math.log(x) - ph) / mod;
  }
  <span class="k">return</span> s;                               <span class="c">// K→∞ 时精确等于 ψ(x)</span>
}

<span class="c">// 黎曼猜想：所有零点的实部都是 ½ ——</span>
<span class="c">// 即上式中每列波的振幅都恰好是 2√x/|ρ|，不多不少。</span>
<span class="c">// 若有一个零点偏离临界线，素数的"误差项"就会失控</span>`,

  lll: `<span class="c">// LLL (1982)，δ = 3/4 —— 完整算法不到百行</span>
<span class="k">function</span> <span class="f">LLL</span>(B):
    B* ← <span class="f">GramSchmidt</span>(B)
    k ← 2
    <span class="k">while</span> k ≤ n:
        <span class="k">for</span> j <span class="k">from</span> k−1 <span class="k">downto</span> 1:            <span class="c">// 尺寸约减：减去整数倍</span>
            B[k] ← B[k] − round(μ[k][j]) · B[j]
        <span class="k">if</span> ‖B*[k]‖² ≥ (δ − μ[k][k−1]²) · ‖B*[k−1]‖²:
            k ← k + 1                          <span class="c">// Lovász 条件成立，前进</span>
        <span class="k">else</span>:
            <span class="f">swap</span>(B[k], B[k−1]);  k ← max(k−1, 2)   <span class="c">// 交换并回退</span>

<span class="c">// 就这些。破密码、找代数关系、辅助证明 —— 同一个循环。</span>`,
};
