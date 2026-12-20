import { wrap, norm } from './_yt.js';
export default wrap(async (yt, req) => {
  const r = await yt.music.search(req.query.q || '', { type: 'song' });
  return (r.songs?.contents || r.contents?.[0]?.contents || []).map(norm).filter(Boolean);
});
