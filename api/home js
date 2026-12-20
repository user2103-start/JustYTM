import { wrap, norm } from './_yt.js';
export default wrap(async (yt) => {
  const h = await yt.music.getHomeFeed();
  return h.sections
    .map((s) => ({ title: s.header?.title?.text || 'Picks', items: (s.contents || []).map(norm).filter(Boolean) }))
    .filter((s) => s.items.length);
}, 900);
