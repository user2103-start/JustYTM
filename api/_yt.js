import { Innertube } from 'youtubei.js';
let p;
export const yt = () => (p ||= Innertube.create({ generate_session_locally: true, location: 'IN', lang: 'en', cookie: process.env.YT_COOKIE || undefined }));
export const txt = (x) => (x && (x.text ?? (typeof x === 'string' ? x : ''))) || '';
const big = (u) => (u ? u.replace(/=w\d+-h\d+/, '=w544-h544').replace(/=s\d+-/, '=s544-') : '');
export const thumb = (i) => {
  const t = i?.thumbnails || i?.thumbnail?.contents || i?.thumbnail || i?.contents;
  return big((Array.isArray(t) ? t : []).at(-1)?.url || '');
};
export const norm = (i) => {
  const id = i.id || i.video_id || i.endpoint?.payload?.videoId;
  if (!id || id.length !== 11) return null;
  return {
    id,
    title: txt(i.title) || i.name || '',
    artist: i.artists?.map((x) => x.name).join(', ') || i.author?.name || txt(i.subtitle).split('•').slice(1, 2).join('').trim() || '',
    img: thumb(i) || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    dur: i.duration?.seconds || 0,
    aid: i.artists?.[0]?.channel_id || i.author?.channel_id || '',
    alb: i.album?.id || '',
    v: i.item_type === 'video' ? 1 : 0,
  };
};
export const ent = (i) => {
  const t = i.item_type;
  if (t === 'song' || t === 'video') { const n = norm(i); return n && { kind: 'song', ...n }; }
  const kind = t === 'artist' || t === 'library_artist' ? 'artist' : t === 'album' ? 'album' : t === 'playlist' ? 'playlist' : null;
  if (!kind) { const n = norm(i); return n && { kind: 'song', ...n }; }
  const id = i.id || i.endpoint?.payload?.browseId || i.endpoint?.payload?.playlistId;
  if (!id) return null;
  return { kind, id, title: txt(i.title) || i.name || '', sub: txt(i.subtitle) || i.author?.name || '', img: thumb(i) };
};
export const wrap = (fn, cache = 300) => async (req, res) => {
  try {
    const d = await fn(await yt(), req);
    res.setHeader('Cache-Control', `s-maxage=${cache}, stale-while-revalidate`);
    res.json(d);
  } catch (e) { res.status(500).json({ error: e.message }); }
};
