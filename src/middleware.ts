import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function envValue(name: "CURSOR_APP_ID" | "ADMIN_PASSWORD" | "VERCEL"): string {
  return process.env[name]?.trim() ?? "";
}

function safeEqual(left: string, right: string): boolean {
  const encoder = new TextEncoder();
  const leftBytes = encoder.encode(left);
  const rightBytes = encoder.encode(right);
  const length = Math.max(leftBytes.length, rightBytes.length, 1);
  let diff = leftBytes.length === rightBytes.length ? 0 : 1;
  for (let i = 0; i < length; i += 1) {
    diff |= (leftBytes[i] ?? 0) ^ (rightBytes[i] ?? 0);
  }
  return diff === 0;
}

function parseBasicAuth(header: string): { user: string; password: string } | null {
  if (!header.toLowerCase().startsWith("basic ")) return null;
  try {
    const decoded = atob(header.slice(6).trim());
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

function lockedResponse(): NextResponse {
  return new NextResponse("Admin is locked. Set ADMIN_PASSWORD in the Vercel project environment.", {
    status: 503,
    headers: { "cache-control": "private, no-store" },
  });
}

function challengeResponse(): NextResponse {
  return new NextResponse("Admin authentication required.", {
    status: 401,
    headers: {
      "www-authenticate": 'Basic realm="Admin"',
      "cache-control": "private, no-store",
    },
  });
}

export function middleware(request: NextRequest) {
  if (envValue("CURSOR_APP_ID") !== "") {
    return NextResponse.next();
  }

  const password = envValue("ADMIN_PASSWORD");
  if (password === "") {
    if (envValue("VERCEL") !== "") return lockedResponse();
    return NextResponse.next();
  }

  const credentials = parseBasicAuth(request.headers.get("authorization") ?? "");
  const userOk = safeEqual(credentials?.user ?? "", "admin");
  const passwordOk = safeEqual(credentials?.password ?? "", password);
  if (!credentials || !userOk || !passwordOk) {
    return challengeResponse();
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/export"],
};
