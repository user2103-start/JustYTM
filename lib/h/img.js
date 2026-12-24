export default async (req, res) => {
  try {
    const u = new URL(req.query.u);
    if (!/(^|\.)(ytimg\.com|googleusercontent\.com|ggpht\.com)$/.test(u.hostname)) return res.status(400).end();
    const r = await fetch(u);
    if (!r.ok) return res.status(r.status).end();
    res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch { res.status(500).end(); }
};
