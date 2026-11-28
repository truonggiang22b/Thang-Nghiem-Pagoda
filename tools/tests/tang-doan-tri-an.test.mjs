// Trang Tăng đoàn và Tri ân công đức (giao-dien-moi): hàm duyệt nháp và dữ liệu chờ nhà chùa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const TRANG = '../../giao-dien-moi/assets/trang/';
const nap = () => {
  const ctx = { window: {} };
  for (const tep of ['duyet-noi-dung.js', 'kien-truc-ban-do.js', 'tang-doan-du-lieu.js', 'tri-an-du-lieu.js']) {
    vm.runInNewContext(readFileSync(new URL(TRANG + tep, import.meta.url), 'utf8'), ctx);
  }
  return ctx.window;
};

test('chỉ mục đã duyệt và không phải mẫu mới hiện công khai; xem nháp thì hiện tất cả', () => {
  const { TnDuyet: d } = nap();
  assert.equal(d.hienDuoc({ trangThai: 'da-duyet' }, false), true);
  assert.equal(d.hienDuoc({ trangThai: 'cho-duyet' }, false), false);
  assert.equal(d.hienDuoc({ trangThai: 'da-duyet', mau: true }, false), false);
  assert.equal(d.hienDuoc({ trangThai: 'cho-duyet', mau: true }, true), true);
  assert.equal(d.hienDuoc(null, true), false);
  assert.deepEqual(d.loc([{ trangThai: 'da-duyet', ten: 'a' }, { trangThai: 'cho-duyet', ten: 'b' }], false).map((m) => m.ten), ['a']);
});

test('chỉ đúng xem-nhap=1 mới bật chế độ nháp', () => {
  const { TnDuyet: d } = nap();
  assert.equal(d.xemNhap('?xem-nhap=1'), true);
  assert.equal(d.xemNhap('?a=2&xem-nhap=1'), true);
  assert.equal(d.xemNhap('?xem-nhap=0'), false);
  assert.equal(d.xemNhap('?xem-nhap'), false);
  assert.equal(d.xemNhap(''), false);
});

test('thí chủ xin ẩn danh không bao giờ lộ tên', () => {
  const { TnDuyet: d } = nap();
  assert.equal(d.tenHien({ ten: 'Gia đình X', anDanh: true, loai: 'gia-dinh' }), 'Thí chủ ẩn danh');
  assert.equal(d.tenHien({ ten: 'Gia đình X', loai: 'gia-dinh' }), 'Gia đình X');
  const an = d.hienThiChu({ ten: 'Nguyễn Văn X', phapDanh: 'Minh Y', noi: 'Hà Nội', anDanh: true, loai: 'ca-nhan' });
  assert.deepEqual({ ...an }, { ten: 'Thí chủ ẩn danh', phapDanh: '', noi: '' });
  const hien = d.hienThiChu({ ten: 'Gia đình X', noi: 'Hà Nội', loai: 'gia-dinh' });
  assert.deepEqual({ ...hien }, { ten: 'Gia đình X', phapDanh: '', noi: 'Hà Nội' });
});

test('dữ liệu công đức không có trường số tiền hay giá trị', () => {
  const { TriAnCongDuc } = nap();
  const khoa = [];
  const duyet = (o) => {
    if (Array.isArray(o)) return o.forEach(duyet);
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { khoa.push(k); duyet(v); }
  };
  duyet(TriAnCongDuc);
  const sai = khoa.filter((k) => /tien|gia.?tri|so.?tien|amount|vnd|xep.?hang|hang.?muc.?tien/i.test(k));
  assert.deepEqual(sai, []);
});

test('trạng thái, nhóm thí chủ và mục mẫu hợp lệ', () => {
  const { TangDoan, TriAnCongDuc } = nap();
  const TT = ['cho-duyet', 'da-duyet'];
  const kiem = (m, ten) => {
    assert.ok(TT.includes(m.trangThai), `${ten}: trangThai ${m.trangThai}`);
    if (m.mau) assert.equal(m.trangThai, 'cho-duyet', `${ten}: mục mẫu phải chờ duyệt`);
  };
  kiem(TangDoan.vienChu, 'vienChu');
  TangDoan.chucSu.forEach((m, i) => { kiem(m, `chucSu ${i}`); assert.ok(m.phapDanh && m.chucVu); });
  kiem(TriAnCongDuc.loiTriAn, 'loiTriAn');
  TriAnCongDuc.congTrinh.forEach((ct) => ct.thiChu.forEach((t, i) => {
    kiem(t, `${ct.id} ${i}`);
    assert.ok(['to-chuc', 'gia-dinh', 'ca-nhan'].includes(t.loai), `${ct.id} ${i}: loai ${t.loai}`);
    assert.ok(t.ten, `${ct.id} ${i}: thiếu tên`);
  }));
});

test('công trình không trùng và tìm được tên', () => {
  const { TriAnCongDuc, KienTrucBanDo } = nap();
  const ids = TriAnCongDuc.congTrinh.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  const banDo = new Set(KienTrucBanDo.diaDiem.map((d) => d.id));
  TriAnCongDuc.congTrinh.forEach((c) => assert.ok(banDo.has(c.id) || c.ten, `${c.id}: không có trên bản đồ thì phải có ten`));
});

test('với dữ liệu hiện tại, trang công khai chưa lộ tên nào', () => {
  const { TnDuyet: d, TangDoan, TriAnCongDuc } = nap();
  assert.equal(d.hienDuoc(TangDoan.vienChu, false), false);
  assert.equal(d.loc(TangDoan.chucSu, false).length, 0);
  assert.equal(d.hienDuoc(TriAnCongDuc.loiTriAn, false), false);
  assert.equal(TriAnCongDuc.congTrinh.flatMap((c) => d.loc(c.thiChu, false)).length, 0);
});
