# Turns the lists read by auto_lists.py, plus the ones in data/*.json, into two small files the app loads:
#   data/pack/lists.json     one entry per list: company, title, link, year
#   data/pack/names.txt.gz   one line per name: NAME <tab> list:page list:page ...
#   python -X utf8 tools/pack-lists.py <auto output folder> <index.jsonl> <folder of files>
# Lists packed before keep their details (data/archive-work/lists-read.json), so only the original files of new lists are needed.
# A company repeats most names every year. Each name keeps its newest place per company and kind of list, so the app stays small.
import collections, glob, gzip, io, json, os, re, sys, zipfile

SHARES = re.compile(r'folio|dividend|iepf|investor education|unclaimed|un-?paid|share ?holder|dp ?id|client id|warrant', re.I)
OTHER = re.compile(r'provident|gratuity|employee|staff|candidate|vendor|dealer|distributor|director identification|scrutini[sz]er|attendance|fixed deposit|kyc', re.I)
STOP = set('LIMITED LTD THE AND INDIA INDIAN COMPANY CO OF INDUSTRIES CORPORATION PRIVATE PVT ENTERPRISES'.split())
SMALL = {'and', 'of', 'the', 'for'}


WORDS = set('SUN ION JAY RAJ NEW OIL TEA GAS RAM OM LUX CAN AIR ALL SKY MAN SEA SAT JAI SRI AGE BIG INK TIP ACE ONE RED TOP KAY LEE RAY THE SAI ZEN ALU'.split())
CAPS = set('ICICI IDFC IFCI RACL IDBI ITDC CEAT GOCL KDDL NACL NESCO HOEC TAAL'.split())
# websites shared by several companies, where the link or the heading settles whose list it is
WHOSE = {'hbportfolio.com': 'HB Portfolio', 'mukand.com': 'Mukand', 'religare.com': 'Religare Enterprises', 'indiabulls.com': 'Indiabulls'}

# on shared websites, a registration number or short name in the link says it as clearly
IN_LINK = [('L27104MH1973PLC016350|-KSL\\.pdf', 'KALYANI STEELS LTD'), ('IEPF-2_ITDC_', 'INDIA TOURISM DEVELOPMENT CORPORATION LIMITED'), ('HARIYANA(%20| )SHIP', 'HARIYANA SHIP-BREAKERS LIMITED'), ('/PPPL-List', 'PUDUMJEE PAPER PRODUCTS LIMITED')]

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


def first_text(b):
    """The top of the first page or sheet, to see what the list is and whose."""
    try:
        if b'%PDF' in b[:1024]:
            import pymupdf
            d = pymupdf.open(stream=b, filetype='pdf'); return ' '.join(d[i].get_text() for i in range(min(2, len(d))))[:9000]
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


def years_in(t): return [y for y in (int(a) for a in re.findall(r'(?<!\d)(20[012]\d)(?!\d)', t)) if 2005 <= y <= 2026]


def year_of(r, label, text):
    """(year to sort by, year to print). A year is printed only when the list or its link says it, never from the upload folder."""
    said = years_in(label) or years_in(text[:2500])
    return (max(said), max(said)) if said else (r.get('year') or 0, 0)


def main(auto, index, folder):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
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
    left, same = [], {re.sub(r'\W|limited$', '', l['company'].lower()): l['company'] for l in lists}
    for f in sorted(glob.glob(auto + '/*.json')):
        with open(f, encoding='utf-8') as h: m = json.load(h)
        if m['verdict'] != 'good': continue
        if m['file'] in known:
            i = len(lists); lists.append(known[m['file']]); same.setdefault(re.sub(r'\W|limited$', '', known[m['file']]['company'].lower()), known[m['file']]['company'])
            for n, p in m['list']: names[n].append((i, p, None))
            continue
        if m['file'] not in src: why['left out before'] += 1; continue
        r = src[m['file']]
        with open(f"{folder}/{m['file']}.bin", 'rb') as h: text = first_text(h.read())
        label = re.sub(r'%20|[_\-+.]+', ' ', r['url'].split('/')[-1]) + ' ' + r['text']
        company = WHOSE.get(r['site']) or next((n for p, n in IN_LINK if re.search(p, r['url'])), None) or owner(by.get(r['site']) or [r['company']], text[:1500] + ' ' + label)
        reason = 'company unclear' if not company else 'not a shareholder list' if not SHARES.search(text + label) or len(OTHER.findall(label + text[:500])) > 1 else ''
        if reason: why[reason] += 1; left.append((reason, r['site'], m['names'])); continue
        y, said = year_of(r, label, text); moved = re.search(r'iepf|transfer|investor education', label + ' ' + text[:1500], re.I) and not re.search(r'dividend', label, re.I)
        i = len(lists); lists.append({'id': m['file'], 'company': same.setdefault(re.sub(r'\W|limited$', '', nice(company).lower()), nice(company)), 'title': ('Shares moved or due to move to the government fund' if moved else 'Unpaid dividend list') + (f', {said}' if said else ''), 'source': r['url'], 'year': y, **({'unit': 'row'} if m['unit'] == 'row' else {})})
        for n, p in m['list']: names[n].append((i, p, None))
    with open(KEPT, 'w', encoding='utf-8') as f: json.dump(lists, f, ensure_ascii=False, separators=(',', ':'))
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
