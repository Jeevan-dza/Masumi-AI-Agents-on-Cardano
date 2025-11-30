const playwright = require("playwright");

const routes = ["/", "/dashboard", "/login", "/chat", "/memory", "/tasks"];
const viewports = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1366", width: 1366, height: 768 },
  { name: "desktop-1920", width: 1920, height: 1080 },
];
const port = process.env.PORT || 3003;
const base = `http://localhost:${port}`;

function uniqSelector(el) {
  if (!el) return "";
  const id = el.id ? `#${el.id}` : "";
  const classes = el.className
    ? "." + el.className.trim().split(/\s+/).join(".")
    : "";
  return `${el.tagName.toLowerCase()}${id}${classes}`;
}

async function analyzePage(page) {
  return await page.evaluate(() => {
    function isVisible(el) {
      if (!(el instanceof Element)) return false;
      const style = window.getComputedStyle(el);
      if (
        style.visibility === "hidden" ||
        style.display === "none" ||
        parseFloat(style.opacity) === 0
      )
        return false;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      return true;
    }

    const issues = {
      overflow: [],
      clipped: [],
      overlaps: [],
      fontAnomalies: [],
    };

    const all = Array.from(document.querySelectorAll("body *"));
    const visible = all.filter(isVisible);

    // Overflow detection: element bounding outside viewport or scrollWidth > clientWidth
    const vw = window.innerWidth;
    visible.forEach((el) => {
      const r = el.getBoundingClientRect();
      const cs = window.getComputedStyle(el);
      if (el.scrollWidth > el.clientWidth + 1) {
        issues.overflow.push({
          selector: el.tagName.toLowerCase() + (el.id ? "#" + el.id : ""),
          reason: "scrollWidth>clientWidth",
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        });
      }
      if (r.right > vw + 1 || r.left < -1) {
        issues.overflow.push({
          selector: el.tagName.toLowerCase() + (el.id ? "#" + el.id : ""),
          reason: "bounding outside viewport",
          left: Math.round(r.left),
          right: Math.round(r.right),
        });
      }
    });

    // Clipped: parent has overflow hidden and child exceeds parent's rect
    visible.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const pStyle = window.getComputedStyle(parent);
      if (
        pStyle.overflow === "hidden" ||
        pStyle.overflowX === "hidden" ||
        pStyle.overflowY === "hidden"
      ) {
        const pr = parent.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        if (
          r.right > pr.right + 1 ||
          r.left < pr.left - 1 ||
          r.bottom > pr.bottom + 1 ||
          r.top < pr.top - 1
        ) {
          issues.clipped.push({
            parent:
              parent.tagName.toLowerCase() + (parent.id ? "#" + parent.id : ""),
            child: el.tagName.toLowerCase() + (el.id ? "#" + el.id : ""),
            parentRect: pr.toJSON(),
            childRect: r.toJSON(),
          });
        }
      }
    });

    // Overlaps: naive O(n^2) intersection detection among first 200 visible elements
    const sample = visible.slice(0, 200);
    for (let i = 0; i < sample.length; i++) {
      for (let j = i + 1; j < sample.length; j++) {
        const a = sample[i].getBoundingClientRect();
        const b = sample[j].getBoundingClientRect();
        if (
          a.right < b.left ||
          a.left > b.right ||
          a.bottom < b.top ||
          a.top > b.bottom
        )
          continue;
        // intersection
        const elA = sample[i];
        const elB = sample[j];
        const styleA = window.getComputedStyle(elA);
        const styleB = window.getComputedStyle(elB);
        issues.overlaps.push({
          a: elA.tagName.toLowerCase() + (elA.id ? "#" + elA.id : ""),
          b: elB.tagName.toLowerCase() + (elB.id ? "#" + elB.id : ""),
          aZ: styleA.zIndex,
          bZ: styleB.zIndex,
          aRect: a.toJSON(),
          bRect: b.toJSON(),
        });
      }
    }

    // Font anomalies: find elements with font-size too big (>42px) or too small (<10px)
    visible.forEach((el) => {
      const s = window.getComputedStyle(el);
      const fs = parseFloat(s.fontSize);
      if (fs > 42)
        issues.fontAnomalies.push({
          selector: el.tagName.toLowerCase() + (el.id ? "#" + el.id : ""),
          fontSize: fs,
        });
      if (fs < 10)
        issues.fontAnomalies.push({
          selector: el.tagName.toLowerCase() + (el.id ? "#" + el.id : ""),
          fontSize: fs,
        });
    });

    return issues;
  });
}

async function run() {
  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const report = {};

  for (const vp of viewports) {
    report[vp.name] = {};
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const route of routes) {
      const url = base + route;
      try {
        const res = await page.goto(url, {
          waitUntil: "networkidle",
          timeout: 15000,
        });
        await page.waitForTimeout(500);
        const issues = await analyzePage(page);
        report[vp.name][route] = issues;
      } catch (e) {
        report[vp.name][route] = { error: e.message };
      }
    }
  }

  await browser.close();
  console.log(JSON.stringify(report, null, 2));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
