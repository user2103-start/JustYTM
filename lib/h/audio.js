import { Readable } from 'node:stream';
import { yt as getYt } from '../yt.js';
const UA = {
  ANDROID_VR: 'com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip',
  IOS: 'com.google.ios.youtube/19.45.4 (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)',
  ANDROID: 'com.google.android.youtube/19.44.38 (Linux; U; Android 11) gzip',
};
const CLIENTS = ['YTMUSIC', 'YTMUSIC_ANDROID', 'ANDROID_VR', 'IOS', 'MWEB', 'WEB_CREATOR', 'TV', 'ANDROID'];
const PIPED = (process.env.PIPED || 'https://pipedapi.kavin.rocks,https://pipedapi.adminforge.de').split(',');

async function viaClient(yt, id, c) {
  const info = await yt.getBasicInfo(id, { client: c });
  const st = info.playability_status;
  if (st && st.status !== 'OK') throw new Error(`${st.status} ${st.reason || ''}`);
  const f = info.chooseFormat({ type: 'audio', quality: 'best' });
  const url = f.url || (await f.decipher(yt.session.player));
  if (!url) throw new Error('no url');
  return { url, ua: UA[c], via: c };
}
async function viaPiped(b, id) {
  const j = await (await fetch(`${b}/streams/${id}`, { signal: AbortSignal.timeout(5000) })).json();
  const a = (j.audioStreams || []).sort((x, y) => y.bitrate - x.bitrate)[0];
  if (!a?.url) throw new Error('no audio');
  return { url: a.url, via: 'piped' };
}

export default async function handler(req, res) {
  const errs = [], cands = [];
  try {
    const yt = await getYt();
    const jobs = [...CLIENTS.map((c) => [c, viaClient(yt, req.query.id, c)]), ...PIPED.map((b) => [b, viaPiped(b, req.query.id)])];
    const out = await Promise.allSettled(jobs.map((j) => j[1]));
    out.forEach((x, i) => (x.status === 'fulfilled' ? cands.push(x.value) : errs.push(`${jobs[i][0]}: ${x.reason.message}`)));
    for (const s of cands) {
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
