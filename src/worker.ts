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
const RETRY_AFTER_SECONDS = 10;

function isHtmlNavigation(request: Request, url: URL): boolean {
  const strippedPath = url.pathname.slice("/menfess".length);
  if (
    strippedPath.startsWith("/_next/") ||
    strippedPath === "/api" ||
    strippedPath.startsWith("/api/")
  ) {
    return false;
  }
  return (request.headers.get("accept") ?? "").includes("text/html");
}

function unavailablePageHtml(): string {
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>Sedang ramai - Menfess UKK UNNES 2026</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
    background: radial-gradient(120% 80% at 50% 0%, #2f3f8c 0%, #1b2450 45%, #10162e 100%);
    color: #f5f5f6; font-family: "Segoe UI", system-ui, -apple-system, sans-serif; }
  .card { width: 100%; max-width: 420px; border-radius: 20px; padding: 32px 28px; text-align: center;
    background: rgba(23, 24, 26, 0.72); border: 1px solid rgba(201, 202, 207, 0.25); }
  .mark { width: 48px; height: 48px; margin: 0 auto 18px; border-radius: 999px; display: grid; place-items: center;
    background: rgba(246, 241, 173, 0.12); color: #f6f1ad; font-size: 24px; }
  h1 { margin: 0 0 10px; font-size: 22px; }
  p { margin: 0 0 8px; font-size: 14px; line-height: 1.6; color: rgba(245, 245, 246, 0.78); }
  .count { margin: 18px 0; font-size: 13px; color: rgba(246, 241, 173, 0.9); }
  .count strong { font-variant-numeric: tabular-nums; font-size: 18px; }
  a.btn { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; padding: 0 22px;
    border-radius: 10px; background: #f6f1ad; color: #141414; font-weight: 700; font-size: 14px; text-decoration: none; }
  .fine { margin-top: 16px; font-size: 11px; color: rgba(245, 245, 246, 0.5); }
</style>
</head>
<body>
<main class="card">
  <div class="mark">&#10022;</div>
  <h1>Sedang ramai sebentar</h1>
  <p>Halaman Menfess belum bisa dimuat. Ini gangguan sementara, bukan kesalahanmu.</p>
  <p class="count" id="note">Mencoba lagi otomatis dalam <strong id="countdown">${RETRY_AFTER_SECONDS}</strong> detik...</p>
  <a class="btn" href="">Coba lagi sekarang</a>
  <p class="fine">Pesan yang sudah terkirim tidak hilang. Cukup tunggu sebentar.</p>
</main>
<script>
  (function () {
    var KEY = "menfess-retry-v1";
    var BASE = ${RETRY_AFTER_SECONDS};
    var MAX = 120;
    var MAX_TRIES = 8;
    var TTL = 5 * 60 * 1000;
    var now = Date.now();
    var state = { tries: 0, firstAt: now, expiresAt: 0 };
    try {
      var raw = sessionStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.expiresAt > now) state = parsed;
      }
    } catch (e) {}
    var el = document.getElementById("countdown");
    var note = document.getElementById("note");
    if (state.tries >= MAX_TRIES) {
      if (note) note.textContent = "Masih ramai. Tekan tombol di bawah untuk mencoba lagi.";
      return;
    }
    var left = Math.min(BASE * Math.pow(2, state.tries), MAX);
    if (el) el.textContent = String(left);
    var timer = setInterval(function () {
      left -= 1;
      if (el) el.textContent = String(Math.max(left, 0));
      if (left <= 0) {
        clearInterval(timer);
        try {
          sessionStorage.setItem(KEY, JSON.stringify({
            tries: state.tries + 1,
            firstAt: state.firstAt,
            expiresAt: Date.now() + TTL
          }));
        } catch (e) {}
        location.reload();
      }
    }, 1000);
  })();
</script>
</body>
</html>`;
}

function unavailable(
  request: Request,
  url: URL,
  status = 503,
): Response {
  const retryAfter = String(RETRY_AFTER_SECONDS);
  if (isHtmlNavigation(request, url) && request.method !== "HEAD") {
    return new Response(unavailablePageHtml(), {
      status,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "retry-after": retryAfter,
      },
    });
  }
  return problem(
    status,
    "Menfess portal unavailable",
    "The Menfess portal could not be reached. Try again shortly.",
    url.pathname,
    request.method,
    { "retry-after": retryAfter },
  );
}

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
      return unavailable(request, url);
    }

    if (upstreamResponse.status >= 500 && isHtmlNavigation(request, url)) {
      return unavailable(request, url);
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
