#!/usr/bin/env python3
"""Thu thập dữ liệu công khai của thangnghiem.vn làm tư liệu cho dự án.

Nguồn: API công khai mà chính trang thangnghiem.vn gọi (/api/portal/*), cộng với
HTML các trang tĩnh. Mọi thông tin tài khoản (email, mã băm mật khẩu, số điện
thoại, lần đăng nhập) bị lọc bỏ trước khi ghi ra đĩa.

Chạy từ thư mục gốc dự án, theo thứ tự:
  python -I -X utf8 tools/thangnghiem_crawler/crawl.py --out D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn data
  python -I -X utf8 tools/thangnghiem_crawler/crawl.py --out D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn images
  python -I -X utf8 tools/thangnghiem_crawler/crawl.py --out D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn export

Mỗi bước chạy lại được: file đã tải sẽ được bỏ qua (dùng --refresh để tải lại JSON).
"""
import argparse
import csv
import hashlib
import html
import json
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from html.parser import HTMLParser

BASE = 'https://thangnghiem.vn'
CDN_HOST = 'cdn-gameportal.qimbot.com'
UA = ('Mozilla/5.0 (compatible; ThangNghiemArchive/1.0; '
      'thu thap tu lieu cho du an website chua Thang Nghiem)')

STATIC_PAGES = {
    'trang-chu': '/',
    'tin-tuc': '/tin-tuc',
    'gioi-thieu': '/gioi-thieu',
    'lich-su-chua': '/gioi-thieu/lich-su-chua',
    'vien-chu-tung-lam': '/gioi-thieu/vien-chu-tung-lam',
    'lien-he': '/lien-he',
    'video': '/video',
}
SITE_FILES = ['/robots.txt', '/sitemap.xml']

# Trường của đối tượng người dùng không được ghi ra đĩa.
SENSITIVE_KEYS = {'password_hash', 'password', 'email', 'phone', 'last_login_at',
                  'token', 'refresh_token', 'reset_token', 'reset_password_token'}

_print_lock = threading.Lock()


def log(*args):
    with _print_lock:
        print(*args, flush=True)


# ---------------------------------------------------------------- HTTP

def quote_url(url):
    return urllib.parse.quote(url, safe=":/?&=%#@+,;~!$*'()[]")


def http_get(url, timeout=60, retries=4):
    """Trả về (status, bytes, content_type). 4xx cố định thì không thử lại."""
    err = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(quote_url(url), headers={'User-Agent': UA, 'Accept': '*/*'})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.status, r.read(), r.headers.get('Content-Type', '')
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404, 410):
                return e.code, b'', ''
            err = e
        except Exception as e:  # mạng chập chờn, timeout
            err = e
        time.sleep(2 ** attempt)
    raise RuntimeError(f'GET {url} thất bại: {err}')


def get_json(path):
    status, body, _ = http_get(BASE + path)
    if status != 200:
        raise RuntimeError(f'GET {path} -> {status}')
    return json.loads(body.decode('utf-8'))


# ---------------------------------------------------------------- tiện ích

def sanitize(o):
    """Bỏ thông tin tài khoản khỏi mọi đối tượng người dùng lồng bên trong."""
    if isinstance(o, dict):
        is_user = 'password_hash' in o or 'full_name' in o or 'last_login_at' in o
        return {k: sanitize(v) for k, v in o.items()
                if k != 'password_hash' and not (is_user and k in SENSITIVE_KEYS)}
    if isinstance(o, list):
        return [sanitize(x) for x in o]
    return o


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, path)


def read_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def fetch_all_pages(path, limit=100):
    """Gom mọi trang của một endpoint danh sách có meta.totalPages."""
    items, seen, page, total = [], set(), 1, None
    while True:
        sep = '&' if '?' in path else '?'
        d = get_json(f'{path}{sep}page={page}&limit={limit}')
        meta = d.get('meta') or {}
        total = meta.get('total', total)
        for it in d.get('data') or []:
            if it.get('id') not in seen:
                seen.add(it.get('id'))
                items.append(it)
        if page >= (meta.get('totalPages') or 1):
            break
        page += 1
        time.sleep(0.3)
    return items, total


def parallel(fn, items, workers, label):
    done, failed = 0, []
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(fn, it): it for it in items}
        for fut in as_completed(futs):
            done += 1
            try:
                fut.result()
            except Exception as e:
                failed.append((futs[fut], str(e)))
            if done % 100 == 0 or done == len(items):
                log(f'  {label}: {done}/{len(items)} (lỗi {len(failed)})')
    return failed


