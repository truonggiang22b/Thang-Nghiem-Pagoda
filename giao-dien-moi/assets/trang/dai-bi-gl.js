/* Tường 3D trang Thần chú Đại Bi (bản C). Nạp lúc rảnh từ dai-bi.js; lỗi hay mất ngữ cảnh WebGL thì trang giữ bản B.

  Một tấm phẳng phủ kín .db-tuong, vẽ bằng ShaderMaterial:
  - Đá ong: ảnh lát liền dai-bi-da-ong-*.webp (cùng cỡ viên đá với bản CSS: 8,4 ô chữ), độ nổi suy từ độ sáng ảnh (lỗ
    rỗ tối = lõm), ánh đèn ấm xiên.
  - Chữ: vẽ bằng canvas 2D đúng chỗ chữ thật (lấy toạ độ từng chữ bằng Range trên lớp chữ thật nên khớp từng điểm ảnh),
    phông "DB Khai". Kênh R = nét chữ, B = nét chữ làm mờ (độ cao: chữ thếp vàng NỔI như tường thật), G = số câu của ô.
    Chữ vàng có mép bắt sáng, đổ bóng ngắn lên đá về phía ngược đèn.
  - Câu đang chọn/tụng sáng lên (uCau, uSang); chữ đang tụng sáng thêm (uAm: khung ô của chữ ấy).
  - Đèn lướt chậm qua tường; vẽ theo nhịp 40 ms (25 khung/giây) và chỉ khi tường đang hiện; màn hình cảm ứng hoặc giảm
    chuyển động thì đèn đứng yên, chỉ vẽ lại khi đổi câu, đổi chữ, đổi cỡ. Trần 1,5× mật độ điểm ảnh và 3 triệu điểm ảnh.
  Lớp chữ thật vẫn nằm trên (trong suốt khi .gl-on) để bấm, chọn, chép và cho trình đọc màn hình.
*/
import * as THREE from '../../vendor/three.module.js';

const BUOC = 40;
const TRAN = 3e6;
const CO_VIEN = 8.4; // cạnh tấm đá lát liền, tính theo cạnh ô chữ (như --da-co trong dai-bi.css)

const VERT = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform sampler2D uDa;
uniform sampler2D uChu;
uniform vec2 uKho;      // cỡ canvas chữ (điểm ảnh thiết bị)
uniform float uS;       // điểm ảnh thiết bị trên một px CSS
uniform float uDaCo;    // cạnh tấm đá (px CSS)
uniform float uDaTx;    // cạnh ảnh đá (điểm ảnh) để tính bước lấy mẫu
uniform float uCo;      // cỡ chữ (px CSS)
uniform vec3 uDen;      // vị trí đèn (px CSS, gốc dưới trái), z = độ cao
uniform float uCau;
uniform float uSang;
uniform vec4 uAm;       // khung ô chữ đang tụng (px CSS, gốc dưới trái); z <= x là không có
varying vec2 vUv;

float lum(vec3 c) { return dot(c, vec3(.299, .587, .114)); }

