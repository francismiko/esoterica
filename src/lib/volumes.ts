export type Volume = {
  key: string;
  vol: string;
  name: string;
  count: string;
  tizan: string;
  tizanSub: string;
  eyebrow: string;
  ledeHtml: string;
  note: string;
  cardDesc: string;
  baText: string;
  colophon: string;
};

export const VOLUMES: Volume[] = [
  {
    key: "algo",
    vol: "卷一",
    name: "算法 · 深奥七则",
    count: "七篇",
    tizan: "深奥七则",
    tizanSub: "露出水面的证明",
    eyebrow: "算法 · 认识论的边界",
    ledeHtml:
      "最深的算法，难点从不在代码行数，而在于它背后压缩了<em>整个领域的势能</em>——代码只是那个证明露出水面的部分。",
    note: "七则按“深”的程度排序。每一则配一幅活的图——图里跑的是真算法，不是示意动画；另附一段说人话的白话，给不写代码的读者。",
    cardDesc: "写不出的算法、读不懂的最优、装不出的钟表 —— 七则",
    baText:
      "七则同一条规律：最深的算法，其代码或者写不出（之一、之四），或者写出来也读不出所以然（之五、之七）。水面之上是程序，水面之下是证明——而证明才是那座冰山。",
    colophon:
      "深奥集 · 楷题宋文 · 图中算法皆真实运行 · 引用悬停可见出处 · Astro + Bun · 生于一次对话",
  },
  {
    key: "math",
    vol: "卷二",
    name: "数学 · 未证与优雅",
    count: "四篇",
    tizan: "未证与优雅",
    tizanSub: "素数、针与圆周",
    eyebrow: "数学 · 未证与优雅",
    ledeHtml:
      "有的命题一行就能写下，却让三代数学家空手而归；有的工具优雅得<em>像是被发现，而不是被发明</em>。",
    note: "四则里：一则 2025 年刚刚证明（三维挂谷），两则仍然悬置（考拉兹、黎曼），一则每天在你手机里运行十亿次（傅里叶）。图依旧全是真的——针沿真实切弦滑动，零点真的在修出素数台阶。",
    cardDesc: "刚落地的挂谷、悬置的考拉兹与黎曼、优雅的傅里叶 —— 四则",
    baText:
      "四则同一条规律：命题越短，水下越深。一行的设问要 127 页作答，一行的规则悬置 88 年——而最优雅的那个变换，早已悄悄搬进了每个人的口袋。",
    colophon:
      "深奥集 · 楷题宋文 · 图中算法皆真实运行 · 引用悬停可见出处 · Astro + Bun + three.js · 生于一次对话",
  },
];

export const volumeOf = (key: string) => VOLUMES.find((v) => v.key === key);
