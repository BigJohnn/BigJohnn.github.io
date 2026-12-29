import { parse } from "parse5";
import { readFile, readdir } from "node:fs/promises";

export const files = new Set(await readdir("dist", { recursive: true }));
export function attr(node, name) {
  return node.attrs?.find((a) => a.name === name)?.value;
}
export function set(node, name, value) {
  node.attrs = node.attrs.filter((a) => a.name !== name);
  if (value !== undefined) node.attrs.push({ name, value: String(value) });
}
function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}
export async function* pages() {
  for (const file of files) {
    if (!file.endsWith(".html")) continue;
    const doc = parse(await readFile("dist/" + file, "utf8"));
    yield { file, doc, nodes: [...elements(doc)] };
  }
}
