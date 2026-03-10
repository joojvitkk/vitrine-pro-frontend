import type { NextRequest } from "next/server";

export const runtime = "nodejs";

const INTERNAL_API_BASE =
  process.env.INTERNAL_API_BASE_URL ?? "http://127.0.0.1/vitrinepro-api";

type ProxyContext = {
  params: Promise<{ path: string[] }>;
};

async function proxy(req: NextRequest, context: ProxyContext) {
  const { path } = await context.params;

  if (!path || path.length === 0) {
    return new Response(
      JSON.stringify({ error: "missing_target_path" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const targetPath = path.join("/");

  const isPhp = targetPath.endsWith(".php");

  // ✅ PRESERVA QUERY STRING
  const incomingUrl = new URL(req.url);

  const baseTarget = isPhp
    ? `${INTERNAL_API_BASE}/public/${targetPath}`
    : `${INTERNAL_API_BASE}/${targetPath}`;

  const targetUrl = `${baseTarget}${incomingUrl.search}`;

  const method = req.method;

  const bodyNeeded = !["GET", "HEAD"].includes(method);
  const rawBody = bodyNeeded ? await req.arrayBuffer() : undefined;

  // ✅ headers controlados (evita problemas de proxy)
  const headers: Record<string, string> = {};

  const cookie = req.headers.get("cookie");
  if (cookie) headers["cookie"] = cookie;

  const contentType = req.headers.get("content-type");
  if (contentType) headers["content-type"] = contentType;

  const authorization = req.headers.get("authorization");
  if (authorization) headers["authorization"] = authorization;

  try {
    const res = await fetch(targetUrl, {
      method,
      headers,
      body: rawBody,
      redirect: "manual",
    });

    const resBody = await res.arrayBuffer();
    const responseHeaders = new Headers(res.headers);

    // Next é o único cliente → remove CORS duplicado
    responseHeaders.delete("access-control-allow-origin");
    responseHeaders.delete("access-control-allow-credentials");

    return new Response(resBody, {
      status: res.status,
      statusText: res.statusText,
      headers: responseHeaders,
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: "proxy_fetch_failed",
        targetUrl,
        message: String(err?.message ?? err),
      }),
      {
        status: 502,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}

// Handlers HTTP
export async function GET(req: NextRequest, context: ProxyContext) {
  return proxy(req, context);
}

export async function POST(req: NextRequest, context: ProxyContext) {
  return proxy(req, context);
}

export async function PUT(req: NextRequest, context: ProxyContext) {
  return proxy(req, context);
}

export async function DELETE(req: NextRequest, context: ProxyContext) {
  return proxy(req, context);
}

export async function OPTIONS(req: NextRequest, context: ProxyContext) {
  return proxy(req, context);
}