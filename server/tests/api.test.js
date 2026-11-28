const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { after, before, test } = require("node:test");
const { createApp } = require("../server");

let server;
let baseUrl;
let temporaryDirectory;

before(async () => {
  temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "stylesense-test-"));
  server = createApp({ dataDirectory: temporaryDirectory }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
});

async function request(route, { method = "GET", body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;

  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return {
    response,
    data: await response.json(),
    cookie: response.headers.get("set-cookie")?.split(";")[0]
  };
}

test("accounts, style recommendations, bag, and demo orders work together", async () => {
  const unauthenticated = await request("/api/cart");
  assert.equal(unauthenticated.response.status, 401);

  const invalidRegistration = await request("/api/auth/register", {
    method: "POST",
    body: { name: "Sam", email: "sam@example.com", password: "short" }
  });
  assert.equal(invalidRegistration.response.status, 400);

  const emptyRegistration = await request("/api/auth/register", {
    method: "POST"
  });
  assert.equal(emptyRegistration.response.status, 400);

  const registration = await request("/api/auth/register", {
    method: "POST",
    body: { name: "Sam", email: "sam@example.com", password: "correct-horse-42" }
  });
  assert.equal(registration.response.status, 201);
  assert.equal(registration.data.name, "Sam");
  assert.ok(registration.cookie);
  const { cookie } = registration;

  const preferenceUpdate = await request("/api/me/preferences", {
    method: "PATCH",
    body: { preferences: ["workwear"] },
    cookie
  });
  assert.deepEqual(preferenceUpdate.data.preferences, ["workwear"]);

  const recommendations = await request("/api/recommendations", { cookie });
  assert.ok(recommendations.data[0].tags.includes("workwear"));

  const addToWishlist = await request("/api/wishlist", {
    method: "POST",
    body: { productId: "linen-shirt" },
    cookie
  });
  assert.ok(addToWishlist.data.includes("linen-shirt"));

  const invalidSize = await request("/api/cart", {
    method: "POST",
    body: { productId: "linen-shirt", size: "XXL" },
    cookie
  });
  assert.equal(invalidSize.response.status, 400);

  const addToCart = await request("/api/cart", {
    method: "POST",
    body: { productId: "linen-shirt", size: "M" },
    cookie
  });
  assert.equal(addToCart.data.itemCount, 1);
  assert.equal(addToCart.data.total, 1899);

  const placeOrder = await request("/api/orders", {
    method: "POST",
    body: {},
    cookie
  });
  assert.equal(placeOrder.response.status, 201);
  assert.equal(placeOrder.data.items[0].productId, "linen-shirt");
  assert.equal(placeOrder.data.shipping, 99);
  assert.equal(placeOrder.data.total, 1998);

  const cartAfterOrder = await request("/api/cart", { cookie });
  assert.equal(cartAfterOrder.data.itemCount, 0);

  const orderHistory = await request("/api/orders", { cookie });
  assert.equal(orderHistory.data.length, 1);

  const login = await request("/api/auth/login", {
    method: "POST",
    body: { email: "sam@example.com", password: "correct-horse-42" }
  });
  assert.equal(login.response.status, 200);

  const invalidLogin = await request("/api/auth/login", {
    method: "POST",
    body: { email: "sam@example.com", password: "not-the-password" }
  });
  assert.equal(invalidLogin.response.status, 401);
});

test("catalog filters return only the selected category", async () => {
  const result = await request("/api/products?category=Shoes");
  assert.ok(result.data.length > 0);
  assert.ok(result.data.every((product) => product.category === "Shoes"));
});
