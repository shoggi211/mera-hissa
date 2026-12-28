# How the demo video is made

Every person, list and address in it is made up. `lists.py` draws the lists, and `data.mjs` puts them into a copy of the real name file, after taking out the real entries that look like the made-up name. The app itself is the real one: it hears the Hindi, opens the made-up PDFs and picks the match. The voices are Bulbul's.

Order: `lists.py`, `data.mjs`, `say.mjs`, `narrate.mjs`, then `record.py` and `join.py`, with the app on port 3100 (`LISTS_DIR` set to the demo data) and this folder served on port 4100. `pics.py` makes the README pictures.
