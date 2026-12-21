import { wrap, norm } from './_yt.js';
export default wrap(async (yt, req) => {
  const u = await yt.music.getUpNext(req.query.id);
  const l = (u.contents || []).map(norm).filter(Boolean);
  const s = l.find((x) => x.id === req.query.id) || l[0];
  if (!s) throw new Error('not found');
  return s;
}, 3600);
