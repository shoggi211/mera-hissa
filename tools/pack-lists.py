# Turns the lists read by auto_lists.py, plus the ones in data/*.json, into two small files the app loads:
#   data/pack/lists.json     one entry per list: company, title, link, year
#   data/pack/names.txt.gz   one line per name: NAME <tab> list:page list:page ...
#   python -X utf8 tools/pack-lists.py <auto output folder> <index.jsonl> <folder of files>
# Lists packed before keep their details (data/archive-work/lists-read.json), so only the original files of new lists are needed.
# A company repeats most names every year. Each name keeps its newest place per company and kind of list, so the app stays small.
import collections, glob, gzip, io, json, os, re, sys, zipfile

SHARES = re.compile(r'folio|dividend|iepf|investor education|unclaimed|un-?paid|share ?holder|dp ?id|client id|warrant', re.I)
SHARES_MOVED = re.compile(r'\bshares\s+(?:\w+\s+){0,5}?transfer\w*\s+(?:\w+\s+){0,4}?(?:iepf|investor)', re.I) # not 'unpaid dividend transferred to IEPF', which is money, not shares
MONEY_MOVED = re.compile(r'dividend\s+amounts?\s+transfer', re.I)
OTHER = re.compile(r'provident|gratuity|employee|staff|candidate|vendor|dealer|distributor|director identification|scrutini[sz]er|attendance|fixed deposit|kyc', re.I)
STOP = set('LIMITED LTD THE AND INDIA INDIAN COMPANY CO OF INDUSTRIES CORPORATION PRIVATE PVT ENTERPRISES'.split())
SMALL = {'and', 'of', 'the', 'for'}


WORDS = set('SUN ION JAY RAJ NEW OIL TEA GAS RAM OM LUX CAN AIR ALL SKY MAN SEA SAT JAI SRI AGE BIG INK TIP ACE ONE RED TOP KAY LEE RAY THE SAI ZEN ALU'.split())
CAPS = set('ICICI IDFC IFCI RACL IDBI ITDC CEAT GOCL KDDL NACL NESCO HOEC TAAL'.split())
# websites shared by several companies, where the link or the heading settles whose list it is
WHOSE = {'tataconsumer.com': 'Tata Consumer Products', 'pidilite.com': 'Pidilite Industries Limited', 'hbportfolio.com': 'HB Portfolio', 'mukand.com': 'Mukand', 'religare.com': 'Religare Enterprises', 'indiabulls.com': 'Indiabulls'}

# on shared websites, a registration number or short name in the link says it as clearly
IN_LINK = [('itdc\\.co\\.in/.*IEPF-2', 'INDIA TOURISM DEVELOPMENT CORPORATION LIMITED'), ('/RHL_', 'Rane Holdings Limited'), ('BHIL', 'Bajaj Holdings & Investment Limited'), ('DSIL|Statment-of-unpaid', 'Dwarikesh Sugar Industries Limited'), ('TexRail', 'Texmaco Rail & Engineering Limited'), ('INVST_REPORT_21072025_422', 'Gallantt Ispat Limited'), ('L27104MH1973PLC016350|-KSL\\.pdf', 'KALYANI STEELS LTD'), ('IEPF-2_ITDC_', 'INDIA TOURISM DEVELOPMENT CORPORATION LIMITED'), ('HARIYANA(%20| )SHIP', 'HARIYANA SHIP-BREAKERS LIMITED'), ('/PPPL-List', 'PUDUMJEE PAPER PRODUCTS LIMITED')]

# A list that prints the company's registration number needs no guessing.
BY_CIN = {'L51109WB1998PLC087076': 'McLeod Russel India Limited', 'L65993TN2004PLC052856': 'Rane (Madras) Limited', 'L35999TN1936PLC002202': 'Rane Holdings Limited', 'L45202PB2006PLC029968': 'Nahar Capital and Financial Services Limited', 'L36100MH2010PLC292722': 'Borosil Limited',
          'L17118RJ1984PLC003173': 'Sangam (India) Limited', 'L99999MH1863PLC000002': 'Bombay Burmah Trading Corporation Limited', 'L72200PN1988PLC068972': 'Indo Count Industries Limited',
          'L21098PN2015PLC153717': 'Pudumjee Paper Products Limited', 'L27104MH1973PLC016350': 'Kalyani Steels Ltd', 'L15420PN1933PLC133303': 'Tilaknagar Industries Limited'}