void main() {
  vec2 px = vUv * uKho / uS;
  vec2 t = px / uDaCo;
  vec3 da = texture2D(uDa, t).rgb;
  float d = 1.3 / uDaTx;
  float hl = lum(texture2D(uDa, t - vec2(d, 0.)).rgb), hr = lum(texture2D(uDa, t + vec2(d, 0.)).rgb);
  float hd = lum(texture2D(uDa, t - vec2(0., d)).rgb), hu = lum(texture2D(uDa, t + vec2(0., d)).rgb);
  vec3 nDa = normalize(vec3((hl - hr) * 2.4, (hd - hu) * 2.4, 1.0));

  vec2 cp = 1.0 / uKho;
  vec4 c = texture2D(uChu, vUv);
  float g = c.r;
  float hb = c.b;
  float e = max(1.0, uCo * uS * 0.035);
  float bl = texture2D(uChu, vUv - vec2(cp.x * e, 0.)).b, br = texture2D(uChu, vUv + vec2(cp.x * e, 0.)).b;
  float bd = texture2D(uChu, vUv - vec2(0., cp.y * e)).b, bu = texture2D(uChu, vUv + vec2(0., cp.y * e)).b;
  vec3 nChu = normalize(vec3((bl - br) * 3.0, (bd - bu) * 3.0, 1.0));

  vec3 lv = uDen - vec3(px, 0.);
  float dist = length(lv);
  vec3 L = lv / dist;
  float r = uDen.z * 2.3;
  float att = 1.0 / (1.0 + dist * dist / (r * r));
  vec3 mauDen = vec3(1.0, .76, .48);

  // đá: khuếch tán + bóng chữ nổi đổ về phía ngược đèn
  vec2 veDen = normalize(uDen.xy - px + 1e-4);
  float bong = texture2D(uChu, vUv + veDen * cp * uS * uCo * 0.11).b;
  float khuech = max(dot(nDa, L), 0.0);
  vec3 da2 = da * vec3(.52, .47, .41) * (0.17 + 1.2 * khuech * att * mauDen);
  da2 *= 1.0 - 0.78 * bong * (1.0 - g);

  // vàng thếp: khuếch tán + bóng loáng theo mép nổi
  vec3 nV = normalize(mix(nChu, vec3(0., 0., 1.), .12));
  float kv = max(dot(nV, L), 0.0);
  float loang = pow(max(dot(nV, normalize(L + vec3(0., 0., 1.))), 0.0), 26.0);
  vec3 vang = vec3(.92, .68, .29);
  vec3 vang2 = vang * (0.46 + 0.95 * kv * att) + loang * (0.35 + att) * vec3(1.0, .86, .56) * 1.3;

  // câu đang chọn, chữ đang tụng
  float so = floor(c.g * 255.0 + 0.5);
  float act = (uCau > 0.5 && abs(so - uCau) < 0.5) ? uSang : 0.0;
  vang2 += act * (vang * .42 + vec3(.2, .13, .04));
  da2 += act * vec3(.07, .045, .016) * (0.35 + hb);
  float am = (uAm.z > uAm.x && px.x > uAm.x && px.x < uAm.z && px.y > uAm.y && px.y < uAm.w) ? 1.0 : 0.0;
  vang2 += am * vec3(.32, .26, .12);

  vec3 mau = mix(da2, vang2, smoothstep(.04, .55, g));
  mau *= mix(.7, 1.0, smoothstep(0.0, uKho.y / uS * 0.55, px.y)); // tối dần về chân tường
  gl_FragColor = vec4(mau, 1.0);
}`;

export async function taoTuongGL({ canvas, tuong, boCuc, gsap }) {
  const luoi = tuong.querySelector('[data-luoi]');
  const ten = tuong.querySelector('.db-tuong-ten');
  const oChu = [...luoi.children];
  const soO = boCuc.reduce((n, c) => n + c.han.length + (c.cham ? 1 : 0), 0);
  if (oChu.length !== soO) throw new Error('lưới chữ không khớp boCucTuong');

  const giam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const camUng = matchMedia('(hover: none)').matches;
  const denChay = !giam && !camUng;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' });
  // WebGL chạy bằng CPU (không có card đồ họa): shader này mỗi khung tốn hàng trăm ms, giữ bản B
  const ctx = renderer.getContext();
  const tt = ctx.getExtension('WEBGL_debug_renderer_info');
  const tenCard = tt ? String(ctx.getParameter(tt.UNMASKED_RENDERER_WEBGL)) : '';
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(tenCard)) {
    renderer.dispose();
    throw new Error('WebGL phần mềm: ' + tenCard);
  }
  const daUrl = (devicePixelRatio || 1) > 1.4 ? '../anh/dai-bi-da-ong-1254.webp' : '../anh/dai-bi-da-ong-1024.webp';
  const [da] = await Promise.all([
    new THREE.TextureLoader().loadAsync(new URL(daUrl, import.meta.url).href),
    document.fonts.load('700 40px "DB Khai"', '千手大悲嚧').catch(() => null),
  ]);
  da.wrapS = da.wrapT = THREE.RepeatWrapping;
  da.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const chuCanvas = document.createElement('canvas');
  const chu = new THREE.CanvasTexture(chuCanvas);
  chu.generateMipmaps = false;
  chu.minFilter = THREE.LinearFilter;

  const u = {
    uDa: { value: da }, uChu: { value: chu }, uKho: { value: new THREE.Vector2(1, 1) }, uS: { value: 1 },
    uDaCo: { value: 300 }, uDaTx: { value: da.image.width || 1024 }, uCo: { value: 24 },
    uDen: { value: new THREE.Vector3(0, 0, 400) }, uCau: { value: 0 }, uSang: { value: 0 },
    uAm: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
  const vatLieu = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, depthTest: false });
  const hinh = new THREE.PlaneGeometry(2, 2);
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(hinh, vatLieu));
  const cam = new THREE.Camera();

  let W = 1;
  let H = 1;
  let s = 1;

  // Vẽ lại tấm chữ đúng chỗ chữ thật: mỗi chữ một Range, tâm ngang theo khung chữ (trừ giãn chữ), chân chữ theo ascent
  function dungChu() {
    const goc = tuong.getBoundingClientRect();
    W = Math.max(1, goc.width);
    H = Math.max(1, goc.height);
    s = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(TRAN / (W * H)));
    renderer.setPixelRatio(s);
    renderer.setSize(W, H, false);
    const cw = Math.round(W * s);
    const ch = Math.round(H * s);
    chuCanvas.width = cw;
    chuCanvas.height = ch;
    const g = chuCanvas.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, cw, ch);
    g.globalCompositeOperation = 'lighter';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';

    const o = oChu[0].getBoundingClientRect();
    const coO = getComputedStyle(luoi).fontSize;
    u.uCo.value = parseFloat(coO);
    u.uDaCo.value = o.width * CO_VIEN;

    // 1. Gom toạ độ mọi chữ (đọc bố cục một lượt, không xen lẫn vẽ); số đo phông nhớ theo cỡ chữ
    const range = document.createRange();
    const doCo = new Map();
    const nhom = []; // [{co, chu: [[k, x, y]]}]
    const oSo = []; // [x, y, w, h, so] khung ô theo câu (kênh G)
    const gom = (el, so) => {
      const cs = getComputedStyle(el);
      const co = parseFloat(cs.fontSize);
      const gian = parseFloat(cs.letterSpacing) || 0;
      if (!doCo.has(co)) {
        g.font = `700 ${co * s}px "DB Khai"`;
        doCo.set(co, g.measureText('大').fontBoundingBoxAscent / s);
      }
      const asc = doCo.get(co);
      let nh = nhom.find((x) => x.co === co);
      if (!nh) { nh = { co, chu: [] }; nhom.push(nh); }
      for (const n of el.childNodes) {
        if (n.nodeType !== 3) continue;
        let i = 0;
        for (const k of n.data) {
          range.setStart(n, i);
          range.setEnd(n, i + k.length);
          const r = range.getBoundingClientRect();
          i += k.length;
          if (!k.trim()) continue;
          nh.chu.push([k, (r.left - goc.left + (r.width - gian) / 2) * s, (r.top - goc.top + asc) * s]);
        }
      }
      if (so) {
        const r = el.getBoundingClientRect();
        oSo.push([Math.floor((r.left - goc.left) * s), Math.floor((r.top - goc.top) * s), Math.ceil(r.width * s) + 1, Math.ceil(r.height * s) + 1, so]);
      }
    };
    gom(ten, 0);
    for (const el of oChu) gom(el, Number(el.dataset.so) || 0);

    // 2. Kênh R: nét chữ (tô + viền mảnh cho đậm như chữ đắp nổi)
    g.fillStyle = g.strokeStyle = '#ff0000';
    g.lineJoin = 'round';
    for (const nh of nhom) {
      g.font = `700 ${nh.co * s}px "DB Khai"`;
      g.lineWidth = nh.co * s * 0.035;
      for (const [k, x, y] of nh.chu) { g.fillText(k, x, y); g.strokeText(k, x, y); }
    }
    // 3. Kênh B: cùng nét chữ vẽ lên lớp tạm rồi làm mờ MỘT lần (mờ từng chữ tốn vài giây)
    const tam = document.createElement('canvas');
    tam.width = cw;
    tam.height = ch;
    const gt = tam.getContext('2d');
    gt.textAlign = 'center';
    gt.textBaseline = 'alphabetic';
    gt.fillStyle = '#0000ff';
    for (const nh of nhom) {
      gt.font = `700 ${nh.co * s}px "DB Khai"`;
      for (const [k, x, y] of nh.chu) gt.fillText(k, x, y);
    }
    g.filter = `blur(${Math.max(1, u.uCo.value * s * 0.05)}px)`;
    g.drawImage(tam, 0, 0);
    g.filter = 'none';
    tam.width = tam.height = 0;
    // 4. Kênh G: số câu của từng ô
    for (const [x, y, w, h, so] of oSo) {
      g.fillStyle = `rgb(0, ${so}, 0)`;
      g.fillRect(x, y, w, h);
    }
    chu.needsUpdate = true;
    u.uKho.value.set(cw, ch);
    u.uS.value = s;
    datDen(performance.now());
    datAm(amDang);
  }

  function datDen(t) {
    const p = denChay ? t / 1000 : 0;
    const x = denChay ? W * (0.5 + 0.42 * Math.sin(p * 2 * Math.PI / 23)) : W * 0.3;
    const y = denChay ? H * (0.66 + 0.16 * Math.sin(p * 2 * Math.PI / 31)) : H * 0.74;
    u.uDen.value.set(x, y, Math.max(W, H) * 0.42);
  }

  let amDang = null;
  function datAm(ct) {
    amDang = ct;
    const el = ct && ct.i >= 0 ? luoi.querySelectorAll(`.db-o[data-so="${ct.so}"]`)[ct.i] : null;
    if (!el) { u.uAm.value.set(0, 0, 0, 0); return; }
    const goc = tuong.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    u.uAm.value.set(r.left - goc.left, goc.bottom - r.bottom, r.right - goc.left, goc.bottom - r.top);
  }

  const ve = () => renderer.render(scene, cam);

  // nhịp 40 ms, chỉ khi đang hiện và trang không ẩn
  let raf = 0;
  let hien = false;
  let lanVe = -1;
  function khung(t) {
    raf = 0;
    if (!hien || document.hidden) return;
    const nhip = Math.floor(t / BUOC);
    if (nhip !== lanVe) {
      lanVe = nhip;
      datDen(t);
      ve();
    }
    raf = requestAnimationFrame(khung);
  }
  const chay = () => { if (denChay && !raf && hien && !document.hidden) raf = requestAnimationFrame(khung); };
  const io = new IntersectionObserver(([m]) => { hien = m.isIntersecting; chay(); });
  io.observe(tuong);
  const anHien = () => chay();
  document.addEventListener('visibilitychange', anHien);

  let henCo = 0;
  let lanDau = true; // ResizeObserver gọi ngay một lần khi bắt đầu theo dõi: tấm chữ vừa dựng xong, bỏ qua
  const ro = new ResizeObserver(() => {
    if (lanDau) { lanDau = false; return; }
    clearTimeout(henCo);
    henCo = setTimeout(() => { dungChu(); ve(); }, 160);
  });

  let tween = null;
  function datCau(so) {
    u.uCau.value = so;
    tween?.kill();
    if (gsap && !giam) {
      u.uSang.value = 0;
      tween = gsap.to(u.uSang, { value: 1, duration: 0.6, ease: 'power2.out', onUpdate: () => { if (!denChay || !raf) ve(); } });
    } else {
      u.uSang.value = 1;
      ve();
    }
  }
  const khiCau = (e) => datCau(Number(e.detail));
  const khiAm = (e) => { datAm(e.detail); if (!denChay || !raf) ve(); };
  document.addEventListener('dai-bi:cau', khiCau);
  document.addEventListener('dai-bi:am', khiAm);

  let huy = false;
  function destroy() {
    if (huy) return;
    huy = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    tween?.kill();
    document.removeEventListener('visibilitychange', anHien);
    document.removeEventListener('dai-bi:cau', khiCau);
    document.removeEventListener('dai-bi:am', khiAm);
    da.dispose();
    chu.dispose();
    vatLieu.dispose();
    hinh.dispose();
    renderer.dispose();
    tuong.classList.remove('gl-on');
    canvas.remove();
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); destroy(); }, { once: true });

  const t0 = performance.now();
  dungChu();
  ve();
  ro.observe(tuong);
  window.DaiBi && (window.DaiBi.glDungMs = Math.round(performance.now() - t0)); // để đo (tools/kiem-dai-bi.py)
  return { datCau, destroy };
}
