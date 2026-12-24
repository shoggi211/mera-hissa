// Free checks: a stand-in answers instead of Sarvam. Run: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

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

before(async () => {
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
