import { wrap, norm, thumb, txt } from '../yt.js';
export default wrap(async (yt, req) => {
  const al = await yt.music.getAlbum(req.query.id);
  const h = al.header;
  const cover = thumb(h);
  const artist = h?.author?.name || txt(h?.subtitle).split('•')[1]?.trim() || '';
  const songs = (al.contents || []).map(norm).filter(Boolean).map((s) => ({ ...s, img: cover || s.img, artist: s.artist || artist }));
  return { title: txt(h?.title), artist, year: h?.year || '', img: cover, aid: h?.author?.channel_id || songs[0]?.aid || '', songs };
}, 1800);
