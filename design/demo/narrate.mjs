import { writeFileSync, existsSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const [, , P, out] = process.argv; process.loadEnvFile(P + '/.env'); const { speak } = await import(pathToFileURL(P + '/lib/sarvam.js').href);
const N = { n1: 'Many families have old shares and dividends they never claimed. And of the claims processed in the last four years, more than half were rejected. Mera Hissa helps with both.',
  n2: 'Say the name in your own language. Sarvam\'s Saaras hears it, and Sarvam 105 B picks out the name.', n3: 'It looks through about forty seven lakh entries, from more than six hundred and seventy companies.',
  n4: 'But many people share a name. So say one thing about them, like an old PIN code.', n5: 'The app opens every company\'s list, and finds the right row. Nobody has to scroll through hundreds of pages.',
  n6: 'Next, it gets the claim right. Fifty ITC shares from 2007 could be worth about forty five thousand rupees today.', n7: 'Here, the papers show two different surnames. Sarvam Prism works out how they differ. Translate puts the advice in your language, and Bulbul reads it out.',
  n8: 'Then it writes the letter to the company, ready to send on WhatsApp.', n9: 'It finds other money too. Say a little about yourself, and see which government schemes may fit.',
  n9b: 'Saaras and 105 B turn that into answers. You check them.',
  n11: 'There is money for solar panels and electric scooters too. Pick a language, and Bulbul reads it to you.',
  n10: 'Mera Hissa. Five Sarvam models, from hearing you to answering you. And no PAN, no Aadhaar, no bank numbers.' };
await Promise.all(Object.entries(N).map(async ([k, t], i) => { if (existsSync(`${out}/${k}.mp3`)) return; await new Promise(r => setTimeout(r, i * 500)); writeFileSync(`${out}/${k}.mp3`, await speak(t, 'en-IN', 'ishita_en_customer', 1.05)); }));
