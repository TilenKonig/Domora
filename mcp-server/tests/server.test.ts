import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createApi } from "../src/api.js";
import { createServer } from "../src/server.js";

const id = "11111111-1111-4111-8111-111111111111";
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Connects a real MCP client to the server; the API and Supabase are faked at fetch level. */
async function connect(apiReply: (call: number) => [number, unknown]) {
  const calls: { url: string; init?: RequestInit }[] = [];
  let apiCalls = 0;
  let logins = 0;
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.endsWith("/api/auth/config")) return Response.json({ url: "http://auth.test", key: "k" });
    if (url.startsWith("http://auth.test")) return Response.json({ access_token: `t${++logins}` });
    calls.push({ url, init });
    const [status, body] = apiReply(++apiCalls);
    return Response.json(body, { status });
  };
  const client = new Client({ name: "test", version: "1" });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const env = { DOMORA_API_URL: "http://api.test", DOMORA_EMAIL: "a@test.si", DOMORA_PASSWORD: "x" };
  await createServer(createApi(env)).connect(a);
  await client.connect(b);
  return { client, calls };
}

test("exposes five tools and the data model resource", async () => {
  const { client } = await connect(() => [200, []]);
  assert.equal((await client.listTools()).tools.length, 5);
  const { contents } = await client.readResource({ uri: "domora://data-model" });
  assert.match((contents[0] as { text: string }).text, /viewing_requests/);
});

test("search passes filters and signs in again after 401", async () => {
  const { client, calls } = await connect((n) => (n === 1 ? [401, {}] : [200, []]));
  const res = await client.callTool({ name: "search_properties", arguments: { city: "Maribor", maxPrice: 800 } });
  assert.ok(!res.isError);
  assert.equal(calls[1].url, "http://api.test/api/properties?city=Maribor&maxPrice=800");
  assert.equal(new Headers(calls[1].init?.headers).get("authorization"), "Bearer t2");
});

test("rejects invalid arguments without calling the API", async () => {
  const { client, calls } = await connect(() => [200, []]);
  for (const [name, args] of [
    ["list_viewing_slots", { propertyId: "../profile" }],
    ["search_properties", { unknown: 1 }],
    ["request_viewing", { propertyId: id }],
  ] as const) {
    const res = await client.callTool({ name, arguments: args }).catch(() => ({ isError: true }));
    assert.ok(res.isError, name);
  }
  assert.equal(calls.length, 0);
});

test("write tool posts the body and reports the API message on failure", async () => {
  const { client, calls } = await connect(() => [409, { message: "Termin ni več na voljo." }]);
  const res = await client.callTool({ name: "request_viewing", arguments: { propertyId: id, slotId: id } });
  assert.ok(res.isError);
  assert.match(JSON.stringify(res.content), /Termin ni več na voljo/);
  assert.equal(calls[0].init?.method, "POST");
  assert.equal(calls[0].init?.body, JSON.stringify({ slotId: id }));
});
