import { parseFragment, serialize } from "parse5";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { chromium } from "playwright-core";
import { pages, attr, set } from "./html.mjs";

const cache = new Map();
async function variants(url) {
  if (cache.has(url)) return cache.get(url);
  const img = sharp("dist" + decodeURIComponent(url));
  const { width, height } = await img.metadata();
  const candidates = [];
  for (const w of [
    ...new Set([480, 960, 1600].map((w) => Math.min(width, w))),
  ]) {
    const buffer = await img
      .clone()
      .resize({ width: w })
      .webp({ quality: 85 })
      .toBuffer();
    const path =
      "/_images/" +
      createHash("sha256").update(buffer).digest("hex").slice(0, 16) +
      ".webp";
    await writeFile("dist" + path, buffer);
    candidates.push(path + " " + w + "w");
  }
  const result = { width, height, srcset: candidates.join(", ") };
  cache.set(url, result);
  return result;
}

await mkdir("dist/_images", { recursive: true });
const browser = process.argv.includes("--diagrams")
  ? await chromium.launch({ channel: "chrome" })
  : null;
let count = 0;
try {
  const canvas = await browser?.newPage({
    viewport: { width: 1440, height: 900 },
  });
  if (canvas) {
    await canvas.addScriptTag({
      path: "node_modules/mermaid/dist/mermaid.min.js",
    });
    await canvas.evaluate(() =>
      window.mermaid.initialize({
        startOnLoad: false,
        theme: "neutral",
        deterministicIds: true,
      }),
    );
  }
  for await (const { file, doc, nodes } of pages()) {
    let changed = false;
    for (const node of nodes) {
      const src = attr(node, "src");
      if (node.tagName === "img" && src?.startsWith("/img/")) {
        const { width, height, srcset } = await variants(src);
        set(node, "width", width);
        set(node, "height", height);
        set(node, "loading", attr(node, "loading") ?? "lazy");
        const picture =
          node.parentNode.tagName === "picture" ? node.parentNode : null;
        // Preserve authored AVIF sources and their fallback order.
        const responsive =
          picture?.childNodes.find(
            (n) => n.tagName === "source" && attr(n, "type") === "image/webp",
          ) ?? node;
        set(responsive, "srcset", srcset);

        set(
          responsive,
          "sizes",
          attr(node, "sizes") ?? "(max-width: 960px) 95vw, 960px",
        );
        changed = true;
      }
      const chart = attr(node, "data-chart");
      if (chart && canvas) {
        const svg = await canvas.evaluate(
          async ([id, text]) => (await window.mermaid.render(id, text)).svg,
          ["chart-" + ++count, chart],
        );
        node.childNodes = parseFragment(svg).childNodes;
        set(node, "data-chart", undefined);
        set(node, "data-mermaid-state", "rendered");
        changed = true;
      }
    }
    if (changed) await writeFile("dist/" + file, serialize(doc));
  }
  console.log(cache.size + " responsive images, " + count + " static diagrams");
} finally {
  await browser?.close();
}
