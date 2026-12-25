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
- Thousands more, read on 25 December by a reader that works out the layout itself, including lists from NTPC, ONGC, HPCL, GAIL, Titan, ACC, Britannia and Petronet LNG. In all: 5,547 lists with 1,28,68,232 entries, from 674 companies. The app keeps each name's newest place per company and kind of list, which leaves 47,25,861 entries and 24,04,711 different names.
- That took about 6,800 downloaded files (9.4 GB). The rest were left out: no names found, names that looked wrong, damaged or password-protected files, employee fund lists, and lists where a shared website did not say which company they belong to.
- 113 of these lists are scans, about 47,000 names. An AI model (not Sarvam's) read the pictures of the pages, and we compared its text with the free text reader in Windows. 257 words were corrected by one letter where the same word was already known from other lists. One very blurry list was read twice, and only the 248 names both readings agreed on were kept. A few one-letter mistakes will remain in the scans.
- Looking at pictures of the pages found faults that counting could not: words chopped off names, doubled letters dropped (POJA for POOJA), and two neighbours read as one row. The first two are fixed and those lists were read again, except one file that could not be fetched again. The three lists where that happened often are left out.
- Random names checked against the page the app gives: 32,977 of 32,989 were on it, from 4,772 PDFs. For 31 long PDFs added later, 248 of 248 were. This does not count names the reader may have missed.
- On the first 33 lists, 1,307 random names searched with the words in reverse order: all 1,307 found.
- One search across every list takes about 0.08 seconds (0.24 at worst in 80 tries; a lone surname such as Shah takes about a second), before Prism checks the names that only look alike. The app starts in about 7 seconds and needs about 600 MB of memory.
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

For hundreds of files at once, `tools/auto_lists.py` finds the name columns by itself and leaves out lists that fail its checks. `tools/pack-lists.py` then packs every list into `data/pack/`: one small file of lists and one compressed file of names, 31 MB in all.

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

## Put it online

The phone microphone only works over https, so voice needs a real host. The `Dockerfile` needs no packages. Give it 1 GB of memory, set `SARVAM_API_KEY` as a secret on the host, set `CLIENT_IP_HEADER` to the header where the host puts the visitor's address (so the limit per visitor works), and build it on a computer that has the lists in `data/`. `.dockerignore` lets in only the app and the packed lists: no keys, notes or original files. We have run the app from exactly those files, but have not built the image yet. `fly.toml` has the settings for Fly.io.

## Privacy

- The API key stays on the server.
- We don't save names, recordings or what was said, and errors are logged without them.
- What you say and the names you search or compare do go to Sarvam, which may keep them for a time.

## Limits today

- Search covers only the lists we have read, from 674 companies. Some large ones are still missing: Reliance, Infosys and Tata Steel only offer a lookup by account number, and we found no list for L&T or Hindustan Unilever. No match does not mean there is nothing.
- A common name can match many lists. Adding the company narrows it down.
- Some lists are old. ITC's is for 2015-16, TCS's are from 2011 and 2012, and Bajaj's are from 2012 and 2016. That money has probably moved to the IEPF since, and the app says so.
- People share names. A match is a lead to check, not proof.
- The value estimate only covers ITC certificates from 2006 on, using NSE figures typed in on 24 December 2026.
- The translated advice has not been checked by a fluent reader yet.
- This is information, not legal or investment advice. The company and the IEPF Authority decide every claim.
