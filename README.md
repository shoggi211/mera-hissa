# Mera Hissa · मेरा हिस्सा

**Find the gaps in an unclaimed-share claim before the company does.**

When dividends on a share go unclaimed for seven years in a row, the shares move to a government fund, the IEPF. In the four years to March 2026, 55% of the claims processed were rejected. In the last six months of that period it was 25%. ([EAC-PM Working Paper 49/2026](https://eacpm.gov.in/wp-content/uploads/2026/05/Case-study-on-IEPFA.pdf))

Mera Hissa is a phone-first web app. You say or type a family member's name, and it looks through the lists of unclaimed shares that companies publish. If you have an old certificate, you can read it out instead, in your own language. Then it checks the names across your papers, lists what is missing, and writes the first letter to the company. It never asks for PAN, Aadhaar or bank numbers.

Made for the Sarvam Year-End Hackathon, Save More Money track. Work in progress.

## What Sarvam does in it

| Product | Job | Code |
|---|---|---|
| Saaras v4 | Turns speech in any language into text, in English letters | `lib/sarvam.js`, `lib/certificate.js` |
| Document AI | Reads scanned pages in the PDF lists that companies publish | `lib/sarvam.js`, `lib/lists.js`, `tools/read-list.js` |
| Sarvam 105B | Sorts that text into name, company, shares and year | `lib/certificate.js` |
| Prism | Decides how two names differ: spelling, short form, new surname, or another person. Also drops search results that only look alike | `lib/names.js`, `lib/lists.js` |
| Translate | Puts the advice into 10 Indian languages | `lib/voice.js` |
| Bulbul v4 Flash | Reads the advice aloud, and names back letter by letter | `lib/voice.js` |

Ordinary code decides **whether** two names differ, and does every sum. Prism only decides **how** they differ. When it is less than 90% sure, the app asks the person instead of guessing.

## Does the name check work?

On 100 made-up pairs of Indian names (`test/pairs.json`), run on 24 December 2026:

| | |
|---|---|
| Right overall | 96 of 100 |
| Sure enough to decide by itself | 84 of 100 |
| Right when it was sure | 84 of 84 |

We wrote the pairs ourselves, so treat this as a first check, not proof. Run it yourself with `npm run test:names`. It makes about 100 small Prism calls.

## Does the name search work?

Checked on 24 December 2026:

- A made-up list, drawn as a crooked scan: Document AI read 56 of 56 names correctly.
- Three real lists from Exide Industries and POWERGRID, 22 pages: 1,768 names, the same count as the lists' own numbering.
- These three have text inside, so a free reader on our own computer can do them too. It gave the same name as Document AI on 1,767 of 1,768 rows.
- 135 names from those lists, searched with the words in reverse order: all 135 found.

The names are not in this repository. Read a list yourself with:

```
pip install pymupdf
node tools/read-list.js <id> <https address of the PDF> "<Company>" "<what the list is>"
```

Pages with text inside are read on your computer for free. If some pages are scans, the tool says how many and what Document AI would cost, and reads them only if you add `--paid`. PyMuPDF is used only by this tool, not by the app, and has its own licence (AGPL).

Only names and page numbers are kept, in `data/`, which git ignores. Addresses, amounts and folio numbers are dropped. Results link to the company's own PDF.

## Run it

You need Node 20.12 or later and a key from [Indus](https://indus.sarvam.ai).

```
git clone <this repo>
cd mera-hissa
cp .env.example .env      # then add your key
npm start                 # http://localhost:3000
```

There is nothing to install. `npm test` runs the free checks. `npm run test:voice` speaks made-up certificates and checks that the app hears them.

## Privacy

- The API key stays on the server.
- We don't save names, recordings or what was said, and errors are logged without them.
- What you say and the names you search or compare do go to Sarvam, which may keep them for a time.

## Limits today

- Search covers only the lists we have read. No match does not mean there is nothing.
- People share names. A match is a lead to check, not proof.
- The value estimate only covers ITC certificates from 2006 on, using NSE figures typed in on 24 December 2026.
- The translated advice has not been checked by a fluent reader yet.
- This is information, not legal or investment advice. The company and the IEPF Authority decide every claim.
