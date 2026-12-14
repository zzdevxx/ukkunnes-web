export interface Env {
  ASSETS: {
    fetch(request: Request | string): Promise<Response>;
  };
  MENFESS?: {
    fetch(request: Request | string): Promise<Response>;
  };
}

export interface WorkerDependencies {
  fetchImpl?: typeof fetch;
}

const MENFESS_UPSTREAM_ORIGIN = "https://in26-menfess.zzdree.workers.dev";
const MENFESS_ALLOWED_METHODS = new Set([
  "GET",
  "HEAD",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "OPTIONS",
]);
const MENFESS_SAFE_REQUEST_HEADERS = [
  "accept",
  "accept-language",
  "content-type",
  "cookie",
  "origin",
  "referer",
  "x-requested-with",
] as const;
const MUTABLE_CACHE_CONTROL = "no-cache,max-age=0,must-revalidate";

function rewriteMenfessSetCookie(cookie: string): string {
  return cookie.replace(/;\s*path=\/(?=[;\s]|$)/gi, "; Path=/menfess");
}

function getSetCookieHeaders(headers: Headers): string[] {
  const withGetSetCookie = headers as Headers & { getSetCookie?: () => string[] };
  if (typeof withGetSetCookie.getSetCookie === "function") {
    return withGetSetCookie.getSetCookie();
  }
  const single = headers.get("set-cookie");
  return single ? [single] : [];
}

function problem(
  status: number,
  title: string,
  detail: string,
  instance: string,
  method: string,
  headers: HeadersInit = {},
): Response {
  const body =
    method === "HEAD"
      ? null
      : JSON.stringify({
          type: "https://ukkunnes.my.id/problems/upstream-unavailable",
          title,
          status,
          detail,
          instance,
        });
  return new Response(body, {
    status,
    headers: { ...headers, "content-type": "application/problem+json; charset=utf-8" },
  });
}

export function createWorker(dependencies: WorkerDependencies = {}) {
  const fetchImpl = dependencies.fetchImpl ?? fetch;

  async function proxyMenfess(
    request: Request,
    url: URL,
    env: Env,
  ): Promise<Response> {
    if (!MENFESS_ALLOWED_METHODS.has(request.method)) {
      return problem(
        405,
        "Method not allowed",
        "Use GET, HEAD, POST, PUT, PATCH, DELETE, or OPTIONS.",
        url.pathname,
        request.method,
        { allow: "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS" },
      );
    }

    // The menfess worker is built with basePath=/menfess, so the full
    // /menfess-prefixed path is forwarded upstream unchanged. The bare
    // /menfess path is proxied too: upstream answers /menfess/ with a 308
    // back to /menfess, so redirecting here would loop.
    const strippedPath = url.pathname.slice("/menfess".length);
    const isAssetRoute = strippedPath.startsWith("/_next/");
    const upstreamUrl = `${MENFESS_UPSTREAM_ORIGIN}${url.pathname}${url.search}`;

    const headers = new Headers();
    for (const name of MENFESS_SAFE_REQUEST_HEADERS) {
      const value = request.headers.get(name);
      if (value !== null) headers.set(name, value);
    }
    if (isAssetRoute) {
      const ifNoneMatch = request.headers.get("if-none-match");
      if (ifNoneMatch !== null) headers.set("if-none-match", ifNoneMatch);
      const ifModifiedSince = request.headers.get("if-modified-since");
      if (ifModifiedSince !== null) headers.set("if-modified-since", ifModifiedSince);
    }
    headers.delete("accept-encoding");
    if (!isAssetRoute) {
      headers.delete("if-none-match");
      headers.delete("if-modified-since");
    }
    headers.set("user-agent", "ukkunnes-edge-proxy/1.0 (+https://ukkunnes.my.id)");

    const hasBody =
      request.method !== "GET" && request.method !== "HEAD" && request.body !== null;
    let upstreamResponse: Response;
    try {
      // Service binding preferred: workers.dev subrequests between Workers
      // are rejected (error 1042), bindings are not. Fallback to fetch keeps
      // the proxy usable if the binding is ever removed.
      if (env.MENFESS) {
        upstreamResponse = await env.MENFESS.fetch(upstreamUrl, {
          method: request.method,
          headers,
          body: hasBody ? request.body : undefined,
          redirect: "manual",
        });
      } else {
        upstreamResponse = await fetchImpl(upstreamUrl, {
          method: request.method,
          headers,
          body: hasBody ? request.body : undefined,
          redirect: "manual",
        });
      }
    } catch {
      return problem(
        502,
        "Menfess portal unavailable",
        "The Menfess portal could not be reached.",
        url.pathname,
        request.method,
      );
    }

    const outHeaders = new Headers();
    for (const headerName of [
      "content-type",
      "cache-control",
      "content-length",
      "content-encoding",
      "etag",
      "last-modified",
      "vary",
      "allow",
    ]) {
      const value = upstreamResponse.headers.get(headerName);
      if (value !== null) outHeaders.set(headerName, value);
    }

    if (upstreamResponse.status >= 300 && upstreamResponse.status < 400) {
      const location = upstreamResponse.headers.get("location");
      if (location !== null) {
        const rewrittenLocation =
          location.startsWith("/") &&
          !location.startsWith("//") &&
          location !== "/menfess" &&
          !location.startsWith("/menfess/")
            ? `/menfess${location}`
            : location;
        outHeaders.set("location", rewrittenLocation);
      }
    }

    for (const cookie of getSetCookieHeaders(upstreamResponse.headers)) {
      outHeaders.append("set-cookie", rewriteMenfessSetCookie(cookie));
    }

    const contentType = outHeaders.get("content-type") ?? "";
    const isHtmlResponse = contentType.toLowerCase().includes("text/html");
    const isApiRoute = strippedPath === "/api" || strippedPath.startsWith("/api/");

    if (isHtmlResponse || isApiRoute) {
      outHeaders.set("cache-control", MUTABLE_CACHE_CONTROL);
      outHeaders.set("cdn-cache-control", "no-cache");
    }
    outHeaders.set("x-proxied-via", "ukkunnes.my.id");

    return new Response(request.method === "HEAD" ? null : upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: outHeaders,
    });
  }

  return {
    async fetch(request: Request, env: Env): Promise<Response> {
      const url = new URL(request.url);
      if (url.pathname === "/menfess" || url.pathname.startsWith("/menfess/")) {
        return proxyMenfess(request, url, env);
      }
      return env.ASSETS.fetch(request);
    },
  };
}

export default createWorker();
