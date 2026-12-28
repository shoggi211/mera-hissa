import { writeFileSync, existsSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const [, , P, out] = process.argv; process.loadEnvFile(P + '/.env'); const { speak } = await import(pathToFileURL(P + '/lib/sarvam.js').href);
const N = { n1: 'Many families have old shares and dividends they never claimed. And of the claims processed in the last four years, more than half were rejected. Mera Hissa helps with both.',
  n2: 'Just say the name, in any language.', n3: 'It looks through about forty seven lakh entries, from more than six hundred and seventy companies.',
  n4: 'But many people share a name. So say one thing about them, like an old PIN code.', n5: 'The app opens every company\'s list, and finds the right row. Nobody has to scroll through hundreds of pages.',
  n6: 'Next, it gets the claim right. Fifty ITC shares from 2007 could be worth about forty five thousand rupees today.', n7: 'Here, the papers show two different surnames. The app spots it, and explains what to do, in your language.',
  n8: 'Then it writes the letter to the company, ready to send on WhatsApp.', n9: 'It finds other money too. Say a little about yourself, and see which government schemes may fit.',
  n9b: 'It fills in the answers from what you said, and shows what to check.',
  n10: 'Mera Hissa. No PAN, no Aadhaar, no bank numbers. Built with Sarvam.' };
await Promise.all(Object.entries(N).map(async ([k, t], i) => { if (existsSync(`${out}/${k}.mp3`)) return; await new Promise(r => setTimeout(r, i * 500)); writeFileSync(`${out}/${k}.mp3`, await speak(t, 'en-IN', 'ishita_en_customer', 1.05)); }));