# ---------------------------------------------------------------- HTML

class ContentParser(HTMLParser):
    """Đọc nội dung bài: ảnh, nhúng, liên kết, văn bản thuần và Markdown."""

    HEADINGS = {'h1', 'h2', 'h3', 'h4', 'h5', 'h6'}
    BLOCKS = {'p', 'div', 'section', 'article', 'figure', 'blockquote', 'ul', 'ol',
              'table', 'tr', 'header', 'footer'} | HEADINGS

    def __init__(self, img_local=None):
        super().__init__(convert_charrefs=True)
        self.img_local = img_local or (lambda u: None)
        self.images, self.embeds, self.links = [], [], []
        self.md, self.text = [], []
        self._href, self._skip = [], 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ('script', 'style'):
            self._skip += 1
            return
        if tag in self.HEADINGS:
            self.md.append('\n\n' + '#' * int(tag[1]) + ' ')
            self.text.append('\n\n')
        elif tag in self.BLOCKS:
            self.md.append('\n\n')
            self.text.append('\n\n')
        elif tag == 'br':
            self.md.append('  \n')
            self.text.append('\n')
        elif tag == 'li':
            self.md.append('\n- ')
            self.text.append('\n- ')
        elif tag in ('strong', 'b'):
            self.md.append('**')
        elif tag in ('em', 'i'):
            self.md.append('_')
        elif tag in ('td', 'th'):
            self.md.append(' | ')
            self.text.append(' | ')
        elif tag == 'figcaption':
            self.md.append('\n\n_Chú thích:_ ')
            self.text.append('\n')
        elif tag in ('img', 'source'):
            srcs = [a.get('src'), a.get('data-src')]
            for part in (a.get('srcset') or '').split(','):
                srcs.append(part.strip().split(' ')[0] if part.strip() else None)
            srcs = [s for s in srcs if s]
            for s in srcs:
                if not s.startswith('data:'):
                    self.images.append({'url': urljoin(s), 'alt': a.get('alt') or ''})
            if tag == 'img' and srcs:
                src = srcs[0]
                alt = (a.get('alt') or '').replace('\n', ' ').replace(']', ')')
                if src.startswith('data:'):
                    self.md.append('\n\n[ảnh nhúng dạng base64]\n\n')
                else:
                    target = self.img_local(urljoin(src)) or urljoin(src)
                    self.md.append(f'\n\n![{alt}]({target})\n\n')
        elif tag == 'iframe' or tag == 'video' or tag == 'embed':
            src = a.get('src') or a.get('data-src') or ''
            if src:
                self.embeds.append(urljoin(src))
                self.md.append(f'\n\n[Nội dung nhúng: {src}]\n\n')
        elif tag == 'a':
            href = a.get('href')
            self._href.append(href)
            if href:
                self.links.append(urljoin(href))
            self.md.append('[' if href else '')

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self._skip = max(0, self._skip - 1)
        elif tag in ('strong', 'b'):
            self.md.append('**')
        elif tag in ('em', 'i'):
            self.md.append('_')
        elif tag == 'a':
            href = self._href.pop() if self._href else None
            if href:
                self.md.append(f']({href})')
        elif tag in self.BLOCKS or tag == 'figcaption':
            self.md.append('\n\n')
            self.text.append('\n\n')

    def handle_data(self, data):
        if not self._skip:
            self.md.append(data)
            self.text.append(data)

    @staticmethod
    def _tidy(parts):
        s = ''.join(parts).replace('\xa0', ' ')
        s = re.sub(r'[ \t]+\n', '\n', s)
        s = re.sub(r'\n{3,}', '\n\n', s)
        s = re.sub(r'\*\*\s*\*\*|__', '', s)
        return s.strip()

    def markdown(self):
        return self._tidy(self.md)

    def plain(self):
        return self._tidy(self.text)


def urljoin(u):
    u = html.unescape(u.strip())
    if u.startswith('//'):
        return 'https:' + u
    return urllib.parse.urljoin(BASE + '/', u)


def parse_content(content_html, img_local=None):
    p = ContentParser(img_local)
    p.feed(content_html or '')
    p.close()
    return p


def extract_flight(page_html):
    """Gộp dữ liệu RSC (self.__next_f) của Next.js thành một chuỗi."""
    chunks = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)</script>', page_html, re.S)
    out = []
    for c in chunks:
        try:
            out.append(json.loads('"' + c + '"'))
        except json.JSONDecodeError:
            pass
    return ''.join(out)


