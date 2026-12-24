// Advice in the person's own language, and names read back letter by letter.
import { speak, translate } from './sarvam.js';
import { ADVICE, LANGS } from '../public/advice.js';

const VOICE = { 'en-IN': 'simran_en_customer', 'hi-IN': 'ritu_hi_customer_warm', 'kn-IN': 'sahana_kn_customer' };
const FALLBACK = 'shubh_enhi_ads'; // Sarvam's default voice, for languages without a chosen one

// Advice never holds a name, so it is safe to keep. Failed calls are not kept.
const kept = new Map();
const once = (key, make) => {
  if (!kept.has(key)) kept.set(key, make().catch(e => { kept.delete(key); throw e; }));
  return kept.get(key);
};

export const known = (kind, lang) => Object.hasOwn(ADVICE, kind) && Object.hasOwn(LANGS, lang);
export const adviceText = (kind, lang) =>
  lang === 'en-IN' ? Promise.resolve(ADVICE[kind].say) : once(`t:${kind}:${lang}`, () => translate(ADVICE[kind].say, 'en-IN', lang));
export const adviceAudio = (kind, lang) =>
  once(`a:${kind}:${lang}`, async () => speak(await adviceText(kind, lang), lang, VOICE[lang] || FALLBACK));

/** "Sunita Sharma" is read as the word, then S, U, N, I, T, A. Never kept, because it is a name. */
export const spellOut = name => name.split(/\s+/).filter(Boolean).map(w => `${w}. ${[...w.toUpperCase()].join(', ')}.`).join(' ');
export const nameAudio = name => speak(spellOut(name), 'en-IN', VOICE['en-IN'], 0.85);
