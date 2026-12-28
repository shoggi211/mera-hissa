// Bulbul reads out made-up people describing themselves, then the app has to hear them and fill in the scheme questions. Run: npm run test:about
import { existsSync } from 'node:fs';
if (!process.env.SARVAM_API_KEY && existsSync('.env')) process.loadEnvFile('.env');
const { speak } = await import('../lib/sarvam.js');
const { hearAbout } = await import('../lib/about.js');
const KEYS = ['age', 'tax', 'land', 'baby', 'daughter', 'college'];
// null: they never said it, so any answer except a wrong "yes" is fine.
const CASES = [
  ['en-IN', 'simran_en_customer', 'I am forty five, I farm my own two acres in Bihar, and I do not pay income tax.', ['45', 'no', 'yes', null, null, null]],
  ['hi-IN', 'ritu_hi_customer_warm', 'मैं पैंतालीस साल का हूँ, बिहार में मेरी दो एकड़ ज़मीन है और मैं इनकम टैक्स नहीं भरता।', ['45', 'no', 'yes', null, null, null]],
  ['hi-IN', 'aarti_hi_customer', 'मेरी उम्र अट्ठाईस साल है, मैं प्रेग्नेंट हूँ और मेरी एक चार साल की बेटी है।', ['28', null, null, 'yes', 'yes', null]],
  ['kn-IN', 'sahana_kn_customer', 'ನನಗೆ ಎಪ್ಪತ್ತೆರಡು ವರ್ಷ. ನಾನು ಆದಾಯ ತೆರಿಗೆ ಕಟ್ಟುವುದಿಲ್ಲ.', ['72', 'no', null, null, null, null]],
  ['ta-IN', 'shubh_enhi_ads', 'எனக்கு பத்தொன்பது வயது. நான் கல்லூரியில் படிக்கிறேன். வருமான வரி கட்டுவதில்லை.', ['19', 'no', null, null, null, 'yes']],
  ['bn-IN', 'shubh_enhi_ads', 'আমার বয়স ছত্রিশ বছর। আমি অন্যের জমিতে কাজ করি। আয়কর দিই না।', ['36', 'no', 'no', null, null, null]],
  ['mr-IN', 'shubh_enhi_ads', 'माझं वय पंचावन्न आहे. माझा मुलगा कॉलेजमध्ये शिकतो. मी आयकर भरत नाही.', ['55', 'no', null, null, null, 'yes']],
  ['en-IN', 'ishita_en_customer', 'I am thirty, I work in an office in Pune and I pay income tax. My son is six.', ['30', 'yes', null, null, null, null]],
  // "One less than fifty": spelt in English letters, these came back as 51 and 59.
  ['mr-IN', 'ritu_mr_narration', 'माझं वय एकोणपन्नास आहे.', ['49', null, null, null, null, null]],
  ['gu-IN', 'pooja_gu_customer', 'મારી ઉંમર ઓગણપચાસ વર્ષ છે.', ['49', null, null, null, null, null]],
];
const ROUNDS = Number(process.argv[2]) || 1;
let right = 0, all = 0;
await Promise.all(CASES.map(async ([lang, voice, text, want]) => {
  let sound; for (let n = 0; n < ROUNDS; n++) { try {
    sound ??= await speak(text, lang, voice);
    const r = await hearAbout(sound, 'audio/mpeg'), got = KEYS.map(k => r.fields?.[k] ?? '');
    const ok = want.map((w, i) => (w === null ? got[i] !== 'yes' : got[i] === w));
    right += ok.filter(Boolean).length;
    console.log(`${lang} heard: ${r.heard}\n   got  ${JSON.stringify(got)}  ${ok.every(Boolean) ? 'all right' : 'want ' + JSON.stringify(want)}`);
  } catch (e) { console.log(lang, 'ERROR', e.message); }
  all += KEYS.length; }
}));
console.log(`\nanswers right: ${right}/${all}`);
