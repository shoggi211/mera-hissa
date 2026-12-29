# Reads long shareholder lists on this computer for free. Sends nothing anywhere.
#   python tools/read-big-lists.py <folder with the downloaded files> [id ...]     needs: pip install pymupdf openpyxl
# tools/big-lists.json says where each list came from and where its columns sit.
# Keeps names and page (or row) numbers only. Each different name is kept once per list, with the first place it appears.
import io, json, os, re, sys, time
import datetime
h = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [h, os.path.join(h, "..", "lib")]

HERE = os.path.dirname(os.path.abspath(__file__))
EMPTY = re.compile(r'^(n\.?\s?a\.?|nil|none|null|not (available|applicable)|[\W_]+)$', re.I)
SPREAD = re.compile(r'(?<!\S)(?:[A-Z] ){4,}[A-Z](?!\S)')  # S U N I T A, spread out by the printer
join = lambda parts: SPREAD.sub(lambda m: m[0].replace(' ', ''), re.sub(r'\s+', ' ', ' '.join(p for p in (str(x or '').strip() for x in parts) if p and not EMPTY.match(p))).strip())


def row_edges(middles, lines):
    """Some lists centre every cell and draw no borders. Rows touch, so the first top edge fixes all the others.
    Tries many first edges and keeps the one that cuts through the fewest lines of text."""
    best = None
    for step in range(4, 90):
        edges, bad = [middles[0] - step / 2] if middles else [], 0
        for i, m in enumerate(middles):
            e = 2 * m - edges[-1]
            if e <= m or (i + 1 < len(middles) and e >= middles[i + 1]): bad = None; break
            edges.append(e)
        if bad is None or not edges: continue
        bad = sum(1 for y0, y1 in lines for e in edges if y0 + 0.8 < e < y1 - 0.8)
        if best is None or bad < best[0]: best = (bad, edges)
    if not best and middles:  # no first edge fits: split halfway between rows
        half = [(a + b) / 2 for a, b in zip(middles, middles[1:])]
        best = (0, [middles[0] - 12, *half, middles[-1] + 12])
    return list(zip(best[1], best[1][1:])) if best else []


def column(words, x0, x1, top, bottom):
    """One cell as text. A single long word that fills the column was broken in two, so it is joined again without a space."""
    lines = {}
    for w in words:
        if x0 <= w[0] < x1 and top <= (w[1] + w[3]) / 2 < bottom: lines.setdefault(round(w[1]), []).append(w)
    text = ''
    for _, ws in sorted(lines.items()):
        ws.sort(key=lambda w: w[0])
        text += ' '.join(w[4] for w in ws) + ('' if len(ws) == 1 and ws[0][2] > x1 - (x1 - x0) * 0.16 else ' ')
    return text


def pdf_rows(data, c):
    """Yields (page, name) for each row. A row is found by its anchor: a cell that every row has, such as the serial number."""
    import pymupdf
    ax0, ax1, pattern = c['anchor']
    pattern = re.compile(pattern)
    n0, n1 = c['name'][0], c['name'][-1]
    with pymupdf.open(stream=data, filetype='pdf') as d:
        for number, page in enumerate(d, 1):
            turn = page.rotation_matrix
            words = [(*(pymupdf.Rect(w[:4]) * turn), w[4]) for w in (c['words'](page) if 'words' in c else None) or page.get_text('words')]
            if c.get('clip'):  # long names run into the address beside them: take only the letters inside the name's own box
                words = [w for w in words if not n0 <= w[0] < n1] + [w[:5] for w in page.get_text('words', clip=(n0 - 2, 0, n1 - 0.5, page.rect.height))]
            rows = sorted((w for w in words if ax0 <= w[0] < ax1 and w[1] >= c.get('below', 0) and pattern.fullmatch(w[4])), key=lambda w: w[1])
            if c['mode'] == 'centred':
                edges = row_edges([(w[1] + w[3]) / 2 for w in rows], {(round(w[1], 1), round(w[3], 1)) for w in words})
                for top, bottom in edges:
                    yield number, join(column(words, x0, x1, top, bottom) for x0, x1 in zip(c['name'], c['name'][1:]))
                continue
            for i, a in enumerate(rows):
                if c['mode'] == 'line': lo, hi = a[1] - c.get('tol', 3), a[1] + c.get('tol', 3)
                elif c['mode'] == 'top': lo, hi = a[1] - 3, rows[i + 1][1] - 3 if i + 1 < len(rows) else a[1] + 40
                else: lo, hi = (rows[i - 1][1] + 3 if i else max(a[1] - 40, c.get('below', 0))), a[1] + 3  # 'bottom'
                if c.get('breaks'): yield number, join([column(words, n0, n1, lo, hi)]); continue
                cell = sorted((w for w in words if n0 <= w[0] < n1 and lo <= w[1] < hi), key=lambda w: (round(w[1] / 2), w[0]))
                yield number, re.sub(r'(\s+[.,-]+)+$', '', join([' '.join(w[4] for w in cell)]))  # judged whole: Nil and Na are blanks alone, but parts of real names


