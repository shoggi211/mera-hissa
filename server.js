// Mera Hissa server. Serves the app and stands between it and Sarvam, so the API key never reaches the browser.
// It keeps no names, no recordings and no logs of what people say.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url));
if (!process.env.SARVAM_API_KEY && existsSync(join(HERE, '.env'))) process.loadEnvFile(join(HERE, '.env'));

const { SarvamError } = await import('./lib/sarvam.js');
const { compare } = await import('./lib/names.js');
const { plain } = await import('./public/names.js');
const { hearCertificate } = await import('./lib/certificate.js');
const { hearClue } = await import('./lib/clue.js');
const { hearAbout } = await import('./lib/about.js');
const { loadLists, search, warm, entries } = await import('./lib/lists.js');
const { check, crowded, readClue } = await import('./lib/check.js');
const { known, adviceText, adviceAudio, nameAudio } = await import('./lib/voice.js');

const PUBLIC = join(HERE, 'public');
const LISTS = warm(loadLists(process.env.LISTS_DIR || join(HERE, 'data')));
const COMPANIES = [...new Set(LISTS.map(l => l.company))].sort();
const SOURCES = new Set(LISTS.map(l => l.source));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.json': 'application/json' };
const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};

class Refused extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

/* ---------- limits, so one visitor or one bad day cannot use up the credit ---------- */
const PER_VISITOR = +process.env.CALLS_PER_VISITOR || 60;  // per 10 minutes
const PER_DAY = +process.env.CALLS_PER_DAY || 2000;        // everyone together
const seen = new Map();
let day = '', total = 0;
function spend(req, calls = 1) {
  const now = Date.now(), today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) { day = today; total = 0; }
  if (seen.size > 5000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
  // On a host, every visit arrives from the host's own proxy. CLIENT_IP_HEADER names the header where that proxy puts the real address.
  const who = (process.env.CLIENT_IP_HEADER && req.headers[process.env.CLIENT_IP_HEADER.toLowerCase()]) || req.socket.remoteAddress;
  let v = seen.get(who);
  if (!v || v.until < now) seen.set(who, v = { n: 0, until: now + 600_000 });
  if ((v.n += calls) > PER_VISITOR || (total += calls) > PER_DAY) throw new Refused(429, 'too_many');
}

async function body(req, max) {
  const parts = []; let size = 0;
  for await (const p of req) { if ((size += p.length) > max) throw new Refused(413, 'too_big'); parts.push(p); }
  return Buffer.concat(parts);
}
async function json(req, max = 4096) {
  try { return JSON.parse(await body(req, max)) ?? {}; } catch (e) { throw e instanceof Refused ? e : new Refused(400, 'bad_request'); }
}
const aName = v => {
  if (typeof v !== 'string' || !v.trim() || v.length > 80) throw new Refused(400, 'bad_name');
  return v.trim().replace(/\s+/g, ' ');
};

async function recording(req) {
  const type = (req.headers['content-type'] || '').split(';')[0];
  if (!/^(audio|video)\/(webm|ogg|mp4|mpeg|wav|x-wav|x-m4a)$/.test(type)) throw new Refused(415, 'bad_audio');
  const audio = await body(req, 3_000_000);
  if (audio.length < 1000) throw new Refused(400, 'no_sound');
  return [audio, type];
}

