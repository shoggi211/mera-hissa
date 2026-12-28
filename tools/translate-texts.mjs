// Translates the app's fixed advice with Sarvam once, checks it, and keeps it in lib/translations.json.
// Fixed text about money should not change from one visit to the next.
// Run: node tools/translate-texts.mjs   (does what is missing; "--take kind:lang" keeps one that a person has read)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
if (!process.env.SARVAM_API_KEY && existsSync('.env')) process.loadEnvFile('.env');
const { translate } = await import('../lib/sarvam.js');
const { TEXTS } = await import('../lib/voice.js');
const { LANGS } = await import('../public/advice.js');
const FILE = 'lib/translations.json', take = process.argv.slice(2).filter(a => a.includes(':'));
const kept = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const mark = t => createHash('sha256').update(t).digest('hex').slice(0, 12);
const save = () => writeFileSync(FILE, JSON.stringify(Object.fromEntries(Object.keys(TEXTS).filter(k => kept[k]).map(k => [k, kept[k]])), null, 1) + '\n');

// "People" sometimes came back as "women" or "men". Where the English says neither, that is an error.
const WOMAN = /महिला|औरत|स्त्री|स्त्रि|મહિલા|સ્ત્રી|মহিলা|নারী|ਔਰਤ|ਮਹਿਲਾ|ਇਸਤਰੀ|ମହିଳା|(?<!மதிப்)பெண்|మహిళ|స్త్రీ|ಮಹಿಳೆ|ಸ್ತ್ರೀ|സ്ത്രീ|വനിത/;
const MAN = /पुरुष|પુરુષ|পুরুষ|ਮਰਦ|ਪੁਰਸ਼|ପୁରୁଷ|ஆண்|పురుష|ಪುರುಷ|പുരുഷ/;
// Any script's digits, without commas. 5,000 and "5 thousand" count as the same number.
const digits = s => (s.replace(/\p{Nd}/gu, c => { const p = c.codePointAt(0); let z = p; while (p - z < 9 && /\p{Nd}/u.test(String.fromCodePoint(z - 1))) z--; return p - z; })
  .replace(/(\d),(?=\d)/g, '$1').match(/\d+(\.\d+)?/g) || []).map(n => n.replace(/(\d)000$/, '$1')).sort().join(' ');
const faults = (en, out) => [
  ...(digits(en) !== digits(out) ? [`numbers "${digits(en)}" became "${digits(out)}"`] : []),
  ...(/men and women/i.test(en) ? (WOMAN.test(out) && MAN.test(out) ? [] : ['lost "men and women"'])
    : (WOMAN.test(out) || /पुरुष|પુરુષ|পুরুষ|ਮਰਦ|ਪੁਰਸ਼|ପୁରୁଷ|ஆண்கள்|పురుష|ಪುರುಷ|പുരുഷ/.test(out)) && !/mother|daughter|girl|married|marriage/i.test(en) ? ['says woman or man'] : [])];

let turn = 0; // Sarvam allows about one call a second
const slow = async (t, lang) => {
  for (let n = 0; ; n++) {
    const at = Math.max(Date.now(), turn); turn = at + 1050; await new Promise(r => setTimeout(r, at - Date.now()));
    try { return await translate(t, 'en-IN', lang); } catch (e) { if (n > 5) throw e; turn = Math.max(turn, Date.now() + 6000); }
  }
};
const jobs = Object.entries(TEXTS).flatMap(([kind, { say }]) => Object.keys(LANGS).filter(l => l !== 'en-IN' && !(kept[kind]?.of === mark(say) && kept[kind][l])).map(lang => ({ kind, lang, say })));
const look = [];
await Promise.all(Array.from({ length: 5 }, async () => { for (let j; (j = jobs.shift());) try {
  let out = await slow(j.say, j.lang), f = faults(j.say, out);
  if (f.length) { // one sentence at a time leaves less room to invent
    const parts = []; for (const p of j.say.split(/(?<=\.)\s+/)) parts.push(await slow(p, j.lang));
    const o = parts.join(' '), g = faults(j.say, o); if (g.length <= f.length) { out = o; f = g; }
  }
  if (kept[j.kind]?.of !== mark(j.say)) kept[j.kind] = { of: mark(j.say) };
  if (!f.length || take.includes(`${j.kind}:${j.lang}`)) { kept[j.kind][j.lang] = out; save(); } else look.push(`${j.kind}:${j.lang}  ${f.join(', ')}\n   ${out}`);
} catch (e) { look.push(`${j.kind}:${j.lang}  ${e.message}`); } }));
save();
console.log(look.join('\n'));
console.log('kept', Object.values(kept).reduce((n, v) => n + Object.keys(v).length - 1, 0), 'of', Object.keys(TEXTS).length * (Object.keys(LANGS).length - 1), '; to look at', look.length);
