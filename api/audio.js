import { Readable } from 'node:stream';
import { yt as getYt } from './_yt.js';
const UA = {
  ANDROID_VR: 'com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip',
  IOS: 'com.google.ios.youtube/19.45.4 (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)',
  ANDROID: 'com.google.android.youtube/19.44.38 (Linux; U; Android 11) gzip',
};
const PIPED = (process.env.PIPED || 'https://pipedapi.kavin.rocks,https://pipedapi.adminforge.de').split(',');

async function* sources(id, errs) {
  const yt = await getYt();
  for (const c of ['ANDROID_VR', 'IOS', 'TV', 'TV_EMBEDDED', 'WEB_EMBEDDED', 'ANDROID']) {
    try {
      const info = await yt.getBasicInfo(id, { client: c });
      const st = info.playability_status;
      if (st && st.status !== 'OK') { errs.push(`${c}: ${st.status} ${st.reason || ''}`); continue; }
      const f = info.chooseFormat({ type: 'audio', quality: 'best' });
      const url = f.url || (await f.decipher(yt.session.player));
      if (url) yield { url, ua: UA[c], via: c };
    } catch (e) { errs.push(`${c}: ${e.message}`); }
  }
  for (const b of PIPED) {
    try {
      const j = await (await fetch(`${b}/streams/${id}`, { signal: AbortSignal.timeout(6000) })).json();
      const a = (j.audioStreams || []).sort((x, y) => y.bitrate - x.bitrate)[0];
      if (a?.url) yield { url: a.url, via: 'piped' }; else errs.push(`${b}: no audio`);
    } catch (e) { errs.push(`${b}: ${e.message}`); }
  }
}

export default async function handler(req, res) {
  const errs = [];
  try {
    for await (const s of sources(req.query.id, errs)) {
      const r = await fetch(s.url, { headers: { range: req.headers.range || 'bytes=0-', ...(s.ua && { 'user-agent': s.ua }) } });
      if (!r.ok) { errs.push(`${s.via}: upstream ${r.status}`); continue; }
      if (req.query.debug) return res.json({ ok: true, via: s.via });
      res.status(r.status);
      for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
        const v = r.headers.get(h); if (v) res.setHeader(h, v);
      }
      return Readable.fromWeb(r.body).pipe(res);
    }
  } catch (e) { errs.push(e.message); }
  res.status(502).json({ error: 'no stream', tried: errs });
}
