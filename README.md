<p align="center">
  <a href="https://mera-hissa-production.up.railway.app"><img src="docs/banner.png" alt="Mera Hissa: find the money your family forgot" width="100%"></a>
</p>

<p align="center">
  <a href="https://mera-hissa-production.up.railway.app"><b>Try it</b></a> &nbsp;·&nbsp;
  <a href="#demo"><b>Watch the demo</b></a> &nbsp;·&nbsp;
  <a href="docs/CHECKS.md"><b>What we checked</b></a>
</p>

<p align="center"><a href="https://github.com/shoggi211/mera-hissa/actions/workflows/test.yml"><img src="https://github.com/shoggi211/mera-hissa/actions/workflows/test.yml/badge.svg?branch=main" alt="Tests"></a></p>

Many families in India have old shares and dividends they never claimed. After seven years the shares move to a government fund, the IEPF, and getting them back is hard: **55% of the claims processed in the four years to March 2026 were rejected**, and 25% in the last six months of that period. ([EAC-PM Working Paper 49/2026](https://eacpm.gov.in/wp-content/uploads/2026/05/Case-study-on-IEPFA.pdf))

Mera Hissa (मेरा हिस्सा, "my share") finds the name, works out which match is yours, and gets the claim right before you file it. **You can talk to it in your own language and it talks back, using five Sarvam models.** It never asks for PAN, Aadhaar or bank numbers.

### Demo

https://github.com/user-attachments/assets/7a2b5cf3-21fc-4f5c-af49-9520e6bae05c

<p align="center"><sub>Two minutes, with sound. The people and lists are made up. Not playing? <a href="https://mera-hissa-production.up.railway.app/demo.mp4">Open it here.</a></sub></p>

## Five Sarvam models, one conversation

You talk, and it answers. Each model has one job, and anything you'd rather type, you can.

```mermaid
flowchart LR
  you(["You speak"]) --> saaras["Saaras v4<br/>hears it"]
  saaras --> llm["Sarvam 105B<br/>sorts it into fields"]
  llm --> code["Ordinary code<br/>47 lakh entries, all the sums"]
  code <--> prism["Prism<br/>how do two names differ?"]
  code --> translate["Translate<br/>10 Indian languages"]
  translate --> bulbul["Bulbul v4<br/>says it back"]
  bulbul --> back(["You listen"])
  classDef s fill:#f8b62d,stroke:#3a0f2e,color:#3a0f2e
  classDef c fill:#fff9e8,stroke:#3a0f2e,color:#3a0f2e
  classDef p fill:#3a0f2e,stroke:#3a0f2e,color:#fff9e8
  class saaras,llm,prism,translate,bulbul s
  class code c
  class you,back p
```

| When you | Sarvam | does this | Code |
|---|---|---|---|
| say a name, a PIN code, or something about yourself | **Saaras v4** | writes names in English letters and numbers as digits, so "ekonpannas" is 49 | [`sarvam.js`](lib/sarvam.js) |
| have said it | **Sarvam 105B** | sorts it into the right boxes, in whatever order you said it | [`certificate.js`](lib/certificate.js) [`clue.js`](lib/clue.js) [`about.js`](lib/about.js) |
| have two names that don't match | **Prism** | decides how they differ: spelling, short form, new surname, or another person | [`names.js`](lib/names.js) [`lists.js`](lib/lists.js) |
| want it in your language | **Translate** | puts 28 pieces of advice into 10 Indian languages, each checked so no number changed. Speak in Tamil and the advice stays in Tamil, on every screen | [`voice.js`](lib/voice.js) |
| would rather listen | **Bulbul v4 Flash** | reads the advice aloud in 11 languages, and names back letter by letter | [`voice.js`](lib/voice.js) |
| *(before the app opens)* | **Document AI** | reads scanned company lists | [`read-list.js`](tools/read-list.js) |

The models listen, sort and speak. **Ordinary code decides what anyone is owed.** When Prism is less than 90% sure about two names, the app asks you. Document AI was tried on three real lists; most of the lists in the app were read by our own free reader, and 113 scanned ones by another model.

## What it does

<table>
  <tr>
    <td width="25%"><img src="docs/match.png" alt="One of five matches fits the PIN code"></td>
    <td width="25%"><img src="docs/names.png" alt="Two papers with different surnames"></td>
    <td width="25%"><img src="docs/letter.png" alt="The finished letter"></td>
    <td width="25%"><img src="docs/schemes.png" alt="Government schemes that may fit"></td>
  </tr>
  <tr valign="top">
    <td><b>Finds the right person.</b> Say a name, then one clue, such as an old PIN code. It opens each company's list and tells you which match fits.</td>
    <td><b>Spots what gets claims rejected.</b> It compares the names on your papers, explains the problem aloud, and lists what's missing.</td>
    <td><b>Writes the letter.</b> The first letter to the company, ready to copy or send on WhatsApp. You fill in the private parts.</td>
    <td><b>Looks for other money.</b> Late refunds from banks, cover after a death in the family, eight government schemes, and what the government pays towards solar panels and electric scooters.</td>
  </tr>
</table>

## Does it work?

<table>
  <tr><td nowrap><b>47,25,861</b></td><td>entries to search, from 674 companies' lists</td></tr>
  <tr><td nowrap><b>32,977 of 32,989</b></td><td>names we spot-checked were on the page the app gives</td></tr>
  <tr><td nowrap><b>84 of 84</b></td><td>name pairs were judged right when Prism was sure enough to decide, out of 100 we made up</td></tr>
  <tr><td nowrap><b>45 of 52</b></td><td>matches were confirmed from the PIN code printed beside them. The other seven were a fault in our test or a badly laid-out page</td></tr>
  <tr><td nowrap><b>15 of 15</b></td><td>spoken clues were understood, in 7 languages. These were computer voices, so expect some misses with real people</td></tr>
</table>

How each number was measured, and what went wrong along the way: [docs/CHECKS.md](docs/CHECKS.md).

## Run it

You need Node 20.12 or later and a key from [Indus](https://indus.sarvam.ai). The match check also needs Python 3.

```
git clone https://github.com/shoggi211/mera-hissa
cd mera-hissa
cp .env.example .env                 # then add your key
pip install pymupdf openpyxl         # only for "Which one is yours?"
npm start                            # http://localhost:3000
```

The name lists are not in this repository, because they are lists of real people. Without them the search finds nothing, but everything else works. [docs/SETUP.md](docs/SETUP.md) shows how to read lists yourself and how to host the app.

`npm test` runs the free checks. `npm run test:names`, `test:voice`, `test:about` and `test:clue` make small paid calls to Sarvam.

## Privacy

- We don't save names, recordings, clues or what was said. Errors are logged without them.
- No cookies, and nothing is stored on the phone. The app remembers your language only while the page is open.
- What you say, and the names you search or compare, go to Sarvam, which may keep them for a time. A clue you type goes only to our server.
- Company lists hold addresses. The app opens them only when you ask it to check a match, never shows what's in a row, and deletes them after about 15 minutes.
- The letter goes to WhatsApp only if you tap the button, and you choose who gets it.
- The API key stays on the server.

## Limits today

- **No match doesn't mean there's nothing.** Reliance, Infosys and Tata Steel only offer a lookup by account number, and we found no list for L&T or Hindustan Unilever.
- **A match is a lead, not proof.** People share names, and some lists don't print an address to check against.
- **Some lists are old.** ITC's is for 2015-16 and TCS's are from 2011 and 2012. That money has probably moved to the IEPF since, and the app says so.
- **Mutual funds aren't in the search.** On the fund company pages that loaded, we found no list of names to download, so the app links to their own searches.
- **The value estimate covers only ITC**, for certificates from 2006 on.
- **Two subsidies are marked closed from news reports.** We haven't seen the official notices for solar pumps and home biogas, so the app says "reported" and links to the official site.
- **No fluent speaker has checked the translations yet.**
- This is information, not legal or investment advice. The company and the IEPF Authority decide every claim.

## Licence

[AGPL-3.0](LICENSE). You can use, change and share this code. If you put your own version online, you must share its code too. PyMuPDF, which reads the company lists, has the same licence.

<p align="center"><sub>Made by <a href="https://github.com/shoggi211">@shoggi211</a> and <a href="https://github.com/sha3212">@sha3212</a> for the Sarvam Year-End Hackathon, Save More Money track.</sub></p>