KEPT = 'data/archive-work/lists-read.json'


def nice(n):
    """HIMATSINGKA SEIDE LIMITED becomes Himatsingka Seide Limited; short letter groups such as KEI stay capitals."""
    n = re.sub(r'\s*\((?!india)[^)]*\)', '', n, flags=re.I).strip(' .'); out = []
    for i, w in enumerate(re.sub(r'\s+\)', ')', n).split()):
        c = re.sub('[^A-Z]', '', w.upper())
        if i and w.lower() in SMALL: w = w.lower()
        elif c in ('LTD', 'PVT'): w = w.capitalize()
        elif re.search(r'\d|&', w) or '.' in w.strip('.') or c in CAPS or (len(c) < 4 and c not in WORDS) or (len(c) < 6 and not re.search('[AEIOUY]', c)): w = w.upper()
        else: w = '-'.join(x[:1].upper() + x[1:].lower() if x[:1] != '(' else '(' + x[1:].capitalize() for x in w.split('-'))
        out.append(w)
    return re.sub(r'( (Private|Pvt|Limited|Ltd)\b\.?)+$', '', ' '.join(out))


HEADING = re.compile(r'un-?(paid|claimed)|\biepf\b|^note\b|dividend (amount|for)|redemption amount|protec.{1,3}on fund', re.I)
HOME = re.compile(r'\b(vill|village|plot|flat|c\Wo|r\Wo|h\.? ?no|house no|room no|near|opp|taluka|dist|bldg|building|bungalow|soc|society|apartments?|(at|and) post|floor)\b(?!.*\b(ltd|limited|pvt|trust|bank|co|company|fund|finance|securities|investments?)\b)', re.I)


def tidy(n):
    """Takes off what the list printed around a name: a row or share number, a bank account, a zero typed for the letter O. None when it is no name."""
    if HEADING.search(n): return None
    w = n.split()
    if sum(x == y for x, y in zip(w, w[1:])) > 1: n = ' '.join(x for i, x in enumerate(w) if not i or x != w[i - 1]) # bold print made by printing every word twice
    at = not re.search(r'co-?op|housing|society ltd', n, re.I) and HOME.search(n)
    if at and len(n[:at.start()].split()) > 1: # an address ran into the name; the app never shows addresses
        n = n[:at.start()].strip(' ,-')
        if len(n) > 40: n = ' '.join(n.split()[:3])
    if not re.search(r'[\d\\]', n): return n
    n = re.sub(r'(?<=[A-Za-z])0+(?=[A-Za-z])|(?<=[A-Za-z]{2})0$', lambda m: 'O' * len(m[0]), n)
    n = re.sub(r'(?<=[A-Z])99(?=[A-Z]|\b)', 'IN', n) # one registrar's lists print S99GH for SINGH
    n = re.sub(r'\s+(SB\s+|A/C\s.*?)?\d+\s.*\bBANK\b.*$', '', re.sub(r'^\d+[\s.)]+(?=[A-Za-z])', '', n), flags=re.I)
    if not re.search(r'\b(FUND|TRUST|SCHEME|MF|SERIES|PLAN)\b', n, re.I): n = re.sub(r'(?<=[A-Za-z.])[\s,\-]*\d[\d.,/\-]*[A-Z]?\W*$', '', n)
    n = n.strip(' ,-/')
    return None if '\\' in n or len(re.findall(r'\d', n)) > 3 or len(re.findall('[A-Za-z]', n)) < 3 else n


