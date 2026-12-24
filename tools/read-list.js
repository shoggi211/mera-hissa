// Reads one public list and keeps only the names and page numbers, in data/.
//   node tools/read-list.js <id> <https address or file.pdf> "<Company>" "<what the list is>" [source address] [--paid]
// Pages with text inside are read on this computer for free. Scanned pages need Sarvam Document AI,
// at about ₹0.50 a page. The tool says how many there are and stops, unless you add --paid.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { namesFrom } from '../lib/lists.js';

const args = process.argv.slice(2), paid = args.includes('--paid');
const [id, from, company, title, source = from] = args.filter(a => a !== '--paid');
if (!title) { console.error('usage: node tools/read-list.js <id> <address or file.pdf> "<Company>" "<title>" [source address] [--paid]'); process.exit(1); }

const dir = mkdtempSync(join(tmpdir(), 'list-')); // the PDF holds addresses, so it goes as soon as we are done
try {
  let file = from;
  if (/^https:/.test(from)) {
    const r = await fetch(from, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(90000) });
    const bytes = Buffer.from(await r.arrayBuffer());
    if (!r.ok || bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error(`that address did not give a PDF (${r.status})`);
    writeFileSync(file = join(dir, 'list.pdf'), bytes);
  }
  execFileSync(process.env.PYTHON || 'python', ['-I', fileURLToPath(new URL('./free-pdf.py', import.meta.url)), file, dir], { stdio: ['ignore', 'ignore', 'inherit'] });
  const { total, pages, scans } = JSON.parse(readFileSync(join(dir, 'tables.json'), 'utf8'));

  const out = `data/${id}.json`, old = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
  let job, unread = scans;
  if (scans.length && paid) {
    if (scans.length > 20) throw new Error(`${scans.length} scanned pages, and Document AI takes 20 at a time. Split the PDF first.`);
    if (!process.env.SARVAM_API_KEY && existsSync('.env')) process.loadEnvFile('.env');
    const { readPdf } = await import('../lib/sarvam.js');
    const again = old.source === source && String(old.scans) === String(scans) ? old.job : undefined; // paid for once already
    const read = await readPdf(again ? { job: again } : { bytes: readFileSync(join(dir, 'scans.pdf')) }, (s, j) => { job = j; });
    pages.push(...read.map(p => ({ ...p, page_num: scans[p.page_num - 1] })));
    pages.sort((a, b) => a.page_num - b.page_num); // headings carry over from one page to the next
    unread = [];
    console.log(`${id}: ${scans.length} scanned pages read by Sarvam${again ? ', not charged again' : `, about ₹${(scans.length / 2).toFixed(2)}`}`);
  }
  const names = namesFrom(pages);
  if (names.length) {
    mkdirSync('data', { recursive: true });
    writeFileSync(out, JSON.stringify({ id, company, title, source, pages: total, scans, job, read: new Date().toISOString().slice(0, 10), names }));
  }
  console.log(`${id}: ${names.length} names from ${total - unread.length} of ${total} pages`);
  if (unread.length) console.log(`${id}: no table found on page ${unread.join(', ')}. If those are scans, add --paid to read them with Sarvam for about ₹${(unread.length / 2).toFixed(2)}`);
} catch (e) { console.error(`${id}: ${e.message.split('\n')[0]}`); process.exitCode = 1; }
finally { rmSync(dir, { recursive: true, force: true }); }
