import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("the store opens without Clerk keys", async () => {
  assert.match(await read("proxy.ts"), /accountsEnabled && process\.env\.CLERK_SECRET_KEY/);
  assert.doesNotMatch(await read("app/layout.tsx"), /@clerk/);
  for (const path of ["app/account/page.tsx", "app/api/orders/route.ts", "app/api/checkout/route.ts"]) {
    assert.doesNotMatch(await read(path), /@clerk/, `${path} must use lib/viewer`);
  }
});

test("sign-in and sign-up pages exist", async () => {
  await read("app/sign-in/[[...rest]]/page.tsx");
  await read("app/sign-up/[[...rest]]/page.tsx");
});