def sheet_rows(data, c):
    if data[:4] == b'PK\x03\x04':
        import openpyxl
        book = openpyxl.load_workbook(io.BytesIO(data), read_only=True, data_only=True)
        for s in book.worksheets:
            s.reset_dimensions()
        sheets = [enumerate(s.iter_rows(values_only=True), 1) for s in book.worksheets]
    else:
        from xls import sheets as read
        sheets = [((r + 1, [cells.get(i) for i in range(max(cells) + 1)]) for r, cells in sorted(s.items()) if cells) for s in read(data).values()]
    for s in sheets:
        cols = None
        for number, row in s:
            row = list(row)
            if cols is None:
                head = [i for i, x in enumerate(row) if re.match(r'\s*(investor\s+)?(first|middle|last)\s+name', str(x or ''), re.I)]
                if len(head) == 3: cols = head
            elif len(row) > cols[2]:
                yield number, join(row[i] for i in cols)


def load(c, folder):
    with open(os.path.join(folder, c['file']), 'rb') as f: return f.read()


def accounts(c, folder):
    """The account number of every row, used in memory to follow a row from one year to the next. Never saved."""
    mode = 'centred' if c['mode'] == 'centred' else 'line'
    return [n for _, n in pdf_rows(load(c, folder), {**c, 'mode': mode, 'name': c['account'], 'breaks': False})]


def read(c, folder, other=None):
    seen, names, rows, odd = set(), [], 0, 0
    here = accounts(c, folder) if other else None
    there = set(accounts(other, folder)) if other else set()
    for i, (place, name) in enumerate((sheet_rows if c['mode'] == 'sheet' else pdf_rows)(load(c, folder), c)):
        rows += 1
        if c.get('trail') == 'left' and here[i] in there: continue  # still listed later, so the later list has it
        if not re.search(r'[^\W\d_]{2}', name) or re.search(r'\d{3,}|^(sub ?|grand ?)?total\b|^x+$', name, re.I): odd += 1; continue
        k = name.upper()
        if k not in seen: seen.add(k); names.append({'n': name[:100], 'p': place, **({'t': 1} if c.get('trail') == 'stayed' and here[i] in there else {})})
    return rows, odd, names


if __name__ == '__main__':
    folder, only = sys.argv[1], sys.argv[2:]
    with open(os.path.join(HERE, 'big-lists.json'), encoding='utf-8') as f: lists = json.load(f)
    os.makedirs('data', exist_ok=True)
    for c in lists:
        if only and c['id'] not in only: continue
        t = time.time()
        other = next((x for x in lists if x['id'] == c.get('other')), None)
        try: rows, odd, names = read(c, folder, other)
        except Exception as e: print(f"{c['id']}: {type(e).__name__} {str(e)[:120]}"); continue
        if names:
            keep = {k: c[k] for k in ('id', 'company', 'title', 'source', 'year', 'trail', 'years') if k in c}
            if c['mode'] == 'sheet': keep['unit'] = 'row'
            with open(f"data/{c['id']}.json", 'w', encoding='utf-8') as f:
                json.dump({**keep, 'rows': rows, 'read': datetime.date.today().isoformat(), 'names': names}, f, ensure_ascii=False)
        print(f"{c['id']}: {rows} rows, {len(names)} different names, {odd} rows without a usable name, {time.time() - t:.0f} s", flush=True)
