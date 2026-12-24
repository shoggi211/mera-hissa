// Reads one public list with Sarvam Document AI and keeps only the names and page numbers, in data/.
// node tools/read-list.js <id> <https address or file.pdf> "<Company>" "<what the list is>" [source address]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
if (!process.env.SARVAM_API_KEY && existsSync('.env')) process.loadEnvFile('.env');
const { readPdf } = await import('../lib/sarvam.js');
const { namesFrom } = await import('../lib/lists.js');
const [id, from, company, title, source = from] = process.argv.slice(2);
if (!title) { console.error('usage: node tools/read-list.js <id> <address or file.pdf> "<Company>" "<title>" [source address]'); process.exit(1); }
let shown = '';
const old = existsSync(`data/${id}.json`) ? JSON.parse(readFileSync(`data/${id}.json`, 'utf8')) : {};
const job = old.source === source && !process.env.READ_AGAIN ? old.job : undefined; // the same list again costs nothing
let jobId;
const pages = await readPdf(job ? { job } : /^https:/.test(from) ? { url: from } : { bytes: readFileSync(from) }, (s, j) => { jobId = j; const t = `${s.status} ${s.usage?.pages_processed ?? 0}/${s.usage?.pages_total ?? '?'}`; if (t !== shown) console.log(id, shown = t); });
const names = namesFrom(pages);
mkdirSync('data', { recursive: true });
writeFileSync(`data/${id}.json`, JSON.stringify({ id, company, title, source, pages: pages.length, job: jobId, read: new Date().toISOString().slice(0, 10), names }));
const empty = pages.filter(p => !names.some(n => n.p === p.page_num)).map(p => p.page_num);
console.log(`${id}: ${names.length} names from ${pages.length} pages${job ? ' (read earlier, not charged again)' : ''}${empty.length ? `, none on pages ${empty.join(', ')}` : ''}`);
if (process.env.DEBUG_LIST) console.log(JSON.stringify(pages[0].blocks.map(b => [b.layout_tag, b.text.slice(0, 900)]), null, 1));
