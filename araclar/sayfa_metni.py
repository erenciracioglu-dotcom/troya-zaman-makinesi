# Archive.org taramalarinin OCR metnini basili sayfa numarasiyla eslestirir.
# Kullanim: python sayfa_metni.py  -> arastirma/ham/*_sayfalar.json
import re, json, gzip, os, html
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'arastirma', 'ham')

def basili(pjson):
    d = json.load(open(pjson, encoding='utf-8'))
    return {p['leafNum']: p['pageNumber'] for p in d['pages']}

def djvu(xml, pjson, cikti):
    s = open(xml, encoding='utf-8', errors='replace').read()
    nums = basili(pjson); out = []
    for m in re.finditer(r'<OBJECT[^>]*?>(.*?)</OBJECT>', s, re.S):
        b = m.group(1); f = re.search(r'name="PAGE" value="([^"]+)"', b)
        leaf = int(re.search(r'_(\d{4})\.djvu', f.group(1)).group(1)) if f else None
        lines = []
        for l in re.findall(r'<LINE>(.*?)</LINE>', b, re.S):
            lines.append(' '.join(html.unescape(w) for w in re.findall(r'<WORD[^>]*>(.*?)</WORD>', l, re.S)))
        out.append({'leaf': leaf, 'sayfa': nums.get(leaf, ''), 'metin': '\n'.join(lines)})
    json.dump(out, open(cikti, 'w', encoding='utf-8'), ensure_ascii=False)
    print(cikti, len(out))

def hocr(txt, idx, pjson, cikti):
    b = gzip.open(txt, 'rb').read(); ix = json.load(gzip.open(idx)); nums = basili(pjson); out = []
    for i, (a, z, *_ ) in enumerate(ix):
        out.append({'leaf': i, 'sayfa': nums.get(i, ''), 'metin': b[a:z].decode('utf-8', 'replace')})
    json.dump(out, open(cikti, 'w', encoding='utf-8'), ensure_ascii=False); print(cikti, len(out))

if __name__ == '__main__':
    os.chdir(H)
    djvu('d02_djvu.xml', 'dorpfeld1902_pages.json', 'dorpfeld1902_sayfalar.json')
    for k in ('ilioscitycountry00schl', 'trojaresults00schl'):
        hocr(k + '_search.txt.gz', k + '_pageindex.json.gz', k + '_pages.json', k + '_sayfalar.json')
