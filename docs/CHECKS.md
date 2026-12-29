# What we checked, and how

The short version is in the [README](../README.md). This page has the details, including what went wrong.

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
- Thousands more, read on 25 December by a reader that works out the layout itself, including lists from NTPC, ONGC, HPCL, GAIL, Titan, ACC, Britannia and Petronet LNG. By then: 5,547 lists with 1,28,68,232 entries, from 674 companies. The app keeps each name's newest place per company and kind of list, which leaves 47,25,861 entries and 24,04,711 different names.
- 41 more on 29 December, from State Bank of India and two banks that are now part of it, Bikaner and Jaipur and Mysore: 9,70,463 rows. The 16 SBI lists number their rows, and we read every number. SBI printed 11,669 names only as "XX", so those are left out. That makes 5,588 lists with 1,37,34,966 entries, from 677 companies, and the app now holds 50,99,200 entries and 26,42,323 different names.
- We compared 1,03,124 random rows of those lists, letter by letter, with the PDFs. 17 differed, each by a full stop at the end. The first reading had failed this test: where a name was too long for its box, a piece of the address stuck to it, and "Nil Ratan" lost its "Nil". Both are fixed and all 41 lists were read again. Of 300 random names searched in reverse order, all 300 were found.
- That took about 6,800 downloaded files (9.4 GB). The rest were left out: no names found, names that looked wrong, damaged or password-protected files, employee fund lists, and lists where a shared website did not say which company they belong to.
- 113 of these lists are scans, about 47,000 names. An AI model (not Sarvam's) read the pictures of the pages, and we compared its text with the free text reader in Windows. 257 words were corrected by one letter where the same word was already known from other lists. One very blurry list was read twice, and only the 248 names both readings agreed on were kept. A few one-letter mistakes will remain in the scans.
- Looking at pictures of the pages found faults that counting could not: words chopped off names, doubled letters dropped (POJA for POOJA), and two neighbours read as one row. The first two are fixed and those lists were read again, except one file that could not be fetched again. The three lists where that happened often are left out.
- Random names checked against the page the app gives: 32,977 of 32,989 were on it, from 4,772 PDFs. For 31 long PDFs added later, 248 of 248 were. This does not count names the reader may have missed.
- On the first 33 lists, 1,307 random names searched with the words in reverse order: all 1,307 found.
- One search across every list takes about 0.08 seconds (0.24 at worst in 80 tries), before Prism checks the names that only look alike. The app starts in about 7 seconds and needs about 300 MB of memory.
- TCS published the same dividend in 2011 and again in 2012. Of 21,347 accounts on the first list, 19,300 were still there a year later. The app uses this to say when a name stayed on the list and when it dropped off.

## Which match is yours?

`lib/check.js` downloads the lists behind the matches when someone asks, `lib/find_rows.py` finds every row with that name, and ordinary code compares the clue. It uses no AI. The app answers only "fits", "a different PIN code", "the list doesn't show it" or "we couldn't read it", never what a row says. Only a PIN code can rule a match out, because many lists leave out the town or the father. "A different PIN code" needs the whole list read.

Checked on 28 December 2026 with five common names and 60 real files:

- With the PIN code printed on the match's own page, it found the right row on 45 of 52. On the other seven we looked by hand: six times our test had taken the next person's PIN code, and one page was laid out too oddly to read.
- With a PIN code nobody has, it never said "fits" (37 matches tried). Two of those lists couldn't be read.
- A typical list takes about 2 seconds to read, and up to 20.
- SBI's lists are up to 42 MB and its site is slow, so the first check of one took about 35 seconds. Several at once can take a minute or two. With the right PIN code all 8 rows we tried came back "fits", and with a wrong one both we tried came back "a different PIN code".
- On the live site, two people with common names checked 20 and 28 matches at the same moment. The first answers came in about 5 seconds and the last in 37 and 45. NTPC's list couldn't be read this way.

The clue can be spoken. `test/clue-live.js` has Bulbul say 15 made-up clues in 7 languages, and all 15 came back right on 28 December 2026. Those are computer voices, so expect some misses with real people.

This needs Python 3 with `pymupdf` and `openpyxl`. Without them the rest of the app still works.

## Are the money rules right?

Ordinary code decides, in `public/money.js`. Sarvam's models never decide what someone is owed.

- Most rules were read on official pages on 28 December 2026: the RBI's directions of 24 December 2026, EPFO, the Finance Ministry, PM-KISAN, PMMVY and others. Two were not: details of the Ayushman card for people over 70, and the scholarship's rules and last date. For those the app sends people to the official site to check.
- The app says "you may qualify", never "you qualify". The office that runs a scheme decides.
- Schemes that people pay into are marked "You pay".
- Hearing people describe themselves: 8 made-up people in 6 languages, read out by Bulbul. In the last three rounds 144 of 144 answers were right. Earlier rounds found mistakes (a six-year-old son counted as a new baby, for one), which were fixed first, so expect a few on real voices. Run it yourself with `npm run test:about`.
- The advice is translated once and kept in `lib/translations.json`. A tool checks that the numbers match and that "people" did not become "women" or "men", which happened at first. We then found and fixed eight sentences by hand. Among them: in Hindi, Tamil and Marathi the money for a second child who is a girl was described wrongly, and two Hindi sentences had bad grammar. People who speak the languages have not checked them yet.
- The advice follows the language someone speaks. We tried 12 sentences read out by Bulbul in 7 languages, and Saaras named the right language for all 10 full sentences. The other two were a name alone, which changes nothing on purpose. These were computer voices.

### Solar panels and electric vehicles

Checked on 29 December 2026.

- **Electric vehicles:** the PM E-DRIVE portal says the scheme runs to 31 March 2028 for every group except large (L5) three-wheelers, which closed on 26 December 2025. The caps of ₹5,000 and ₹12,500 come from news reports and guides. Some guides still say scooters lost the subsidy in July 2026, before the scheme was extended in August.
- **Solar at home:** the amounts come from the Delhi government's solar page and other state pages. Guides give 31 March 2027 as the end date, and we found no extension.
- **Solar pumps:** guides and news say new applications stopped in March 2026, and approved ones must finish by 31 March 2027. We haven't seen the notice itself.
- **Home biogas:** the programme's own page covers 2021-22 to 2025-26. A guide says it was extended once, to 30 September 2026.

## What happens after the letter?

Added on 29 December 2026, from these sources:

- SEBI's own SCORES FAQ: a company has 21 days to answer, a complaint must come within one year, registering needs a PAN, and money already moved to the IEPF is not handled there.
- Rule 7 of the IEPF Rules, 2016: the company has 30 days to send its report. We read the rule on a website that republishes it, not in the official gazette. The 60 days for the fund to decide comes from the same rule.
- The claim steps come from Wipro's published procedure, and the current claim form shows the entitlement letter as a yes or no question. We tell people to ask for one.
- We found no rule that fixes how soon a company must answer the first letter. The app says that 30 days is our suggestion.
- The seven big companies in the app link to pages we opened ourselves that day.

## Known limits

- No fluent speaker has checked the translations yet.
- The value estimate covers only ITC, for certificates from 2006 on.
- ITC's list is for 2015-16 and TCS's are from 2011 and 2012.
- Two subsidies are marked closed from news reports. We haven't seen the official notices for solar pumps and home biogas, so the app says "reported" and links to the official sites.
- On the fund company pages that loaded, we found no list of names to download.
