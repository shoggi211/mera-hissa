// Free checks: a stand-in answers instead of Sarvam. Run: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const asked = []; let prism = { p: 0.96, kind: 'surname' }, broken = 0;
const fake = createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c.toString('latin1');
  asked.push({ path: req.url, key: req.headers['api-subscription-key'], body: b });
  const out = (o, s = 200) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (broken) { broken--; return out({ error: { code: 'model_overloaded', message: 'Sunita Sharma' } }, 503); }
  if (req.url === '/speech-to-text') return out({ transcript: 'Sunita Sharma, ITC, fifty shares, 2007', language_code: 'en-IN' });
  if (req.url === '/v2/chat/completions') return out({ choices: [{ message: { content: '{"name":"Sunita Sharma","company":"ITC","shares":"50","year":"2007"}' } }] });
  if (req.url === '/v2/systemone') return out({ answers: { difference: { choice: prism.kind, probabilities: { [prism.kind]: prism.p } } }, usage: { input_tokens: 9 } });
  if (req.url === '/translate') return out({ translated_text: 'अनुवाद' });
  if (req.url === '/text-to-speech') return out({ audios: [Buffer.from('mp3').toString('base64')] });
  out({ error: { code: 'not_found_error' } }, 404);
});
let app, url;
const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(`http://127.0.0.1:${s.address().port}`)));
const post = (path, body, type = 'application/json') => fetch(url + '/api/' + path, { method: 'POST', headers: { 'Content-Type': type }, body: type === 'application/json' ? JSON.stringify(body) : body });

const dir = mkdtempSync(join(tmpdir(), 'lists-'));
writeFileSync(join(dir, 'a.json'), JSON.stringify({ id: 'a', company: 'Made-up Industries', title: 'Sample list', source: 'https://example.com/a.pdf', names: [
  { n: 'SHARMA SUNITA', p: 3 }, { n: 'SHARMA SUNITA', p: 4 }, { n: 'LAXMI IYER', p: 5 }, { n: 'RAMESH GUPTA', p: 6 }] }));
writeFileSync(join(dir, 'b.json'), JSON.stringify({ id: 'b', company: 'Example Mills', title: 'Old list, as of 2012', source: 'https://example.com/b.xls', year: 2012, unit: 'row', trail: 'stayed', years: [2011, 2012], names: [{ n: 'MEERA PILLAI', p: 7, t: 1 }] }));
writeFileSync(join(dir, 'c.json'), JSON.stringify({ id: 'c', company: 'Example Mills', title: 'Old list, as of 2011', source: 'https://example.com/c.pdf', year: 2011, trail: 'left', years: [2011, 2012], names: [{ n: 'PILLAI MEERA', p: 2 }] }));
before(async () => {
  process.env.LISTS_DIR = dir;
  process.env.SARVAM_BASE_URL = await listen(fake);
  process.env.SARVAM_API_KEY = 'test-key';
  process.env.CALLS_PER_VISITOR = '40';
  app = createServer((await import('../server.js')).handle); url = await listen(app);
});
after(() => { app.close(); fake.close(); });

