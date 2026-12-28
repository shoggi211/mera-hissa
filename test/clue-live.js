// Bulbul says made-up clues, then the app has to hear them. Run: npm run test:clue
import { existsSync } from 'node:fs';
if (!process.env.SARVAM_API_KEY && existsSync('.env')) process.loadEnvFile('.env');
const { speak } = await import('../lib/sarvam.js');
const { hearClue } = await import('../lib/clue.js');
const { key } = await import('../lib/lists.js');
const { readClue } = await import('../lib/check.js');
const CASES = [
  ['en-IN', 'simran_en_customer', 'Four one one zero zero one.', '411001'],
  ['en-IN', 'ishita_en_customer', 'The PIN code is five six double zero three four.', '560034'],
  ['hi-IN', 'ritu_hi_customer_warm', 'पिन कोड चार एक एक शून्य शून्य एक।', '411001'],
  ['hi-IN', 'aarti_hi_customer', 'एक एक शून्य शून्य नौ दो', '110092'],
  ['hi-IN', 'ritu_hi_customer_warm', 'पहले हम लोग कानपुर में रहते थे।', 'Kanpur'],
  ['hi-IN', 'aarti_hi_customer', 'उनके पिताजी का नाम महेश था।', 'Mahesh'],
  ['mr-IN', 'ritu_mr_narration', 'आम्ही पुण्यात राहायचो.', 'Pune'],
  ['mr-IN', 'ritu_mr_narration', 'पिन कोड चार दोन दोन शून्य शून्य पाच.', '422005'],
  ['gu-IN', 'pooja_gu_customer', 'અમે સુરતમાં રહેતા હતા.', 'Surat'],
  ['gu-IN', 'pooja_gu_customer', 'પિન કોડ ત્રણ નવ પાંચ શૂન્ય શૂન્ય સાત.', '395007'],
  ['ta-IN', 'shubh_enhi_ads', 'அவர் கணவர் பெயர் முருகன்.', 'Murugan'],
  ['ta-IN', 'shubh_enhi_ads', 'பின் கோடு ஆறு பூஜ்ஜியம் பூஜ்ஜியம் பூஜ்ஜியம் ஒன்று ஏழு.', '600017'],
  ['kn-IN', 'sahana_kn_customer', 'ನಾವು ಮೈಸೂರಿನಲ್ಲಿ ಇದ್ದೆವು.', 'Mysore'],
  ['bn-IN', 'shubh_enhi_ads', 'আমরা কলকাতায় থাকতাম।', 'Kolkata'],
  ['en-IN', 'simran_en_customer', 'I do not remember anything about them.', ''],
];
let right = 0; const line = [...CASES];
await Promise.all([...Array(4)].map(async () => { let c; while (c = line.shift()) { const [lang, voice, text, want] = c; try {
  const r = await hearClue(await speak(text, lang, voice), 'audio/mpeg'), same = v => { const x = readClue(v, ''); return !x ? '' : x.pin ?? x.words.map(w => key({ mysuru: 'mysore', calcutta: 'kolkata' }[w] ?? w)).join(' '); };
  const ok = same(r.clue) === same(want); right += ok; console.log(`${ok ? 'right' : 'WRONG'}  ${lang}  wanted "${want}"  got "${r.clue}"  heard: ${r.heard}`);
} catch (e) { console.log('ERROR', lang, e.message); } } }));
console.log(`\nclues right: ${right}/${CASES.length}`);
