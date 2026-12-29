// Only for the films and the voices. An iPhone asks for a video piece by piece and refuses to play it when it gets the whole file at once.
// Cloudflare sends whole files, so this cuts the piece that was asked for. Every other file is sent by Cloudflare without this code.
export default {
  async fetch(req, env) {
    const want = req.headers.get('Range'), res = await env.ASSETS.fetch(new Request(req.url, { method: req.method, headers: new Headers([...req.headers].filter(([k]) => k !== 'range')) }));
    const head = new Headers(res.headers);
    if (res.status !== 200) return res;
    head.set('Accept-Ranges', 'bytes');
    const m = /^bytes=(\d*)-(\d*)$/.exec(want || '');
    if (req.method !== 'GET' || !m || (!m[1] && !m[2])) return new Response(res.body, { status: 200, headers: head });
    const all = await res.arrayBuffer(), n = all.byteLength;
    const from = m[1] ? +m[1] : Math.max(0, n - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    if (from >= n || from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
    head.set('Content-Range', `bytes ${from}-${to}/${n}`); head.set('Content-Length', String(to - from + 1));
    return new Response(all.slice(from, to + 1), { status: 206, headers: head });
  },
};
