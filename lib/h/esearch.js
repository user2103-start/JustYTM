import { wrap, ent } from '../yt.js';
export default wrap(async (yt, req) => {
  const type = req.query.type || 'artist';
  const r = await yt.music.search(req.query.q || '', { type });
  return (r.contents || []).flatMap((s) => s.contents || []).map(ent).filter((x) => x && x.kind === type).slice(0, 14);
}, 1800);
