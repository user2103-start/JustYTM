// Share link page: Open Graph tags (song name, thumbnail, the shared lyric lines), then sends real browsers to the app.
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HOST = { a: 'yt3.googleusercontent.com', b: 'lh3.googleusercontent.com', c: 'yt3.ggpht.com' };
export default async function handler(req, res) {
  const q = req.query;
  const id = String(q.s || '');
  if (!/^[\w-]{6,15}$/.test(id)) return res.status(400).send('Bad link');
  const host = HOST[String(q.i || '')[0]];
  const img = host ? `https://${host}/${String(q.i).slice(1)}=w544-h544-l90-rj` : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const origin = `https://${req.headers.host}`;
  const qs = new URLSearchParams(Object.entries(q).filter(([k]) => k !== 'fn').map(([k, v]) => [k, String(v)])).toString();
  const t = parseFloat(q.t), e = parseFloat(q.e), o = parseFloat(q.o) || 0;
  let lines = '';
  if (q.n && !isNaN(t)) {
    try {
      const ti = String(q.n).replace(/\(.*?\)|\[.*?\]|\|.*$/g, '').trim(), ar = String(q.a || '').split(',')[0];
      const r = await fetch(`https://lrclib.net/api/get?track_name=${encodeURIComponent(ti)}&artist_name=${encodeURIComponent(ar)}`, { signal: AbortSignal.timeout(2500) });
      if (r.ok) {
        const d = await r.json();
        lines = (d.syncedLyrics || '').split('\n')
          .map((x) => { const m = x.match(/^\[(\d+):(\d+\.?\d*)\](.*)/); return m && { t: +m[1] * 60 + +m[2], x: m[3].trim() }; })
          .filter((l) => l && l.x && l.t + o >= t - 0.3 && l.t + o < (isNaN(e) ? t + 30 : e)).slice(0, 4).map((l) => l.x).join(' / ').slice(0, 200);
      }
    } catch {}
  }
  const title = `${q.n || 'A song on Bindu'}${q.a ? ' — ' + q.a : ''}`;
  const desc = lines ? `“${lines}” — hear these exact lines on Bindu` : 'Listen on Bindu';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600');
  res.end(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="music.song"><meta property="og:site_name" content="Bindu">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}"><meta property="og:url" content="${esc(`${origin}/api/share?${qs}`)}">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}">
</head><body style="background:#0c0a14;color:#fff;font-family:sans-serif;padding:24px">Opening Bindu…<script>location.replace(${JSON.stringify(`${origin}/?${qs}`)})</script></body></html>`);
}
