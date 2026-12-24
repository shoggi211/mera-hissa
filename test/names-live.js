// Scores the name check on 100 made-up pairs with real Sarvam calls. Run: npm run test:names
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
if (!process.env.SARVAM_API_KEY && existsSync('.env')) process.loadEnvFile('.env');
const { compare } = await import('../lib/names.js');
const { about, ...sets } = JSON.parse(readFileSync(new URL('./pairs.json', import.meta.url)));
const jobs = Object.entries(sets).flatMap(([want, list]) => list.map(([a, b]) => ({ want, a, b })));
const out = []; let next = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (next < jobs.length) { const j = jobs[next++]; try { out.push({ ...j, ...(await compare(j.a, j.b)) }); } catch (e) { out.push({ ...j, error: e.message }); } }
}));
const pct = (n, d) => `${n}/${d} (${d ? Math.round(n / d * 100) : 0}%)`;
const ok = out.filter(r => !r.error), sure = ok.filter(r => r.sure), right = r => r.kind === r.want;
console.log('failed calls   ', out.length - ok.length, out.find(r => r.error)?.error ?? '');
console.log('right overall  ', pct(ok.filter(right).length, ok.length));
console.log('sure of itself ', pct(sure.length, ok.length));
console.log('right when sure', pct(sure.filter(right).length, sure.length));
for (const k of Object.keys(sets)) { const s = ok.filter(r => r.want === k); console.log(' ', k.padEnd(9), 'right', pct(s.filter(right).length, s.length), ' sure', s.filter(r => r.sure).length); }
console.log('input tokens   ', ok.reduce((t, r) => t + (r.tokens || 0), 0));
console.log('\nwrong or unsure:');
for (const r of ok.filter(r => !right(r) || !r.sure)) console.log(right(r) ? '  ok ' : '  BAD', `${r.a} / ${r.b}`.padEnd(48), `want ${r.want}, got ${r.kind} ${r.p.toFixed(2)}`);
mkdirSync('test/results', { recursive: true }); writeFileSync('test/results/names.json', JSON.stringify(out, null, 1));
