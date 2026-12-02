# URL map for the SEO team: every page (from the built sitemap and its pre-rendered HTML) and every old-site redirect.
import json, re, html, sys
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.table import Table, TableStyleInfo

root = Path(__file__).resolve().parent.parent
dist = root / 'dist'
SITE = 'https://envisys.vercel.app'
locs = re.findall(r'<loc>(.*?)</loc>', (dist / 'sitemap.xml').read_text(encoding='utf8'))

def section(path):
    if path == '/': return 'Home'
    seg = path.strip('/').split('/')
    names = {'products': 'Products', 'blog': 'Blog', 'standards': 'Standards', 'verticals': 'Verticals', 'industries': 'Industries'}
    return names.get(seg[0], 'Company')

def meta(text, pat):
    m = re.search(pat, text, re.S | re.I)
    return html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip() if m else ''

pages = []
for u in locs:
    path = u.replace(SITE, '') or '/'
    f = dist / ('index.html' if path == '/' else path.strip('/') + '.html')
    t = f.read_text(encoding='utf8') if f.exists() else ''
    types = sorted(set(re.findall(r'"@type"\s*:\s*"(\w+)"', t)))
    words = len(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', t, flags=re.S)).split())
    pages.append([section(path), path, path.count('/') if path != '/' else 0, meta(t, r'<title>(.*?)</title>'),
                  meta(t, r'<meta name="description" content="(.*?)"'), meta(t, r'<h1[^>]*>(.*?)</h1>'),
                  meta(t, r'<link rel="canonical" href="(.*?)"'), ', '.join(types), words])
order = ['Home', 'Company', 'Products', 'Verticals', 'Industries', 'Standards', 'Blog']
pages.sort(key=lambda r: (order.index(r[0]), r[2], r[1]))

redirects = json.loads((root / 'vercel.json').read_text(encoding='utf8'))['redirects']
seen, red = set(), []
for r in redirects:
    src = r['source'].rstrip('/') or '/'
    if src in seen or src == r['destination']: continue  # each old URL is listed with and without the trailing slash; both redirect
    seen.add(src); red.append([src, r['destination'], 308 if r.get('permanent') else 307])

wb = Workbook()
def sheet(ws, head, rows, widths):
    ws.append(head)
    for r in rows: ws.append(r)
    for i, w in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = w
    for c in ws[1]: c.font = Font(name='Arial', bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='0D2340')
    for row in ws.iter_rows(min_row=2):
        for c in row: c.font = Font(name='Arial'); c.alignment = Alignment(vertical='top', wrap_text=c.column_letter in 'DEF')
    ws.freeze_panes = 'A2'
    tab = Table(displayName=ws.title.replace(' ', ''), ref=f'A1:{chr(64 + len(head))}{len(rows) + 1}')
    tab.tableStyleInfo = TableStyleInfo(name='TableStyleLight9', showRowStripes=True); ws.add_table(tab)

ws = wb.active; ws.title = 'Read me'
for line in [
    ['Envisys website: URL map'], [''],
    ['Live address (for now)', SITE], ['Final address', 'https://envisystech.com (after the domain move)'],
    ['Pages', len(pages)], ['Old-site redirects', len(red)], [''],
    ['Rules the site follows'],
    ['', 'Clean URLs: no .html, no trailing slash. /products/et/ redirects (308) to /products/et.'],
    ['', 'Every page is pre-rendered: its text, title, description, canonical and structured data are in the HTML (no JavaScript needed).'],
    ['', 'Canonical = the page\'s own URL on every page. sitemap.xml lists every page; robots.txt allows all crawlers, AI crawlers included.'],
    ['', 'Old WordPress URLs (envisystech.com) redirect permanently to their new page: see the Redirects tab.'],
    ['', 'Blog posts are written in the CMS (Sanity); a new post gets /blog/<slug> and joins the sitemap on the next build.'],
    [''], ['Tabs'], ['', 'Pages: every URL with its section, title, description, H1, structured data types and word count.'],
    ['', 'Structure: the site tree.'], ['', 'Redirects: old URL to new URL.'],
]: ws.append(line)
ws['A1'].font = Font(name='Arial', bold=True, size=14)
for c in ('A8', 'A15'): ws[c].font = Font(name='Arial', bold=True)
ws.column_dimensions['A'].width = 24; ws.column_dimensions['B'].width = 110

sheet(wb.create_sheet('Pages'), ['Section', 'URL path', 'Depth', 'Title', 'Meta description', 'H1', 'Canonical', 'Structured data', 'Words in HTML'],
      pages, [12, 46, 7, 48, 70, 40, 52, 40, 13])

st = wb.create_sheet('Structure')
st.append(['Site tree']); st['A1'].font = Font(name='Arial', bold=True, size=13)
cur = None
for p in pages:
    if p[0] != cur:
        cur = p[0]; n = sum(1 for q in pages if q[0] == cur)
        st.append(['']); st.append([f'{cur}  ({n} page{"s" * (n > 1)})']); st.cell(st.max_row, 1).font = Font(name='Arial', bold=True)
    st.append(['    ' * p[2] + p[1], p[3]])
st.column_dimensions['A'].width = 60; st.column_dimensions['B'].width = 70

sheet(wb.create_sheet('Redirects'), ['Old URL (envisystech.com)', 'New URL', 'Status'], red, [70, 50, 9])

out = Path(sys.argv[1])
wb.save(out)
assert len(pages) == len(locs) and all(p[3] for p in pages), 'every sitemap page must have a title'
print('pages', len(pages), 'redirects', len(red), '->', out)
