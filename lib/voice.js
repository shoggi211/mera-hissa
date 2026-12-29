// Advice in the person's own language, and names read back letter by letter.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { speak, translate } from './sarvam.js';
import { ADVICE as GAPS, TODO, AFTER, LANGS } from '../public/advice.js';
import { FAMILY, SCHEMES, SOLAR } from '../public/money.js';

// Everything the app can translate and read aloud. A scheme is "s.kisan", money after a death is "f.edli", solar and electric is "g.roof", a paper that is missing is "p.cert", a step after the letter is "n.wait".
const under = (letter, set) => Object.fromEntries(Object.entries(set).map(([k, v]) => [`${letter}.${k}`, v]));
const ADVICE = { ...GAPS, ...under('p', TODO), ...under('n', AFTER), ...under('s', SCHEMES), ...under('f', FAMILY), ...under('g', SOLAR) };
export { ADVICE as TEXTS };

// Sarvam's translations, made and checked by tools/translate-texts.mjs. One is used only while its English is unchanged.
let READY = {};
try { READY = JSON.parse(readFileSync(new URL('./translations.json', import.meta.url), 'utf8')); } catch {}
const ready = (kind, lang) => READY[kind]?.[lang] && READY[kind].of === createHash('sha256').update(ADVICE[kind].say).digest('hex').slice(0, 12) ? READY[kind][lang] : null;

// A voice made for each language.
const VOICE = {
  'en-IN': 'simran_en_customer', 'hi-IN': 'ritu_hi_customer_warm', 'kn-IN': 'sahana_kn_customer', 'ta-IN': 'thenmozhi_ta_customer', 'te-IN': 'bindu_te_customer', 'ml-IN': 'sreejith_ml_customer',
  'mr-IN': 'ritu_mr_narration', 'gu-IN': 'pooja_gu_customer', 'bn-IN': 'roopa_bn_conversational', 'pa-IN': 'anand_pa_customer', 'od-IN': 'snigdha_or_customer',
};

// Advice never holds a name, so it is safe to keep. Failed calls are not kept.
const kept = new Map();
const once = (key, make) => {
  if (!kept.has(key)) kept.set(key, make().catch(e => { kept.delete(key); throw e; }));
  return kept.get(key);
};

export const known = (kind, lang) => Object.hasOwn(ADVICE, kind) && Object.hasOwn(LANGS, lang);
export const adviceText = (kind, lang) =>
  lang === 'en-IN' ? Promise.resolve(ADVICE[kind].say) : ready(kind, lang) ? Promise.resolve(ready(kind, lang)) : once(`t:${kind}:${lang}`, () => translate(ADVICE[kind].say, 'en-IN', lang));
export const adviceAudio = (kind, lang) =>
  once(`a:${kind}:${lang}`, async () => speak(await adviceText(kind, lang), lang, VOICE[lang]));

/** "Sunita Sharma" is read as the word, then S, U, N, I, T, A. Never kept, because it is a name. */
export const spellOut = name => name.split(/\s+/).filter(Boolean).map(w => `${w}. ${[...w.toUpperCase()].join(', ')}.`).join(' ');
export const nameAudio = name => speak(spellOut(name), 'en-IN', VOICE['en-IN'], 0.85);