def first_text(b):
    """The top of the first page or sheet, to see what the list is and whose."""
    try:
        if b'%PDF' in b[:1024]:
            import pymupdf
            from auto_lists import unscramble
            d = pymupdf.open(stream=b, filetype='pdf')
            return ' '.join(' '.join(w[4] for w in fixed) if (fixed := unscramble(d[i])) else d[i].get_text() for i in range(min(2, len(d))))[:40000]
        if b[:4] == b'PK\x03\x04':
            z = zipfile.ZipFile(io.BytesIO(b))
            if any(n.startswith('xl/') for n in z.namelist()):
                import openpyxl, warnings; warnings.simplefilter('ignore')
                w = openpyxl.load_workbook(io.BytesIO(b), read_only=True, data_only=True)
                return ' '.join(str(x) for s in w.worksheets[:3] for r in s.iter_rows(max_row=25, values_only=True) for x in r if x is not None)[:9000]
            m = [i for i in z.infolist() if not i.is_dir()]; return ' '.join(i.filename for i in m) + ' ' + (first_text(z.read(m[0])) if m and m[0].file_size < 5e7 else '')
        if b[:4] == b'\xd0\xcf\x11\xe0':
            from xls import sheets
            return ' '.join(str(x) for s in list(sheets(b).values())[:3] for r in sorted(s)[:25] for x in s[r].values())[:9000]
    except Exception: pass
    return b[:3000].decode('latin1') if b[:1] not in (b'P', b'\xd0', b'%') else ''


def top_of(path):
    from auto_lists import KNOWN, known as learn
    KNOWN or learn('data')
    with open(path, 'rb') as h: return first_text(h.read())


def tops(folder, ids):
    """The first page of every new list, several files at a time, kept beside the originals so that packing again is quick."""
    from concurrent.futures import ProcessPoolExecutor
    store = folder + '/first-pages.json'; have = {}
    if os.path.exists(store):
        with open(store, encoding='utf-8') as f: have = json.load(f)
    ids = [i for i in ids if i not in have]
    if ids:
        with ProcessPoolExecutor(6) as pool: have.update(zip(ids, pool.map(top_of, [f'{folder}/{i}.bin' for i in ids], chunksize=4)))
        with open(store, 'w', encoding='utf-8') as f: json.dump(have, f, ensure_ascii=False)
    return have


def owner(site_companies, text):
    """Some sites serve several companies. Take the one the list names, or none if that is unclear."""
    if len({n for n in site_companies}) == 1: return site_companies[0]
    t = re.sub(r'[^A-Z]+', ' ', text.upper()); hit = []
    for n in set(site_companies):
        w = [x for x in re.findall('[A-Z]+', n.upper()) if x not in STOP]
        if w and re.search(r'\b' + r'\W+(?:AND )?'.join(w) + r'\b', t): hit.append(n)
    hit.sort(key=len) # 'Mukand Engineers' also contains 'Mukand', so the longer name wins
    key = lambda n: set(re.findall('[A-Z]+', n.upper())) - STOP
    return hit[-1] if hit and all(key(h) <= key(hit[-1]) for h in hit) else None


def years_in(t): return [y for y in (int(a) for a in re.findall(r'(?<!\d)(?:[0-3]\d[01]\d)?(20[012]\d)(?!\d)', t)) if 2005 <= y <= 2026]


def year_of(r, label, text):
    """(year to sort by, year to print). A year is printed only when the list or its link says it, never from the upload folder."""
    said = years_in(label) or years_in(text[:2500])
    return (max(said), max(said)) if said else (r.get('year') or 0, 0)


