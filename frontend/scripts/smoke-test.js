const routes = ["/", "/dashboard", "/login", "/chat", "/memory", "/tasks"];
const port = process.env.PORT || 3000;
const base = `http://localhost:${port}`;

async function check(route) {
  try {
    const res = await fetch(base + route, { method: "GET" });
    const text = await res.text();
    console.log(`${route} -> ${res.status} (${text.length} bytes)`);
    return res.status === 200 ? 0 : 1;
  } catch (err) {
    console.error(`${route} -> ERROR:`, err.message);
    return 1;
  }
}

(async () => {
  for (const r of routes) {
    const code = await check(r);
    if (code !== 0) process.exitCode = 1;
  }
})();
