"""Finds every row of a published list that carries one name. Used by lib/check.js, which only ever says yes or no about what is in them.

python -I find_rows.py FILE PAGE   (the name on stdin; PAGE is read first)   prints one line per row, [page or row number, "the row's words", is that the whole name],
as soon as it is found, then {"done": true} if the whole list was read.
The file comes from a company's website, so it is read in its own process, with a time limit."""
import bisect, collections, csv, io, json, os, re, sys, time, zipfile

LIMIT, MOST = 20, 60  # seconds, rows
TITLES = set('MR MRS MS MISS SHRI SRI SMT KUM KUMARI DR LATE'.split())
plain = lambda t: re.sub(r'[^A-Z0-9]+', ' ', t.upper()).strip()
START, FIRST = time.time(), int(sys.argv[2]) if len(sys.argv) > 2 else 0
late = lambda: time.time() - START > LIMIT


def groups(xs, gap):
    out = []
    for x in sorted(xs):
        if out and x - out[-1][-1] <= gap: out[-1].append(x)
        else: out.append([x])
    return out


def page_words(p, raw):
    import pymupdf
    m = p.rotation_matrix
    out = []
    for w in raw:
        r = pymupdf.Rect(w[:4]) * m if p.rotation else w
        out.append((r[0], r[1], r[2], r[3], w[4]))
    return out


def spots(words, name):
    """Where the name is written: on one line, across the first, middle and last name columns, or folded inside a narrow cell."""
    lines = collections.defaultdict(list)
    for g in groups({round((w[1] + w[3]) / 2, 1) for w in words}, 2):
        for y in g: lines[y] = lines[g[0]]
    bits = []
    for w in words:
        for t in plain(w[4]).split(): bits.append((round((w[1] + w[3]) / 2, 1), w[0], w[2], w[3] - w[1], t))
    for b in bits: lines[b[0]].append(b)
    for l in {id(l): l for l in lines.values()}.values(): l.sort(key=lambda b: b[1])
    out = []
    for b in bits:
        if b[4] != name[0]: continue
        at, left, ok, ys = b, b[1], True, [b[0]]
        for t in name[1:]:
            l = lines[at[0]]; k = l.index(at)
            nxt = l[k + 1] if k + 1 < len(l) else None
            if not (nxt and nxt[4] == t): # folded: the next line of the same cell
                nxt = min((c for c in bits if c[4] == t and abs(c[1] - left) < 4 and 0 < c[0] - at[0] < 2.2 * b[3]), key=lambda c: c[0], default=None)
            if not nxt: ok = False; break
            at = nxt; ys.append(at[0])
        if not ok: continue
        # "RAMESH KUMAR" is also the start of "RAMESH KUMAR YADAV": a word only a normal space away belongs to the name
        l, m = lines[b[0]], lines[at[0]]; i, k = l.index(b), m.index(at)
        more = lambda p, q: q[1] - p[2] < 0.45 * b[3]
        whole = not (k + 1 < len(m) and m[k + 1][4].isalpha() and more(at, m[k + 1])) and not (i and l[i - 1][4].isalpha() and l[i - 1][4] not in TITLES and more(l[i - 1], b))
        out.append((min(ys), max(ys), whole))
    return out


def drawn(p):
    """Heights of the lines ruled between rows."""
    m, H = p.rotation_matrix, collections.defaultdict(float)
    for g in p.get_drawings():
        for it in g['items']:
            if it[0] == 'l': segs = [(it[1], it[2])]
            elif it[0] == 're':
                r = it[1]; segs = [(r.tl, r.tr), (r.bl, r.br)] if not p.rotation % 180 else [(r.tl, r.bl), (r.tr, r.br)]
                if min(r.height, r.width) < 2: segs = segs[:1] if max(r.height, r.width) > 3 else []
            else: continue
            for a, b in segs:
                a, b = (a * m, b * m) if p.rotation else (a, b)
                if abs(a.y - b.y) < 1 and abs(a.x - b.x) > 3: H[round(a.y, 1)] += abs(a.x - b.x)
    hs = [(sum(g) / len(g), sum(H[y] for y in g)) for g in groups(H, 1.6)]
    top = max((h for _, h in hs), default=0)
    ys = [y for y, h in hs if h > 0.35 * top]
    return ys if len(ys) > 3 else None