def main(auto, index, folder):
    h = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [h, os.path.join(h, "..", "lib")]
    by = collections.defaultdict(list)
    with open('data/archive-work/sites/companies.json', encoding='utf-8') as f:
        for _, n, ds in json.load(f):
            for d in ds: by[d].append(n)
    with open(index, encoding='utf-8') as f: src = {r['file']: r for r in map(json.loads, f)}
    known = {}
    for f in ('data/pack/lists.json', KEPT):
        if os.path.exists(f):
            with open(f, encoding='utf-8') as h: known.update({l['id']: l for l in json.load(h)})
    lists, names, why = [], collections.defaultdict(list), collections.Counter()
    for f in sorted(glob.glob('data/*.json')): # the lists read and checked one by one earlier
        with open(f, encoding='utf-8') as h: l = json.load(h)
        i = len(lists); lists.append({k: l[k] for k in ('id', 'company', 'title', 'source', 'year', 'unit', 'trail', 'years') if k in l}); lists[i].setdefault('year', max(years_in(l['title']), default=0))
        for n in l['names']: names[n['n']].append((i, n['p'], n.get('t')))
    clean = {}
    def put(found, i):
        for raw, p in found:
            if raw not in clean: clean[raw] = tidy(raw)
            n = clean[raw]
            if n and (not names[n] or names[n][-1][0] != i): names[n].append((i, p, None))
    left, same = [], {re.sub(r'\W|limited$', '', l['company'].lower()): l['company'] for l in lists}
    here = {os.path.basename(f)[:-5] for f in glob.glob(auto + '/*.json')}
    text_of = tops(folder, sorted(i for i in src if i in here and i not in known and os.path.exists(f'{folder}/{i}.bin')))
    for f in sorted(glob.glob(auto + '/*.json')):
        with open(f, encoding='utf-8') as h: m = json.load(h)
        if m['verdict'] != 'good': continue
        if m['file'] in known:
            i = len(lists); lists.append(known[m['file']]); same.setdefault(re.sub(r'\W|limited$', '', known[m['file']]['company'].lower()), known[m['file']]['company'])
            put(m['list'], i)
            continue
        if m['file'] not in src: why['left out before'] += 1; continue
        r = src[m['file']]
        text = text_of[m['file']]
        label = re.sub(r'%20|[_\-+.]+', ' ', r['url'].split('/')[-1]) + ' ' + r['text']
        company = WHOSE.get(r['site']) or next((n for p, n in IN_LINK if re.search(p, r['url'])), None) or next((n for c, n in BY_CIN.items() if c in text), None) or owner(by.get(r['site']) or [r['company']], text[:1500] + ' ' + label)
        reason = 'company unclear' if not company else 'not a shareholder list' if not SHARES.search(text + label) or len(OTHER.findall(label + text[:500])) > 1 else ''
        if reason: why[reason] += 1; left.append((reason, r['site'], m['names'])); continue
        y, said = year_of(r, label, text); moved = not MONEY_MOVED.search(text) and re.search(r'iepf|transfer|investor education', label + ' ' + text[:1500], re.I) and not re.search(r'dividend', label, re.I) or SHARES_MOVED.search(text)
        i = len(lists); lists.append({'id': m['file'], 'company': same.setdefault(re.sub(r'\W|limited$', '', nice(company).lower()), nice(company)), 'title': ('Shares moved or due to move to the government fund' if moved else 'Unpaid dividend list') + (f', {said}' if said else ''), 'source': r['url'], 'year': y, **({'unit': 'row'} if m['unit'] == 'row' else {})})
        put(m['list'], i)
    with open(KEPT, 'w', encoding='utf-8') as f: json.dump(lists, f, ensure_ascii=False, separators=(',', ':'))
    names = {n: v for n, v in names.items() if v}
    total, kind = sum(map(len, names.values())), [(l['company'], l['title'].startswith('Shares')) for l in lists]
    for n, places in names.items():
        best = {}
        for x in places:
            k = (kind[x[0]], x[0] if x[2] is not None else -1) # lists compared year by year keep all their places
            if k not in best or lists[x[0]]['year'] > lists[best[k][0]]['year']: best[k] = x
        names[n] = sorted(best.values(), key=lambda x: x[0])
    used = sorted({x[0] for v in names.values() for x in v}); at = {i: j for j, i in enumerate(used)}
    print(len(lists), 'lists read,', total, 'entries in them')
    lists = [lists[i] for i in used]; names = {n: [(at[i], p, t) for i, p, t in v] for n, v in names.items()}
    os.makedirs('data/pack', exist_ok=True)
    with open('data/pack/lists.json', 'w', encoding='utf-8') as f: json.dump(lists, f, ensure_ascii=False, separators=(',', ':'))
    text = '\n'.join(n + '\t' + ' '.join(f"{i}:{p or 0}" + (f':{t}' if t is not None else '') for i, p, t in names[n]) for n in sorted(names))
    with open('data/pack/names.txt.gz', 'wb') as f: f.write(gzip.compress(text.encode(), 9, mtime=0))
    print(len(lists), 'lists,', len({l['company'] for l in lists}), 'companies,', sum(map(len, names.values())), 'entries,', len(names), 'different names,', round(os.path.getsize('data/pack/names.txt.gz') / 1e6, 2), 'MB; left out', dict(why))
    return left


if __name__ == '__main__':
    for x in main(*sys.argv[1:4]): print('  left out:', *x)
