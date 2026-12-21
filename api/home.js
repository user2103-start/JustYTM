import { wrap, ent, txt } from './_yt.js';
export default wrap(async (yt) => {
  const h = await yt.music.getHomeFeed();
  return h.sections
    .map((s) => ({ title: txt(s.header?.title) || 'Picks', items: (s.contents || []).map(ent).filter(Boolean) }))
    .filter((s) => s.items.length);
}, 900);
