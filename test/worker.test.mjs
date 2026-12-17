import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorker } from '../src/worker.ts';

const ORIGIN = 'https://ukkunnes.my.id';

function workerFor(handler) {
  const calls = [];
  const env = {
    ASSETS: {
      async fetch(request) {
        return new Response(`ASSET:${new URL(request.url).pathname}`, { status: 200 });
      },
    },
    MENFESS: {
      async fetch(input, init = {}) {
        const url = typeof input === 'string' ? input : input.url;
        calls.push({ url, init });
        return handler(url, init);
      },
    },
  };
  const worker = createWorker();
  return { worker, calls, env };
}

test('/menfess forwards full path upstream and rewrites root cookie Path', async () => {
  const bodies = [];
  const { worker, calls, env } = workerFor(async (url, init = {}) => {
    if (url === 'https://in26-menfess.zzdree.workers.dev/menfess/api/admin/auth/login') {
      bodies.push(init.body ? await new Response(init.body).text() : '');
      const headers = new Headers({ 'content-type': 'application/json; charset=utf-8' });
      headers.append('set-cookie', 'in26_menfess_session=tok; Path=/; HttpOnly; SameSite=Lax');
      headers.append('set-cookie', 'in26_other=xyz; Path=/menfess; HttpOnly');
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
    }
    if (url === 'https://in26-menfess.zzdree.workers.dev/menfess/send') {
      return new Response(null, { status: 302, headers: { location: '/dashboard' } });
    }
    throw new Error(`Unexpected fetch ${url}`);
  });

  const payload = JSON.stringify({ email: 'a@b.co', password: 'secret' });
  const login = await worker.fetch(
    new Request(`${ORIGIN}/menfess/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: payload,
    }),
    env,
  );
  assert.equal(login.status, 200);
  assert.equal(login.headers.get('x-proxied-via'), 'ukkunnes.my.id');
  assert.deepEqual(bodies, [payload]);
  assert.equal(calls[0].url, 'https://in26-menfess.zzdree.workers.dev/menfess/api/admin/auth/login');
  assert.deepEqual(login.headers.getSetCookie(), [
    'in26_menfess_session=tok; Path=/menfess; HttpOnly; SameSite=Lax',
    'in26_other=xyz; Path=/menfess; HttpOnly',
  ]);

  const redirect = await worker.fetch(new Request(`${ORIGIN}/menfess/send`), env);
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get('location'), '/menfess/dashboard');
});

test('non-menfess paths fall through to ASSETS', async () => {
  const { worker, calls, env } = workerFor(async () => {
    throw new Error('upstream must not be called');
  });
  const res = await worker.fetch(new Request(`${ORIGIN}/`), env);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'ASSET:/');
  assert.equal(calls.length, 0);
});

test('HTML navigation gets a friendly retry page when upstream fails', async () => {
  const { worker, env } = workerFor(async () => {
    throw new Error('binding failed');
  });
  const res = await worker.fetch(
    new Request(`${ORIGIN}/menfess/send`, { headers: { accept: 'text/html' } }),
    env,
  );
  assert.equal(res.status, 503);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.equal(res.headers.get('retry-after'), '10');
  const body = await res.text();
  assert.match(body, /Sedang ramai/);
  assert.match(body, /id="countdown"/);
  assert.match(body, /location\.reload\(\)/);
});

test('API requests keep the JSON problem response with Retry-After', async () => {
  const { worker, env } = workerFor(async () => {
    throw new Error('binding failed');
  });
  const res = await worker.fetch(
    new Request(`${ORIGIN}/menfess/api/messages`, {
      headers: { accept: 'application/json' },
    }),
    env,
  );
  assert.equal(res.status, 503);
  assert.match(res.headers.get('content-type'), /application\/problem\+json/);
  assert.equal(res.headers.get('retry-after'), '10');
  const body = await res.json();
  assert.equal(body.type, 'https://ukkunnes.my.id/problems/upstream-unavailable');
});

test('asset requests keep the JSON problem response', async () => {
  const { worker, env } = workerFor(async () => {
    throw new Error('binding failed');
  });
  const res = await worker.fetch(
    new Request(`${ORIGIN}/menfess/_next/static/chunk.js`),
    env,
  );
  assert.equal(res.status, 503);
  assert.match(res.headers.get('content-type'), /application\/problem\+json/);
});

test('upstream 5xx HTML is replaced by the friendly retry page', async () => {
  const { worker, env } = workerFor(
    async () =>
      new Response('<html>boom</html>', {
        status: 500,
        headers: { 'content-type': 'text/html' },
      }),
  );
  const res = await worker.fetch(
    new Request(`${ORIGIN}/menfess/wall`, { headers: { accept: 'text/html' } }),
    env,
  );
  assert.equal(res.status, 503);
  assert.match(await res.text(), /Sedang ramai/);
});

test('upstream HTML success passes through unchanged', async () => {
  const { worker, env } = workerFor(
    async () =>
      new Response('<html>ok</html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      }),
  );
  const res = await worker.fetch(
    new Request(`${ORIGIN}/menfess/wall`, { headers: { accept: 'text/html' } }),
    env,
  );
  assert.equal(res.status, 200);
  assert.equal(await res.text(), '<html>ok</html>');
});
