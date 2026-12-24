// One single serverless function for the whole backend (Vercel Hobby allows only 12 functions per deployment).
// /api/search, /api/home, /api/share ... all arrive here as req.query.fn
const H = {
  search: () => import('../lib/h/search.js'),
  home: () => import('../lib/h/home.js'),
  next: () => import('../lib/h/next.js'),
  playlist: () => import('../lib/h/playlist.js'),
  psearch: () => import('../lib/h/psearch.js'),
  img: () => import('../lib/h/img.js'),
  audio: () => import('../lib/h/audio.js'),
  sall: () => import('../lib/h/sall.js'),
  esearch: () => import('../lib/h/esearch.js'),
  artist: () => import('../lib/h/artist.js'),
  album: () => import('../lib/h/album.js'),
  song: () => import('../lib/h/song.js'),
  sug: () => import('../lib/h/sug.js'),
  share: () => import('../lib/h/share.js'),
};
export default async function handler(req, res) {
  const load = H[req.query.fn];
  if (!load) return res.status(404).json({ error: 'Unknown API' });
  try { return (await load()).default(req, res); } catch (e) { return res.status(500).json({ error: e.message }); }
}
