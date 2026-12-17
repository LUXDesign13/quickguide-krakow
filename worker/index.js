// Worker for QuickGuide. The site is static (Workers Static Assets); this script runs only for /audio/*
// (see run_worker_first in wrangler.jsonc). Static Assets answer a Range request with the whole file (200),
// and without byte ranges browsers cannot seek in an audio track: the player jumps back to 0:00.
// So for audio we fetch the full file from the assets and return the requested bytes as 206 Partial Content.
// When audio moves to R2 (which supports ranges), this script can go.

/** @param {string} header @param {number} size @returns {[number, number] | null | 'bad'} */
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === '' && m[2] === '')) return null; // one range only; anything else gets the whole file
  let start, end;
  if (m[1] === '') {
    const n = Number(m[2]);
    if (n === 0) return 'bad';
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || start > end) return 'bad';
  return [start, end];
}

export default {
  /** @param {Request} request @param {{ ASSETS: { fetch: (r: Request) => Promise<Response> } }} env */
  async fetch(request, env) {
    const range = request.headers.get('Range');
    const isGet = request.method === 'GET' || request.method === 'HEAD';
    if (!isGet || !range) {
      const res = await env.ASSETS.fetch(request);
      if (res.status !== 200) return res;
      const headers = new Headers(res.headers);
      headers.set('Accept-Ranges', 'bytes');
      return new Response(res.body, { status: 200, headers });
    }

    // Ask the assets for the whole file: no Range and no conditional headers.
    const headers = new Headers(request.headers);
    for (const h of ['Range', 'If-Range', 'If-None-Match', 'If-Modified-Since']) headers.delete(h);
    const res = await env.ASSETS.fetch(new Request(request.url, { method: 'GET', headers }));
    if (res.status !== 200) return res;

    const out = new Headers(res.headers);
    out.set('Accept-Ranges', 'bytes');
    const buf = await res.arrayBuffer();
    const size = buf.byteLength;
    const r = parseRange(range, size);
    if (r === null) return new Response(request.method === 'HEAD' ? null : buf, { status: 200, headers: out });
    if (r === 'bad') return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' } });

    const [start, end] = r;
    out.set('Content-Range', `bytes ${start}-${end}/${size}`);
    out.set('Content-Length', String(end - start + 1));
    return new Response(request.method === 'HEAD' ? null : buf.slice(start, end + 1), { status: 206, headers: out });
  },
};