const API = {
  async certificate(req) { return hearCertificate(...await recording(req)); },
  async clue(req) { return hearClue(...await recording(req)); },
  async about(req) { return hearAbout(...await recording(req)); },
  async names(req) {
    const { names } = await json(req);
    if (!Array.isArray(names) || names.length < 2 || names.length > 3) throw new Refused(400, 'bad_request');
    const n = names.map(aName), pairs = [];
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) pairs.push([i, j]);
    return { pairs: await Promise.all(pairs.map(async ([i, j]) => {
      const { kind, sure, p } = await compare(n[i], n[j]);
      return { between: [i, j], kind, sure, p };
    })) };
  },
  async search(req) {
    const asked = await json(req), name = aName(asked.name), company = asked.company ? aName(asked.company) : '';
    if (plain(name).split(' ').length < 2) throw new Refused(400, 'one_word');
    const { results, more } = await search(LISTS, name, { company });
    // The list's own page is linked, so people check addresses and folio numbers there and never here.
    const from = l => ({ company: l.company, title: l.title, url: l.source, year: l.year, ...(l.unit && { unit: l.unit }), ...(l.trail === 'left' && { left: l.years }) });
    return { results: results.map(({ list, both, ...r }) => ({ ...r, ...from(LISTS[list]), ...(both && { both: LISTS[list].years }) })), more, companies: COMPANIES.length, names: entries(LISTS), ...(!results.length && !company && { read: COMPANIES }) }; // the full list of companies is only shown when nothing matched
  },
  /** Opens the lists behind the matches and says which ones fit the clue. It answers yes or no, never what the list says. */
  async check(req, res) {
    const { clue, matches } = await json(req, 16_384);
    if (!Array.isArray(matches) || !matches.length || matches.length > 30) throw new Refused(400, 'bad_request');
    const wanted = matches.map(m => {
      if (!SOURCES.has(m?.url)) throw new Refused(400, 'bad_request'); // only lists we have read ourselves
      return { source: m.url, name: aName(m.name), page: Number.isInteger(m.page) && m.page > 0 ? m.page : 0 };
    });
    const seek = typeof clue === 'string' && clue.length <= 60 && readClue(clue, wanted[0].name);
    if (!seek) throw new Refused(400, 'bad_clue');
    if (crowded()) throw new Refused(503, 'busy');
    spend(req, 4); // five calls in all: it is the heaviest thing here
    const gone = new AbortController(); res.on('close', () => gone.abort());
    return check(wanted, seek, gone.signal);
  },
  async advice(req) {
    const { kind, kinds = [kind], lang } = await json(req);
    if (!Array.isArray(kinds) || !kinds.length || kinds.length > 10 || !kinds.every(k => known(k, lang))) throw new Refused(400, 'bad_request');
    const texts = await Promise.all(kinds.map(k => adviceText(k, lang)));
    return { text: texts[0], texts: Object.fromEntries(kinds.map((k, i) => [k, texts[i]])) };
  },
  async speak(req) {
    const { kind, lang, name } = await json(req);
    if (name !== undefined) return nameAudio(aName(name));
    if (!known(kind, lang)) throw new Refused(400, 'bad_request');
    return adviceAudio(kind, lang);
  },
};

export async function handle(req, res) {
  const send = (status, type, data, extra = {}) => { res.writeHead(status, { ...HEADERS, 'Content-Type': type, 'Content-Length': Buffer.byteLength(data), ...extra }); res.end(req.method === 'HEAD' ? undefined : data); };
  const path = new URL(req.url, 'http://x').pathname;
  if (path.startsWith('/api/')) {
    const no = { 'Cache-Control': 'no-store' };
    try {
      const f = Object.hasOwn(API, path.slice(5)) && API[path.slice(5)];
      if (!f) throw new Refused(404, 'not_found');
      if (req.method !== 'POST') throw new Refused(405, 'post_only');
      spend(req);
      const out = await f(req, res);
      if (out[Symbol.asyncIterator]) { // one line per answer, sent as soon as it is known
        res.writeHead(200, { ...HEADERS, ...no, 'Content-Type': 'application/x-ndjson', 'X-Accel-Buffering': 'no' });
        for await (const x of out) { if (res.destroyed) return; res.write(JSON.stringify(x) + '\n'); }
        return res.end();
      }
      return Buffer.isBuffer(out) ? send(200, 'audio/mpeg', out, no) : send(200, TYPES['.json'], JSON.stringify(out), no);
    } catch (e) {
      if (e instanceof Refused) return send(e.status, TYPES['.json'], JSON.stringify({ error: e.code }), e.status === 413 ? { ...no, Connection: 'close' } : no);
      // Say what failed, never what was sent.
      console.error(new Date().toISOString(), path, e instanceof SarvamError ? e.message : e.stack);
      return send(e instanceof SarvamError ? 502 : 500, TYPES['.json'], JSON.stringify({ error: e.code === 'no_key' ? 'no_key' : 'unavailable' }), no);
    }
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, 'text/plain', 'Method not allowed');
  try {
    const file = normalize(join(PUBLIC, decodeURIComponent(path === '/' ? '/index.html' : path)));
    if (!file.startsWith(PUBLIC + sep)) throw 0;
    if (extname(file) === '.mp4') { // phones ask for a video in pieces, and iPhones won't play it otherwise
      const film = await readFile(file), [, a, b] = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '') || [];
      const keep = { 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=3600' };
      if (a === undefined) return send(200, TYPES['.mp4'], film, keep);
      const end = Math.min(b ? +b : Infinity, film.length - 1);
      if (+a > end) return send(416, 'text/plain', '', { 'Content-Range': `bytes */${film.length}` });
      return send(206, TYPES['.mp4'], film.subarray(+a, end + 1), { ...keep, 'Content-Range': `bytes ${a}-${end}/${film.length}` });
    }
    return send(200, TYPES[extname(file)] || 'application/octet-stream', await readFile(file), { 'Cache-Control': extname(file) === '.webp' ? 'public, max-age=86400' : 'no-cache' });
  } catch { return send(404, 'text/plain', 'Not found'); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = +process.env.PORT || 3000, host = process.env.HOST || '127.0.0.1';
  createServer(handle).listen(port, host, () => console.log(`Mera Hissa is at http://${host === '127.0.0.1' ? 'localhost' : host}:${port}${process.env.SARVAM_API_KEY ? '' : '  (no Sarvam key yet, so voice and name checks are off)'}`));
}