# ---------------------------------------------------------------- bước 1: dữ liệu

def step_data(out, refresh):
    data_dir = os.path.join(out, 'data')
    started = datetime.now(timezone.utc).isoformat()

    log('Danh mục...')
    cats = get_json('/api/portal/categories')
    write_json(os.path.join(data_dir, 'categories.json'), sanitize(cats.get('data')))

    log('Trang chủ (cấu hình khối nổi bật)...')
    write_json(os.path.join(data_dir, 'home.json'), sanitize(get_json('/api/portal/home').get('data')))
    write_json(os.path.join(data_dir, 'ads_config.json'), get_json('/api/portal/ads/config').get('data'))

    log('Danh sách bài viết...')
    index, total = fetch_all_pages('/api/portal/articles')
    write_json(os.path.join(data_dir, 'articles_index.json'), sanitize(index))
    log(f'  {len(index)} bài (API báo tổng {total})')

    art_dir = os.path.join(data_dir, 'articles')
    os.makedirs(art_dir, exist_ok=True)

    def fetch_article(item):
        path = os.path.join(art_dir, item['slug'] + '.json')
        if os.path.exists(path) and not refresh:
            return
        d = get_json('/api/portal/articles/' + urllib.parse.quote(item['slug']))
        write_json(path, sanitize(d.get('data')))
        time.sleep(0.15)

    failed = parallel(fetch_article, index, 4, 'chi tiết bài')

    log('Video...')
    videos, vtotal = fetch_all_pages('/api/portal/videos')
    vdetail = []

    def fetch_video(item):
        d = get_json('/api/portal/videos/' + urllib.parse.quote(item['slug']))
        vdetail.append(sanitize(d.get('data')))

    failed += parallel(fetch_video, videos, 4, 'chi tiết video')
    vdetail.sort(key=lambda v: v.get('published_at') or '', reverse=True)
    write_json(os.path.join(data_dir, 'videos.json'), vdetail)
    log(f'  {len(vdetail)} video (API báo tổng {vtotal})')

    log('Album ảnh...')
    albums, atotal = fetch_all_pages('/api/portal/albums')
    adetail = []

    def fetch_album(item):
        d = get_json('/api/portal/albums/' + urllib.parse.quote(item['slug']))
        adetail.append(sanitize(d.get('data')))

    failed += parallel(fetch_album, albums, 4, 'chi tiết album')
    adetail.sort(key=lambda v: v.get('published_at') or v.get('created_at') or '', reverse=True)
    write_json(os.path.join(data_dir, 'albums.json'), adetail)
    log(f'  {len(adetail)} album (API báo tổng {atotal})')

    log('Trang tĩnh...')
    page_dir = os.path.join(out, 'pages')
    os.makedirs(page_dir, exist_ok=True)
    for name, path in STATIC_PAGES.items():
        status, body, _ = http_get(BASE + path)
        page_html = body.decode('utf-8', 'replace')
        with open(os.path.join(page_dir, name + '.html'), 'w', encoding='utf-8') as f:
            f.write(page_html)
        with open(os.path.join(page_dir, name + '.rsc.txt'), 'w', encoding='utf-8') as f:
            f.write(extract_flight(page_html))
        main = re.search(r'<main[^>]*>(.*?)</main>', page_html, re.S)
        with open(os.path.join(page_dir, name + '.txt'), 'w', encoding='utf-8') as f:
            f.write(parse_content(main.group(1) if main else page_html).plain())
        log(f'  {path} -> {status}')
    for path in SITE_FILES:
        status, body, _ = http_get(BASE + path)
        with open(os.path.join(page_dir, path.strip('/')), 'wb') as f:
            f.write(body)

    write_json(os.path.join(data_dir, 'crawl_info.json'), {
        'source': BASE,
        'started_at': started,
        'finished_at': datetime.now(timezone.utc).isoformat(),
        'articles_total_reported': total,
        'articles_fetched': len(index),
        'videos': len(vdetail),
        'albums': len(adetail),
        'failed': failed,
        'note': 'Thông tin tài khoản (email, mã băm mật khẩu...) đã được lọc bỏ.',
    })
    if failed:
        log(f'CÓ {len(failed)} LỖI, xem data/crawl_info.json')
    log('Xong bước dữ liệu.')


def load_articles(out):
    art_dir = os.path.join(out, 'data', 'articles')
    arts = []
    for name in os.listdir(art_dir):
        if name.endswith('.json'):
            arts.append(read_json(os.path.join(art_dir, name)))
    arts.sort(key=lambda a: a.get('published_at') or '', reverse=True)
    return arts


