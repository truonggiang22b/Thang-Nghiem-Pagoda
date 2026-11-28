/*
  Lọng trắng 3D (three.js) cho phần "Phóng quang, lọng trắng" của trang Thần chú Lăng Nghiêm.
  - Mái lọng là mặt vồng (LatheGeometry) dán đúng bức mandala B đang hiện, chiếu thẳng từ trên xuống: nhìn từ trên
    xuống thì y hệt ảnh tĩnh (thay ảnh không thấy chỗ nối), 32 nan lọng trên tranh thành 32 nan của mái.
  - Dưới mép mái: diềm lụa trắng xếp nếp, nẹp gấm vàng, chỉ đỏ, mép lượn hình vỏ sò, mỗi đỉnh một hạt châu và tua
    năm màu (xanh, trắng, đỏ, lục, vàng như các vòng của mandala); vẽ bằng canvas 2D, không dùng ảnh ngoài.
  - Bảo châu vàng trên đỉnh, cán vàng mờ dần xuống dưới; cả hai chỉ hiện khi lọng đã nghiêng (nhìn thẳng từ trên thì
    giữa mandala vẫn là viên kim cương của tranh).
  - tt.nghieng (0 → 1, lang-nghiem.js đặt theo cuộn): máy quay hạ từ thẳng trên đỉnh xuống ngang tầm, thấy dáng lọng.
  - Lọng tự quay rất chậm quanh cán (một vòng 300 giây, như ảnh tĩnh trước đó), tiếp đúng góc ảnh tĩnh đang quay.
  Ngoại lệ có kiểm soát của THIET-KE §6 (như chuông đầu trang): chỉ nạp lúc rảnh; chỉ vẽ khi lọng đang hiện và thẻ đang
  mở; vẽ theo nhịp 40 ms (25 khung/giây, trùng bước các vòng lặp nền), ngoài ra chỉ vẽ khi độ nghiêng đổi; tối đa 1,5×
  mật độ điểm ảnh và 3 triệu điểm ảnh; lỗi hay mất ngữ cảnh thì trả lại ảnh tĩnh.
*/
import * as THREE from '../../vendor/three.module.js';

const K = 0.488;          // bán kính vòng mandala trong ảnh, tính theo cạnh ảnh (vòng thật 0,492; chừa mép trong suốt)
const CAO = 0.3;          // độ vồng mái lọng (bán kính mái = 1)
const DIEM = 0.36;        // chiều cao diềm lụa
const FOV = 18;           // góc nhìn hẹp: nhìn thẳng từ trên gần như không méo phối cảnh
const NUA = 0.8 / K;      // canvas rộng 160% khung ảnh tĩnh: nửa khung nhìn = 0,8 cạnh ảnh = 0,8/K bán kính mái
const VONG_GIAY = 300;    // một vòng quay
const NGANG = 12;         // góc máy quay cuối cùng so với mặt ngang (độ)
const MAU_TUA = ['#2f5fb3', '#f6f1e4', '#b8322a', '#2f7d4f', '#e2b23a'];

