# Reads the tables in a PDF that already has text inside. Costs nothing and sends nothing anywhere.
# python tools/free-pdf.py <in.pdf> <out folder>   needs: pip install pymupdf
# Writes tables.json, and scans.pdf with only the pages it could not read, if there are any.
import html, json, os, sys
import pymupdf

src, out = sys.argv[1:3]
pages, scans = [], []
with pymupdf.open(src) as d:
    for i, p in enumerate(d):
        found = p.find_tables().tables if len(p.get_text().strip()) > 40 else []
        rows = [''.join('<td>%s</td>' % html.escape(c or '', quote=False) for c in r) for t in found for r in t.extract()]
        if rows:
            pages.append({'page_num': i + 1, 'blocks': [{'text': '<table>%s</table>' % ''.join('<tr>%s</tr>' % r for r in rows)}]})
        else:
            scans.append(i)
    if scans:
        with pymupdf.open() as s:
            for i in scans:
                s.insert_pdf(d, from_page=i, to_page=i)
            s.save(os.path.join(out, 'scans.pdf'), garbage=3)
    with open(os.path.join(out, 'tables.json'), 'w', encoding='utf-8') as f:
        json.dump({'total': len(d), 'pages': pages, 'scans': [i + 1 for i in scans]}, f)
