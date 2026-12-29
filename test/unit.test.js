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
  if (req.url === '/v2/chat/completions' && b.includes('"name":"about"')) return out({ choices: [{ message: { content: '{"age":"045","tax":"no","land":"yes","baby":"unknown","daughter":"unknown","college":"unknown"}' } }] });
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
  process.env.CALLS_PER_VISITOR = '60';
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
test('advice: every text is ready in every language, matches its English, and needs no call', async () => {
  const { TEXTS, adviceText } = await import('../lib/voice.js'), { LANGS } = await import('../public/advice.js'), n = asked.length;
  for (const k of Object.keys(TEXTS)) for (const l of Object.keys(LANGS)) assert.notEqual(await adviceText(k, l), 'अनुवाद', `${k} ${l}: run tools/translate-texts.mjs`);
  assert.equal(asked.length, n);
  const { texts } = await (await post('advice', { kinds: ['s.kisan', 'f.edli'], lang: 'hi-IN' })).json();
  assert.deepEqual(Object.keys(texts), ['s.kisan', 'f.edli']); assert.match(texts['s.kisan'], /6,?000/);
  assert.equal((await post('advice', { kinds: ['s.kisan', 's.toString'], lang: 'hi-IN' })).status, 400);
});
test('language: a sentence can switch it, a bare name, town or unknown language cannot', async () => {
  const { spokeIn } = await import('../public/advice.js');
  assert.equal(spokeIn('hi-IN', 'Mera naam Sunita Sharma hai', 'Sunita Sharma'), 'hi-IN');
  assert.equal(spokeIn('hi-IN', 'Sunita Sharma', 'Sunita Sharma'), '');
  assert.equal(spokeIn('mr-IN', 'Pune', 'Pune'), '');
  assert.equal(spokeIn('ta-IN', 'எனக்கு 45 வயசு'), 'ta-IN');
  for (const l of ['ur-IN', 'constructor', null, undefined]) assert.equal(spokeIn(l, 'one two three four'), '');
});

