// The lists that companies must publish of shareholders with unclaimed money.
// We keep names and page numbers only. Addresses, amounts and folio numbers are dropped as soon as a page is read.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { plain } from '../public/names.js';
import { compare } from './names.js';

/* ---------- reading: Document AI pages in, names out ---------- */
const clean = s => s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ').trim();
const rows = html => [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map(r => [...r[1].matchAll(/<t[hd]([^>]*)>([\s\S]*?)<\/t[hd]>/gi)].flatMap(c => [clean(c[2]), ...Array(Math.max(0, (+/colspan="?(\d+)/i.exec(c[1])?.[1] || 1) - 1)).fill('')]));
const NOT_OWNER = /father|husband|company|bank|nominee|joint|bo ?name|broker|scheme/i;
const nameCols = head => {
  const c = head.map((h, i) => [h, i]).filter(([h]) => /\bname/i.test(h) && !NOT_OWNER.test(h));
  const parts = c.filter(([h]) => /first|middle|last|surname/i.test(h));
  return (parts.length > 1 ? parts : c.slice(0, 1)).map(x => x[1]);
};

export function namesFrom(pages) {
  const out = []; let cols = [], width = 0;
  for (const page of pages) for (const block of page.blocks ?? []) {
    if (!/<table/i.test(block.text)) continue;
    for (const row of rows(block.text)) {
      const head = row.filter(Boolean).length > 2 ? nameCols(row) : []; // later pages can come back with the whole heading squashed into one cell
      if (head.length && !row.some(c => /^\d{3,}/.test(c))) { cols = head; width = row.length; continue; }
      if (!cols.length || row.length !== width) continue; // a row we can't line up with a heading is skipped, not guessed
      const name = cols.map(i => row[i]).join(' ').replace(/\s+/g, ' ').trim();
      if (/\p{L}{2}/u.test(name) && !/\d{3,}|^(sub ?|grand ?)?total\b/i.test(name)) out.push({ n: name.slice(0, 100), p: page.page_num });
    }
  }
  return out;
}

/* ---------- searching ---------- */
/** One key for the ways Indian names get spelt in English: Laxmi, Lakshmi and Lakshmee all become "laksmi". */
const makeKey = w => w.replace(/que?$/, 'k').replace(/x/g, 'ks').replace(/ph/g, 'f').replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k')
  .replace(/ee|ii|y|ey|ie/g, 'i').replace(/oo|ou/g, 'u').replace(/au|ow/g, 'o').replace(/([bcdgjkpst])h/g, '$1')
  .replace(/(.)\1+/g, '$1').replace(/(?<=.{3})a$/, '');
const keys = new Map(); // listed words only repeat, so working each one out once is enough
export function key(w) {
  let k = keys.get(w);
  if (k === undefined) { k = makeKey(w); if (keys.size < 200000) keys.set(w, k); }
  return k;
}
const near = (a, b) => { // at most one letter added, dropped or changed
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.length === b.length ? a.slice(i + 1) === b.slice(i + 1) : a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
};
const alike = (q, w) => (q === w ? 1 : key(q) === key(w) ? 0.9 : q.length === 1 || w.length === 1 ? (q[0] === w[0] ? 0.5 : 0) : key(q).length > 3 && key(q)[0] === key(w)[0] && near(key(q), key(w)) ? 0.7 : 0);

/** 0 when the names have too little in common, otherwise how close they are. Word order does not matter. */
export function closeness(query, listed) {
  const left = [...listed]; let sum = 0, missed = 0, full = 0;
  for (const q of query) {
    let best = 0, at = -1;
    left.forEach((w, i) => { const s = alike(q, w); if (s > best) { best = s; at = i; } });
    if (at < 0) { missed++; continue; }
    left.splice(at, 1); sum += best; if (best > 0.6) full++;
  }
  if (missed > (query.length > 2 ? 1 : 0) || full < Math.min(query.length, 2) - (query.some(q => q.length === 1) || listed.some(w => w.length === 1) ? 1 : 0) || !full) return 0;
  return sum / query.length - left.length * 0.03;
}

/** The packed form made by tools/pack-lists.py: one small file of lists, and one compressed line per name. */
function unpack(dir) {
  const lists = JSON.parse(readFileSync(`${dir}/lists.json`, 'utf8')).map(l => ({ ...l, names: [] }));
  for (const line of gunzipSync(readFileSync(`${dir}/names.txt.gz`)).toString('utf8').split('\n')) {
    const [n, places] = line.split('\t');
    for (const place of places?.split(' ') ?? []) { const [i, p, t] = place.split(':').map(Number); lists[i].names.push(t === undefined ? { n, p } : { n, p, t }); }
  }
  return lists;
}

export function loadLists(dir) {
  if (!existsSync(dir)) return [];
  const lists = existsSync(`${dir}/pack/lists.json`) ? unpack(`${dir}/pack`) : readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
  return lists
    .map(l => ({ ...l, year: l.year ?? Math.max(0, ...(l.title.match(/\b20\d\d\b/g) ?? [])) }));
}

/* One entry per different word, with the names that hold it. A search scores each word once and then looks
   only at names with enough of the right words, so millions of names still take well under a second. */
const indexes = new WeakMap();
function indexOf(lists) {
  let x = indexes.get(lists);
  if (x) return x;
  const words = new Map(), list = [], at = [];
  lists.forEach((l, i) => l.names.forEach((n, j) => {
    const id = list.push(i) - 1; at.push(j);
    for (const w of new Set(plain(n.n).split(' '))) { const had = words.get(w); had ? had.push(id) : words.set(w, [id]); }
  }));
  indexes.set(lists, x = { words, list, at });
  return x;
}
function* candidates(lists, q) {
  const { words, list, at } = indexOf(lists), hits = new Uint8Array(list.length), need = q.length - (q.length > 2 ? 1 : 0);
  for (const [w, ids] of words) { const n = q.reduce((n, a) => n + (alike(a, w) > 0), 0); if (n) for (const id of ids) hits[id] += n; }
  for (let id = 0; id < hits.length; id++) if (hits[id] >= need) yield [list[id], lists[list[id]].names[at[id]]];
}

/** Builds the index at start-up, so the first search is not the slow one. */
export const warm = lists => { indexOf(lists); return lists; };

/** `max` limits the names that only look alike, since each one costs a Prism call. Exact matches are free, so more of them fit. */
export async function search(lists, name, max = 8, maxSame = 20) {
  const q = plain(name).split(' ');
  const found = new Map();
  for (const [i, x] of candidates(lists, q)) {
    const w = plain(x.n).split(' '), s = closeness(q, w); if (!s) continue;
    const id = `${i}|${w.join(' ')}`; // the same name often fills several rows
    if (!found.has(id)) found.set(id, { name: x.n, words: w, page: x.p, list: i, s, both: x.t === 1 });
  }
  const sorted = w => [...w].sort().join(' '), asked = sorted(q);
  const ranked = [...found.values()].sort((a, b) => b.s - a.s || lists[b.list].year - lists[a.list].year);
  const same = ranked.filter(b => sorted(b.words) === asked), alikes = ranked.filter(b => sorted(b.words) !== asked);
  const best = [...same.slice(0, maxSame), ...alikes.slice(0, max)];
  const shorter = (a, b) => a.length !== b.length || [...a, ...b].some(w => w.length === 1); // the same words in another order are not a shorter form
  // Ordinary code settles exact matches. Prism weeds out names that only look alike, such as Ramesh and Suresh.
  const judged = await Promise.all(best.map(async b => {
    if (sorted(b.words) === asked) return { ...b, match: 'same' };
    try {
      const { kind, p } = await compare(name, b.words.join(' '));
      return ['spelling', 'short'].includes(kind) || p < 0.5 ? { ...b, match: kind === 'short' && shorter(b.words, q) ? 'short' : 'spelling' } : null;
    } catch { return { ...b, match: 'spelling' }; } // show it rather than hide a possible match
  }));
  return {
    results: judged.filter(Boolean).map(({ name, page, list, match, both }) => ({ name, page, match, list, ...(both && { both }) })),
    more: found.size > best.length,
  };
}
