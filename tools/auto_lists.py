# Works out by itself where the names sit in a shareholder list, in most layouts, on this computer for free.
# It uses headings, drawn lines and how much each column looks like Indian names we have already read correctly.
#   python tools/auto_lists.py <folder of files> <index.jsonl> <output folder> [part] [of]
# Lists that fail the checks are reported and left out, not guessed.
import collections, csv, importlib.util, io, json, os, re, sys, time, zipfile

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "lib")]
_s = importlib.util.spec_from_file_location('big', os.path.join(HERE, 'read-big-lists.py')); big = importlib.util.module_from_spec(_s); _s.loader.exec_module(big)
ADDRESS = set('ROAD RD STREET NAGAR FLAT FLOOR COLONY BLOCK PLOT SOCIETY SOC APARTMENT APARTMENTS APTS APT MARG LANE NEAR OPP DIST BUILDING BLDG SECTOR PHASE CROSS VILLAGE TALUKA MUMBAI DELHI CHENNAI KOLKATA BANGALORE HYDERABAD AHMEDABAD PUNE MAHARASHTRA GUJARAT KARNATAKA TAMIL NADU INDIA PRADESH BENGAL KERALA RAJASTHAN HARYANA PUNJAB BIHAR DIVIDEND EQUITY SHARES AMOUNT UNCLAIMED UNPAID FINAL INTERIM'.split())
NOT_OWNER = re.compile(r'father|husband|company|bank|nominee|joint|2nd|3rd|second|third|bo ?name|broker|scheme|file|sheet|guardian|spouse', re.I)
HEAD = re.compile(r'\bname|holder|folio|address|father|husband|amount|dividend|pin\b|state|country|s\.? ?r?\.? ?no|sr\.?|warrant|shares|dp ?id|client|investor', re.I)
KNOWN = set()


def known(folder):
    c = collections.Counter()
    for f in os.listdir(folder):
        if f.endswith('.json'):
            with open(os.path.join(folder, f), encoding='utf-8') as h:
                for n in json.load(h).get('names', []): c.update(set(re.findall(r'[A-Z]{2,}', n['n'].upper())))
    KNOWN.update(w for w, k in c.items() if k >= 3 and w not in ADDRESS)


def like(s):
    """0 to 1: how much a cell reads like a person's or firm's name."""
    if len(re.findall(r'\d', s)) > 2: return 0
    w = re.findall(r'[A-Z]+', s.upper())
    if not w: return 0
    if any(x in ADDRESS for x in w): return 0
    long = [x for x in w if len(x) > 1]
    return sum(x in KNOWN for x in long) / len(long) if long else 0.5


def score(cells):
    cells = [c for c in cells if c and c.strip() and not re.fullmatch(r'\W*(N\W?A|NIL|NULL)?\W*', c.strip(), re.I)][:600]
    if len(cells) < 3: return 0, 0
    return sum(map(like, cells)) / len(cells), len({c.upper() for c in cells}) / len(cells)


def choose(heads, cols):
    """Which columns hold the owner's name. heads: column -> heading; cols: column -> cells. Columns are sorted left to right."""
    order = sorted(cols); sc = {c: score(cols[c]) for c in order}
    words = {c: sum(len(x.split()) for x in cols[c]) / max(1, len(cols[c])) for c in order}
    ok = lambda c, least: sc[c][0] >= least and len({x.upper() for x in cols[c]}) >= min(5, 0.5 * len(cols[c])) and sc[c][1] >= 0.02
    h = lambda c: re.sub(r'\s+', ' ', heads.get(c, ''))
    parts = [c for c in order if re.search(r'first|middle|last|sur ?name', h(c), re.I) and not NOT_OWNER.search(h(c))]
    if len(parts) >= 2 and re.search('first', h(parts[0]), re.I) and ok(parts[0], 0.4): return parts[:3]

    def widen(c):
        """A one-word column is a first name: the middle and last names follow it."""
        out = [c]; i = order.index(c)
        if words[c] < 1.45:
            for d in order[i + 1:i + 3]:
                if sc[d][0] < 0.5 or words[d] > 1.7 or NOT_OWNER.search(h(d)): break
                out.append(d)
        return out
    bare = lambda c: re.sub(r'name.*?address|address.*?name', 'name', h(c), flags=re.I)
    named = [c for c in order if re.search(r'\bnames?\b|holder|investor|member|beneficiary', bare(c), re.I) and not NOT_OWNER.search(h(c)) and not re.search(r'address|folio|no\. of|dp ?id|number', bare(c), re.I) and ok(c, 0.45)]
    if named:
        top = max(sc[c][0] for c in named)
        return widen(next(c for c in named if sc[c][0] >= top - 0.15))
    free = [c for c in order if ok(c, 0.6) and not NOT_OWNER.search(h(c)) and len(cols[c]) >= 0.3 * max(map(len, cols.values()))]
    long = [c for c in free if words[c] >= 1.6]
    if long:
        top = max(sc[c][0] for c in long)
        return [next(c for c in long if sc[c][0] >= top - 0.12)]
    for c in free:
        w = widen(c)
        if len(w) > 1: return w
    return []


