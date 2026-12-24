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

Checked on 24 and 25 December 2026:

- A made-up list, drawn as a crooked scan: Document AI read 56 of 56 names correctly.
- Three real lists from Exide Industries and POWERGRID, 22 pages: 1,768 names, the same count as the lists' own numbering.
- These three have text inside, so a free reader on our own computer can do them too. It gave the same name as Document AI on 1,767 of 1,768 rows.
- 30 more lists, read for free on our own computer. With the first three, that is 173,485 names from 30 companies, counting each name once per list.
- 13 of the 30 number their rows. In 12 of them we read every number. ITC's saved copy has 49 gaps in 34,001.
- 1,043 more lists, read on 25 December by a reader that works out the layout itself. In all: 1,076 lists with 16,98,006 entries, from 573 companies. The app keeps each name's newest place per company and kind of list, which leaves 15,83,136 entries and about 10.4 lakh different names.
- That took 1,297 downloaded files. The rest were left out: no names found, names that looked wrong, scans or damaged files. 25 more were left out because the website serves several companies and the list did not say whose it was.
- Looking at pictures of the pages showed that the reader chopped words off names in a few lists without drawn lines. It now checks for a word right beside each name. We read the lists of that kind again; one first-batch file could not be fetched again and keeps its old reading.
- 3,691 random names from 464 of those PDFs, checked against the page the app gives: 3,690 were on it. For the second batch it was 3,347 of 3,347, from 481 PDFs. This does not count names the reader may have missed.
- On the first 33 lists, 1,307 random names searched with the words in reverse order: all 1,307 found.
- One search across every list takes about 0.35 seconds (1.3 at worst in 60 tries), before Prism checks the names that only look alike. The app needs about 600 MB of memory.
- TCS published the same dividend in 2011 and again in 2012. Of 21,347 accounts on the first list, 19,300 were still there a year later. The app uses this to say when a name stayed on the list and when it dropped off.

The names are not in this repository. Read a list yourself with:

```
pip install pymupdf
node tools/read-list.js <id> <https address of the PDF> "<Company>" "<what the list is>"
```

The longer lists have their own reader. `tools/big-lists.json` has the address of each file and where its columns sit. Download the files into one folder, named as in that file, and run:

```
pip install pymupdf openpyxl
python tools/read-big-lists.py <folder>
```

Pages with text inside are read on your computer for free. If some pages are scans, the tool says how many and what Document AI would cost, and reads them only if you add `--paid`. PyMuPDF is used only by these tools, not by the app, and has its own licence (AGPL).

For hundreds of files at once, `tools/auto_lists.py` finds the name columns by itself and leaves out lists that fail its checks. `tools/pack-lists.py` then packs every list into `data/pack/`: one small file of lists and one compressed file of names, 11 MB in all.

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

- Search covers only the lists we have read, from 573 companies. Many large ones, such as Reliance, L&T and Hindustan Unilever, are still missing. No match does not mean there is nothing.
- Some lists are old. ITC's is for 2015-16, TCS's are from 2011 and 2012, and Bajaj's are from 2012 and 2016. That money has probably moved to the IEPF since, and the app says so.
- People share names. A match is a lead to check, not proof.
- The value estimate only covers ITC certificates from 2006 on, using NSE figures typed in on 24 December 2026.
- The translated advice has not been checked by a fluent reader yet.
- This is information, not legal or investment advice. The company and the IEPF Authority decide every claim.
