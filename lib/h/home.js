import { wrap, ent, txt } from '../yt.js';
export default wrap(async (yt) => {
  const h = await yt.music.getHomeFeed();
  const ex = await yt.music.getExplore().catch(() => null); // new releases
  return [...(ex?.sections || []), ...h.sections]
    .map((s) => ({ title: txt(s.header?.title) || 'Picks', items: (s.contents || []).map(ent).filter(Boolean) }))
    .filter((s) => s.items.length);
}, 900);
