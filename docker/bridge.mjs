#!/usr/bin/env node
// Smarfle MCP bridge: lets MCP clients that start a local program (stdio) use the hosted Smarfle server.
// Reads JSON-RPC messages from stdin, one per line, and forwards them to https://www.smarfle.com/api/mcp.
import { createInterface } from "node:readline";

const URL_ = process.env.SMARFLE_MCP_URL || "https://www.smarfle.com/api/mcp";
const KEY = (process.env.SMARFLE_API_KEY || "").trim();
const TIMEOUT_MS = 60_000;

if (!KEY) {
  console.error("SMARFLE_API_KEY is missing. Create a key in Smarfle and pass it with -e SMARFLE_API_KEY. Guide: https://www.smarfle.com/docs/mcp-tools");
  process.exit(1);
}

let session = null;
let protocol = null;
const send = (message) => process.stdout.write(JSON.stringify(message) + "\n");

function readEvents(text) {
  return text.split(/\r?\n\r?\n/).flatMap((block) => {
    const data = block.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n");
    return data ? [JSON.parse(data)] : [];
  });
}

async function forward(message) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    Authorization: `Bearer ${KEY}`,
  };
  if (session) headers["Mcp-Session-Id"] = session;
  if (protocol) headers["MCP-Protocol-Version"] = protocol;

  const isRequest = message.method !== undefined && message.id !== undefined && message.id !== null;
  try {
    const res = await fetch(URL_, { method: "POST", headers, body: JSON.stringify(message), signal: AbortSignal.timeout(TIMEOUT_MS) });
    session = res.headers.get("mcp-session-id") || session;
    const text = await res.text();
    const type = res.headers.get("content-type") || "";
    let replies = [];
    if (text.trim() && res.status !== 202) {
      let parsed = [];
      try {
        parsed = type.includes("text/event-stream") ? readEvents(text) : [JSON.parse(text)];
      } catch {
        // An error page instead of JSON: the status below tells the client what happened.
      }
      replies = parsed.flat().filter((r) => r && r.jsonrpc === "2.0");
    }
    for (const reply of replies) {
      if (message.method === "initialize" && reply.result?.protocolVersion) protocol = reply.result.protocolVersion;
      send(reply);
    }
    if (isRequest && !replies.some((r) => r.id === message.id)) {
      const reason = res.status === 401 ? "Smarfle did not accept the API key" : `Smarfle answered with status ${res.status}`;
      send({ jsonrpc: "2.0", id: message.id, error: { code: -32000, message: reason } });
    }
  } catch (error) {
    console.error(`Smarfle request failed: ${error.message}`);
    if (isRequest) send({ jsonrpc: "2.0", id: message.id, error: { code: -32000, message: "Could not reach Smarfle, try again" } });
  }
}

// The first message (initialize) finishes before the others start, so its session and version reach every later request.
const pending = new Set();
let ready = Promise.resolve();
for await (const line of createInterface({ input: process.stdin })) {
  if (!line.trim()) continue;
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    continue;
  }
  const job = ready.then(() => forward(message));
  if (message.method === "initialize") ready = job;
  pending.add(job);
  job.finally(() => pending.delete(job));
}
await Promise.all(pending);
