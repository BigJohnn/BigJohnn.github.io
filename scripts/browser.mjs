import { chromium } from "playwright-core";
import { preview } from "astro";
import assert from "node:assert/strict";

const server = await preview({ server: { host: "127.0.0.1", port: 4329 } });
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("http://127.0.0.1:" + server.port);
  for (const width of [1366, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Overflow at " + width,
    );
    if (process.env.PREVIEW_DIR)
      await page.screenshot({
        path: process.env.PREVIEW_DIR + "/" + width + ".png",
        fullPage: false,
      });
  }

  for (const [name, position] of [
    ["抓取", "260 167"],
    ["插入", "145 179"],
    ["对准", "145 140"],
  ]) {
    if (name === "插入") await page.emulateMedia({ reducedMotion: "reduce" });
    const button = page.getByRole("button", { name });
    await button.click();
    await page.waitForFunction(
      (pos) =>
        document.querySelector("#tool").getAttribute("transform") ===
        "translate(" + pos + ")",
      position,
      { timeout: 2500 },
    );
    assert.equal(await button.getAttribute("aria-pressed"), "true");
  }
  if (process.env.PREVIEW_DIR) {
    await page.setViewportSize({ width: 1366, height: 1000 });
    await page
      .locator("#work")
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await page.screenshot({ path: process.env.PREVIEW_DIR + "/projects.png" });
  }
  await page.locator(".work").first().click();
  assert(new URL(page.url()).pathname.startsWith("/projects/"));
  if (process.env.CI) {
    const noScript = await browser.newPage({ javaScriptEnabled: false });
    await noScript.goto(
      "http://127.0.0.1:" +
        server.port +
        "/projects/fr3-workstation-il-closed-loop/",
    );
    await noScript
      .locator(".mermaid-diagram svg")
      .first()
      .waitFor({ state: "visible", timeout: 5000 });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.stop();
}
