import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function resolveBackendBaseUrl(): string {
  const bound = process.env.BACKEND_URL?.trim();
  if (bound) {
    return bound.replace(/\/+$/, "");
  }
  return "http://localhost:8000";
}

async function proxyToBackend(
  request: NextRequest,
  pathSegments: string[],
): Promise<NextResponse> {
  const backendBase = resolveBackendBaseUrl();
  const normalizedSegments = pathSegments.map((seg) => encodeURIComponent(seg));
  const targetPath = `/api/v1/${normalizedSegments.join("/")}`;

  let targetUrl: URL;
  try {
    targetUrl = new URL(targetPath, backendBase);
    targetUrl.search = request.nextUrl.search;
  } catch (err) {
    return NextResponse.json(
      {
        error: {
          code: "BACKEND_UNAVAILABLE",
          message: "Invalid backend service URL configuration.",
          details: err instanceof Error ? err.message : String(err),
        },
      },
      { status: 500 },
    );
  }

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("content-type", contentType);
  }
  const accept = request.headers.get("accept");
  if (accept) {
    headers.set("accept", accept);
  }

  const hasBody = !["GET", "HEAD"].includes(request.method.toUpperCase());
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl.toString(), {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: {
          code: "BACKEND_UNAVAILABLE",
          message: "Unable to reach the MedGuard AI backend service.",
          details: err instanceof Error ? err.message : "Upstream connection failed.",
        },
      },
      { status: 503 },
    );
  }

  const responseHeaders = new Headers();
  const upstreamType = upstream.headers.get("content-type");
  if (upstreamType) {
    responseHeaders.set("content-type", upstreamType);
  }
  const disposition = upstream.headers.get("content-disposition");
  if (disposition) {
    responseHeaders.set("content-disposition", disposition);
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

type RouteContext = {
  params: { path?: string[] };
};

export async function GET(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context.params.path ?? []);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context.params.path ?? []);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context.params.path ?? []);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context.params.path ?? []);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context.params.path ?? []);
}
