const { promisify } = require("node:util");
const {
  createHmac,
  randomBytes,
  scrypt,
  timingSafeEqual
} = require("node:crypto");

const scryptAsync = promisify(scrypt);
const SESSION_COOKIE = "stylesense_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
}

async function verifyPassword(password, savedPassword) {
  const [salt, savedHash] = savedPassword.split(":");
  const hash = await scryptAsync(password, salt, 64);
  const expected = Buffer.from(savedHash, "hex");
  return expected.length === hash.length && timingSafeEqual(expected, hash);
}

function createSession(userId, secret, now = Date.now()) {
  const expiresAt = Math.floor(now / 1000) + SESSION_SECONDS;
  const value = `${userId}.${expiresAt}`;
  const signature = sign(value, secret);
  return `${value}.${signature}`;
}

function getSessionUserId(token, secret, now = Date.now()) {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [userId, expiresAt, signature] = parts;
  if (!userId || !/^\d+$/.test(expiresAt) || Number(expiresAt) <= Math.floor(now / 1000)) {
    return null;
  }

  const expected = Buffer.from(sign(`${userId}.${expiresAt}`, secret));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }

  return userId;
}

function sign(value, secret) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function readCookie(request, name) {
  const cookieHeader = request.headers.cookie || "";
  const cookie = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

function setSessionCookie(response, token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_SECONDS}${secure}`
  );
}

function clearSessionCookie(response) {
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
  );
}

module.exports = {
  SESSION_COOKIE,
  clearSessionCookie,
  createSession,
  getSessionUserId,
  hashPassword,
  readCookie,
  setSessionCookie,
  verifyPassword
};