const em = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function veDiem() {
  // Một ô diềm (lặp 13 lần quanh mép lọng): 640 × 224 px, trên xuống: nẹp gấm vàng, chỉ đỏ, lụa trắng xếp nếp,
  // mép lượn năm vỏ sò, hạt châu và tua năm màu ở năm đỉnh lượn. Ngoài hình thì trong suốt.
  const W = 640;
  const H = 224;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  // gấm vàng
  const vang = g.createLinearGradient(0, 0, 0, 34);
  vang.addColorStop(0, '#9c7432');
  vang.addColorStop(0.45, '#f3d999');
  vang.addColorStop(1, '#b88a3c');
  g.fillStyle = vang;
  g.fillRect(0, 0, W, 34);
  g.strokeStyle = 'rgba(92,60,18,.85)';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, 1.5); g.lineTo(W, 1.5); g.moveTo(0, 32.5); g.lineTo(W, 32.5); g.stroke();
  for (let i = 0; i < 10; i += 1) { // hoa văn tròn trên nẹp gấm
    const x = 32 + i * 64;
    g.strokeStyle = 'rgba(120,80,24,.9)';
    g.lineWidth = 1.6;
    g.beginPath(); g.arc(x, 17, 9, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(x, 17, 3.2, 0, Math.PI * 2); g.fillStyle = 'rgba(120,80,24,.9)'; g.fill();
    g.beginPath(); g.moveTo(x + 14, 17); g.quadraticCurveTo(x + 32, 6, x + 50, 17); g.quadraticCurveTo(x + 32, 28, x + 14, 17); g.stroke();
  }
  // chỉ đỏ
  g.fillStyle = '#8e2a20';
  g.fillRect(0, 34, W, 6);
  // lụa trắng xếp nếp, mép dưới lượn năm vỏ sò (đỉnh lượn ở x = 0, 128, …, 640)
  const DAY = 168;
  const SAU = 26;
  const lua = new Path2D();
  lua.moveTo(0, 40);
  lua.lineTo(W, 40);
  lua.lineTo(W, DAY - SAU);
  for (let i = 4; i >= 0; i -= 1) {
    const x0 = i * 128;
    lua.quadraticCurveTo(x0 + 64, DAY + SAU, x0, DAY - SAU);
  }
  lua.closePath();
  g.save();
  g.clip(lua);
  for (let x = 0; x < W; x += 1) { // nếp: sáng tối theo cos, 20 nếp mỗi ô
    const s = 0.5 + 0.5 * Math.cos((x / W) * Math.PI * 2 * 20);
    const l = Math.round(214 + 37 * s);
    g.fillStyle = `rgb(${l}, ${l - 4}, ${l - 13})`;
    g.fillRect(x, 40, 1, DAY + SAU - 40);
  }
  const bong = g.createLinearGradient(0, 40, 0, DAY + SAU);
  bong.addColorStop(0, 'rgba(60,40,30,.22)');
  bong.addColorStop(0.25, 'rgba(60,40,30,0)');
  bong.addColorStop(1, 'rgba(60,40,30,.12)');
  g.fillStyle = bong;
  g.fillRect(0, 40, W, DAY + SAU - 40);
  g.restore();
  // viền vàng theo mép lượn
  g.strokeStyle = '#d6b066';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(W, DAY - SAU);
  for (let i = 4; i >= 0; i -= 1) {
    const x0 = i * 128;
    g.quadraticCurveTo(x0 + 64, DAY + SAU, x0, DAY - SAU);
  }
  g.stroke();
  // hạt châu và tua ở các đỉnh lượn (x = 0 và 640 là một: vẽ hai nửa để ô lặp liền)
  for (let i = 0; i <= 5; i += 1) {
    const x = i * 128;
    const mau = MAU_TUA[i % 5];
    g.fillStyle = mau;
    g.beginPath();
    g.moveTo(x - 5, DAY - SAU + 12);
    g.lineTo(x + 5, DAY - SAU + 12);
    g.lineTo(x + 3, H - 4);
    g.lineTo(x - 3, H - 4);
    g.closePath();
    g.fill();
    g.fillStyle = '#e9c983';
    g.beginPath(); g.arc(x, DAY - SAU + 6, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)';
    g.beginPath(); g.arc(x - 2, DAY - SAU + 4, 2.2, 0, Math.PI * 2); g.fill();
  }
  return c;
}

function veCan() {
  // độ mờ của cán: đục ở trên, mờ hẳn ở dưới (kênh xanh lá dùng làm alphaMap)
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d');
  const d = g.createLinearGradient(0, 0, 0, 256);
  d.addColorStop(0, '#fff');
  d.addColorStop(0.45, '#fff');
  d.addColorStop(1, '#000');
  g.fillStyle = d;
  g.fillRect(0, 0, 4, 256);
  return c;
}

