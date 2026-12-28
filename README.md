# Mera Hissa · मेरा हिस्सा

**Find unclaimed shares and dividends by name, and get the claim right the first time.**

When dividends on a share go unclaimed for seven years in a row, the shares move to a government fund, the IEPF. In the four years to March 2026, 55% of the claims processed were rejected. In the last six months of that period it was 25%. ([EAC-PM Working Paper 49/2026](https://eacpm.gov.in/wp-content/uploads/2026/05/Case-study-on-IEPFA.pdf))

Mera Hissa is a phone-first web app. You say or type a family member's name, and it looks through the lists of unclaimed shares and dividends that companies publish. Many people can share a name, so you then type one clue (a postal PIN code, a town, or a father's or husband's name), and the app opens each company's list and tells you which match fits. Nobody has to scroll through hundreds of pages. If you have an old certificate, you can read it out instead, in your own language. Then it checks the names across your papers, lists what is missing, and writes the first letter to the company. It never asks for PAN, Aadhaar or bank numbers.

It also covers other money people miss:

- **A payment that failed.** Banks owe ₹100 a day when they return the money late. The app counts the days and writes the letter.
- **A death in the family.** Five short questions show which insurance and PF money to ask about.
- **Government schemes.** Say a little about yourself in any language, and see which of eight national schemes to check.
- **More places to look.** Official searches for bank accounts, PF, mutual funds, the IEPF, Sahara and PACL, and what each one asks for.

Made for the Sarvam Year-End Hackathon, Save More Money track. Work in progress.

**Try it:** https://mera-hissa-production.up.railway.app

| | | |
|---|---|---|
| ![Start screen](docs/start.jpg) | ![Counting the days a failed payment came back late](docs/late.jpg) | ![Schemes to check, in Hindi](docs/schemes.jpg) |

## What Sarvam does in it

| Product | Job | Code |
|---|---|---|
| Saaras v4 | Turns speech in any language into text, in English letters for names and in digits for numbers | `lib/sarvam.js`, `lib/certificate.js`, `lib/about.js` |
| Document AI | Reads scanned pages in the PDF lists that companies publish | `lib/sarvam.js`, `lib/lists.js`, `tools/read-list.js` |
| Sarvam 105B | Sorts that text into name, company, shares and year, or into the answers the scheme rules need | `lib/certificate.js`, `lib/about.js` |
| Prism | Decides how two names differ: spelling, short form, new surname, or another person. Also drops search results that only look alike | `lib/names.js`, `lib/lists.js` |
| Translate | Puts the advice into 10 Indian languages | `lib/voice.js`, `tools/translate-texts.mjs` |
| Bulbul v4 Flash | Reads the advice aloud, and names back letter by letter | `lib/voice.js` |

Document AI is used to read lists, not when someone searches. We tested it on a made-up scan and three real lists. Most lists were then read free on our own computer, and 113 scanned ones by another model, so most names in the search did not come through Document AI. `tools/read-list.js --paid` uses it for new scanned lists.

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
- One search across every list takes about 0.08 seconds (0.24 at worst in 80 tries), before Prism checks the names that only look alike. The app starts in about 7 seconds and needs about 300 MB of memory.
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

## Are the money rules right?

Ordinary code decides, in `public/money.js`. Sarvam's models never decide what someone is owed.

- Most rules were read on official pages on 28 December 2026: the RBI's directions of 24 December 2026, EPFO, the Finance Ministry, PM-KISAN, PMMVY and others. Two were not: details of the Ayushman card for people over 70, and the scholarship's rules and last date. For those the app sends people to the official site to check.
- The app says "you may qualify", never "you qualify". The office that runs a scheme decides.
- Schemes that people pay into are marked "You pay".
- Hearing people describe themselves: 8 made-up people in 6 languages, read out by Bulbul. In the last three rounds 144 of 144 answers were right. Earlier rounds found mistakes (a six-year-old son counted as a new baby, for one), which were fixed first, so expect a few on real voices. Run it yourself with `npm run test:about`.
- The advice is translated once and kept in `lib/translations.json`. A tool checks that the numbers match and that "people" did not become "women" or "men", which happened at first. People who speak the languages have not checked them yet.

## Run it

You need Node 20.12 or later and a key from [Indus](https://indus.sarvam.ai).

```
git clone <this repo>
cd mera-hissa
cp .env.example .env      # then add your key
npm start                 # http://localhost:3000
```

There is nothing to install, apart from Python for the match check (`pip install pymupdf openpyxl`). `npm test` runs the free checks. `npm run test:voice` speaks made-up certificates and checks that the app hears them.

## Put it online

The phone microphone only works over https, so voice needs a real host. The `Dockerfile` installs what it needs. Give it 1 GB of memory (512 MB is enough without the match check), set `SARVAM_API_KEY` as a secret on the host, set `CLIENT_IP_HEADER` to the header where the host puts the visitor's address (so the limit per visitor works), and build it on a computer that has the lists in `data/`. `.dockerignore` lets in only the app and the packed lists: no keys, notes or original files. `railway.json` has the settings for Railway, where the header is `x-real-ip`.

The lists are not on GitHub, so a host that builds straight from this repository will fail at `COPY data data`. Upload from the computer that has them instead: `railway up`. The live app was built this way on 28 December 2026.

## Which match is yours?

`lib/check.js` downloads the lists behind the matches when someone asks, `lib/find_rows.py` finds every row with that name, and ordinary code compares the clue. It uses no AI. The app answers only "fits", "a different PIN code", "the list doesn't show it" or "we couldn't read it", never what a row says. Only a PIN code can rule a match out, because many lists leave out the town or the father. "A different PIN code" needs the whole list read.

Checked on 28 December 2026 with five common names and 60 real files:

- With the PIN code printed on the match's own page, it found the right row on 45 of 52. On the other seven we looked by hand: six times our test had taken the next person's PIN code, and one page was laid out too oddly to read.
- With a PIN code nobody has, it never said "fits" (37 matches tried). Two of those lists couldn't be read.
- A typical list takes about 2 seconds to read, and up to 20.
- On the live site, two people with common names checked 20 and 28 matches at the same moment. The first answers came in about 5 seconds and the last in 37 and 45. NTPC's list couldn't be read this way.

This needs Python 3 with `pymupdf` and `openpyxl`. Without them the rest of the app still works.

## Privacy

- The clue goes to our server, not to Sarvam or the company, and isn't saved. The lists it opens hold addresses, so they are deleted after 15 minutes.

- The API key stays on the server.
- We don't save names, recordings or what was said, and errors are logged without them.
- What you say and the names you search or compare do go to Sarvam, which may keep them for a time.

## Limits today

- Search covers only the lists we have read, from 674 companies. Some large ones are still missing: Reliance, Infosys and Tata Steel only offer a lookup by account number, and we found no list for L&T or Hindustan Unilever. No match does not mean there is nothing.
- Mutual funds are not in the name search. On 28 December 2026 we went through the industry's list of 42 fund companies and found no downloadable list of names on the pages that loaded; most ask for a PAN or folio number. Nippon India's page takes a name alone, so the app links to it.
- A common name can match many lists. Adding the company narrows it down.
- Some lists are old. ITC's is for 2015-16, TCS's are from 2011 and 2012, and Bajaj's are from 2012 and 2016. That money has probably moved to the IEPF since, and the app says so.
- People share names. A match is a lead to check, not proof.
- The value estimate only covers ITC certificates from 2006 on, using NSE figures typed in on 24 December 2026.
- The translated advice has not been checked by a fluent reader yet.
- This is information, not legal or investment advice. The company and the IEPF Authority decide every claim.