def splits(words):
    """No ruled lines: one amount, date or pin code per row tells the rows apart, and the widest gap between two of them is the border."""
    best = []
    for kind in (r'[\d,]*\d\.\d{1,2}', r'\d{1,2}[-/.](?:[A-Za-z]{3,9}|\d{1,2})[-/.]\d{2,4}', r'\d{6}', r'\d{1,6}'):
        found = [w for w in words if re.fullmatch(kind, w[4])]
        for side in (0, 2):
            for g in groups({round(w[side], 1) for w in found}, 2):
                ys = [sum(y) / len(y) for y in groups([(w[1] + w[3]) / 2 for w in found if g[0] <= round(w[side], 1) <= g[-1]], 3)]
                if len(ys) > len(best) * 1.15: best = ys
    if len(best) < 3: return None
    boxes = sorted((w[1], w[3]) for w in words); out = [-1e9]
    for a, b in zip(best, best[1:]):
        end, gap, cut = a, -1e9, (a + b) / 2
        for y0, y1 in boxes:
            mid = (y0 + y1) / 2
            if mid < a - 2: continue
            if mid > b + 2: break
            if y0 - end >= gap - 0.6 and mid > a + 2: gap, cut = max(gap, y0 - end), (y0 + end) / 2
            end = max(end, y1)
        out.append(cut)
    return out + [1e9]


def from_pdf(data, name, rows, number=None):
    import pymupdf
    pymupdf.TOOLS.mupdf_display_errors(False)
    d = pymupdf.open(stream=data, filetype='pdf')
    if d.needs_pass: return False
    text = 0
    for i in sorted(range(1, len(d) + 1), key=lambda i: i != FIRST):
        p = d[i - 1]
        if late() or len(rows) >= MOST: return False
        raw = p.get_text('words'); text += len(raw) > 12
        if not set(name) <= set(plain(' '.join(w[4] for w in raw)).split()): continue
        words = page_words(p, raw)
        found = spots(words, name)
        if not found: continue
        ys = drawn(p)
        inside = lambda ys, y: ys and ys[0] < y < ys[-1]
        other = None
        for y0, y1, whole in found:
            use = ys if inside(ys, y0) else (other := other or splits(words))
            if not use: rows.append([number or i, '', whole]); continue
            lo, hi = use[bisect.bisect_right(use, y0) - 1], use[min(len(use) - 1, bisect.bisect_right(use, y1))]
            row = sorted((w for w in words if lo - 1 < (w[1] + w[3]) / 2 < hi + 1), key=lambda w: (round(w[0] / 4), w[1]))
            rows.append([number or i, ' '.join(w[4] for w in row) if len(row) < 90 else '', whole])
    return text > 0.8 * len(d)


def from_table(table, name, rows):
    want = ' ' + ' '.join(name) + ' '
    for i, r in table:
        cells = [str(x) for x in r if x is not None and str(x).strip()]; t = ' '.join(cells)
        if want in f' {plain(t)} ':
            c = [' '.join(w for w in plain(x).split() if w not in TITLES) for x in cells] # the name fills one cell, or a first, middle and last name
            rows.append([i, t, any(' '.join(c[a:b]) == ' '.join(name) for a in range(len(c)) for b in range(a + 1, a + 4))])
        if len(rows) >= MOST or (i % 500 == 0 and late()): return False
    return True


def read(data, name, rows, depth=0):
    if b'%PDF' in data[:1024]: return from_pdf(data, name, rows, 0 if depth else None)
    if data[:4] == b'PK\x03\x04':
        z = zipfile.ZipFile(io.BytesIO(data))
        if any(n.startswith('xl/') for n in z.namelist()):
            if sum(i.file_size for i in z.infolist()) > 250e6: return False
            import openpyxl, warnings; warnings.simplefilter('ignore'); ok = True
            for s in openpyxl.load_workbook(io.BytesIO(data), read_only=True, data_only=True).worksheets:
                s.reset_dimensions(); ok &= from_table(enumerate(s.iter_rows(values_only=True), 1), name, rows)
            return ok
        ok = not depth
        for i in z.infolist():
            if depth or i.is_dir() or not re.search(r'\.(pdf|xlsx?|xlsm)$', i.filename, re.I): continue
            ok &= i.file_size < 60e6 and read(z.read(i), name, rows, 1)
        return ok
    if data[:4] == b'\xd0\xcf\x11\xe0':
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from xls import sheets
        return all([from_table([(r + 1, [c[k] for k in sorted(c)]) for r, c in sorted(s.items())], name, rows) for s in sheets(data).values()])
    text = data.decode('utf-8', 'replace')
    return '<html' not in text[:2000].lower() and from_table(enumerate(csv.reader(io.StringIO(text)), 1), name, rows)


class Rows(list):
    def append(self, row):
        super().append(row); print(json.dumps(row), flush=True)


if __name__ == '__main__':
    name = plain(sys.stdin.buffer.read().decode('utf-8', 'replace')).split()
    try: done = bool(name) and bool(read(open(sys.argv[1], 'rb').read(), name, Rows()))
    except Exception: done = False
    print(json.dumps({'done': done}))
