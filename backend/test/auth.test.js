import assert from "node:assert/strict";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import User from "../src/models/auth.ts";
import { authRouter } from "../src/routes/auth.ts";

process.env.JWT_SECRET = "test-only-secret";

// Exercise the router without opening a network socket.
function request(method, url, body, authorization) {
  return new Promise((resolve, reject) => {
    const req = { method, url, body, get: name => name === "authorization" ? authorization : undefined };
    const res = {
      locals: {},
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      set() { return this; },
      json(data) { resolve({ status: this.statusCode, data }); },
    };
    authRouter.handle(req, res, error => reject(error ?? new Error("Route not found")));
  });
}

test("signup, login and current user", async t => {
  let account;
  t.mock.method(User, "create", async fields => {
    account = new User(fields);
    return account;
  });
  t.mock.method(User, "findOne", async ({ email }) => email === account.email ? account : null);
  t.mock.method(User, "findById", async id => id === account?.id ? account : null);

  const credentials = { email: "test@example.com", password: "example-password" };
  const signup = await request("POST", "/signup", { ...credentials, username: "Sam" });
  assert.equal(signup.status, 200);
  assert.notEqual(account.hashedpassword, credentials.password);

  const login = await request("POST", "/login", credentials);
  assert.equal(login.status, 200);
  const expected = { id: account.id, username: "Sam", email: credentials.email };
  assert.deepEqual(login.data.user, expected);
  const header = "Bearer " + login.data.token;
  account.username = "Sammy";
  const me = await request("GET", "/me", undefined, header);
  assert.deepEqual(me, { status: 200, data: { user: { ...expected, username: "Sammy" } } });

  const wrong = await request("POST", "/login", { ...credentials, password: "wrong" });
  assert.equal(wrong.status, 401);
  assert.deepEqual(await request("POST", "/login", { ...credentials, email: "other@example.com" }), wrong);
  assert.equal((await request("POST", "/login", {})).status, 400);

  const expired = jwt.sign({ sub: account.id }, process.env.JWT_SECRET, { expiresIn: -1 });
  for (const value of [undefined, "Bearer invalid", header + "x", "Bearer " + expired]) {
    assert.equal((await request("GET", "/me", undefined, value)).status, 401);
  }
  account = null;
  assert.equal((await request("GET", "/me", undefined, header)).status, 401);
});
