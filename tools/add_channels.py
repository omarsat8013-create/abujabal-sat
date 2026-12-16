#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بيضيف سجلات ملفات القنوات (kind=channels) من مسح masrawysat للكتالوج. لينكات بس، من غير تحميل."""
import json, re, os, sys, html, glob, hashlib, datetime
scan = os.path.expanduser('~/scan')
since = datetime.datetime(2026, 9, 1).timestamp()
today = datetime.date.today().isoformat()
FAM = {'1158':'gx','1159':'gx','1161':'gx','576':'gx','721':'gx','460':'sunplus','942':'sunplus','708':'ali','79':'ali','977':'montage'}
SKIP = re.compile(r'upload|loader|لودر|demo|user_db|معلومات الجهاز|\.jpg|\.png', re.I)
REQ = re.compile(r'مطلوب|ممكن|يرج[يى]|ارجو|رجاء|الرجاء|الرجا|برجا|السلام|محتاج|عايز|أريد|اريد|طلب|دمج|مشكل|ازاي|كيف|لو سمحتم|اذا سمحتم|تعديل')
EXT = ('.rar','.sdx','.bin','.udf','.abs','.zip','.db')
def clean(s): return re.sub(r'\s+',' ',html.unescape(s).replace('ـ','')).strip()
secname = {}
for f in glob.glob(scan+'/sections/f*.html'):
    s = open(f, encoding='cp1256', errors='replace').read()
    m = re.search(r'<title>(.*?)</title>', s, re.S)
    secname[os.path.basename(f)[1:-5]] = clean(re.sub(r'\s*-\s*مصراوى سات\s*$','',m.group(1))) if m else ''
sp = {t['tid']: t for t in json.load(open(scan+'/sections_parsed.json'))}
atts = json.load(open(scan+'/thread_atts.json'))
dls = json.load(open(scan+'/dlstate.json')) if os.path.exists(scan+'/dlstate.json') else {}
out = []
for t in atts:
    sec = sp.get(t['tid'])
    if not sec: continue
    title = clean(t['title'])
    _names = ' '.join(x['name'] for x in t['atts'])
    _pack = bool(re.search(r'(AR|EN|عرب[ىي]|انجل[يى]ز[ىي]|[إا]سلام|مسيح)\s*[\.\-]?\s*(Muslim|Christian|مسلم|مسيح[ىي])', _names, re.I)) \
        or bool(re.search(r'إسلام|اسلام|مسيح|نايل ?سات|متحرك', _names))
    if REQ.search(title) or not (('قنوات' in title) or ('ملفات' in title) or _pack): continue
    fs = [x for x in t['atts'] if os.path.splitext(x['name'])[1].lower() in EXT and not SKIP.search(x['name'])]
    if not fs: continue
    d = max(x['d'] for x in fs)
    if d < since: continue
    fam = FAM.get(sec['fid'], 'other')
    if fam == 'other':
        if re.search(r'GX|جى ?اكس|جي ?اكس', title, re.I): fam = 'gx'
        elif re.search(r'\bALI\b|ALI ?3\d{3}', title, re.I): fam = 'ali'
        elif re.search(r'مونتاج|montage|HS1\d{3}', title, re.I): fam = 'montage'
    url = 'https://masrawysat.com/vb/showthread.php?t=' + t['tid']
    exts = sorted({os.path.splitext(x['name'])[1][1:].lower() for x in fs})
    mir = []
    for aid, v in dls.items():
        if v['tid'] == t['tid'] and not v['bad'] and v['size'] > 1000 and 'upload' not in v['name'].lower() and abs(v['size']-v['forum_size']) < 300:
            ext = os.path.splitext(v['name'])[1].lower() or '.bin'
            mir.append({'name': v['name'], 'url': 'dl/ch/%s%s' % (aid, ext), 'sha256': v['sha256'], 'size': v['size']})
    out.append({
        'id': 'ch' + hashlib.sha1(url.encode()).hexdigest()[:14],
        'models': [title[:140]],
        'brand': secname.get(sec['fid'], '') + ' (masrawysat forum section)',
        'chip': 'unknown', 'family': fam, 'kind': 'channels', 'format': '/'.join(exts),
        'size': sum(x['size'] for x in fs), 'sha256': '', 'level': 'unverified', 'link': 'needs_account',
        'source': 'مصراوي سات (masrawysat.com)', 'source_page': url, 'open_url': url,
        'fetched_at': today, 'posted': datetime.date.fromtimestamp(d).isoformat(),
        'files': [x['name'] for x in fs][:12], 'file_count': len(fs), **({'dls': mir} if mir else {})})
def norm(r):
    t = re.sub(r'\d{1,4}\s*[-/.\\]+\s*\d{1,2}\s*[-/.\\]+\s*\d{2,4}', ' ', r['models'][0])
    t = re.sub(r'بتاريخ|بتاريـخ|اليوم|احدث|أحدث|حصريا|حصري|جديد', ' ', t)
    t = re.sub(r'[^\w]+', ' ', t)
    return r['brand'] + '|' + re.sub(r'\s+', ' ', t).strip().lower()
groups = {}
for r in out: groups.setdefault(norm(r), []).append(r)
sup = []
for k, g in groups.items():
    if len(g) > 1:
        g.sort(key=lambda r: r['posted'], reverse=True)
        for r in g[1:]: sup.append({'id': r['id'], 'by': g[0]['id'], 'title': r['models'][0][:60], 'posted': r['posted'], 'newer': g[0]['posted']})
json.dump(sup, open('/tmp/superseded.json', 'w'), ensure_ascii=False)
print('superseded', len(sup))
s = open('catalog.js', encoding='utf8').read()
j = json.loads(s[s.index('{'):s.rindex('}')+1])
have = {r['source_page'] for r in j['records'] if r.get('kind') == 'channels'}
old = [r for r in j['records'] if r.get('kind') != 'channels']
new = [r for r in out if r['source_page'] not in have]
json.dump(old + out, open('/tmp/items.json','w'), ensure_ascii=False)
print('old', len(old), 'channels', len(out), 'new', len(new))
import collections; print(collections.Counter(r['family'] for r in out))
