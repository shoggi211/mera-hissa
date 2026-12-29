// "Is this one ours?" The person gives a postal PIN code, a town or a father's name. The app opens the company's own list,
// reads the rows that carry the name, and says which matches fit. What else is in a row never leaves this file.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createHash } from 'node:crypto';
import { createWriteStream, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { plain } from '../public/names.js';
import { key } from './lists.js';

const FINDER = fileURLToPath(new URL('./find_rows.py', import.meta.url));
const PYTHON = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const DIR = join(tmpdir(), `mera-hissa-lists-${process.pid}`); // one for each running copy
const BIGGEST = 45e6, ROOM = 300e6, KEEP = 15 * 60_000; // bytes, bytes, milliseconds
const BARE = /Shares\+transferred\+to\+IEPF\.pdf/; // SBI's 2026 list: 17 MB of names with no address beside them, so no clue can ever settle it
const WHO = { 'user-agent': 'Mozilla/5.0 (compatible; MeraHissa/1.0)' }; // some companies' sites, such as SBI's, send nothing to a visitor with no name

/* ---------- the clue ---------- */
const PIN = /(?<![A-Za-z\d]|\d-)[1-9]\d{5}(?![A-Za-z\d]|-\d)/g; // not the tail of an account number
const FORMS = new Set('amount for unclaimed and unpaid dividend shares share equity india final interim folio number date transfer iepf proposed due the not available company application money matured deposits'.split(' '));
const ONCE = Object.fromEntries('bombay mumbai|calcutta kolkata|madras chennai|bangalore bengaluru|baroda vadodara|poona pune|trivandrum thiruvananthapuram|cochin kochi|gurgaon gurugram|allahabad prayagraj|mysore mysuru|calicut kozhikode|mangalore mangaluru|pondicherry puducherry|vizag visakhapatnam|benares varanasi|trichur thrissur|simla shimla'.split('|').map(x => x.split(' ')));
const same = w => key(ONCE[w] ?? w); // old lists say Bombay
const words = t => plain(t).split(/[^\p{L}]+/u).filter(w => w.length > 2);
const others = (t, name) => { const own = new Set(words(name)); return words(t).filter(w => !own.has(w)); };
/** { pin } or { words }, or null when nothing in it could tell two people apart. */
export function readClue(clue, name) {
  const digits = String(clue).replace(/\s/g, '');
  if (/^[1-9]\d{5}$/.test(digits)) return { pin: digits };
  if (/\d/.test(clue)) return null;
  const w = others(clue, name).filter(x => x !== 'new'); // New Delhi is Delhi
  return w.length ? { words: w } : null;
}
/** 'yes', 'no', or 'blank' when the row can't tell us. Only a PIN code can say no: many lists leave out the town or the father. */
export function fits(clue, row, name) {
  const rest = others(row, name);
  if (clue.words) { const has = new Set(rest.map(same)); return clue.words.every(w => has.has(same(w))) ? 'yes' : 'blank'; }
  const pins = row.replace(/(?<!\d)([1-9]\d{2}) (\d{3})(?!\d)/g, '$1$2').match(PIN) ?? [];
  if (pins.includes(clue.pin)) return 'yes';
  return pins.length && rest.filter(w => !FORMS.has(w)).length > 1 ? 'no' : 'blank'; // with no address beside it, six digits may be a folio number
}
/** Many rows can carry the name. One that fits settles it, but a "no" needs the whole list read and every row to say no. */
export function verdict(all, done) {
  const own = all.filter(x => x.whole !== false), said = own.length ? own : all; // a longer name counts only when the name never stands alone
  const yes = said.find(x => x.fit === 'yes');
  if (yes) return { fit: 'yes', ...(yes.at && { page: yes.at }) };
  if (!said.length || !done) return { fit: 'unread' };
  return { fit: said.every(x => x.fit === 'no') ? 'no' : 'blank' };
}

/* ---------- the list ---------- */
const queue = most => { let busy = 0; const line = [];
  return Object.assign(async job => {
    if (busy >= most) await new Promise(r => line.push(r)); else busy++;
    try { return await job(); } finally { const next = line.shift(); if (next) next(); else busy--; }
  }, { waiting: () => line.length });
};
const fetching = queue(8), reading = queue(3); // downloads mostly wait on slow websites; reading holds a whole list in memory
export const crowded = () => fetching.waiting() + reading.waiting() > 60;
// Lists hold people's addresses, so they are kept only long enough to try a second clue.
const wipe = dir => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* still open: the next start clears it */ } };
const running = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
for (const d of readdirSync(tmpdir())) { const m = /^mera-hissa-lists-(\d+)$/.exec(d); if (m && (+m[1] === process.pid || !running(+m[1]))) wipe(join(tmpdir(), d)); }
process.on('exit', () => wipe(DIR));
const kept = new Map(), coming = new Map();
const place = url => join(DIR, createHash('sha256').update(url).digest('hex').slice(0, 24));
function drop(url) { const k = kept.get(url); if (!k || k.users) return; clearTimeout(k.timer); kept.delete(url); rmSync(place(url), { force: true }); }
async function withList(url, job) {
  if (kept.has(url) && !existsSync(place(url))) kept.delete(url); // a clean-up tool took it
  if (!kept.has(url)) { if (!coming.has(url)) coming.set(url, fetching(() => patiently(url)).finally(() => coming.delete(url))); await coming.get(url); }
  const k = kept.get(url); if (!k) throw new Error('gone');
  k.users++; clearTimeout(k.timer);
  try { return await job(place(url)); }
  finally {
    k.users--; k.timer = setTimeout(() => drop(url), KEEP); k.timer.unref();
    let all = 0; for (const x of kept.values()) all += x.size;
    for (const [u, x] of kept) { if (all <= ROOM) break; if (!x.users) { all -= x.size; drop(u); } }
  }
}
/** Some sites turn away the odd request at once and answer the next one, so a quick no gets two more tries. */
async function patiently(url) {
  for (let n = 1; ; n++) {
    const t = Date.now();
    try { return await download(url); }
    catch (e) { if (n === 3 || e.message === 'too big' || Date.now() - t > 10_000) throw e; await new Promise(r => setTimeout(r, 1500 * n)); }
  }
}
async function download(url) {
  mkdirSync(DIR, { recursive: true });
  const res = await fetch(url, { signal: AbortSignal.timeout(150_000), headers: WHO });
  if (!res.ok || +res.headers.get('content-length') > BIGGEST) { await res.body?.cancel(); throw new Error('no list'); }
  const path = place(url), part = `${path}.part`, out = createWriteStream(part); let size = 0;
  out.on('error', () => {});
  try {
    for await (const bit of res.body) { if ((size += bit.length) > BIGGEST) throw new Error('too big'); if (!out.write(bit)) await once(out, 'drain'); }
    await new Promise((ok, no) => out.end(e => (e ? no(e) : ok())));
  } catch (e) { await new Promise(r => out.destroyed ? r() : out.destroy().once('close', r)); rmSync(part, { force: true }); throw e; }
  renameSync(part, path); kept.set(url, { size, users: 0 });
}
/** Reads the rows as they are found and stops at the first that fits. */
export async function look(path, { name, page }, clue) {
  // -I and a bare environment: the file comes from someone else's website, and the reader has no need of our key.
  const p = spawn(PYTHON, ['-I', FINDER, path, String(page || 0)], { stdio: ['pipe', 'pipe', 'ignore'], timeout: 30_000, killSignal: 'SIGKILL', env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot } });
  const over = new Promise(r => { p.on('close', r); p.on('error', r); }), said = []; let done = false;
  p.stdin.on('error', () => {}); p.stdin.end(name);
  for await (const l of createInterface({ input: p.stdout })) {
    let x; try { x = JSON.parse(l); } catch { continue; }
    if (!Array.isArray(x)) { done = x.done; continue; }
    said.push({ at: x[0], fit: fits(clue, x[1], name), whole: x[2] });
    if (x[2] && said.at(-1).fit === 'yes') { p.kill('SIGKILL'); break; }
  }
  await over;
  return verdict(said, done);
}

/** One answer per match, in the order they are ready. */
export async function* check(matches, clue, signal) {
  const waiting = new Map(matches.map((m, i) => [i, BARE.test(m.source) ? Promise.resolve({ i, fit: 'blank' }) : withList(m.source, path => reading(() => signal?.aborted ? { fit: 'unread' } : look(path, m, clue))).catch(() => ({ fit: 'unread' })).then(v => ({ i, ...v }))]));
  while (waiting.size) { const v = await Promise.race(waiting.values()); waiting.delete(v.i); yield v; }
}