# ---------------------------------------------------------------- bước 2: ảnh

_BAD = re.compile(r'[<>:"\\|?*\x00-\x1f]')


def _safe_seg(seg):
    seg = _BAD.sub('_', seg).rstrip(' .') or '_'
    return seg[:90]


def local_image_path(url):
    """Đường dẫn tương đối (trong thư mục images/) cho một URL ảnh."""
    p = urllib.parse.urlsplit(url)
    host = p.netloc.lower()
    if host == CDN_HOST:
        root = ['cdn']
    elif host in ('thangnghiem.vn', 'www.thangnghiem.vn'):
        root = ['site']
    else:
        root = ['external', _safe_seg(host)]
    parts = [_safe_seg(s) for s in urllib.parse.unquote(p.path).split('/') if s] or ['index']
    stem, ext = os.path.splitext(parts[-1])
    if p.query or len(parts[-1]) > 90:
        stem = stem[:60] + '_' + hashlib.md5(url.encode()).hexdigest()[:10]
    if not re.fullmatch(r'\.[A-Za-z0-9]{2,5}', ext or ''):
        ext = ''
    parts[-1] = stem + ext
    return '/'.join(['images'] + root + parts)


def is_own(article):
    """Bài của chính nhà chùa: tự soạn trên thangnghiem.vn hoặc chuyển từ trang cũ thangnghiem.com."""
    return not article.get('is_crawled') or article.get('source_name') == 'Chùa Thắng Nghiêm'


def collect_image_refs(out):
    """URL ảnh -> (nơi dùng ảnh, độ ưu tiên). Ưu tiên 0 là ảnh của chính nhà chùa."""
    refs, prio = {}, {}

    def add(url, where, p):
        if url and not url.startswith('data:') and url.startswith('http'):
            refs.setdefault(url, []).append(where)
            prio[url] = min(p, prio.get(url, p))

    for a in load_articles(out):
        own = is_own(a)
        where = 'article:' + a['slug']
        add(a.get('thumbnail_url'), where + '#thumbnail', 0 if own else 2)
        for img in parse_content(a.get('content')).images:
            add(img['url'], where, 0 if own else 3)
    data_dir = os.path.join(out, 'data')
    for al in read_json(os.path.join(data_dir, 'albums.json')):
        add(al.get('cover_url'), 'album:' + al['slug'] + '#cover', 0)
        for img in al.get('images') or []:
            add(img.get('url'), 'album:' + al['slug'], 0)
    for v in read_json(os.path.join(data_dir, 'videos.json')):
        add(v.get('thumbnail_url'), 'video:' + v['slug'], 1)
    for name in STATIC_PAGES:
        with open(os.path.join(out, 'pages', name + '.html'), encoding='utf-8') as f:
            page_html = f.read()
        for img in parse_content(page_html).images:
            add(img['url'], 'page:' + name, 0)
        for m in re.finditer(r'<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]+href="([^"]+)"', page_html):
            add(urljoin(m.group(1)), 'page:' + name + '#icon', 0)
    return refs, prio


CT_EXT = {'image/webp': '.webp', 'image/jpeg': '.jpg', 'image/png': '.png', 'image/gif': '.gif',
          'image/svg+xml': '.svg', 'image/avif': '.avif', 'image/x-icon': '.ico',
          'image/vnd.microsoft.icon': '.ico', 'image/bmp': '.bmp'}
EXT_CT = {v: k for k, v in CT_EXT.items()} | {'.jpeg': 'image/jpeg'}


def existing_image(out, rel):
    """Đường dẫn của ảnh đã tải từ lần chạy trước (kể cả ảnh được thêm đuôi theo Content-Type)."""
    candidates = [rel] if os.path.splitext(rel)[1] else [rel + e for e in set(CT_EXT.values()) | {'.img'}]
    for c in candidates:
        full = os.path.join(out, c)
        if os.path.isfile(full) and os.path.getsize(full) > 0:
            return c
    return None


MANIFEST_FIELDS = ['url', 'local_path', 'status', 'bytes', 'content_type', 'priority', 'ref_count', 'first_ref']


