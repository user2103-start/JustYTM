import { wrap, norm } from './_yt.js';
export default wrap(async (yt, req) => {
  const u = await yt.music.getUpNext(req.query.id);
  return (u.contents || []).map(norm).filter(Boolean);
});
