const path = require("node:path");
const { randomUUID } = require("node:crypto");
require("./config/env");
const express = require("express");
const { products, stylePreferences } = require("./data/catalog");
const { createStorage } = require("./utils/storage");
const {
  clearSessionCookie,
  createSession,
  getSessionUserId,
  hashPassword,
  readCookie,
  setSessionCookie,
  verifyPassword
} = require("./utils/auth");

const defaultDataDirectory = path.join(__dirname, ".data");
const productById = new Map(products.map((product) => [product.id, product]));

function createApp(options = {}) {
  const storage = createStorage(options.dataDirectory || defaultDataDirectory);
  const app = express();

  app.use(express.json({ limit: "16kb" }));
  app.use((request, _response, next) => {
    if (!request.body) request.body = {};
    next();
  });
  app.get("/api/products", (request, response) => {
    const search = String(request.query.search || "").trim().toLowerCase();
    const category = String(request.query.category || "").trim();

    const results = products.filter((product) => {
      const matchesSearch = !search ||
        `${product.name} ${product.brand} ${product.category} ${product.tags.join(" ")}`
          .toLowerCase().includes(search);
      const matchesCategory = !category || product.category === category;
      return matchesSearch && matchesCategory;
    });

    response.json(results);
  });

  app.get("/api/recommendations", (request, response) => {
    const user = findUser(request);
    const store = storage.read();
    const preferences = user ? store.preferences[user.id] || [] : [];
    const recommendations = products
      .map((product) => ({
        ...product,
        recommendationScore: product.tags.filter((tag) => preferences.includes(tag)).length
      }))
      .sort((first, second) =>
        second.recommendationScore - first.recommendationScore ||
        second.popularity - first.popularity
      )
      .slice(0, 4);

    response.json(recommendations);
  });

  app.post("/api/auth/register", async (request, response) => {
    const name = cleanText(request.body.name, 60);
    const email = cleanText(request.body.email, 254).toLowerCase();
    const password = request.body.password;

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response.status(400).json({ error: "Enter your name and a valid email address." });
    }
    if (typeof password !== "string" || password.length < 8 || password.length > 200) {
      return response.status(400).json({ error: "Your password must be at least 8 characters." });
    }

    const store = storage.read();
    if (store.users.some((user) => user.email === email)) {
      return response.status(409).json({ error: "An account with that email already exists." });
    }

    const user = {
      id: randomUUID(),
      name,
      email,
      passwordHash: await hashPassword(password)
    };
    store.users.push(user);
    store.preferences[user.id] = [];
    store.carts[user.id] = [];
    store.wishlists[user.id] = [];
    storage.write(store);
    setSessionCookie(response, createSession(user.id, storage.secret));
    response.status(201).json(publicUser(user, store));
  });

  app.post("/api/auth/login", async (request, response) => {
    const email = cleanText(request.body.email, 254).toLowerCase();
    const password = request.body.password;
    const store = storage.read();
    const user = store.users.find((entry) => entry.email === email);

    if (!user || typeof password !== "string" || !(await verifyPassword(password, user.passwordHash))) {
      return response.status(401).json({ error: "That email and password combination was not found." });
    }

    setSessionCookie(response, createSession(user.id, storage.secret));
    response.json(publicUser(user, store));
  });

  app.post("/api/auth/logout", (_request, response) => {
    clearSessionCookie(response);
    response.json({ message: "You are signed out." });
  });

  app.get("/api/me", requireUser, (request, response) => {
    response.json(publicUser(request.user, storage.read()));
  });

  app.patch("/api/me/preferences", requireUser, (request, response) => {
    const preferences = request.body.preferences;
    if (!Array.isArray(preferences) ||
        preferences.some((preference) => !stylePreferences.includes(preference))) {
      return response.status(400).json({ error: "Choose styles from the options shown." });
    }

    const store = storage.read();
    store.preferences[request.user.id] = [...new Set(preferences)];
    storage.write(store);
    response.json(publicUser(request.user, store));
  });

  app.get("/api/cart", requireUser, (request, response) => {
    const store = storage.read();
    response.json(cartDetails(store.carts[request.user.id] || []));
  });

  app.post("/api/cart", requireUser, (request, response) => {
    const { product, size } = getSizedProduct(request.body);
    if (!product || !size) {
      return response.status(400).json({ error: "Choose a product and one of its available sizes." });
    }
    const quantity = request.body.quantity === undefined ? 1 : Number(request.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return response.status(400).json({ error: "Quantity must be between 1 and 10." });
    }

    const store = storage.read();
    const cart = store.carts[request.user.id] || [];
    const line = cart.find((item) => item.productId === product.id && item.size === size);
    if (line && line.quantity + quantity > 10) {
      return response.status(400).json({ error: "You can add up to 10 of this size." });
    }
    if (line) line.quantity += quantity;
    else cart.push({ productId: product.id, size, quantity });
    store.carts[request.user.id] = cart;
    storage.write(store);
    response.status(201).json(cartDetails(cart));
  });

  app.patch("/api/cart/:productId/:size", requireUser, (request, response) => {
    const quantity = Number(request.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return response.status(400).json({ error: "Quantity must be between 1 and 10." });
    }

    const store = storage.read();
    const cart = store.carts[request.user.id] || [];
    const line = cart.find((item) =>
      item.productId === request.params.productId && item.size === request.params.size
    );
    if (!line) return response.status(404).json({ error: "That item is not in your bag." });

    line.quantity = quantity;
    storage.write(store);
    response.json(cartDetails(cart));
  });

  app.delete("/api/cart/:productId/:size", requireUser, (request, response) => {
    const store = storage.read();
    const cart = store.carts[request.user.id] || [];
    store.carts[request.user.id] = cart.filter((item) =>
      item.productId !== request.params.productId || item.size !== request.params.size
    );
    storage.write(store);
    response.json(cartDetails(store.carts[request.user.id]));
  });

  app.get("/api/wishlist", requireUser, (request, response) => {
    const store = storage.read();
    response.json((store.wishlists[request.user.id] || [])
      .map((productId) => productById.get(productId)).filter(Boolean));
  });

  app.post("/api/wishlist", requireUser, (request, response) => {
    const product = productById.get(request.body.productId);
    if (!product) return response.status(404).json({ error: "That product could not be found." });

    const store = storage.read();
    const wishlist = store.wishlists[request.user.id] || [];
    if (!wishlist.includes(product.id)) wishlist.push(product.id);
    store.wishlists[request.user.id] = wishlist;
    storage.write(store);
    response.status(201).json(wishlist);
  });

  app.delete("/api/wishlist/:productId", requireUser, (request, response) => {
    const store = storage.read();
    store.wishlists[request.user.id] =
      (store.wishlists[request.user.id] || []).filter((id) => id !== request.params.productId);
    storage.write(store);
    response.json(store.wishlists[request.user.id]);
  });

  app.get("/api/orders", requireUser, (request, response) => {
    const store = storage.read();
    response.json(store.orders.filter((order) => order.userId === request.user.id));
  });

  app.post("/api/orders", requireUser, (request, response) => {
    const store = storage.read();
    const cart = store.carts[request.user.id] || [];
    if (!cart.length) return response.status(400).json({ error: "Your bag is empty." });

    const items = cart.map((line) => ({
      ...line,
      product: productById.get(line.productId)
    }));
    if (items.some((item) => !item.product)) {
      return response.status(400).json({ error: "Your bag has an unavailable item. Please refresh it." });
    }
    const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shipping = subtotal >= 2500 ? 0 : 99;
    const order = {
      id: randomUUID(),
      userId: request.user.id,
      number: `SS-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      subtotal,
      shipping,
      total: subtotal + shipping,
      items
    };

    store.orders.unshift(order);
    store.carts[request.user.id] = [];
    storage.write(store);
    response.status(201).json(order);
  });

  app.use("/api", (_request, response) => {
    response.status(404).json({ error: "That StyleSense API route does not exist." });
  });

  app.use((error, _request, response, _next) => {
    console.error("StyleSense request failed:", error.message);
    response.status(error.status || 500).json({
      error: error.status ? error.message : "Something went wrong. Please try again."
    });
  });

  function findUser(request) {
    const token = readCookie(request, "stylesense_session");
    const userId = getSessionUserId(token, storage.secret);
    if (!userId) return null;
    return storage.read().users.find((user) => user.id === userId) || null;
  }

  function requireUser(request, response, next) {
    request.user = findUser(request);
    if (!request.user) {
      return response.status(401).json({ error: "Please sign in to continue." });
    }
    next();
  }

  return app;
}

function getSizedProduct(body) {
  const product = productById.get(body.productId);
  const size = cleanText(body.size, 20);
  return { product, size: product && product.sizes.includes(size) ? size : null };
}

function cartDetails(cart) {
  const items = cart.map((line) => ({
    ...line,
    product: productById.get(line.productId)
  })).filter((line) => line.product);
  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  };
}

function publicUser(user, store) {
  return {
    name: user.name,
    email: user.email,
    preferences: store.preferences[user.id] || []
  };
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

if (require.main === module) {
  const app = createApp();
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`StyleSense is ready at http://localhost:${port}`);
  });
}

module.exports = { createApp };
