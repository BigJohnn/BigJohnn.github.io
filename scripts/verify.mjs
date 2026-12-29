import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { files, pages, attr } from "./html.mjs";

const origin = "https://bigjohnn.github.io";
const ids = new Map();
const links = [];
for await (const { nodes, file } of pages()) {
  ids.set(file, new Set(nodes.map((n) => attr(n, "id")).filter(Boolean)));
  for (const node of nodes) {
    const urls = ["href", "src", "poster"].map((k) => attr(node, k));
    if (attr(node, "property") === "og:image") urls.push(attr(node, "content"));
    if (attr(node, "srcset"))
      urls.push(
        ...attr(node, "srcset")
          .split(",")
          .map((s) => s.trim().replace(/\s+\d+w$/, "")),
      );
    for (const url of urls.filter(Boolean)) links.push([file, url]);
    if (node.tagName === "img" && attr(node, "src")?.startsWith("/img/")) {
      assert(
        attr(node, "width") && attr(node, "height"),
        file + " image dimensions missing",
      );
    }
    if (process.env.CI)
      assert(!attr(node, "data-chart"), file + " diagram not prerendered");
  }
}
const rss = await readFile("dist/rss.xml", "utf8");
assert.equal(rss, await readFile("dist/feed.xml", "utf8"));
for (const [, href] of rss.matchAll(/<link>(.*?)<\/link>/g))
  links.push(["rss.xml", href]);
for (const [, href] of (await readFile("dist/sitemap-0.xml", "utf8")).matchAll(
  /<loc>(.*?)<\/loc>/g,
))
  links.push(["sitemap-0.xml", href]);
for (const path of [
  "2024/03/11/softvision",
  "2024/03/31/orbslam3ios",
  "2024/07/15/huaikan",
  "2024/09/24/qingtongxia",
  "2024/11/20/lerobot",
  "2024/11/20/zeroth01",
  "2025/03/11/scribobot",
]) {
  links.push(["legacy", "/" + path + "/"]);
}
for (const [file, href] of links) {
  const url = new URL(href, origin + "/" + file);
  if (url.origin !== origin) continue;
  const path =
    decodeURIComponent(url.pathname.slice(1)) +
    (url.pathname.endsWith("/") ? "index.html" : "");
  assert(files.has(path), file + " missing target " + href);
  if (url.hash && ids.has(path))
    assert(
      ids.get(path).has(decodeURIComponent(url.hash.slice(1))),
      file + " missing anchor " + href,
    );
}
for (const file of files) {
  if (!/\.(html|xml)$/.test(file)) continue;
  assert(
    !file.includes("draft-regression-probe") &&
      !(await readFile("dist/" + file, "utf8")).includes(
        "DraftRegressionProbe",
      ),
    "Draft exposed in " + file,
  );
}
console.log(ids.size + " pages, " + links.length + " references checked");
