const playwright = require("playwright");

const routes = ["/", "/dashboard", "/login", "/chat", "/memory", "/tasks"];
const port = process.env.PORT || 3002;
const base = `http://localhost:${port}`;

async function scan() {
  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = [];

  // global console & request listeners
  page.on("console", (msg) => {
    const type = msg.type();
    const text = msg.text();
    // Ignore benign debug messages if needed
    results.push({ kind: "console", type, text });
  });

  page.on("pageerror", (err) => {
    results.push({ kind: "pageerror", error: err.message });
  });

  page.on("response", (response) => {
    const status = response.status();
    const url = response.url();
    if (status >= 400) {
      results.push({ kind: "network-failure", url, status });
    }
  });

  // Capture failed requests
  page.on("requestfailed", (req) => {
    results.push({
      kind: "requestfailed",
      url: req.url(),
      failureText: req.failure()?.errorText,
    });
  });

  for (const route of routes) {
    results.push({ kind: "nav", route, url: base + route });
    try {
      const res = await page.goto(base + route, {
        waitUntil: "networkidle",
        timeout: 15000,
      });
      results.push({
        kind: "pageLoad",
        route,
        status: res ? res.status() : "no-response",
      });
      // wait for a short period to catch console messages from client-side code
      await page.waitForTimeout(800);
    } catch (err) {
      results.push({ kind: "navigation-error", route, message: err.message });
    }
  }

  await browser.close();
  return results;
}

(async () => {
  const r = await scan();
  console.log(JSON.stringify(r, null, 2));
  if (
    r.some(
      (it) =>
        it.kind === "pageerror" ||
        it.kind === "requestfailed" ||
        it.kind === "network-failure"
    )
  ) {
    process.exitCode = 2;
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