test('late payment: days allowed, days late, and dates that make no sense', async () => {
  const { late, PAYMENTS } = await import('../public/money.js'), now = '2026-12-28';
  const f = (...a) => { const r = late(...a, now); return r && [r.days, r.amount, r.by, r.open]; };
  assert.deepEqual(f('upi', '2026-12-01', '2026-12-14'), [12, 1200, '2026-12-02', false]);
  assert.deepEqual(f('upi', '2026-12-01', '2026-12-02'), [0, 0, '2026-12-02', false]);
  assert.deepEqual(f('atm', '2026-12-01', '2026-12-07'), [1, 100, '2026-12-06', false]);
  assert.deepEqual(f('shop', '2026-12-20', ''), [3, 300, '2026-12-25', true]);
  assert.deepEqual(f('card', '2024-02-27', '2024-03-04'), [1, 100, '2024-03-03', false]);
  assert.equal(late('upi', '2026-12-29', '', now).wrong, 'future'); assert.equal(late('upi', '2026-12-10', '2026-12-01', now).wrong, 'order');
  assert.equal(late('upi', '2019-10-14', '', now).wrong, 'old'); assert.equal(late('upi', '2026-02-30', '', now), null); assert.equal(late('cheque', '2026-12-01', '', now), null);
  assert.deepEqual(Object.values(PAYMENTS).map(p => p[1]), [1, 5, 5, 5, 1, 1]);
});
test('after a death: what each answer opens, and "not sure" still shows it', async () => {
  const { afterDeath, FAMILY } = await import('../public/money.js'), no = { accident: 'no', job: 'no', cut436: 'no', cut20: '', jandhan: 'no' };
  assert.deepEqual(afterDeath(no), []);
  assert.deepEqual(afterDeath({ ...no, job: 'unsure', cut436: 'yes', jandhan: 'yes' }).sort(), ['edli', 'jjby', 'pf']);
  assert.deepEqual(afterDeath({ accident: 'yes', job: 'yes', cut436: 'yes', cut20: 'unsure', jandhan: 'yes' }).sort(), Object.keys(FAMILY).sort());
});
test('schemes: age limits, income tax and what the person ticked', async () => {
  const { schemesFor: f } = await import('../public/money.js'), at = (age, x = {}) => f({ age: String(age), tax: 'no', ...x });
  assert.deepEqual(at(17), []); assert.deepEqual(at(18), ['apy', 'jjby', 'sby']); assert.deepEqual(at(41), ['jjby', 'sby']); assert.deepEqual(at(51), ['sby']);
  assert.deepEqual(at(70), ['vandana', 'sby']); assert.deepEqual(at(71), ['vandana']);
  assert.deepEqual(at(30, { tax: 'yes', land: true }), ['jjby', 'sby']); assert.equal(at(45, { land: true })[0], 'kisan');
  assert.deepEqual(at(28, { baby: true, daughter: true, college: true }), ['mmvy', 'csss', 'ssy', 'apy', 'jjby', 'sby']);
  assert.equal(f({ age: '', tax: 'no' }), null); assert.equal(f({ age: '40', tax: '' }), null); assert.equal(f({ age: '400', tax: 'no' }), null);
});
test('places: every link is https, and a date that has passed says so', async () => {
  const { PLACES, SOLAR, SCHEMES, FAMILY, dateNote } = await import('../public/money.js');
  for (const p of PLACES) for (const [t, u] of p.also ?? []) assert.ok(t && u.startsWith('https://'));
  for (const x of [...PLACES, ...Object.values(SOLAR), ...Object.values(SCHEMES), ...Object.values(FAMILY)]) assert.match([].concat(x.link).at(-1), /^https:\/\//);
  assert.ok(Object.values(SOLAR).every(s => s.title && s.sum && s.say));
  const sahara = PLACES.find(p => p.until); assert.match(dateNote(sahara, sahara.until), /until 31 December 2027/); assert.match(dateNote(sahara, '2028-01-01'), /has passed/);
});
test('big companies: a typed company is caught, a person never is, and every link is https', async () => {
  const { BIG, bigCompany } = await import('../public/companies.js');
  for (const [t, n] of [['Reliance', 'Reliance Industries'], ['RELIANCE INDUSTRIES LTD.', 'Reliance Industries'], ['L&T', 'Larsen & Toubro'], ['hul', 'Hindustan Unilever'], ['Tata Steel Limited', 'Tata Steel'], ['HDFC Bank Ltd', 'HDFC Bank']]) assert.equal(bigCompany(t)?.name, n, t);
  for (const t of ['', '  ', 'Tata', 'Ratan Tata', 'Sunita Sharma', 'Reliance Chemotex Industries', 'Reliance Power', 'constructor']) assert.equal(bigCompany(t), null, t);
  for (const b of BIG) { assert.match(b.link, /^https:\/\//); assert.ok(b.keeper && b.how); }
});

test('about you: sound becomes answers, and anything unsaid stays empty', async () => {
  const r = await (await post('about', Buffer.alloc(4000), 'audio/webm')).json();
  assert.deepEqual(r.fields, { age: '45', tax: 'no', land: 'yes', baby: '', daughter: '', college: '' });
  const { tidyAbout } = await import('../lib/about.js');
  assert.deepEqual(tidyAbout({ age: 'forty', tax: 'maybe', land: true }), { age: '', tax: '', land: '', baby: '', daughter: '', college: '' }); assert.equal(tidyAbout({ age: '300' }).age, '');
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
  assert.equal(r.companies, 2); assert.equal(r.read, undefined);
  assert.deepEqual((await (await post('search', { name: 'Nobody Atall' })).json()).read, ['Example Mills', 'Made-up Industries']);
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
test('the check opens only our own lists and never says what is in them', async () => {
  const m = { url: 'https://example.com/a.pdf', name: 'SHARMA SUNITA', page: 3 };
  assert.equal((await post('check', { clue: '411001', matches: [{ ...m, url: 'http://127.0.0.1/secret' }] })).status, 400);
  assert.equal((await (await post('check', { clue: 'Sharma', matches: [m] })).json()).error, 'bad_clue');
  assert.equal((await post('check', { clue: '411001', matches: [] })).status, 400);
});

test('limits: one visitor cannot use up the credit', async () => {
  let last; for (let i = 0; i < 65; i++) last = await post('names', { names: ['A', 'A'] });
  assert.equal(last.status, 429);
});

test('lists: the packed files load, with places, years and stayed marks intact', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { gzipSync } = await import('node:zlib');
  const { loadLists } = await import('../lib/lists.js');
  const dir = mkdtempSync(`${tmpdir()}/pack-`);
  try {
    mkdirSync(`${dir}/pack`);
    writeFileSync(`${dir}/pack/lists.json`, JSON.stringify([{ id: 'a', company: 'A', title: 'Unpaid dividend list, 2024' }, { id: 'b', company: 'B', title: 'Old list', year: 2011 }]));
    writeFileSync(`${dir}/pack/names.txt.gz`, gzipSync('ASHA RAO\t0:3 1:7:1\nN. IYER\t1:0\n'));
    const [a, b] = loadLists(dir);
    assert.deepEqual([a.year, a.names, b.year, b.names], [2024, [{ n: 'ASHA RAO', p: 3 }], 2011, [{ n: 'ASHA RAO', p: 7, t: 1 }, { n: 'N. IYER', p: 0 }]]);
  } finally { rmSync(dir, { recursive: true }); }
});

test('a clue picks out one person, and only a PIN code can rule someone out', async () => {
  const { readClue, fits, verdict } = await import('../lib/check.js');
  const pin = readClue(' 411 001 ', 'Sunita Sharma'), row = 'SUNITA SHARMA 12 MG ROAD POONA MAHARASHTRA 411001 IN300394-12345678 50.00';
  assert.deepEqual(pin, { pin: '411001' });
  assert.equal(readClue('Sharma', 'Sunita Sharma'), null); // her own name tells us nothing
  assert.equal(readClue('AB12345', 'Sunita Sharma'), null);
  assert.equal(fits(pin, row, 'Sunita Sharma'), 'yes');
  assert.equal(fits(pin, row.replace('411001', '411 001'), 'Sunita Sharma'), 'yes');
  assert.equal(fits(pin, row.replace('411001', '560001'), 'Sunita Sharma'), 'no');
  assert.equal(fits(pin, 'SUNITA SHARMA S411001 50.00', 'Sunita Sharma'), 'blank'); // an account number
  assert.equal(fits(pin, '7 234567 SUNITA SHARMA 50.00 unclaimed dividend', 'Sunita Sharma'), 'blank'); // a folio with no address
  assert.equal(fits(readClue('Pune', 'Sunita Sharma'), row, 'Sunita Sharma'), 'yes'); // old lists say Poona
  assert.equal(fits(readClue('Ramesh Sharma', 'Sunita Sharma'), row, 'Sunita Sharma'), 'blank');
  assert.deepEqual(verdict([{ at: 3, fit: 'no' }, { at: 9, fit: 'yes' }], false), { fit: 'yes', page: 9 });
  assert.equal(verdict([{ at: 3, fit: 'no' }], false).fit, 'unread'); // half a list can't say no
  assert.equal(verdict([], true).fit, 'unread');
});

test('a spoken clue: plain digits need no model, and the surest clue wins', async () => {
  const { pinIn, pick } = await import('../lib/clue.js');
  assert.equal(pinIn('PIN code 4 1 1 0 0 1.'), '411001');
  assert.equal(pinIn('पिन कोड ४११००१'), '411001');
  assert.equal(pinIn('56 00 34, Bangalore'), '560034');
  assert.equal(pinIn('5 600 34 or 411001'), ''); // two numbers, so ask the model
  assert.equal(pinIn('12 MG Road'), '');
  assert.equal(pick({ pin: '411 001', town: 'Pune', relative: 'Ramesh' }), '411001');
  assert.equal(pick({ pin: '4110', town: 'Pune', relative: 'Ramesh' }), 'Pune');
  assert.equal(pick({ pin: '', town: '-', relative: 'Ramesh' }), 'Ramesh');
  assert.equal(pick(null), '');
});

test('the row reader finds the right rows in a sheet', async () => {
  const { look } = await import('../lib/check.js'), f = join(dir, 'list.csv');
  writeFileSync(f, 'Name,Address,PIN\nSUNITA SHARMA,1 Lake Road Pune,411001\nSUNITA SHARMA,2 Hill Road Mysore,570001\nANITA RAO,3 Park Road Delhi,110001\nSUNITA SHARMA RAO,4 Fort Road Jaipur,302001\n');
  const m = { name: 'Sunita Sharma', page: 2 };
  assert.deepEqual(await look(f, m, { pin: '570001' }), { fit: 'yes', page: 3 });
  assert.equal((await look(f, m, { pin: '110001' })).fit, 'no'); // that is Anita's
  assert.equal((await look(f, m, { words: ['delhi'] })).fit, 'blank');
  assert.equal((await look(f, m, { pin: '302001' })).fit, 'no'); // Sunita Sharma Rao is someone else
});

test('a company is found by the short name in brackets', async () => {
  const { search } = await import('../lib/lists.js');
  const lists = [{ id: 'x', company: 'State Bank of India (SBI)', title: 'Sample list', source: '', names: [{ n: 'MEERA PILLAI', p: 4 }] }, { id: 'y', company: 'Example Mills', title: 'Sample list', source: '', names: [{ n: 'MEERA PILLAI', p: 9 }] }];
  const { results } = await search(lists, 'Pillai Meera', { company: 'SBI' });
  assert.deepEqual(results.map(r => r.page), [4]);
});
