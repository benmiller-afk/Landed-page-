import crypto from "crypto";
import { getIdentity } from "../../cursor/identity";

export type AdminViewer = {
  name: string;
  email: string;
  simulated: boolean;
};

function envValue(name: "CURSOR_APP_ID" | "ADMIN_PASSWORD" | "VERCEL" | "ADMIN_EMAILS"): string {
  return process.env[name]?.trim() ?? "";
}

function readHeader(request: Request | Headers, name: string): string {
  if ("headers" in request && typeof request.headers?.get === "function") {
    return request.headers.get(name) ?? "";
  }
  if (typeof (request as Headers).get === "function") {
    return (request as Headers).get(name) ?? "";
  }
  return "";
}

function safeEqual(left: string, right: string): boolean {
  const leftBuf = Buffer.from(left);
  const rightBuf = Buffer.from(right);
  if (leftBuf.length !== rightBuf.length) {
    crypto.timingSafeEqual(leftBuf, leftBuf);
    return false;
  }
  return crypto.timingSafeEqual(leftBuf, rightBuf);
}

function basicChallenge(message: string, status = 401): Response {
  return new Response(message, {
    status,
    headers: {
      "www-authenticate": 'Basic realm="Admin"',
      "cache-control": "private, no-store",
    },
  });
}

function parseBasicAuth(header: string): { user: string; password: string } | null {
  if (!header.toLowerCase().startsWith("basic ")) return null;
  try {
    const decoded = Buffer.from(header.slice(6).trim(), "base64").toString("utf8");
    const separator = decoded.indexOf(":");
    if (separator < 0) return null;
    return {
      user: decoded.slice(0, separator),
      password: decoded.slice(separator + 1),
    };
  } catch {
    return null;
  }
}

async function requireGrokBuildAdmin(request: Request | Headers) {
  const identity = await getIdentity(request);
  if (!identity.verified) {
    return { ok: false as const, response: new Response("Sign in to view this page.", { status: 401 }) };
  }
  if (identity.kind !== "person") {
    return { ok: false as const, response: new Response("This page is only for the signed-in owner.", { status: 403 }) };
  }
  const allowlist = envValue("ADMIN_EMAILS")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  if (allowlist.length > 0 && !allowlist.includes(identity.email.toLowerCase())) {
    return { ok: false as const, response: new Response("You do not have access to submissions.", { status: 403 }) };
  }
  return {
    ok: true as const,
    identity: {
      name: identity.name,
      email: identity.email,
      simulated: identity.simulated,
    } satisfies AdminViewer,
  };
}

function requireBasicAdmin(request: Request | Headers, password: string) {
  const credentials = parseBasicAuth(readHeader(request, "authorization"));
  const user = credentials?.user ?? "";
  const suppliedPassword = credentials?.password ?? "";
  const userOk = safeEqual(user, "admin");
  const passwordOk = safeEqual(suppliedPassword, password);
  if (!credentials || !userOk || !passwordOk) {
    return { ok: false as const, response: basicChallenge("Admin authentication required.") };
  }
  return {
    ok: true as const,
    identity: { name: "admin", email: "", simulated: false } satisfies AdminViewer,
  };
}

export async function requireAdmin(request: Request | Headers) {
  if (envValue("CURSOR_APP_ID") !== "") {
    return requireGrokBuildAdmin(request);
  }

  const password = envValue("ADMIN_PASSWORD");
  if (password !== "") {
    return requireBasicAdmin(request, password);
  }

  if (envValue("VERCEL") !== "") {
    return {
      ok: false as const,
      response: new Response("Admin is locked. Set ADMIN_PASSWORD in the Vercel project environment.", {
        status: 503,
        headers: { "cache-control": "private, no-store" },
      }),
    };
  }

  return requireGrokBuildAdmin(request);
}