def cut(n, head):
    """'Name and address' in one cell: keep what comes before the address."""
    return re.split(r'\n|,|\d|\b[CSDW]/O\b|\bA/C\b', n)[0].strip() if re.search('address', head, re.I) else n


def merge(xs, gap):
    out = []
    for x in sorted(xs):
        if out and x - out[-1][-1] <= gap: out[-1].append(x)
        else: out.append([x])
    return out


# Some PDFs leave out the table that says which letter each shape is, so copied text comes out scrambled ("EĂŵĞ" is Name).
# The shape numbers are fixed for each font family, so they can be turned back exactly. Calibri has its own order; Arial, Times and others are 29 off.
CALIBRI = {3: ' ', **dict(zip([4, 17, 18, 24, 28, 38, 39, 44, 47, 58, 60, 62, 68, 69, 75, 87, 89, 90, 94, 100, 104, 115, 116, 121, 122, 127], 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')),
           **dict(zip([258, 271, 272, 282, 286, 296, 336, 346, 349, 361, 364, 367, 373, 374, 381, 393, 395, 396, 400, 410, 437, 448, 449, 454, 455, 460], 'abcdefghijklmnopqrstuvwxyz')),
           **{1004 + i: str(i) for i in range(10)}, 856: '.', 853: ',', 882: '-', 876: '/', 895: ')', 894: '(', 920: '&', 855: ':', 859: "'"}
SHIFT = {**{i: chr(i + 29) for i in range(3, 98)}, 32: " "}
PLAIN = set('NAME FOLIO SHARES AMOUNT DIVIDEND INVESTOR FIRST LAST MIDDLE HOLDER ADDRESS INDIA BANK LIMITED DATE TRANSFER IEPF COMPANY UNPAID UNCLAIMED FINAL INTERIM SHAREHOLDER'.split())


def sense(text):
    """How many words in the text are ones we know."""
    w = [x for x in re.findall('[A-Z]+', text.upper()) if len(x) > 2]
    return sum(x in PLAIN or x in KNOWN for x in w) / len(w) if len(w) > 4 else 0


def unscramble(page):
    """The page's words with scrambled fonts turned back, or None when the text is fine or cannot be helped."""
    import pymupdf
    words = page.get_text('words'); long = [w for w in words if len(w[4]) > 3]
    if len(long) > 9 and sum(w[2] - w[0] < 0.04 * len(w[4]) * (w[3] - w[1]) for w in long) > 0.8 * len(long):
        # letters printed on top of each other: the usual reading takes a doubled letter for a repeat and drops it (POOJA, POJA)
        out = []
        for sp in page.get_texttrace():
            x, y0, _, y1 = sp['chars'][0][3]
            for k, w in enumerate(''.join(chr(c[0]) for c in sp['chars']).split()): out.append((x + 0.05 * k, y0, x + 0.05 * k + 0.04, y1, w))
        return out
    # a sound heading can sit above scrambled rows, so look for words with signs or odd letters inside them, not only for words we know
    odd = sum(bool(re.search(r'[A-Z][$%&\'()*+<>/\\^][A-Z$%&\'()*+<>/\\^]|[\x01-\x08\x0e-\x1f\u0100-\u0400]|[$%+][A-Z$%+\d]*[$%+]', w[4])) for w in long)
    if odd < 0.15 * len(long) and sense(page.get_text()) > 0.2: return None
    raw = page.get_text('rawdict', flags=pymupdf.TEXT_CID_FOR_UNKNOWN_UNICODE | pymupdf.TEXT_PRESERVE_WHITESPACE)
    odd_one = lambda c: ord(c['c']) < 32 or ord(c['c']) > 255
    lines = [[(sp['font'] + ('?' if any(map(odd_one, sp['chars'])) else ''), {**c, 'size': sp['size']}) for sp in l['spans'] for c in sp['chars']] for b in raw['blocks'] for l in b.get('lines', [])]
    text = collections.defaultdict(str)
    for l in lines:
        for f in {f for f, _ in l}: text[f] += ''.join(c['c'] for g, c in l if g == f) + '\x03'
    table = {}
    for f, t in text.items():
        best = max(((sense(''.join(m.get(ord(c), ' ') for c in t)), k) for k, m in enumerate((CALIBRI, SHIFT))), key=lambda x: x[0])
        if best[0] > max(0.3, 2 * sense(t)): table[f] = (CALIBRI, SHIFT)[best[1]]
    if not table: return None
    for f in text: # short headings follow the main font of the same family; one page can hold a sound and a scrambled font of the same name
        near = [g for g in table if g.split('-')[0].split('+')[-1][:5] == f.split('-')[0].split('+')[-1][:5]]
        if f not in table and near and (f[-1] == '?' or sense(text[f]) < 0.2): table[f] = table[near[0]]
    out = []
    for l in lines:
        word, box = '', None
        for f, c in l:
            ch = table[f].get(ord(c['c']), ' ' if ord(c['c']) < 32 else '') if f in table else c['c']; b = c['bbox']
            side = max(b[0] - box[2], b[1] - box[3], box[1] - b[3]) if box else 0 # the gap, whichever way the page is turned
            if box and (not ch.strip() or side > 0.25 * c['size'] or b[2] < box[0]):
                if word: out.append((*box, word))
                word, box = '', None
            if ch.strip(): word += ch; box = [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])] if box else list(b)
        if word: out.append((*box, word))
    return out


