// Share link: returns a tiny HTML page with Open Graph tags (song name, thumbnail, lyric lines),
// then sends real browsers to the app with the same parameters. Link preview bots do not run JS.
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export default function handler(req, res) {
  const q = req.query;
  const id = String(q.s || '');
  if (!/^[\w-]{6,15}$/.test(id)) return res.status(400).send('Bad link');
  const okImg = /^https:\/\/(lh3\.googleusercontent\.com|i\.ytimg\.com|yt3\.ggpht\.com|yt3\.googleusercontent\.com)\//.test(q.i || '');
  const img = okImg ? q.i : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const origin = `https://${req.headers.host}`;
  const qs = new URLSearchParams(Object.entries(q).map(([k, v]) => [k, String(v)])).toString();
  const app = `${origin}/?${qs}`;
  const title = `${q.n || 'A song on Bindu'}${q.a ? ' — ' + q.a : ''}`;
  const lines = q.l ? String(q.l).split('|').join(' / ') : '';
  const desc = lines ? `“${lines}” — hear these exact lines on Bindu` : 'Listen on Bindu';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600');
  res.end(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="music.song"><meta property="og:site_name" content="Bindu">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}"><meta property="og:url" content="${esc(`${origin}/api/share?${qs}`)}">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}">
</head><body style="background:#0c0a14;color:#fff;font-family:sans-serif;padding:24px">Opening Bindu…<script>location.replace(${JSON.stringify(app)})</script></body></html>`);
}
