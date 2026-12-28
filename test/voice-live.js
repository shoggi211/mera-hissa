// Bulbul reads a made-up certificate aloud, then the app has to hear it and fill in the four lines. Run: npm run test:voice
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
if (!process.env.SARVAM_API_KEY && existsSync('.env')) process.loadEnvFile('.env');
const { speak } = await import('../lib/sarvam.js');
const { hearCertificate } = await import('../lib/certificate.js');
const { plain } = await import('../public/names.js');
const CASES = [
  ['en-IN', 'simran_en_customer', 'Sunita Sharma, ITC, fifty shares, two thousand seven.', ['Sunita Sharma', 'ITC', '50', '2007']],
  ['en-IN', 'ishita_en_customer', 'The name is Ramaswamy Venkataraman. The company is Tata Steel. One hundred and twenty shares. The year is nineteen ninety four.', ['Ramaswamy Venkataraman', 'Tata Steel', '120', '1994']],
  ['hi-IN', 'ritu_hi_customer_warm', 'नाम सुनीता शर्मा है, कंपनी आईटीसी, पचास शेयर, साल दो हज़ार सात।', ['Sunita Sharma', 'ITC', '50', '2007']],
  ['hi-IN', 'aarti_hi_customer', 'सर्टिफिकेट पर मोहन लाल खन्ना लिखा है, रिलायंस इंडस्ट्रीज़ के पच्चीस शेयर, उन्नीस सौ नब्बे।', ['Mohan Lal Khanna', 'Reliance Industries', '25', '1990']],
  ['kn-IN', 'sahana_kn_customer', 'ಹೆಸರು ಲಕ್ಷ್ಮಿ ಹೆಗ್ಡೆ, ಕಂಪನಿ ಇನ್ಫೋಸಿಸ್, ನೂರು ಷೇರುಗಳು, ಎರಡು ಸಾವಿರದ ಹತ್ತು.', ['Lakshmi Hegde', 'Infosys', '100', '2010']],
  ['en-IN', 'simran_en_customer', 'Asha Pillai, Wipro.', ['Asha Pillai', 'Wipro', '', '']],
  ['mr-IN', 'ritu_mr_narration', 'नाव सुनीता शर्मा, कंपनी टाटा स्टील, पंचावन्न शेअर, एकोणीसशे एकोणनव्वद.', ['Sunita Sharma', 'Tata Steel', '55', '1989']],
  ['gu-IN', 'pooja_gu_customer', 'નામ સુનીતા શર્મા, કંપની ટાટા સ્ટીલ, ઓગણપચાસ શેર, ઓગણીસસો પંચાણું.', ['Sunita Sharma', 'Tata Steel', '49', '1995']],
];
mkdirSync('test/results', { recursive: true });
let right = 0, all = 0;
await Promise.all(CASES.map(async ([lang, voice, text, want], i) => {
  try {
    const audio = await speak(text, lang, voice); writeFileSync(`test/results/cert${i}.mp3`, audio);
    const t = Date.now(), r = await hearCertificate(audio, 'audio/mpeg');
    const got = ['name', 'company', 'shares', 'year'].map(k => r.fields?.[k] ?? '');
    const ok = want.map((w, k) => (k === 1 ? plain(got[k]).startsWith(plain(w)) : plain(got[k]) === plain(w)));
    right += ok.filter(Boolean).length; all += 4;
    console.log(`${lang} ${Date.now() - t}ms  heard: ${r.heard}\n   got  ${JSON.stringify(got)}\n   ${ok.every(Boolean) ? 'all right' : 'want ' + JSON.stringify(want)}`);
  } catch (e) { console.log(lang, 'ERROR', e.message); all += 4; }
}));
console.log(`\nlines filled correctly: ${right}/${all}`);
