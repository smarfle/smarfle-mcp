import http from "node:http"; import { spawn } from "node:child_process"; import assert from "node:assert";
const seen = [];
const srv = http.createServer((q, r) => { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => { const m = JSON.parse(b); seen.push({ m, h: q.headers });
  if (q.headers.authorization !== "Bearer good") { r.writeHead(401, { "content-type": "application/json" }); return r.end('{"error":"unauthorized"}'); }
  if (m.method === "initialize") { r.writeHead(200, { "content-type": "application/json", "mcp-session-id": "s1" }); return setTimeout(() => r.end(JSON.stringify({ jsonrpc: "2.0", id: m.id, result: { protocolVersion: "2025-06-18" } })), 150); }
  if (m.id === undefined) { r.writeHead(202); return r.end(); }
  if (m.method === "tools/list") { r.writeHead(200, { "content-type": "text/event-stream" }); return r.end(`event: message\ndata: ${JSON.stringify({ jsonrpc: "2.0", id: m.id, result: { tools: [{ name: "get_business" }] } })}\n\n`); }
  r.writeHead(500); r.end("oops"); }); });
await new Promise((ok) => srv.listen(0, ok)); const url = `http://127.0.0.1:${srv.address().port}`;
const run = (key, lines) => new Promise((ok) => { const env = { ...process.env, SMARFLE_MCP_URL: url }; delete env.SMARFLE_API_KEY; if (key) env.SMARFLE_API_KEY = key; const p = spawn(process.execPath, ["bridge.mjs"], { env }); let o = "", e = ""; p.stdout.on("data", (d) => (o += d)); p.stderr.on("data", (d) => (e += d)); p.on("close", (c) => ok({ c, e, o: o.trim().split("\n").filter(Boolean).map(JSON.parse) })); p.stdin.on("error", () => {}); p.stdin.end(lines.join("\n") + "\n"); });
const J = JSON.stringify, init = J({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
let r = await run("good", [init, J({ jsonrpc: "2.0", method: "notifications/initialized" }), J({ jsonrpc: "2.0", id: 2, method: "tools/list" }), J({ jsonrpc: "2.0", id: 0, method: "boom" }), "not json"]);
assert.equal(r.c, 0); assert.equal(r.o.find((x) => x.id === 2).result.tools[0].name, "get_business"); assert.match(r.o.find((x) => x.id === 0).error.message, /500/); assert.ok(r.o.some((x) => x.error?.code === -32700));
assert.equal(r.o.length, 4); const later = seen.filter((s) => s.m.method !== "initialize"); assert.ok(later.every((s) => s.h["mcp-session-id"] === "s1" && s.h["mcp-protocol-version"] === "2025-06-18"));
r = await run("bad", [init]); assert.match(r.o[0].error.message, /API key/);
r = await run("", [init]); assert.equal(r.c, 1); assert.match(r.e, /SMARFLE_API_KEY/);
srv.close(); console.log("all bridge checks passed");
