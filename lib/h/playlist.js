import { wrap, norm } from '../yt.js';
export default wrap(async (yt, req) => {
  const p = await yt.music.getPlaylist(req.query.id);
  return (p.items || []).map(norm).filter(Boolean);
}, 1800);
