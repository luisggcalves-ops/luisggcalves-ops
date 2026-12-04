// Builds the app, serves it like a phone would see it, and runs every browser test.
// Usage: npm test            (all)   ·   node tests/run.mjs local pwa   (some)
import { spawn, execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const all = ["local", "duo", "animals", "pwa"];
const picked = process.argv.slice(2).length ? process.argv.slice(2) : all;

execSync("npx vite build", { cwd: root, stdio: "inherit" });
const server = spawn("npx", ["vite", "preview", "--port", "4173", "--strictPort"], { cwd: root, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((resolve, reject) => {
  server.stdout.on("data", (d) => { if (String(d).includes("4173")) resolve(); });
  server.on("exit", (c) => reject(new Error("preview server stopped: " + c)));
});

const run = (name) => new Promise((resolve) => {
  const t0 = Date.now();
  const p = spawn(process.execPath, [path.join(here, name + ".cjs")], { cwd: here, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, BASE: "http://localhost:4173/" } });
  let log = "";
  p.stdout.on("data", (d) => (log += d)); p.stderr.on("data", (d) => (log += d));
  p.on("exit", (code) => resolve({ name, ok: code === 0, secs: ((Date.now() - t0) / 1000).toFixed(0), log }));
});

let failed = 0;
for (const name of picked) {
  const r = await run(name);
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}  (${r.secs}s)`);
  if (!r.ok) { failed++; console.log(r.log.split("\n").slice(-25).join("\n")); }
}
server.kill();
process.exit(failed ? 1 : 0);
