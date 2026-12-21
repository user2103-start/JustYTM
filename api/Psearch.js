import { wrap, thumb, txt } from './_yt.js';
export default wrap(async (yt, req) => {
  const r = await yt.music.search(req.query.q || '', { type: 'playlist' });
  const items = (r.contents || []).flatMap((s) => s.contents || []);
  return items
    .map((i) => ({ pid: i.id, title: txt(i.title) || i.name || '', sub: txt(i.subtitle) || i.author?.name || '', img: thumb(i) }))
    .filter((x) => x.pid && x.title)
    .slice(0, 12);
}, 1800);
