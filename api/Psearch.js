import { wrap } from './_yt.js';
export default wrap(async (yt, req) => {
  const r = await yt.music.search(req.query.q || '', { type: 'playlist' });
  const items = r.playlists?.contents || r.contents?.[0]?.contents || [];
  return items
    .map((i) => ({ pid: i.id, title: String(i.title?.text || i.title || i.name || ''), sub: i.subtitle?.text || i.author?.name || '', img: i.thumbnails?.at(-1)?.url || '' }))
    .filter((x) => x.pid && x.title)
    .slice(0, 12);
}, 1800);
