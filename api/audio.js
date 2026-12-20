import { Readable } from 'node:stream';
import { yt as getYt } from './_yt.js';
export default async function handler(req, res) {
  try {
    const yt = await getYt();
    let url;
    for (const client of ['IOS', 'ANDROID', 'TV']) {
      try {
        const info = await yt.getBasicInfo(req.query.id, { client });
        const f = info.chooseFormat({ type: 'audio', quality: 'best' });
        url = f.url || (await f.decipher(yt.session.player));
        if (url) break;
      } catch {}
    }
    if (!url) throw new Error('no stream');
    const r = await fetch(url, { headers: { range: req.headers.range || 'bytes=0-' } });
    res.status(r.status);
    for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
      const v = r.headers.get(h); if (v) res.setHeader(h, v);
    }
    Readable.fromWeb(r.body).pipe(res);
  } catch (e) { res.status(500).json({ error: e.message }); }
}