def step_images(out, workers):
    refs, prio = collect_image_refs(out)
    order = sorted(refs, key=lambda u: (prio[u], u))
    log(f'{len(refs)} ảnh khác nhau cần tải; ảnh của nhà chùa (ưu tiên 0): '
        f'{sum(1 for u in refs if prio[u] == 0)}')
    manifest_path = os.path.join(out, 'data', 'images_manifest.csv')
    for root, _, files in os.walk(os.path.join(out, 'images')):
        for name in files:
            if name.endswith('.part'):
                os.remove(os.path.join(root, name))
    rows = {}
    lock = threading.Lock()

    def save_manifest():
        os.makedirs(os.path.dirname(manifest_path), exist_ok=True)
        with open(manifest_path + '.tmp', 'w', encoding='utf-8', newline='') as f:
            w = csv.DictWriter(f, fieldnames=MANIFEST_FIELDS)
            w.writeheader()
            for url in sorted(rows, key=lambda u: (prio.get(u, 9), u)):
                r = dict(rows[url])
                r['priority'] = str(prio.get(url, ''))
                r['ref_count'] = str(len(refs.get(url, [])))
                r['first_ref'] = (refs.get(url) or [''])[0]
                w.writerow(r)
        os.replace(manifest_path + '.tmp', manifest_path)

    def record(url, row):
        with lock:
            rows[url] = row
            if len(rows) % 500 == 0:
                save_manifest()

    def fetch(url):
        rel = local_image_path(url)
        have = existing_image(out, rel)
        if have:
            record(url, {'url': url, 'local_path': have, 'status': '200',
                         'bytes': str(os.path.getsize(os.path.join(out, have))),
                         'content_type': EXT_CT.get(os.path.splitext(have)[1].lower(), '')})
            return
        status, body, ctype = http_get(url, timeout=90)
        if status == 200 and body:
            if not os.path.splitext(rel)[1]:
                rel += CT_EXT.get(ctype.split(';')[0].strip().lower(), '.img')
            full = os.path.join(out, rel)
            os.makedirs(os.path.dirname(full), exist_ok=True)
            with open(full + '.part', 'wb') as f:
                f.write(body)
            os.replace(full + '.part', full)
        record(url, {'url': url, 'local_path': rel if status == 200 else '', 'status': str(status),
                     'bytes': str(len(body)), 'content_type': ctype})

    failed = parallel(fetch, order, workers, 'ảnh')
    for url, err in failed:
        rows[url] = {'url': url, 'local_path': '', 'status': 'error', 'bytes': '0', 'content_type': err[:200]}
    save_manifest()
    ok = [r for r in rows.values() if r['status'] == '200']
    size = sum(int(r['bytes'] or 0) for r in ok)
    log(f'Xong ảnh: {len(ok)}/{len(rows)} tải được, {size / 1024 / 1024:.1f} MB')


# ---------------------------------------------------------------- bước 3: xuất

def load_manifest(out):
    path = os.path.join(out, 'data', 'images_manifest.csv')
    m = {}
    if os.path.exists(path):
        with open(path, encoding='utf-8', newline='') as f:
            for row in csv.DictReader(f):
                if row['status'] == '200':
                    m[row['url']] = row['local_path']
    return m


def yaml_str(s):
    return json.dumps('' if s is None else str(s), ensure_ascii=False)


