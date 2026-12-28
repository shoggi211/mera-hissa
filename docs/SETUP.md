# Hosting it, and reading more lists

## Put it online

The phone microphone only works over https, so voice needs a real host. The `Dockerfile` installs what it needs. Give it 1 GB of memory (512 MB is enough without the match check), set `SARVAM_API_KEY` as a secret on the host, set `CLIENT_IP_HEADER` to the header where the host puts the visitor's address (so the limit per visitor works), and build it on a computer that has the lists in `data/`. `.dockerignore` lets in only the app and the packed lists: no keys, notes or original files. `railway.json` has the settings for Railway, where the header is `x-real-ip`.

The lists are not on GitHub, so a host that builds straight from this repository will fail at `COPY data data`. Upload from the computer that has them instead: `railway up`. The live app was built this way on 28 December 2026.

## Read more lists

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

Pages with text inside are read on your computer for free. If some pages are scans, the tool says how many and what Document AI would cost, and reads them only if you add `--paid`. PyMuPDF reads the pages, here and in the app's match check (`lib/find_rows.py`). It has its own licence, the AGPL.

For hundreds of files at once, `tools/auto_lists.py` finds the name columns by itself and leaves out lists that fail its checks. `tools/pack-lists.py` then packs every list into `data/pack/`: one small file of lists and one compressed file of names, 31 MB in all.

Only names and page numbers are kept, in `data/`, which git ignores. Addresses, amounts and folio numbers are dropped. Results link to the company's own PDF.
