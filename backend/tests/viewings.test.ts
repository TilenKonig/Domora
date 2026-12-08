import { test } from "node:test";
import assert from "node:assert/strict";
import { createApiRouter, type ApiDependencies } from "../src/accounts";
import { createApp } from "../src/app";
import type { RegistrationDependencies } from "../src/registration";

const requestId = "11111111-1111-4111-8111-111111111111";
const future = () => new Date(Date.now() + 3_600_000);

async function cancel({
  status = "PENDING",
  startsAt = future(),
  seekerId = "user-a",
  role = "SEEKER",
  token = "valid",
} = {}) {
  let written: any;
  // Honours the seekerId filter, so a foreign request is really not found.
  const findFirst = async ({ where }: any) =>
    where.id === requestId && where.seekerId === seekerId
      ? { id: requestId, status, slot: { propertyId: "p", startsAt } }
      : null;
  const tx = {
    $queryRaw: async () => [],
    property: { findUnique: async () => ({ id: "p" }) },
    viewingRequest: {
      findFirst,
      update: async (args: any) => (written = args),
    },
  };
  const deps = {
    auth: () => ({
      auth: {
        getUser: async (value: string) =>
          value === "valid"
            ? { data: { user: { id: "user-a" } }, error: null }
            : { data: { user: null }, error: {} },
      },
    }),
    db: {
      profile: { findUnique: async () => ({ id: "user-a", role }) },
      viewingRequest: { findFirst },
      $transaction: (fn: any) => fn(tx),
    },
  } as unknown as ApiDependencies;
  const server = createApp({} as RegistrationDependencies, {
    apiRouter: createApiRouter(deps),
  }).listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", r));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  try {
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/my/requests/${requestId}/cancel`,
      { method: "POST", headers: { Authorization: `Bearer ${token}` } },
    );
    return { status: response.status, written };
  } finally {
    server.close();
  }
}

for (const status of ["PENDING", "CONFIRMED"])
  test(`US-21 cancels a ${status} request and records the time`, async () => {
    const result = await cancel({ status });
    assert.equal(result.status, 200);
    assert.deepEqual(result.written.where, { id: requestId });
    assert.equal(result.written.data.status, "CANCELLED");
    assert.ok(result.written.data.decidedAt instanceof Date);
  });

for (const [name, options, expected] of [
  ["without a valid token", { token: "invalid" }, 401],
  ["by an administrator", { role: "ADMIN" }, 403],
  ["of another user's request", { seekerId: "user-b" }, 404],
  ["after the slot started", { startsAt: new Date(Date.now() - 1000) }, 409],
  ["of a REJECTED request", { status: "REJECTED" }, 409],
  ["of a CANCELLED request", { status: "CANCELLED" }, 409],
] as const)
  test(`US-21 refuses cancelling ${name}`, async () => {
    const result = await cancel(options);
    assert.equal(result.status, expected);
    assert.equal(result.written, undefined);
  });
