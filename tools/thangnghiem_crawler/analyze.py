#!/usr/bin/env python3
"""Thống kê bộ tư liệu thangnghiem.vn để rút ra nghiệp vụ quản trị.

Chạy sau bước export của crawl.py:
  python -I -X utf8 tools/thangnghiem_crawler/analyze.py --out D:/Chua_Thang_Nghiem_Tu_Lieu/thangnghiem-vn

Kết quả: <out>/bao-cao/thong-ke.json và <out>/bao-cao/thong-ke.md
"""
import argparse
import csv
import json
import os
import re
import urllib.parse
from collections import Counter, defaultdict

# Từ khóa nhận diện Phật sự, nghi lễ, khóa tu trong tiêu đề và nội dung.
EVENT_KEYWORDS = {
    'Khóa tu': r'kho[áa] tu',
    'An cư kiết hạ': r'an c[ưu]|ki[ếe]t h[ạa]|t[ựu] t[ứu]|t[ạa] ph[áa]p',
    'Quy y Tam Bảo': r'quy y',
    'Truyền giới': r'truy[ềe]n (th[ọo] )?(gi[ớo]i|b[ồo] t[áa]t gi[ớo]i)|th[ọo] gi[ớo]i|b[ồo] t[áa]t gi[ớo]i|b[áa]t quan trai',
    'Cầu siêu, trai đàn': r'c[ầa]u si[êe]u|trai [đd][àa]n|ch[ẩa]n t[ếe]|th[íi] th[ựu]c|vong linh|h[ưu][ơo]ng linh',
    'Cầu an': r'c[ầa]u an|d[âa]ng sao|gi[ảa]i h[ạa]n',
    'Hằng thuận': r'h[ằa]ng thu[ậa]n',
    'Vu Lan báo hiếu': r'vu lan|b[áa]o hi[ếe]u|r[ằa]m th[áa]ng b[ảa]y',
    'Phật Đản': r'ph[ậa]t [đd][ảa]n|vesak',
    'Tết, đầu năm': r't[ếe]t |giao th[ừu]a|khai h[ạa]|th[ưu][ợo]ng nguy[êe]n|r[ằa]m th[áa]ng gi[êe]ng|xu[âa]n',
    'Pháp hội, đại lễ': r'ph[áa]p h[ộo]i|[đd][ạa]i l[ễe]|l[ễe] v[íi]a|ng[àa]y v[íi]a',
    'Lăng Nghiêm, trì chú': r'l[ăa]ng nghi[êe]m|tr[ìi] ch[úu]|m[ậa]t t[ôo]ng|chu[ẩa]n [đd][ềe]',
    'Từ thiện': r't[ừu] thi[ệe]n|c[ứu]u tr[ợo]|trao qu[àa]|h[ọo]c b[ổo]ng',
    'Thông báo, đăng ký': r'th[ôo]ng b[áa]o|[đd][ăa]ng k[ýy]|ghi danh|tuy[ểe]n sinh|chi[êe]u sinh',
}

# Dấu hiệu cách nhà chùa đang nhận đăng ký ngoài hệ thống.
REG_SIGNALS = {
    'Google Form': r'forms\.gle|docs\.google\.com/forms',
    'Zalo': r'zalo',
    'Số điện thoại': r'(?:\+?84|0)(?:[\s.]?\d){9,10}',
    'Mã QR': r'\bqr\b|m[ãa] qr',
    'Hạn đăng ký': r'h[ạa]n (ch[óo]t )?[đd][ăa]ng k[ýy]|[đd][ăa]ng k[ýy] tr[ưu][ớo]c|th[ờo]i h[ạa]n',
    'Giới hạn số lượng': r's[ốo] l[ưu][ợo]ng (c[óo] h[ạa]n|gi[ớo]i h[ạa]n)|gi[ớo]i h[ạa]n|[đd][ủu] s[ốo] l[ưu][ợo]ng',
    'Độ tuổi': r'[đd][ộo] tu[ổo]i|t[ừu] \d+ (?:[đd][ếe]n|-) \d+ tu[ổo]i|tu[ổo]i t[ừu]',
    'Đồ dùng mang theo': r'mang theo|chu[ẩa]n b[ịi]|v[ậa]t d[ụu]ng|t[ưu] trang',
    'Cúng dường, chuyển khoản': r'c[úu]ng d[ưu][ờo]ng|chuy[ểe]n kho[ảa]n|s[ốo] t[àa]i kho[ảa]n|stk',
}


def read_jsonl(path):
    with open(path, encoding='utf-8') as f:
        return [json.loads(line) for line in f if line.strip()]


