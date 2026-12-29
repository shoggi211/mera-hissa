<p align="center">
  <a href="https://mera-hissa-production.up.railway.app"><img src="docs/banner.png" alt="Mera Hissa: find the money your family forgot" width="100%"></a>
</p>

<p align="center">
  <a href="https://mera-hissa-production.up.railway.app"><img src="docs/btn-try.png" alt="Try the app" height="52"></a>&nbsp;
  <a href="#watch-it-work"><img src="docs/btn-demo.png" alt="Watch the demo" height="52"></a>&nbsp;
  <a href="docs/CHECKS.md"><img src="docs/btn-checks.png" alt="What we checked" height="52"></a>
</p>

<p align="center"><a href="https://github.com/shoggi211/mera-hissa/actions/workflows/test.yml"><img src="https://github.com/shoggi211/mera-hissa/actions/workflows/test.yml/badge.svg?branch=main" alt="Tests"></a></p>

<img src="public/art/trunk.webp" alt="" width="190" align="right">

**Somewhere in India, your family may own shares nobody remembers.** After seven years without a claim, the money moves to a government fund called the IEPF. Getting it back is hard: **55% of the claims processed in the four years to March 2026 were rejected**, and 25% in the last six months of that period. ([EAC-PM Working Paper 49/2026](https://eacpm.gov.in/wp-content/uploads/2026/05/Case-study-on-IEPFA.pdf))

Mera Hissa (मेरा हिस्सा, "my share") finds the name, works out which match is yours, and gets the claim right before you file it. You can talk to it in your own language, and it talks back. **It never asks for PAN, Aadhaar or bank numbers.**

<p align="center"><img src="docs/lace.svg" alt="" width="100%"></p>

## Watch it work

https://github.com/user-attachments/assets/2c7a664f-b580-4c38-a326-fc2653eb9fcc

<p align="center"><sub>Under two and a half minutes, with sound. The people and lists are made up. Not playing? <a href="https://mera-hissa-production.up.railway.app/demo.mp4">Open it here.</a></sub></p>

<p align="center"><img src="docs/lace.svg" alt="" width="100%"></p>

## What it does

<table>
  <tr>
    <td width="33%"><img src="docs/match.png" alt="One of five matches fits the PIN code"></td>
    <td width="33%"><img src="docs/names.png" alt="Two papers with different surnames"></td>
    <td width="33%"><img src="docs/gaps.png" alt="Five gaps to close, explained in Tamil"></td>
  </tr>
  <tr valign="top">
    <td><b>Finds the right person.</b> Say a name, then one clue, such as an old PIN code. It opens each company's list and tells you which match fits.</td>
    <td><b>Spots what gets claims rejected.</b> It compares the names on your papers and tells you what proof to ask about.</td>
    <td><b>Stays in your language.</b> Speak or pick Tamil once, and the advice is in Tamil on every screen, with a Listen button.</td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/letter.png" alt="The finished letter"></td>
    <td width="33%"><img src="docs/next.png" alt="What happens after the letter, step by step"></td>
    <td width="33%"><img src="docs/schemes.png" alt="Government schemes that may fit"></td>
  </tr>
  <tr valign="top">
    <td><b>Writes the letter.</b> Ready to copy or send on WhatsApp. You fill in the private parts yourself.</td>
    <td><b>Tells you what happens next.</b> Who to send it to, how long to wait, and where to go if nobody answers.</td>
    <td><b>Looks for other money.</b> Late bank refunds, cover after a death in the family, eight government schemes, and help with solar panels and electric scooters.</td>
  </tr>
</table>

<p align="center"><img src="docs/lace.svg" alt="" width="100%"></p>

## Five Sarvam models, one conversation

<p align="center"><img src="docs/flow.png" alt="You speak. Saaras hears it, Sarvam 105B sorts it, Prism compares names, Translate puts it in your language, and Bulbul reads it aloud." width="100%"></p>

| When you | Sarvam | does this | Code |
|---|---|---|---|
| say a name, a PIN code, or something about yourself | **Saaras v4** | writes names in English letters and numbers as digits, so "ekonpannas" is 49 | [`sarvam.js`](lib/sarvam.js) |
| have said it | **Sarvam 105B** | sorts it into the right boxes, in whatever order you said it | [`certificate.js`](lib/certificate.js) [`clue.js`](lib/clue.js) [`about.js`](lib/about.js) |
| have two names that don't match | **Prism** | decides how they differ: spelling, short form, new surname, or another person | [`names.js`](lib/names.js) [`lists.js`](lib/lists.js) |
| want it in your language | **Translate** | puts 32 pieces of advice into 10 Indian languages, each checked so no number changed. Speak in Tamil and the advice stays in Tamil, on every screen | [`voice.js`](lib/voice.js) |
| would rather listen | **Bulbul v4 Flash** | reads the advice aloud in 11 languages, and names back letter by letter | [`voice.js`](lib/voice.js) |
| *(before the app opens)* | **Document AI** | reads scanned company lists | [`read-list.js`](tools/read-list.js) |

**The models listen, sort and speak. Ordinary code decides what anyone is owed.** When Prism is less than 90% sure about two names, the app asks you. Document AI was tried on three real lists; most of the lists in the app were read by our own free reader, and 113 scanned ones by another model.

<details>
<summary><b>See how the parts connect</b></summary>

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

</details>

<p align="center"><img src="docs/lace.svg" alt="" width="100%"></p>

## Does it work?

<p align="center"><img src="docs/numbers.png" alt="47 lakh entries to search by name. 674 companies' lists read. 84 of 84 name pairs right when Prism was sure. 11 languages." width="100%"></p>

<table>
  <tr><td nowrap><b>47,25,861</b></td><td>entries to search, from 674 companies' lists</td></tr>
  <tr><td nowrap><b>32,977 of 32,989</b></td><td>names we spot-checked were on the page the app gives</td></tr>
  <tr><td nowrap><b>84 of 84</b></td><td>name pairs were judged right when Prism was sure enough to decide, out of 100 we made up</td></tr>
  <tr><td nowrap><b>45 of 52</b></td><td>matches were confirmed from the PIN code printed beside them. The other seven were a fault in our test or a badly laid-out page</td></tr>
  <tr><td nowrap><b>15 of 15</b></td><td>spoken clues were understood, in 7 languages. These were computer voices, so expect some misses with real people</td></tr>
</table>

How each number was measured, and what went wrong along the way: [docs/CHECKS.md](docs/CHECKS.md).

<p align="center"><img src="docs/lace.svg" alt="" width="100%"></p>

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

## Good to know

<img src="public/art/magnifier.webp" alt="" width="150" align="right">

- **It searches 674 companies' lists.** If a name isn't there, the app takes you to the official searches, which cover many more, so there's always a next step.
- **One clue helps find the right person.** Many people share a name. An old PIN code, a town or a father's name helps tell them apart, and the company confirms the match.
- **Older lists still help.** Money from those years has probably moved to the IEPF, and the app tells you how to ask for it there.
- **Mutual funds have their own searches.** The app links straight to the official ones.
- This is information, not legal or investment advice. The company and the IEPF Authority decide every claim.

More detail on all of this: [what we checked](docs/CHECKS.md#known-limits).

<p align="center"><img src="docs/lace.svg" alt="" width="100%"></p>

## Licence

[AGPL-3.0](LICENSE). You can use, change and share this code. If you put your own version online, you must share its code too. PyMuPDF, which reads the company lists, has the same licence.

<p align="center"><sub>Made by <a href="https://github.com/shoggi211">@shoggi211</a> and <a href="https://github.com/sha3212">@sha3212</a> for the Sarvam Year-End Hackathon, Save More Money track.</sub></p>
