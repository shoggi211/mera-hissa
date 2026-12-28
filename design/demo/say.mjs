import { writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const [, , P, out] = process.argv; process.loadEnvFile(P + '/.env'); const { speak } = await import(pathToFileURL(P + '/lib/sarvam.js').href);
for (const [f, t, l, v] of [['name', 'सुनीता शर्मा', 'hi-IN', 'aarti_hi_customer'], ['pin', 'पिन कोड तीन शून्य दो शून्य एक पाँच।', 'hi-IN', 'aarti_hi_customer'], ['about', 'मैं पैंतालीस साल की हूँ, मेरी दो एकड़ ज़मीन है और मैं इनकम टैक्स नहीं भरती।', 'hi-IN', 'ritu_hi_customer_warm']]) writeFileSync(`${out}/say-${f}.mp3`, await speak(t, l, v));
