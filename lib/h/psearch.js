import { wrap, ent } from '../yt.js';
const rows = (r) => (r.contents || []).flatMap((s) => s.contents || []);
const pls = (r) => rows(r).map(ent).filter((e) => e && e.kind === 'playlist');
export default wrap(async (yt, req) => {
  const q = req.query.q || '';
  let items = pls(await yt.music.search(q, { type: 'playlist' }));
  if (!items.length) items = pls(await yt.music.search(q));
  return items.slice(0, 12).map((e) => ({ pid: e.id, title: e.title, sub: e.sub, img: e.img }));
}, 1800);