def step_export(out):
    manifest = load_manifest(out)
    cats = {c['id']: c for c in read_json(os.path.join(out, 'data', 'categories.json'))}
    arts = load_articles(out)
    md_root = os.path.join(out, 'bai-viet')
    jsonl = open(os.path.join(out, 'data', 'articles.jsonl'), 'w', encoding='utf-8')
    csv_f = open(os.path.join(out, 'data', 'articles.csv'), 'w', encoding='utf-8-sig', newline='')
    fields = ['display_id', 'published_at', 'category', 'secondary_categories', 'title', 'url',
              'view_count', 'words', 'images', 'embeds', 'is_crawled', 'source_name', 'ai_rewritten',
              'highlight', 'is_featured', 'author', 'tags', 'thumbnail_local']
    w = csv.DictWriter(csv_f, fieldnames=fields)
    w.writeheader()

    for a in arts:
        cat = (a.get('category') or {}).get('slug') or 'khong-danh-muc'
        date = (a.get('published_at') or a.get('created_at') or '')[:10]
        md_dir = os.path.join(md_root, 'nha-chua' if is_own(a) else 'bao-khac', cat)
        os.makedirs(md_dir, exist_ok=True)
        md_rel_root = os.path.relpath(out, md_dir).replace('\\', '/')

        def img_local(u, _root=md_rel_root):
            lp = manifest.get(u)
            return f'{_root}/{lp}' if lp else None

        parsed = parse_content(a.get('content'), img_local)
        text = parsed.plain()
        secondary = [cats[i]['slug'] for i in a.get('secondary_category_ids') or [] if i in cats]
        tags = [t.get('name') for t in a.get('tags') or []]
        record = dict(a)
        record.update({
            'url': f"{BASE}/tin-tuc/{a['slug']}",
            'content_text': text,
            'content_images': [i['url'] for i in parsed.images],
            'content_embeds': parsed.embeds,
            'content_links': parsed.links,
            'thumbnail_local': manifest.get(a.get('thumbnail_url') or ''),
            'words': len(text.split()),
        })
        jsonl.write(json.dumps(record, ensure_ascii=False) + '\n')
        w.writerow({
            'display_id': a.get('display_id'), 'published_at': a.get('published_at'),
            'category': cat, 'secondary_categories': ', '.join(secondary), 'title': a.get('title'),
            'url': record['url'], 'view_count': a.get('view_count'), 'words': record['words'],
            'images': len(parsed.images), 'embeds': len(parsed.embeds),
            'is_crawled': a.get('is_crawled'), 'source_name': a.get('source_name'),
            'ai_rewritten': a.get('ai_rewritten'), 'highlight': a.get('highlight'),
            'is_featured': a.get('is_featured'), 'author': (a.get('author') or {}).get('full_name'),
            'tags': ', '.join(t for t in tags if t), 'thumbnail_local': record['thumbnail_local'],
        })

        thumb = img_local(a.get('thumbnail_url') or '')
        front = ['---',
                 f"title: {yaml_str(a.get('title'))}",
                 f"url: {record['url']}",
                 f"display_id: {yaml_str(a.get('display_id'))}",
                 f"category: {yaml_str((a.get('category') or {}).get('name'))}",
                 f"published_at: {yaml_str(a.get('published_at'))}",
                 f"author: {yaml_str((a.get('author') or {}).get('full_name'))}",
                 f"tags: {json.dumps(tags, ensure_ascii=False)}",
                 f"view_count: {a.get('view_count') or 0}",
                 f"is_crawled: {str(bool(a.get('is_crawled'))).lower()}",
                 f"source: {yaml_str(a.get('source_name') or a.get('source_url') or '')}",
                 '---', '', f"# {a.get('title')}", '']
        if a.get('excerpt'):
            front += ['> ' + a['excerpt'].strip().replace('\n', '\n> '), '']
        if thumb:
            front += [f'![Ảnh đại diện]({thumb})', '']
        name = f"{date}_{a['slug']}"[:120] + '.md'
        with open(os.path.join(md_dir, name), 'w', encoding='utf-8') as f:
            f.write('\n'.join(front) + parsed.markdown() + '\n')

    jsonl.close()
    csv_f.close()

    # video và album dạng CSV để mở bằng Excel
    vids = read_json(os.path.join(out, 'data', 'videos.json'))
    with open(os.path.join(out, 'data', 'videos.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['published_at', 'title', 'category', 'video_type', 'youtube_id', 'video_url',
                    'view_count', 'description'])
        for v in vids:
            w.writerow([v.get('published_at'), v.get('title'), (v.get('category') or {}).get('name'),
                        v.get('video_type'), v.get('youtube_id'), v.get('video_url'),
                        v.get('view_count'), (v.get('description') or '').replace('\n', ' ')])
    albums = read_json(os.path.join(out, 'data', 'albums.json'))
    with open(os.path.join(out, 'data', 'albums.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['published_at', 'title', 'slug', 'images', 'cover_local'])
        for al in albums:
            w.writerow([al.get('published_at') or al.get('created_at'), al.get('title'), al.get('slug'),
                        len(al.get('images') or []), manifest.get(al.get('cover_url') or '')])
    log(f'Xong xuất: {len(arts)} bài -> bai-viet/, data/articles.jsonl, data/articles.csv')


# ---------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('step', choices=['data', 'images', 'export'])
    ap.add_argument('--out', required=True, help='thư mục lưu tư liệu')
    ap.add_argument('--refresh', action='store_true', help='tải lại cả bài đã có')
    ap.add_argument('--workers', type=int, default=8, help='số luồng tải ảnh')
    args = ap.parse_args()
    out = os.path.abspath(args.out)
    os.makedirs(out, exist_ok=True)
    if args.step == 'data':
        step_data(out, args.refresh)
    elif args.step == 'images':
        step_images(out, args.workers)
    else:
        step_export(out)


if __name__ == '__main__':
    sys.exit(main())
