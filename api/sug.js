import { wrap } from './_yt.js';
export default wrap(async (yt, req) => {
  const q = (req.query.q || '').trim();
  if (!q) return [];
  const s = await yt.music.getSearchSuggestions(q);
  return (s || [])
    .flatMap((sec) => (sec.contents || []).map((i) => i.suggestion?.text || i.text?.text || ''))
    .filter(Boolean)
    .slice(0, 8);
}, 600);