def read_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def low(s):
    return (s or '').lower()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    args = ap.parse_args()
    out = os.path.abspath(args.out)
    data = os.path.join(out, 'data')
    arts = read_jsonl(os.path.join(data, 'articles.jsonl'))
    cats = read_json(os.path.join(data, 'categories.json'))
    videos = read_json(os.path.join(data, 'videos.json'))
    albums = read_json(os.path.join(data, 'albums.json'))
    cat_by_id = {c['id']: c for c in cats}

    r = {'tong_bai': len(arts)}

    # --- cơ cấu nội dung
    r['theo_danh_muc'] = Counter((a.get('category') or {}).get('name') or '(không có)' for a in arts).most_common()
    sec = Counter()
    for a in arts:
        for i in a.get('secondary_category_ids') or []:
            sec[cat_by_id.get(i, {}).get('name', i)] += 1
    r['danh_muc_phu'] = sec.most_common()
    r['co_danh_muc_phu'] = sum(1 for a in arts if a.get('secondary_category_ids'))
    r['theo_thang'] = sorted(Counter((a.get('published_at') or '')[:7] for a in arts).items())
    r['theo_nam'] = sorted(Counter((a.get('published_at') or '')[:4] for a in arts).items())

    # --- nguồn bài
    r['bai_thu_thap_tu_nguon_khac'] = sum(1 for a in arts if a.get('is_crawled'))
    r['bai_viet_lai_bang_ai'] = sum(1 for a in arts if a.get('ai_rewritten'))
    src = Counter()
    for a in arts:
        if a.get('is_crawled') or a.get('source_name') or a.get('source_url'):
            name = a.get('source_name') or urllib.parse.urlsplit(a.get('source_url') or '').netloc or '(không ghi)'
            src[name] += 1
    r['nguon_bai'] = src.most_common(30)
    prefix = Counter()
    for a in arts:
        m = re.match(r'\s*([A-ZĐ]{2,10})\s*[-–:]', a.get('excerpt') or '')
        if m:
            prefix[m.group(1)] += 1
    r['tien_to_trich_dan'] = prefix.most_common(15)
    # Bài của nhà chùa: tự soạn trên thangnghiem.vn, hoặc chuyển từ trang cũ thangnghiem.com.
    orig = [a for a in arts if not a.get('is_crawled') or a.get('source_name') == 'Chùa Thắng Nghiêm']
    r['bai_tu_soan'] = sum(1 for a in arts if not a.get('is_crawled'))
    r['bai_cua_nha_chua'] = len(orig)
    r['bai_cua_nha_chua_theo_danh_muc'] = Counter((a.get('category') or {}).get('name') for a in orig).most_common()
    r['bai_cua_nha_chua_theo_nam'] = sorted(Counter((a.get('published_at') or '')[:4] for a in orig).items())

    # --- quy trình biên tập
    r['trang_thai'] = Counter(a.get('status') for a in arts).most_common()
    r['dinh_dang'] = Counter(a.get('article_format') for a in arts).most_common()
    r['loai_bai'] = Counter(a.get('article_type') or '(trống)' for a in arts).most_common()
    r['highlight'] = Counter(a.get('highlight') or '(không)' for a in arts).most_common()
    r['noi_bat'] = sum(1 for a in arts if a.get('is_featured'))
    r['tin_nong'] = sum(1 for a in arts if a.get('is_breaking'))
    r['tac_gia'] = Counter((a.get('author') or {}).get('full_name') or '(không)' for a in arts).most_common()
    r['vai_tro_tac_gia'] = Counter((a.get('author') or {}).get('role') or '(không)' for a in arts).most_common()
    r['co_nguoi_duyet'] = sum(1 for a in arts if a.get('approver_id'))
    r['co_nguoi_kiem_tra'] = sum(1 for a in arts if a.get('reviewer_id'))
    r['co_ghi_chu_duyet'] = sum(1 for a in arts if a.get('review_note'))
    r['co_nguoi_sua_cuoi'] = sum(1 for a in arts if a.get('last_edited_by_id'))
    sched = 0
    for a in arts:
        s, p, c = a.get('scheduled_at'), a.get('published_at'), a.get('created_at')
        if s and c and s[:16] > c[:16]:
            sched += 1
    r['hen_gio_dang'] = sched
    r['dang_theo_gio'] = Counter(int((a.get('published_at') or '0000-00-00T00')[11:13]) for a in arts).most_common()

    # --- SEO và chất lượng
    r['co_meta_title'] = sum(1 for a in arts if a.get('meta_title'))
    r['co_meta_description'] = sum(1 for a in arts if a.get('meta_description'))
    r['co_meta_keywords'] = sum(1 for a in arts if a.get('meta_keywords'))
    r['co_mo_ta_anh_dai_dien'] = sum(1 for a in arts if a.get('thumbnail_alt'))
    r['co_anh_dai_dien'] = sum(1 for a in arts if a.get('thumbnail_url'))
    tags = Counter()
    for a in arts:
        for t in a.get('tags') or []:
            tags[t.get('name')] += 1
    r['so_the'] = len(tags)
    r['the_pho_bien'] = tags.most_common(40)
    r['the_chi_dung_1_lan'] = sum(1 for v in tags.values() if v == 1)
    words = sorted(a.get('words') or 0 for a in arts)
    r['so_chu'] = {'trung_vi': words[len(words) // 2] if words else 0, 'max': words[-1] if words else 0,
                   'duoi_100_chu': sum(1 for w in words if w < 100)}
    r['luot_xem'] = {'tong': sum(a.get('view_count') or 0 for a in arts),
                     'top': [(a.get('view_count'), a.get('title'), (a.get('category') or {}).get('slug'))
                             for a in sorted(arts, key=lambda a: -(a.get('view_count') or 0))[:15]]}
    r['binh_luan'] = sum(a.get('comment_count') or 0 for a in arts)

    # --- ảnh, nhúng, liên kết trong bài
    imgs = Counter()
    img_alt_missing = 0
    embeds = Counter()
    link_hosts = Counter()
    for a in arts:
        for u in a.get('content_images') or []:
            imgs[urllib.parse.urlsplit(u).netloc] += 1
        for u in a.get('content_embeds') or []:
            embeds[urllib.parse.urlsplit(u).netloc] += 1
        for u in a.get('content_links') or []:
            host = urllib.parse.urlsplit(u).netloc
            if host and 'thangnghiem.vn' not in host:
                link_hosts[host] += 1
        img_alt_missing += len(re.findall(r'<img(?![^>]*\balt="[^"]+")[^>]*>', a.get('content') or ''))
    r['anh_trong_bai_theo_may_chu'] = imgs.most_common(15)
    r['anh_trong_bai_thieu_alt'] = img_alt_missing
    r['nhung_theo_may_chu'] = embeds.most_common(10)
    r['lien_ket_ngoai'] = link_hosts.most_common(25)

    manifest = os.path.join(data, 'images_manifest.csv')
    if os.path.exists(manifest):
        with open(manifest, encoding='utf-8', newline='') as f:
            rows = list(csv.DictReader(f))
        ok = [x for x in rows if x['status'] == '200']
        r['anh_tai_ve'] = {'tong_url': len(rows), 'thanh_cong': len(ok),
                           'dung_luong_mb': round(sum(int(x['bytes'] or 0) for x in ok) / 1048576, 1),
                           'loi': Counter(x['status'] for x in rows if x['status'] != '200').most_common()}

    # --- Phật sự, nghi lễ, khóa tu (chỉ bài của nhà chùa)
    ev = defaultdict(list)
    for a in orig:
        hay = low(a.get('title')) + ' ' + low(a.get('excerpt'))
        for label, pat in EVENT_KEYWORDS.items():
            if re.search(pat, hay):
                ev[label].append(((a.get('published_at') or '')[:10], a.get('title'),
                                  (a.get('category') or {}).get('slug'), a.get('url')))
    r['phat_su_tu_bai_tu_soan'] = {k: sorted(v, reverse=True) for k, v in
                                   sorted(ev.items(), key=lambda kv: -len(kv[1]))}

    notices = []
    for a in orig:
        if re.search(r'th[ôo]ng b[áa]o|[đd][ăa]ng k[ýy]|tuy[ểe]n sinh|chi[êe]u sinh|ghi danh', low(a.get('title'))):
            text = low(a.get('content_text')) + ' ' + ' '.join(a.get('content_links') or [])
            notices.append({
                'ngay': (a.get('published_at') or '')[:10], 'tieu_de': a.get('title'), 'url': a.get('url'),
                'dau_hieu': [k for k, p in REG_SIGNALS.items() if re.search(p, text)],
                'lien_ket_dang_ky': sorted({u for u in a.get('content_links') or []
                                            if re.search(REG_SIGNALS['Google Form'] + '|zalo', u)}),
            })
    r['thong_bao_dang_ky'] = sorted(notices, key=lambda x: x['ngay'], reverse=True)
    sig = Counter()
    for n in notices:
        sig.update(n['dau_hieu'])
    r['dau_hieu_dang_ky'] = sig.most_common()

    # --- video và album
    r['video'] = {'tong': len(videos),
                  'theo_danh_muc': Counter((v.get('category') or {}).get('name') or '(không)' for v in videos).most_common(),
                  'theo_loai': Counter(v.get('video_type') for v in videos).most_common(),
                  'truc_tiep': sum(1 for v in videos if re.search(r'tr[ựu]c ti[ếe]p|live', low(v.get('title')) + low(v.get('video_url')))),
                  'luot_xem': sum(v.get('view_count') or 0 for v in videos)}
    r['album'] = [{'tieu_de': al.get('title'), 'so_anh': len(al.get('images') or []),
                   'co_chu_thich': sum(1 for i in al.get('images') or [] if i.get('caption')),
                   'ngay': (al.get('published_at') or al.get('created_at') or '')[:10]} for al in albums]
    r['danh_muc'] = [{'ten': c['name'], 'slug': c['slug'], 'khu_vuc': c.get('portal_section'),
                      'cha': cat_by_id.get(c.get('parent_id'), {}).get('name'), 'thu_tu': c.get('sort_order'),
                      'hoat_dong': c.get('is_active')} for c in cats]

    rep = os.path.join(out, 'bao-cao')
    os.makedirs(rep, exist_ok=True)
    with open(os.path.join(rep, 'thong-ke.json'), 'w', encoding='utf-8') as f:
        json.dump(r, f, ensure_ascii=False, indent=1)

    # --- bản đọc nhanh
    L = ['# Thống kê tư liệu thangnghiem.vn', '']

    def table(title, rows, head=('Mục', 'Số lượng')):
        L.extend([f'## {title}', '', '| ' + ' | '.join(head) + ' |', '|' + '---|' * len(head)])
        for row in rows:
            L.append('| ' + ' | '.join(str(x) for x in (row if isinstance(row, (list, tuple)) else [row])) + ' |')
        L.append('')

    scalars = [(k, v) for k, v in r.items() if isinstance(v, (int, float, str))]
    table('Số liệu chính', scalars, ('Chỉ số', 'Giá trị'))
    for key in ['theo_danh_muc', 'bai_cua_nha_chua_theo_danh_muc', 'bai_cua_nha_chua_theo_nam', 'danh_muc_phu', 'theo_nam', 'theo_thang',
                'nguon_bai', 'tien_to_trich_dan', 'trang_thai', 'dinh_dang', 'loai_bai', 'highlight',
                'tac_gia', 'vai_tro_tac_gia', 'the_pho_bien', 'anh_trong_bai_theo_may_chu',
                'nhung_theo_may_chu', 'lien_ket_ngoai', 'dau_hieu_dang_ky']:
        table(key, r[key])
    table('luot_xem_top', r['luot_xem']['top'], ('Lượt xem', 'Tiêu đề', 'Danh mục'))
    L += ['## so_chu', '', json.dumps(r['so_chu'], ensure_ascii=False), '']
    if 'anh_tai_ve' in r:
        L += ['## anh_tai_ve', '', json.dumps(r['anh_tai_ve'], ensure_ascii=False), '']
    L += ['## video', '', json.dumps(r['video'], ensure_ascii=False), '']
    table('album', [(x['ngay'], x['tieu_de'], x['so_anh'], x['co_chu_thich']) for x in r['album']],
          ('Ngày', 'Tiêu đề', 'Số ảnh', 'Có chú thích'))
    table('danh_muc', [(x['ten'], x['slug'], x['khu_vuc'], x['cha'], x['thu_tu'], x['hoat_dong'])
                       for x in r['danh_muc']], ('Tên', 'slug', 'Khu vực', 'Mục cha', 'Thứ tự', 'Hoạt động'))
    for label, items in r['phat_su_tu_bai_tu_soan'].items():
        table(f'Phật sự: {label} ({len(items)} bài)', [(d, t, c) for d, t, c, _ in items[:40]],
              ('Ngày', 'Tiêu đề', 'Danh mục'))
    table('Thông báo, đăng ký (bài của nhà chùa)',
          [(n['ngay'], n['tieu_de'], ', '.join(n['dau_hieu']), ' '.join(n['lien_ket_dang_ky']))
           for n in r['thong_bao_dang_ky']], ('Ngày', 'Tiêu đề', 'Dấu hiệu', 'Link đăng ký'))
    with open(os.path.join(rep, 'thong-ke.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L))
    print('Đã ghi', os.path.join(rep, 'thong-ke.md'))


if __name__ == '__main__':
    main()
