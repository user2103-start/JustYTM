import { wrap, ent, thumb, txt } from './_yt.js';
export default wrap(async (yt, req) => {
  const a = await yt.music.getArtist(req.query.id);
  const h = a.header;
  return {
    name: txt(h?.title),
    img: thumb(h),
    sections: (a.sections || [])
      .map((s) => ({ title: txt(s.header?.title) || txt(s.title) || 'More', items: (s.contents || []).map(ent).filter(Boolean) }))
      .filter((s) => s.items.length),
  };
}, 1800);
