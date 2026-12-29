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
  if (k === undefined) { k = makeKey(w); if (keys.size < 1e6) keys.set(w, k); }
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
  const left = [...listed]; let sum = 0, missed = 0, full = 0, real = !query.some(q => q.length > 1);
  for (const q of query) {
    let best = 0, at = -1;
    left.forEach((w, i) => { const s = alike(q, w); if (s > best) { best = s; at = i; } });
    if (at < 0) { missed++; continue; }
    left.splice(at, 1); sum += best; if (best > 0.6) { full++; if (q.length > 1) real = true; }
  }
  if (missed > (query.length > 2 ? 1 : 0) || full < Math.min(query.length, 2) - (query.some(q => q.length === 1) || listed.some(w => w.length === 1) ? 1 : 0) || !full || !real) return 0; // initials alone are not a match: K S Murthy is not K S Rao
  return sum / query.length - left.length * 0.03;
}

/** The packed form made by tools/pack-lists.py: one small file of lists, and one compressed line per name.
    The names stay in one block of text and are read out of it when needed: millions of small objects would take gigabytes. */
class Pack {
  constructor(dir) {
    this.text = gunzipSync(readFileSync(`${dir}/names.txt.gz`));
    let end = this.text.length; while (end && this.text[end - 1] === 10) end--; // a blank last line is not a name
    this.text = this.text.subarray(0, end);
    const starts = end ? [0] : []; for (let i = this.text.indexOf(10); i >= 0; i = this.text.indexOf(10, i + 1)) starts.push(i + 1);
    this.starts = Uint32Array.from(starts); this.size = starts.length;
    this.lists = JSON.parse(readFileSync(`${dir}/lists.json`, 'utf8')).map((l, i) => Object.defineProperty({ ...l }, 'names', { get: () => this.all(i) }));
    this.total = 0; for (let k = 0; k < this.size; k++) this.total += this.line(k)[1].split(' ').length;
  }
  line(k) { return this.text.toString('utf8', this.starts[k], k + 1 < this.size ? this.starts[k + 1] - 1 : this.text.length).split('\t'); }
  name(k) { return this.line(k)[0]; }
  /** Every place a name was found: [list, { n, p, t }]. */
  places(k) {
    const [n, at] = this.line(k);
    return at.split(' ').map(x => { const [i, p, t] = x.split(':').map(Number); return [i, t === undefined ? { n, p } : { n, p, t }]; });
  }
  all(i) { const out = []; for (let k = 0; k < this.size; k++) for (const [j, x] of this.places(k)) if (j === i) out.push(x); return out; }
}
/** The same view over plain lists, as the tests and tools/big-lists make them. */
class Loose {
  constructor(lists) { this.at = lists.flatMap((l, i) => l.names.map(x => [i, x])); this.size = this.total = this.at.length; }
  name(k) { return this.at[k][1].n; }
  places(k) { return [this.at[k]]; }
}
const packs = new WeakMap();

export function loadLists(dir) {
  if (!existsSync(dir)) return [];
  const pack = existsSync(`${dir}/pack/lists.json`) && new Pack(`${dir}/pack`);
  const lists = pack ? pack.lists : readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
  for (const l of lists) l.year ??= Math.max(0, ...(l.title.match(/\b20\d\d\b/g) ?? []));
  if (pack) packs.set(lists, pack);
  return lists;
}

/* One entry per different word, with the names that hold it. A search scores each word once and then looks
   only at names with enough of the right words, so millions of names still take well under a second. */
const indexes = new WeakMap();
function indexOf(lists) {
  let x = indexes.get(lists);
  if (x) return x;
  // Words get numbers, and the names that hold them sit in one long row of numbers: an array per word would take hundreds of megabytes.
  const names = packs.get(lists) ?? new Loose(lists), ids = new Map(), words = [], ends = new Uint32Array(names.size + 1);
  let row = new Uint32Array(names.size * 4 + 16), n = 0;
  for (let k = 0; k < names.size; k++) {
    for (const w of new Set(plain(names.name(k)).split(' '))) {
      let id = ids.get(w);
      if (id === undefined) { ids.set(w, id = words.length); words.push(w); }
      if (n === row.length) { const more = new Uint32Array(n * 2); more.set(row); row = more; }
      row[n++] = id;
    }
    ends[k + 1] = n;
  }
  const at = new Uint32Array(words.length + 1), held = new Uint32Array(n); // word id: held[at[id]] up to held[at[id + 1]]
  for (let i = 0; i < n; i++) at[row[i] + 1]++;
  for (let i = 0; i < words.length; i++) at[i + 1] += at[i];
  const next = at.slice();
  for (let k = 0; k < names.size; k++) for (let i = ends[k]; i < ends[k + 1]; i++) held[next[row[i]]++] = k;
  // Two words can only be alike when they start with the same letter or the same sound, so a search looks at those alone.
  const starts = new Map();
  words.forEach((w, id) => { for (const c of new Set([w[0], key(w)[0]])) { const had = starts.get(c); had ? had.push(id) : starts.set(c, [id]); } });
  indexes.set(lists, x = { words, at, held, names, starts });
  return x;
}
/** How many entries the lists hold: one name on one list. */
export const entries = lists => indexOf(lists).names.total;

function* candidates(lists, q) {
  const { words, at, held, names, starts } = indexOf(lists), hits = new Uint8Array(names.size), need = q.length - (q.length > 2 ? 1 : 0), long = q.some(a => a.length > 1);
  for (const a of q) for (const w of new Set([a[0], key(a)[0]].flatMap(c => starts.get(c) ?? []))) {
    const s = alike(a, words[w]); if (!s) continue;
    const add = s > 0.6 && (a.length > 1 || !long) ? 129 : 1; // 128 marks a whole word that fits, which every match needs
    for (let i = at[w]; i < at[w + 1]; i++) hits[held[i]] = (hits[held[i]] | (add & 128)) + 1;
  }
  for (let id = 0; id < hits.length; id++) if (hits[id] > 127 && (hits[id] & 127) >= need) yield id;
}

/** Builds the index at start-up, so the first search is not the slow one. */
export const warm = lists => { indexOf(lists); return lists; };

/** `max` limits the names that only look alike, since each one costs a Prism call. Exact matches are free, so more of them fit. */
export async function search(lists, name, { max = 8, maxSame = 20, company = '' } = {}) {
  const q = plain(name).split(' ');
  const found = new Map();
  const { names } = indexOf(lists);
  // A common name fills more lists than fit on a screen, so people can add the company, or the start of it.
  const parts = plain(company).split(' ').filter(Boolean), wanted = lists.map(l => { const c = plain(l.company ?? '').split(/[\s()]+/); return parts.every(p => c.some(w => w.startsWith(p))); });
  for (const k of candidates(lists, q)) {
    const w = plain(names.name(k)).split(' '), s = closeness(q, w); if (!s) continue;
    for (const [i, x] of names.places(k)) {
      if (!wanted[i]) continue;
      const id = `${i}|${w.join(' ')}`; // the same name often fills several rows
      if (!found.has(id)) found.set(id, { name: x.n, words: w, page: x.p, list: i, s, both: x.t === 1 });
    }
  }
  const sorted = w => [...w].sort().join(' '), asked = sorted(q);
  const ranked = [...found.values()].sort((a, b) => b.s - a.s || lists[b.list].year - lists[a.list].year || a.list - b.list);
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
