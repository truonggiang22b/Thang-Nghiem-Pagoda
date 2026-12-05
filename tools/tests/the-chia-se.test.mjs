// Thẻ chia sẻ (Open Graph) của giao-dien-moi, dựng bởi giao-dien-moi/tools/the_chia_se.py: mọi trang công khai có đủ thẻ,
// ảnh chia sẻ có thật trên máy, là JPEG đủ lớn để Zalo/Facebook hiện thẻ lớn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../giao-dien-moi');
const BO = new Set(['404.html', '_mau-trang.html', 'tang-doan.html', 'tri-an-cong-duc.html']);
const TRANG = readdirSync(ROOT).filter((f) => f.endsWith('.html') && !BO.has(f) && (!f.startsWith('thu-') || f === 'thu-vien.html'));
const the = (s, k) => (s.match(new RegExp(`<meta ${k} content="([^"]*)">`)) || [])[1];

test('mọi trang công khai có thẻ chia sẻ đủ và đúng', () => {
  assert.ok(TRANG.length >= 20);
  for (const t of TRANG) {
    const s = readFileSync(path.join(ROOT, t), 'utf8');
    assert.equal((s.match(/<!-- chia-se -->/g) || []).length, 1, t);
    for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt']) assert.ok(the(s, `property="${k}"`), `${t}: ${k}`);
    assert.equal(the(s, 'name="twitter:card"'), 'summary_large_image', t);
    const anh = the(s, 'property="og:image"');
    assert.match(anh, /^https:\/\/[^/]+\/giao-dien-moi\/assets\/anh\/chia-se\/[a-z0-9-]+\.jpg(\?v=\d+)?$/, t);
    const tep = path.join(ROOT, anh.replace(/^https:\/\/[^/]+\/giao-dien-moi\//, '').replace(/\?.*$/, ''));
    assert.ok(existsSync(tep), tep);
    assert.ok(statSync(tep).size < 400 * 1024, `${t}: ảnh chia sẻ quá nặng`);
    const rong = Number(the(s, 'property="og:image:width"'));
    const cao = Number(the(s, 'property="og:image:height"'));
    assert.ok(rong >= 600 && Math.abs(rong / cao - 1200 / 630) < 0.01, `${t}: ${rong}x${cao}`);
    const url = the(s, 'property="og:url"');
    assert.equal(url.endsWith('.html'), false, `${t}: Cloudflare bỏ đuôi .html`);
  }
});