GLUED = re.compile(r'((?:IN)?\d{8,}\S*?)([A-Za-z]{2,}\S*)')


def turned(page):
    import pymupdf
    m, out = page.rotation_matrix, []
    for w in unscramble(page) or page.get_text('words'):
        r = (pymupdf.Rect(w[:4]) * m) if page.rotation else w; t = w[4]; g = GLUED.fullmatch(t)
        if g and len(g[2]) > 1: # a long account number that runs into the name beside it
            x = r[0] + (r[2] - r[0]) * len(g[1]) / len(t)
            out += [(r[0], r[1], x, r[3], g[1]), (x, r[1], r[2], r[3], g[2])]
        else: out.append((r[0], r[1], r[2], r[3], t))
    return out


def grid(page, words):
    """Rows and columns from drawn lines, or None."""
    import pymupdf
    m, H, V = page.rotation_matrix, collections.defaultdict(float), collections.defaultdict(float)
    for g in page.get_drawings():
        for it in g['items']:
            if it[0] == 'l': segs = [(it[1], it[2])]
            elif it[0] == 're':
                r = it[1]; segs = [(r.tl, r.tr), (r.bl, r.br), (r.tl, r.bl), (r.tr, r.br)]
                if r.height < 2: segs = segs[:1]
                elif r.width < 2: segs = segs[2:3]
            else: continue
            for a, b in segs:
                a, b = (a * m, b * m) if page.rotation else (a, b)
                if abs(a.y - b.y) < 1 and abs(a.x - b.x) > 3: H[round(a.y, 1)] += abs(a.x - b.x)
                elif abs(a.x - b.x) < 1 and abs(a.y - b.y) > 3: V[round(a.x, 1)] += abs(a.y - b.y)
    if len(H) < 4 or len(V) < 3: return None
    hs = [(sum(g) / len(g), sum(H[y] for y in g)) for g in merge(H, 1.6)]; vs = [(sum(g) / len(g), sum(V[x] for x in g)) for g in merge(V, 1.6)]
    hm, vm = max(h for _, h in hs), max(v for _, v in vs)
    ys, xs = [y for y, h in hs if h > 0.35 * hm], [x for x, v in vs if v > 0.3 * vm]
    if len(ys) < 4 or len(xs) < 3: return None
    from bisect import bisect_right
    cells = collections.defaultdict(list); inside = 0
    for w in words:
        i, j = bisect_right(ys, (w[1] + w[3]) / 2) - 1, bisect_right(xs, min(w[0] + 2.5, (w[0] + w[2]) / 2)) - 1
        if 0 <= i < len(ys) - 1 and 0 <= j < len(xs) - 1: cells[i, j].append(w); inside += 1
    if inside < 0.6 * len(words): return None
    lines = [len({round(w[1] / 3) for (a, _), ws in cells.items() if a == i for w in ws}) for i in range(len(ys) - 1)]
    used = sorted(n for n in lines if n)
    if not used or used[len(used) // 2] > 9 or used[-1] > 60: return None
    rows = []
    for i in range(len(ys) - 1):
        rows.append({j: big.column(cells[i, j], xs[j], xs[j + 1], -1e9, 1e9).strip() for j in range(len(xs) - 1) if (i, j) in cells})
    return len(xs), xs, rows


def from_grids(pages):
    """pages: (number, (columns, edges, rows)). Pages with the same number of columns are read together."""
    groups, out, how, seen = collections.defaultdict(list), [], 'lines', []
    for n, (k, xs, rows) in pages: groups[k].append((n, xs, rows))
    for k, g in sorted(groups.items(), key=lambda t: t[1][0][0]):
        heads, cols, body = {}, collections.defaultdict(list), []
        for number, xs, rows in g:
            for r in rows:
                if sum(bool(HEAD.search(t)) and len(re.findall(r'\d', t)) < 9 for t in r.values()) >= max(2, 0.4 * len(r)):
                    for j, t in r.items():
                        if len(t) < 120 and j not in heads: heads[j] = t; seen.append((xs[j], t))
                    continue
                body.append((number, r))
                for j, t in r.items():
                    if t and len(cols[j]) < 900: cols[j].append(t)
        for j, x in enumerate(g[0][1]):
            if j not in heads:
                near = [(abs(x - y), t) for y, t in seen if abs(x - y) < 12]
                if near: heads[j] = min(near)[1]
        for j in cols: # "SUNIL KUMAR 18218 BANK OF INDIA": a bank account sits in the name's cell, so cut at the number
            if sum(bool(re.match(r'[^\d]{4,}\s(\d{2,}.*[A-Z]{3}|A/C\b)', t)) for t in cols[j]) > 0.5 * len(cols[j]): heads[j] = heads.get(j, '') + ' address'
        for j in cols: cols[j] = [cut(t, heads.get(j, '')) for t in cols[j]]
        pick = choose(heads, cols)
        if not pick: how = 'lines: some without a name column'; continue
        sets = [pick]
        if len(pick) == 1 and heads.get(pick[0]): # two tables side by side repeat the same headings
            same = lambda t: re.sub(r'\W+', '', t).lower()
            sets += [[j] for j in cols if j != pick[0] and same(heads.get(j, '')) == same(heads[pick[0]]) and score(cols[j])[0] >= 0.6]
        for s in sets: out += [(n, big.join(cut(r.get(j, ''), heads.get(j, '')) for j in s)) for n, r in body if sum(bool(t) for t in r.values()) >= 2 and (len(sets) == 1 or r.get(s[0]))]
    return out, how


CLASS = [('date', r'\d{1,2}[-/.](?:[A-Za-z]{3,9}|\d{1,2})[-/.]\d{2,4}'), ('money', r'[\d,]*\d\.\d{1,2}'), ('serial', r'\d{1,6}'), ('folio', r'(?=(?:.*\d){3})[A-Za-z0-9/\-]{4,}')]


def form(words):
    """The government's IEPF form: the owner's first, middle and last names sit between 'Investor First' and 'Father/Husband'."""
    f = [w for w in words if re.match(r'father/?', w[4], re.I)]
    if not f: return None
    w = min(f, key=lambda w: w[0]); own = [v for v in words if v[0] < w[0] - 5 and abs(v[1] - w[1]) < 25]
    heads = [v[0] for v in own if re.match('investor', v[4], re.I)] or [v[0] for v in own if re.match('first|middle|last|sur', v[4], re.I)]
    return (min(heads), max(heads), w[0]) if heads else None


def beside(ws, lo, hi):
    """The run of words that make up a name: those inside lo..hi, plus any word only a normal space away."""
    inside = [i for i, w in enumerate(ws) if lo <= w[0] < hi and re.search('[A-Za-z]', w[4])]
    if not inside: return None
    a, b = inside[0], inside[-1]; word = lambda w: re.fullmatch(r"[A-Za-z.'&()]*[A-Za-z][A-Za-z.'&()]*", w[4])
    close = lambda p, q: q[0] - p[2] < 0.42 * (q[3] - q[1]) and word(p) and word(q)
    while a and close(ws[a - 1], ws[a]): a -= 1
    while b + 1 < len(ws) and close(ws[b], ws[b + 1]): b += 1
    return ws[a][0], ws[b][0], a < inside[0], b > inside[-1]


def layout(pages, owner=None):
    """For lists without drawn lines: finds a value that every record has, then the columns on those rows."""
    W, n_rows = [], 0
    for number, words in pages:
        rows = collections.defaultdict(list)
        for w in words: rows[round((w[1] + w[3]) / 4)].append(w)
        for y in sorted(rows):
            ws = sorted(rows[y], key=lambda w: w[0]); n_rows += len(ws) > 2
            W.append((number, y, ws))
    if n_rows < 4: return None
    found = []
    for name, p in CLASS:
        q = re.compile(p); hit = [w for _, _, ws in W if len(ws) > 2 for w in ws if q.fullmatch(w[4])]
        for side in (0, 2):
            for x, k in collections.Counter(round(w[side]) for w in hit).most_common(12):
                near = [w for w in hit if abs(w[side] - x) <= 2]
                if len(near) >= max(4, 0.1 * n_rows): found.append((len(near), name, p, min(w[0] for w in near) - 0.5, max(w[0] for w in near) + 0.5))
    if not found: return None
    # on the government form the account number can take two lines, but the transfer date is always one
    if owner and any(f[1] == 'date' for f in found): anchors = [f for f in found if f[1] == 'date']
    else: anchors = found
    folio, dates = max([f[0] for f in anchors if f[1] == 'folio'], default=0), [f for f in anchors if f[1] == 'date']
    if folio == max(f[0] for f in anchors) and any(0.4 * folio <= f[0] <= 0.58 * folio for f in dates): anchors = dates # account numbers on two lines count twice
    best = max(k for k, *_ in anchors); anchor = min((f for f in anchors if f[0] >= 0.9 * best), key=lambda f: (f[1] == 'serial' and f[3] > 200, f[4] - f[3] > 40, f[3]))
    q = re.compile(anchor[2]); at = lambda ws: any(anchor[3] <= w[0] <= anchor[4] and q.fullmatch(w[4]) for w in ws)
    main = [(n, y, ws) for n, y, ws in W if at(ws)]; first = {}
    for n, y, ws in main: first[n] = min(first.get(n, 1e9), y)
    starts = collections.Counter()
    for _, _, ws in main:
        last = None
        for w in ws:
            if last is None or w[0] - last[2] > 0.8: starts[round(w[0])] += 1
            last = w
    e = []
    for x in sorted(starts):
        k = sum(starts[x + d] for d in (-1, 0, 1))
        if k >= max(3, 0.15 * len(main)) and starts[x] >= max(starts[x - 1], starts[x + 1]):
            if e and x - e[-1][0] <= 3:
                if k > e[-1][1]: e[-1] = (x, k)
            else: e.append((x, k))
    # an edge inside another column is only a word gap that many rows happen to share: its rows mostly have text ending just before it
    real = []
    for x, k in e:
        near = sum(any(x - 8 < w[2] <= x + 1 for w in ws) and any(abs(w[0] - x) <= 1.5 for w in ws) for _, _, ws in main)
        if not real or owner or near < 0.6 * k or k > 0.6 * len(main): real.append(x)
    e = real
    if len(e) < 2: return None
    limit = {x: (e[i + 1] if i + 1 < len(e) else 1e9) for i, x in enumerate(e)}
    for _, kind, p, lo, hi in found:
        for x in e:
            if x + 12 < lo < limit[x] and kind != 'serial': limit[x] = lo
    cols, more, heads = collections.defaultdict(list), collections.defaultdict(list), collections.defaultdict(str)
    for number, y, ws in W:
        row = {x: ' '.join(w[4] for w in ws if x - 1.5 <= w[0] < limit[x] - 1.5) for x in e}; line = ' '.join(w[4] for w in ws)
        for x, t in row.items():
            if not t: continue
            if y >= first.get(number, 1e9): (cols if at(ws) else more)[x].append(t)
            elif HEAD.search(line) and len(heads[x]) < 90: heads[x] += ' ' + t
    # headings are often centred over names that are not, so a column starts at or before its heading, never after
    pick = [x for x in e if owner and x <= owner[1] + 2 and score(cols[x])[0] >= 0.35 and len(set(cols[x])) >= 3][-3:]
    if pick and max(score(cols[x])[0] for x in pick) >= 0.55: limit[pick[-1]] = min(limit[pick[-1]], owner[2] + 2)
    else: pick = choose(heads, cols)
    if not pick: return None
    name, clipped = [x - 1.5 for x in pick] + [limit[pick[-1]] - 1.5], 0
    if not owner: # a word gap that many rows share can pass for a column edge and chop the names, so check beside them
        for _ in range(3):
            runs = [r for r in (beside(ws, name[0], name[-1]) for _, _, ws in main) if r]; clipped = sum(r[2] or r[3] for r in runs) / max(1, len(runs))
            if clipped <= 0.03: break
            wide = [r for r in runs if r[2] or r[3]]; new = [min(name[0], min(r[0] for r in wide) - 1), max(name[-1], max(r[1] for r in wide) + 1)]
            if sum(r[2] for r in runs) <= 0.03 * len(runs):
                read = lambda lo, hi: score([' '.join(w[4] for w in ws if lo <= w[0] < hi) for _, _, ws in main])[0]
                if read(*new) < read(name[0], name[-1]) - 0.08: clipped = 0; break # the neighbour is an address set close to the name, not part of it
            name[0], name[-1] = new
    a = [anchor[3], anchor[4], anchor[2]]; above = below = on = 0; pitch = []
    for number, words in pages:
        ay = sorted(w[1] for w in words if a[0] <= w[0] < a[1] and re.fullmatch(a[2], w[4]))
        if not ay: continue
        pitch += [q - p for p, q in zip(ay, ay[1:]) if q - p > 0.5]
        for v in {round(w[1], 1) for w in words if name[0] <= w[0] < name[-1] and ay[0] - 3 <= w[1] <= ay[-1] + 3}:
            d = min((v - z for z in ay), key=abs)
            if abs(d) <= 3: on += 1
            elif d < 0: above += 1
            else: below += 1
    extra = above + below; under = [t for x in pick for t in more[x]]
    address = sum(bool(re.search(r'\d', t)) or any(w in ADDRESS for w in re.findall('[A-Z]+', t.upper())) for t in under) > 0.12 * max(1, len(under))
    mode = 'line' if address or extra <= 0.03 * max(on, 1) else 'centred' if min(above, below) > 0.2 * extra else 'top' if below > above else 'bottom'
    tol = min(3, 0.45 * sorted(pitch)[len(pitch) // 20]) if pitch else 3 # rows can be under 5 points apart
    return {'mode': mode, 'anchor': a, 'name': name, 'breaks': mode == 'top', 'tol': tol, 'clipped': clipped > 0.03}


def read_pdf(data, limit=150):
    import pymupdf
    d = pymupdf.open(stream=data, filetype='pdf'); t0 = time.time()
    if d.needs_pass: return [], 'locked', len(d), 0
    grids, loose, scans = [], collections.defaultdict(list), 0
    for i, p in enumerate(d, 1):
        w = turned(p)
        if len(w) < 12: scans += 1; continue
        g = grid(p, w)
        if g: grids.append((i, g))
        else: loose[round(p.rect.width / 20), round(p.rect.height / 20)].append((i, w))
        if time.time() - t0 > limit: return [], 'too long', len(d), scans
    out, how = [], set()
    owner = next((f for i in range(min(3, len(d))) for f in [form(turned(d[i]))] if f), None)
    if grids:
        r, h = from_grids(grids); out += r; how.add(h)
    for pages in loose.values():
        k = max(1, len(pages) // 10); c = layout(pages[::k][:12], owner)
        if not c: how.add('loose: no name column'); continue
        o = pymupdf.open(stream=data, filetype='pdf'); o.select([i - 1 for i, _ in pages]) # picked in place: copying pages one by one copies their fonts each time
        n = [i for i, _ in pages]
        out += [(n[j - 1], s) for j, s in big.pdf_rows(o.tobytes(), {**c, 'words': unscramble})]; how.add(c['mode'] + (' clipped' if c['clipped'] else ''))
    return sorted(out, key=lambda x: x[0]), '+'.join(sorted(how)), len(d), scans


def read_table(rows):
    """rows: lists of cells from a sheet."""
    rows = [(i, [('' if x is None else str(x)).strip() for x in r]) for i, r in rows]; heads, at = {}, None
    for i, r in rows[:60]:
        full = [x for x in r if x]
        if len(full) >= 2 and sum(bool(HEAD.search(x)) and len(x) < 90 for x in full) >= max(2, 0.4 * len(full)) and any(re.search(r'name|holder', x, re.I) for x in full):
            heads, at = {j: x for j, x in enumerate(r) if x}, i
    if at is None: at = 0
    body = [(i, r) for i, r in rows if i > at and sum(bool(x) for x in r) >= 2]; cols = collections.defaultdict(list)
    for i, r in body[:1500]:
        for j, x in enumerate(r):
            if x: cols[j].append(x)
    for j in cols: cols[j] = [cut(t, heads.get(j, '')) for t in cols[j]]
    pick = choose(heads, cols)
    return [(i, big.join(cut(r[j], heads.get(j, '')) if j < len(r) else '' for j in pick)) for i, r in body] if pick else []


def read_sheets(data):
    out, used = [], 0
    if data[:4] == b'PK\x03\x04':
        import openpyxl, warnings; warnings.simplefilter('ignore')
        for s in openpyxl.load_workbook(io.BytesIO(data), read_only=True, data_only=True).worksheets:
            if re.search('mapping|error|read ?me|country', s.title, re.I): continue
            s.reset_dimensions(); t = read_table(list(enumerate(s.iter_rows(values_only=True), 1))); out += t; used += bool(t)
    else:
        from xls import sheets
        for n, s in sheets(data).items():
            if re.search('mapping|error|read ?me|country', str(n), re.I): continue
            t = read_table([(r + 1, [c.get(i) for i in range(max(c) + 1)]) for r, c in sorted(s.items()) if c]); out += t; used += bool(t)
    return out if used < 2 else [(0, n) for _, n in out]


def read_any(data, depth=0):
    if b'%PDF' in data[:1024]: return (*read_pdf(data), 'page')
    if data[:4] == b'PK\x03\x04':
        z = zipfile.ZipFile(io.BytesIO(data)); names = z.namelist()
        if any(n.startswith('xl/') for n in names): return read_sheets(data), 'sheet', 1, 0, 'row'
        if depth: return [], 'nested zip', 0, 0, ''
        out, how, pages, scans, unit = [], set(), 0, 0, 'page'
        many = sum(bool(re.search(r'\.(pdf|xlsx?|xlsm)$', n, re.I)) for n in names) # with several files inside, a page number alone would mislead
        for i in z.infolist():
            if i.is_dir() or i.file_size > 80e6 or not re.search(r'\.(pdf|xlsx?|xlsm)$', i.filename, re.I): continue
            r, h, p, s, unit = read_any(z.read(i), 1); out += r if many == 1 else [(0, n) for _, n in r]; how.add(h); pages += p; scans += s
        return out, 'zip ' + '+'.join(sorted(how)), pages, scans, unit
    if data[:4] == b'\xd0\xcf\x11\xe0': return read_sheets(data), 'sheet', 1, 0, 'row'
    text = data.decode('utf-8', 'replace')
    return read_table(list(enumerate(csv.reader(io.StringIO(text)), 1))), 'csv', 1, 0, 'row'


def usable(n): return bool(re.search(r'[^\W\d_]{2}', n)) and not re.search(r'\d{3,}|^(sub ?|grand ?|page ?)?total\b', n, re.I) and len(n) < 110


def odd(names):
    """Signs that a column was missed or rows ran together. Farmers' companies really do list many single names."""
    k = max(1, len(names)); w = [n.upper().split() for n in names]
    return k > 30 and (sum(len(x) == 1 for x in w) / k > 0.2 or sum(len(x) > 5 for x in w) / k > 0.08 or sum(len(x) != len(set(x)) for x in w) / k > 0.08)


def check(rows):
    """Only lists that read like names are kept."""
    good = [(p, n) for p, n in rows if usable(n)]; uniq = {}
    for p, n in good: uniq.setdefault(n.upper(), (n, p))
    s = [like(n) for n in list(uniq)[:4000]]; q = sum(s) / len(s) if s else 0
    words = sum(len(n.split()) for n in uniq) / max(1, len(uniq)); addr = sum(any(w in ADDRESS for w in re.findall('[A-Z]+', n)) for n in uniq) / max(1, len(uniq))
    verdict = 'good' if len(uniq) >= 5 and q >= 0.62 and len(good) >= 0.8 * len(rows) and words >= 1.5 and words <= 6 and addr < 0.06 else 'no names' if not uniq else 'doubtful'
    return verdict, round(q, 2), round(len(good) / max(1, len(rows)), 2), round(words, 1), round(addr, 3), uniq


def one(job):
    r, folder, out = job; t = time.time()
    try:
        with open(f"{folder}/{r['file']}.bin", 'rb') as f: rows, how, pages, scans, unit = read_any(f.read())
        verdict, q, full, words, addr, uniq = check(rows)
    except Exception as e: return dict(file=r['file'], site=r['site'], verdict='error', how=type(e).__name__ + ' ' + str(e)[:80], names=0, rows=0, pages=0, scans=0, sec=round(time.time() - t))
    if verdict == 'good' and odd(uniq) and not re.search('milk|dairy|producer', r['site'] + r['company'], re.I): verdict = 'doubtful'
    if verdict == 'good' and 'clipped' in how: verdict = 'doubtful'
    if not rows and scans and scans >= 0.6 * pages: verdict = 'scan'
    m = dict(file=r['file'], site=r['site'], verdict=verdict, how=how, rows=len(rows), names=len(uniq), like=q, full=full, words=words, addr=addr, pages=pages, scans=scans, unit=unit, sec=round(time.time() - t))
    with open(f"{out}/{r['file']}.json", 'w', encoding='utf-8') as f: json.dump({**m, 'list': [[n, p] for n, p in uniq.values()]}, f, ensure_ascii=False)
    return m


if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
    from concurrent.futures.process import BrokenProcessPool
    folder, index, out = sys.argv[1:4]; part, of = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1)
    os.makedirs(out, exist_ok=True)
    with open(index, encoding='utf-8') as f: R = {r['file']: r for r in map(json.loads, f) if r.get('got') and r['magic'] != 'html'}
    R = sorted(R.values(), key=lambda r: r['got'])[part::of]
    left = [(r, folder, out) for r in R]
    with open(f'{out}/_report{part}.jsonl', 'w', encoding='utf-8') as rep:
        def write(m): rep.write(json.dumps(m) + '\n'); rep.flush()
        try:
            with ProcessPoolExecutor(int(os.environ.get('READERS', 9)), initializer=known, initargs=('data',)) as p:
                for m in p.map(one, left[:]): write(m); left.pop(0)
        except BrokenProcessPool: # one file crashed its worker: give each of the rest a process of its own
            def alone(job):
                try:
                    with ProcessPoolExecutor(1, initializer=known, initargs=('data',)) as p: return p.submit(one, job).result()
                except BrokenProcessPool: return dict(file=job[0]['file'], site=job[0]['site'], verdict='error', how='crashed the reader', names=0, rows=0, pages=0, scans=0, sec=0)
            with ThreadPoolExecutor(4) as t:
                for m in t.map(alone, left): write(m)
