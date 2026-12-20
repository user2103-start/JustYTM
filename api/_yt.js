import { Innertube } from 'youtubei.js';
let p;
export const yt = () => (p ||= Innertube.create({ generate_session_locally: true, cookie: process.env.YT_COOKIE || undefined }));
export const norm = (i) => {
  const id = i.id || i.video_id || i.endpoint?.payload?.videoId;
  if (!id || id.length !== 11) return null;
  const title = i.title?.text || i.title || i.name || '';
  const artist = i.artists?.map((x) => x.name).join(', ') || i.author?.name || i.subtitle?.text?.split('•').slice(1, 2).join('').trim() || '';
  const th = i.thumbnails?.at(-1)?.url || i.thumbnail?.contents?.at(-1)?.url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return { id, title: String(title), artist, img: th, dur: i.duration?.seconds || 0 };
};
export const wrap = (fn, cache = 300) => async (req, res) => {
  try {
    const d = await fn(await yt(), req);
    res.setHeader('Cache-Control', `s-maxage=${cache}, stale-while-revalidate`);
    res.json(d);
  } catch (e) { res.status(500).json({ error: e.message }); }
};
