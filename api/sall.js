import { wrap, ent } from './_yt.js';
const rows = (r) => (r.contents || []).flatMap((s) => s.contents || []);
export default wrap(async (yt, req) => {
  const q = req.query.q || '';
  const out = await Promise.allSettled(['song', 'artist', 'album', 'playlist'].map((t) => yt.music.search(q, { type: t })));
  const get = (x, k) => (x.status === 'fulfilled' ? rows(x.value).map(ent).filter((e) => e && e.kind === k) : []);
  return { songs: get(out[0], 'song'), artists: get(out[1], 'artist'), albums: get(out[2], 'album'), playlists: get(out[3], 'playlist') };
});
