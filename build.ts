// Build a single self-contained HTML page:
// SSR the React tree at build time, bundle the hydration script with Bun,
// inline everything (CSS + JS) into one file.
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import App from "./src/App";

const bodyHtml = renderToString(createElement(App));

const result = await Bun.build({
  entrypoints: ["./src/main.tsx"],
  target: "browser",
  format: "esm",
  minify: true,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
// </script> inside string literals would terminate the inline script early
const bundle = (await result.outputs[0].text()).replace(/<\/script>/g, "<\\/script>");
const css = await Bun.file("./src/styles.css").text();

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>深奥集 · 露出水面的证明</title>
<meta name="description" content="算法与数学的深奥问题可视化集：真算法驱动的动画、three.js 三维挂谷、hover 论文引用卡。">
<style>
${css}</style>
</head>
<body>
<div id="root">${bodyHtml}</div>
<script type="module">${bundle}</script>
</body>
</html>
`;

await Bun.write("./dist/index.html", html);
console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KB (js ${(bundle.length / 1024).toFixed(0)} KB, ssr ${(bodyHtml.length / 1024).toFixed(0)} KB)`);
