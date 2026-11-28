const fs = require("node:fs");
const path = require("node:path");
const { randomBytes } = require("node:crypto");

function createStorage(dataDirectory) {
  fs.mkdirSync(dataDirectory, { recursive: true });

  const storePath = path.join(dataDirectory, "store.json");
  const secretPath = path.join(dataDirectory, "session.secret");

  if (!fs.existsSync(storePath)) {
    writeStore({
      users: [],
      carts: {},
      wishlists: {},
      preferences: {},
      orders: []
    });
  }

  if (!fs.existsSync(secretPath)) {
    fs.writeFileSync(secretPath, randomBytes(32).toString("base64url"), {
      flag: "wx"
    });
  }

  return {
    read: () => JSON.parse(fs.readFileSync(storePath, "utf8")),
    write: writeStore,
    secret: fs.readFileSync(secretPath, "utf8")
  };

  function writeStore(data) {
    const temporaryPath = `${storePath}.tmp`;
    fs.writeFileSync(temporaryPath, JSON.stringify(data, null, 2));
    fs.renameSync(temporaryPath, storePath);
  }
}

module.exports = { createStorage };