test('names: case, dots, spaces and titles do not count as a difference', async () => {
  const { sameName, worst } = await import('../public/names.js');
  assert.ok(sameName('Smt. SUNITA  Sharma', 'sunita sharma'));
  assert.ok(!sameName('Sunita Sharma', 'Suneeta Sharma'));
  assert.ok(!sameName('S Sharma', 'Sunita Sharma'));
  assert.equal(worst(['spelling', 'same', 'surname']), 'surname');
});
test('names: matching names never go to Sarvam', async () => {
  const n = asked.length, r = await (await post('names', { names: ['Asha Rao', 'ASHA RAO', 'Asha  Rao'] })).json();
  assert.deepEqual(r.pairs.map(p => p.kind), ['same', 'same', 'same']); assert.equal(asked.length, n);
});
test('names: sure at 0.96, not sure at 0.7', async () => {
  const get = async () => (await (await post('names', { names: ['Sunita Sharma', 'Sunita Verma'] })).json()).pairs[0];
  assert.deepEqual(await get(), { between: [0, 1], kind: 'surname', sure: true, p: 0.96 });
  prism.p = 0.7; assert.equal((await get()).sure, false); prism.p = 0.96;
});
test('certificate: sound becomes four lines', async () => {
  const r = await (await post('certificate', Buffer.alloc(4000), 'audio/webm;codecs=opus')).json();
  assert.deepEqual(r.fields, { name: 'Sunita Sharma', company: 'ITC', shares: '50', year: '2007' });
  assert.match(asked.find(a => a.path === '/speech-to-text').body, /saaras:v4/);
});
test('certificate: impossible numbers and fillers become empty lines', async () => {
  const { tidy } = await import('../lib/certificate.js');
  assert.deepEqual(tidy({ name: '...', company: ' ITC ', shares: 'fifty', year: '3007' }), { name: '', company: 'ITC', shares: '', year: '' });
  assert.equal(tidy({ shares: '1,250', year: '1994' }).shares, '1250');
});
test('advice: translated once, then reused', async () => {
  for (let i = 0; i < 3; i++) assert.equal((await (await post('advice', { kind: 'surname', lang: 'hi-IN' })).json()).text, 'अनुवाद');
  assert.equal(asked.filter(a => a.path === '/translate').length, 1);
});
test('speech: only fixed advice or a short name can be spoken', async () => {
  assert.equal((await post('speak', { name: 'Sunita Sharma' })).headers.get('content-type'), 'audio/mpeg');
  assert.equal((await post('speak', { name: 'x'.repeat(81) })).status, 400);
  assert.equal((await post('speak', { kind: 'constructor', lang: 'hi-IN' })).status, 400);
});
test('Sarvam busy: tries again, then fails without repeating the name', async () => {
  const log = console.error; let said = ''; console.error = (...a) => said += a.join(' ');
  broken = 1; assert.equal((await post('names', { names: ['A Rao', 'B Rao'] })).status, 200);
  broken = 3; const r = await post('names', { names: ['A Rao', 'B Rao'] }); console.error = log;
  assert.equal(r.status, 502); assert.deepEqual(await r.json(), { error: 'unavailable' }); assert.doesNotMatch(said, /Sunita|Rao/);
});
test('lists: names come from the right column, and a squashed heading on a later page is ignored', async () => {
  const { namesFrom } = await import('../lib/lists.js');
  const row = c => `<tr>${c.map(x => `<td>${x}</td>`).join('')}</tr>`, page = (n, ...r) => ({ page_num: n, blocks: [{ text: `<table>${r.join('')}</table>` }] });
  assert.deepEqual(namesFrom([
    page(1, row(['Sr', 'Investor First Name', 'Investor Last Name', 'Father Name', 'Address']), row(['1', 'ASHA', 'RAO', 'HARI RAO', '12 Hill Road'])),
    page(2, '<tr><td colspan="5">Sr Investor First Name Investor Last Name</td></tr>', row(['2', 'UMA', 'NAIR', 'K NAIR', '9 Lake View']), row(['', '', 'Total', '', ''])),
  ]), [{ n: 'ASHA RAO', p: 1 }, { n: 'UMA NAIR', p: 2 }]);
});
test('search: word order and spelling do not matter, repeats are joined, other people are left out', async () => {
  const go = async name => (await (await post('search', { name })).json());
  const a = await go('Sunita Sharma');
  assert.deepEqual(a.results, [{ name: 'SHARMA SUNITA', page: 3, match: 'same', company: 'Made-up Industries', title: 'Sample list', url: 'https://example.com/a.pdf', year: 0 }]);
  prism = { kind: 'spelling', p: 0.95 }; assert.equal((await go('Lakshmi Iyer')).results[0].match, 'spelling');
  prism = { kind: 'person', p: 0.95 }; assert.deepEqual((await go('Lakshmee Iyer')).results, []);
  prism = { kind: 'surname', p: 0.96 }; assert.deepEqual((await go('Suresh Gupta')).results, []);
  assert.equal((await (await post('search', { name: 'Sunita' })).json()).error, 'one_word');
});
test('search: exact names are free and newest first, and two years of one list say who stayed', async () => {
  const n = asked.length, r = await (await post('search', { name: 'Meera Pillai' })).json();
  assert.equal(asked.length, n);
  assert.deepEqual(r.results.map(x => [x.year, x.unit, x.both, x.left, x.match]), [[2012, 'row', [2011, 2012], undefined, 'same'], [2011, undefined, undefined, [2011, 2012], 'same']]);
  assert.deepEqual(r.companies.sort(), ['Example Mills', 'Made-up Industries']);
  const { search } = await import('../lib/lists.js');
  const lists = Array.from({ length: 30 }, (_, i) => ({ year: 2000 + i, names: [{ n: 'MEERA PILLAI', p: 1 }] }));
  const many = await search(lists, 'Meera Pillai'); assert.equal(many.results.length, 20); assert.equal(many.more, true); assert.equal(many.results[0].list, 29); assert.equal(asked.length, n);
  lists.forEach((l, i) => { l.company = i === 4 ? 'Example Steel Works' : 'Other Mills'; });
  const one = await search(lists, 'Meera Pillai', { company: 'steel ex' }); assert.deepEqual([one.results.map(r => r.list), one.more], [[4], false]);
  assert.equal((await search(lists, 'Meera Pillai', { company: 'Nobody' })).results.length, 0);
});
test('server: bad requests, private files and the key stay out of reach', async () => {
  assert.equal((await post('names', { names: ['one'] })).status, 400);
  assert.equal((await post('certificate', Buffer.alloc(4000), 'text/plain')).status, 415);
  assert.equal((await fetch(url + '/api/names')).status, 405);
  for (const p of ['/.env', '/..%2f.env', '/%2e%2e/.env', '/..%5c.env', '/../server.js']) assert.equal((await fetch(url + p)).status, 404, p);
  assert.doesNotMatch(await (await fetch(url + '/app.js')).text(), /test-key|api-subscription-key/);
});
test('limits: one visitor cannot use up the credit', async () => {
  let last; for (let i = 0; i < 45; i++) last = await post('names', { names: ['A', 'A'] });
  assert.equal(last.status, 429);
});

test('lists: the packed files load, with places, years and stayed marks intact', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { gzipSync } = await import('node:zlib');
  const { loadLists } = await import('../lib/lists.js');
  const dir = mkdtempSync(`${tmpdir()}/pack-`);
  try {
    mkdirSync(`${dir}/pack`);
    writeFileSync(`${dir}/pack/lists.json`, JSON.stringify([{ id: 'a', company: 'A', title: 'Unpaid dividend list, 2024' }, { id: 'b', company: 'B', title: 'Old list', year: 2011 }]));
    writeFileSync(`${dir}/pack/names.txt.gz`, gzipSync('ASHA RAO\t0:3 1:7:1\nN. IYER\t1:0'));
    const [a, b] = loadLists(dir);
    assert.deepEqual([a.year, a.names, b.year, b.names], [2024, [{ n: 'ASHA RAO', p: 3 }], 2011, [{ n: 'ASHA RAO', p: 7, t: 1 }, { n: 'N. IYER', p: 0 }]]);
  } finally { rmSync(dir, { recursive: true }); }
});
