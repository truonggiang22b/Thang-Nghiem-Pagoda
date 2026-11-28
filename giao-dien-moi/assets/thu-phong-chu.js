/*
  BẢN THỬ (28/11/2026): danh sách phông cho tên "Luật Mật Viện Thắng Nghiêm" ở đầu trang chủ.
  Dùng chung cho thu-phong-chu.html (so cạnh nhau) và thu-phong-tc.html (xem trên đầu trang chủ thật).
  Mọi phông Google ở đây đều có bộ chữ tiếng Việt (đã thử đủ dấu ngày 28/11) và giấy phép SIL OFL (dùng tự do, tự lưu trữ được).
  Không đưa lên mạng (tools/dong-goi.py bỏ qua tệp thu-*).
*/
window.THU_PHONG = [
  { k: 'nvn', ten: 'NVN Morning Calm', google: null, w: 400, nhom: 'Đang dùng',
    ta: 'Nét bia ký, góc cạnh như chữ khắc trên bia đá. Đang dùng cho tên chùa ở thanh menu và đầu trang chủ.',
    phep: 'Chưa xác minh giấy phép dùng trên web (docs/24).' },
  { k: 'grenze', ten: 'Grenze Gotisch', google: 'Grenze+Gotisch:wght@500;600', w: 600, nhom: 'Gần bia ký',
    ta: 'Nét gô-tích mềm, đậm và cổ kính; gần tinh thần bia ký nhất nhưng tròn trịa, dễ đọc hơn.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'cormorant-sc', ten: 'Cormorant SC', google: 'Cormorant+SC:wght@500;600', w: 500, nhom: 'Chữ khắc',
    ta: 'Chữ hoa nhỏ kiểu khắc đá cổ điển, thanh mảnh và tĩnh; cùng họ với chữ có chân đang dùng trong trang.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'spectral-sc', ten: 'Spectral SC', google: 'Spectral+SC:wght@400;500', w: 400, nhom: 'Chữ khắc',
    ta: 'Chữ hoa nhỏ mảnh, rộng rãi, nghiêm trang như dòng chữ trên hoành phi.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'bona', ten: 'Bona Nova SC', google: 'Bona+Nova+SC:wght@400;700', w: 400, nhom: 'Chữ khắc',
    ta: 'Chữ hoa nhỏ nét thanh đậm rõ, có chút cổ kính của sách in xưa.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'alegreya-sc', ten: 'Alegreya SC', google: 'Alegreya+SC:wght@500;700', w: 500, nhom: 'Thư pháp',
    ta: 'Chữ hoa nhỏ mang nhịp bút thư pháp, ấm và có hồn hơn các kiểu chữ khắc.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'prata', ten: 'Prata', google: 'Prata', w: 400, nhom: 'Có chân, tương phản cao',
    ta: 'Nét thanh nét đậm rất rõ, sang và trang trọng như chữ mạ vàng trên biển gỗ.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'playfair', ten: 'Playfair Display', google: 'Playfair+Display:wght@500;600', w: 500, nhom: 'Có chân, tương phản cao',
    ta: 'Cổ điển, sang trọng; quen thuộc với người xem, rất dễ đọc ở cỡ lớn.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'yeseva', ten: 'Yeseva One', google: 'Yeseva+One', w: 400, nhom: 'Có chân, đậm',
    ta: 'Đậm, mềm và uy nghi; nổi bật nhất trên ảnh, hợp khi muốn tên chùa thật vững.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'taviraj', ten: 'Taviraj', google: 'Taviraj:wght@400;500', w: 400, nhom: 'Có chân, Á Đông',
    ta: 'Nét có chân thanh mảnh, gốc thiết kế cho chữ Thái nên phảng phất vẻ Đông Nam Á, nhà Phật.',
    phep: 'Miễn phí (SIL OFL).' },
  { k: 'charm', ten: 'Charm', google: 'Charm:wght@400;700', w: 700, nhom: 'Bút lông',
    ta: 'Nét bút lông mềm, có chất thư pháp nhưng vẫn đọc rõ từng chữ, kể cả dấu.',
    phep: 'Miễn phí (SIL OFL).' },
];

// Cỡ chữ vừa khung: dòng dài nhất chiếm `tiLe` bề rộng khung, không quá `toiDa` px.
window.vuaKhung = function vuaKhung(tieuDe, khung, tiLe, toiDa) {
  const dong = [...tieuDe.querySelectorAll('.dong, .hero-line')];
  tieuDe.style.fontSize = '100px';
  // Đo bề rộng chữ thật bằng Range (dòng là khối nên bề rộng khối không phải bề rộng chữ)
  const rongNhat = Math.max(...dong.map((d) => { const r = document.createRange(); r.selectNodeContents(d); return r.getBoundingClientRect().width; }));
  const rong = khung.clientWidth * tiLe;
  tieuDe.style.fontSize = `${Math.min(toiDa, Math.floor(100 * rong / rongNhat))}px`;
};