export async function taoLong({ canvas, img, tt, gocDau = 0, touch = false }) {
  const thuocTinh = { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' };
  const context = canvas.getContext('webgl2', thuocTinh);
  if (!context) throw new Error('Không có WebGL 2');
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...thuocTinh });
  renderer.setClearColor(0x000000, 0);
  const pixelRatio = () => {
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 600;
    return Math.max(1, Math.min(window.devicePixelRatio || 1, touch ? 1.25 : 1.5, Math.sqrt(3000000 / (w * h))));
  };

  // Ảnh mái: đúng tệp ảnh tĩnh đang hiện (đã có trong bộ nhớ đệm)
  const tex = await new THREE.TextureLoader().loadAsync(img.currentSrc || img.src);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 40);
  const xa = NUA / Math.tan((FOV / 2) * Math.PI / 180);

  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x2a2240, 0.4));
  const den = new THREE.DirectionalLight(0xfff8ee, 0.45);
  den.position.set(0.35, 1, 0.6);
  scene.add(den);

  const long = new THREE.Group();
  scene.add(long);

  // Mái: điểm từ mép (r = 1, y = 0) lên đỉnh (r = 0, y = CAO); toạ độ ảnh chiếu thẳng từ trên xuống
  const diem = [];
  const N = 48;
  for (let i = N; i >= 0; i -= 1) {
    const r = i / N;
    diem.push(new THREE.Vector2(Math.max(r, 0.0001), CAO * (1 - r ** 1.7)));
  }
  const maiGeo = new THREE.LatheGeometry(diem, 128);
  const p = maiGeo.attributes.position;
  const uv = maiGeo.attributes.uv;
  for (let i = 0; i < p.count; i += 1) uv.setXY(i, 0.5 + p.getX(i) * K, 0.5 - p.getZ(i) * K);
  uv.needsUpdate = true;
  const mai = new THREE.Mesh(maiGeo, new THREE.MeshLambertMaterial({
    map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.36, side: THREE.DoubleSide
  }));
  long.add(mai);

  // Diềm lụa
  const diemTex = new THREE.CanvasTexture(veDiem());
  diemTex.colorSpace = THREE.SRGBColorSpace;
  diemTex.wrapS = THREE.RepeatWrapping;
  diemTex.repeat.set(13, 1);
  diemTex.anisotropy = tex.anisotropy;
  const diemGeo = new THREE.CylinderGeometry(1, 1, DIEM, 128, 1, true);
  const diemMesh = new THREE.Mesh(diemGeo, new THREE.MeshLambertMaterial({
    map: diemTex, emissive: 0xffffff, emissiveMap: diemTex, emissiveIntensity: 0.3,
    side: THREE.DoubleSide, alphaTest: 0.5, alphaToCoverage: true
  }));
  diemMesh.position.y = -DIEM / 2 + 0.002;
  long.add(diemMesh);

  // Bảo châu, cán, nút cán: vàng
  const vang = new THREE.MeshLambertMaterial({ color: 0xe6c47c, emissive: 0x7a5418, emissiveIntensity: 0.9 });
  const phu = new THREE.Group();
  const chau = new THREE.Mesh(new THREE.LatheGeometry([
    [0.0001, 0], [0.05, 0.015], [0.066, 0.055], [0.05, 0.105], [0.024, 0.15], [0.0001, 0.2]
  ].map(([x, y]) => new THREE.Vector2(x, y)), 32), vang);
  chau.position.y = CAO + 0.012;
  const de = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 10, 32), vang);
  de.rotation.x = Math.PI / 2;
  de.position.y = CAO + 0.012;
  const DAI = 1.55;
  const canMat = new THREE.MeshLambertMaterial({
    color: 0xe6c47c, emissive: 0x7a5418, emissiveIntensity: 0.9,
    alphaMap: new THREE.CanvasTexture(veCan()), transparent: true, depthWrite: false
  });
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, DAI, 16, 1, false), canMat);
  can.position.y = CAO - DAI / 2;
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.048, 20, 14), vang);
  nut.position.y = -0.5;
  const nut2 = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 24), vang);
  nut2.rotation.x = Math.PI / 2;
  nut2.position.y = -0.42;
  phu.add(chau, de, can, nut, nut2);
  long.add(phu);

  let lastW = 0;
  let lastH = 0;
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w;
    lastH = h;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const batDau = performance.now();
  function dung(now) {
    const n = Math.min(1, Math.max(0, tt.nghieng || 0));
    const k = em(0, 1, n);
    const ngang = (89.95 - (89.95 - NGANG) * k) * Math.PI / 180;
    camera.position.set(0, Math.sin(ngang) * xa, Math.cos(ngang) * xa);
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    const goc = gocDau + ((now - batDau) / 1000) * (360 / VONG_GIAY);
    long.rotation.y = -goc * Math.PI / 180; // quay theo chiều kim đồng hồ khi nhìn từ trên, như ảnh tĩnh
    const hien = em(0.04, 0.3, n);
    phu.visible = hien > 0.001;
    phu.scale.setScalar(Math.max(0.001, hien));
    return n;
  }

  let visible = true;
  let raf = 0;
  let lastBuoc = -1;
  let lastN = -1;
  function frame(stamp) {
    raf = 0;
    if (!visible || document.hidden) return;
    const buoc = Math.floor(stamp / 40);
    const n = tt.nghieng || 0;
    if (buoc !== lastBuoc || Math.abs(n - lastN) > 1e-4) {
      lastBuoc = buoc;
      lastN = n;
      dung(stamp);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([m]) => { visible = m.isIntersecting; kick(); }, { rootMargin: '60px 0px' });
  io.observe(canvas);
  const ro = new ResizeObserver(() => { resize(); lastBuoc = -1; kick(); });
  ro.observe(canvas);
  document.addEventListener('visibilitychange', kick);
  let mat = false;
  const matNguCanh = (e) => { e.preventDefault(); mat = true; cancelAnimationFrame(raf); raf = 0; };
  canvas.addEventListener('webglcontextlost', matNguCanh);

  resize();
  renderer.compile(scene, camera);
  dung(performance.now());
  renderer.render(scene, camera);
  kick();

  return {
    get mat() { return mat; },
    ve: kick,
    huy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', kick);
      canvas.removeEventListener('webglcontextlost', matNguCanh);
      renderer.dispose();
    }
  };
}
