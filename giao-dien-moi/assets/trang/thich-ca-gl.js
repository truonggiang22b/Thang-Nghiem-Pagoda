/*
  Đầu trang Đức Bổn Sư Thích Ca Mâu Ni Phật bằng WebGL (three.js), theo khuôn bat-nha-gl.js:
  - hào quang: 108 tia vàng mảnh như nét chạm, quầng ấm sát vòng, đường chỉ vàng, vệt sáng lướt chậm (làm lại 28/11);
  - bụi vàng bay lên.
  Canvas trong suốt nằm SAU khung tranh; tâm hào quang lấy theo khung tranh mỗi khi đổi cỡ.
  Bản làm lại 27/11/2026: nền trang là giấy ngà, nên tia không cộng sáng (sẽ mất trên nền sáng) mà là màu sáu sắc có
  độ trong (hòa thường, alpha nhân sẵn); bụi vàng cũng hòa thường.

  Ngoại lệ có kiểm soát của THIET-KE §6 (như trang Dược Sư, Bát Nhã): chỉ nạp lúc rảnh sau khi tải xong; chỉ vẽ khi
  đầu trang đang hiện và thẻ đang mở; khoảng 30 khung/giây; giới hạn 1,5× mật độ điểm ảnh và 3 triệu điểm ảnh;
  lỗi thì giữ quầng sáng CSS tĩnh.
*/
import * as THREE from '../../vendor/three.module.js';

const VERT = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */`
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;      // cỡ canvas (px CSS)
  uniform vec2 uTam;      // tâm hào quang (px CSS, gốc trên trái)
  uniform float uBk;      // bán kính khung tranh (px CSS): tia bắt đầu từ đây
  uniform float uTime;
  uniform float uIntro;
  uniform float uPr;      // mật độ điểm ảnh của canvas: nét tia tính theo điểm ảnh thật để sắc, không nhòe
  uniform float uDai;     // hệ số độ dài tia: màn hẹp (tên trang nằm ngay trên vòng tranh) tia ngắn hơn

  float bam(float n) { return fract(sin(n * 91.7) * 43758.5453); }

  // Hào quang làm lại 28/11/2026 (người dùng: "cẩn thận và có gu hơn"). Bỏ các vệt tia hình nêm nhòe (tia tính theo góc
  // nên càng xa càng to, trông như hình mặt trời minh họa). Thay bằng:
  //  - 108 tia vàng MẢNH như nét chạm trên đồ thếp vàng, bề ngang tính theo điểm ảnh (không nở ra theo bán kính), thon dần
  //    về ngọn; dài ngắn xen kẽ, cứ 9 tia có một tia chính dài hơn (12 tia chính); ngọn tia tan mềm, không chạm cột chữ;
  //  - quầng ấm mềm ôm sát vòng tranh, thở rất chậm; một đường chỉ vàng mảnh ngoài vòng;
  //  - không xoay cả cụm tia: chỉ một vệt sáng lướt chậm quanh vòng (~50 giây một vòng), như ánh đèn bắt lên lá vàng.
  // Nền giấy ngà sáng nên hòa thường, alpha nhân sẵn (không cộng sáng).
  void main() {
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
    vec2 d = px - uTam;
    float rp = length(d);                    // bán kính tính bằng px CSS
    float r = rp / uBk;                      // 1.0 = mép ngoài vòng mạn-đà-la
    float a = atan(d.y, d.x);
    float t = uTime;
    float aa = 0.75 / uPr;                   // khoảng làm mịn mép nét: ~0,75 điểm ảnh thật

    // Tia: tìm tia gần nhất theo góc, đo khoảng cách vuông góc tới đường tia (px)
    const float N = 108.0;
    float buoc = 6.2831853 / N;
    float k = floor(a / buoc + 0.5);
    float lech = a - k * buoc;
    float kc = rp * abs(sin(lech));
    float ki = mod(k + N, N);
    float chinh = 1.0 - step(0.5, mod(ki, 9.0));          // 12 tia chính
    float dai = mod(ki, 2.0) < 0.5 ? 1.0 : 0.0;           // xen kẽ dài / ngắn
    float rDau = 0.985;
    // Hào quang thuôn đứng như vầng sáng sau thân Phật trong tranh thangka: tia ngắn dần về hai bên, để không vắt qua cột chữ
    float thuon = mix(0.3, 1.0, pow(abs(sin(a)), 0.7)) * uDai;
    float rCuoi = rDau + (mix(mix(1.30, 1.52, dai), 1.78, chinh) + (bam(ki) - 0.5) * 0.05 - rDau) * thuon;
    float s = clamp((r - rDau) / (rCuoi - rDau), 0.0, 1.0);
    float rong = mix(mix(0.9, 1.05, dai), 1.35, chinh) * (1.0 - 0.6 * s);   // px CSS, thon về ngọn
    float net = 1.0 - smoothstep(rong * 0.5 - aa, rong * 0.5 + aa, kc);
    float doc = smoothstep(rDau, rDau + 0.04, r) * (1.0 - smoothstep(rCuoi - (rCuoi - rDau) * 0.55, rCuoi, r));
    float doDam = mix(mix(0.26, 0.34, dai), 0.5, chinh);
    // Vệt sáng lướt quanh vòng
    float luot = pow(0.5 + 0.5 * cos(a - t * 0.125), 6.0);
    float tia = net * doc * doDam * (0.72 + 0.55 * luot);

    // Quầng ấm sát vòng, thở rất chậm
    float tho = 0.92 + 0.08 * sin(t * 0.5);
    float quang = exp(-pow(max(r - 0.97, 0.0) * 3.4, 2.0)) * smoothstep(0.86, 0.99, r) * 0.34 * tho;
    // Đường chỉ vàng mảnh ngoài vòng
    float chi = (1.0 - smoothstep(0.45 - aa, 0.45 + aa, abs(rp - uBk * 1.045))) * 0.42 * (0.8 + 0.4 * luot);

    vec3 vang = vec3(0.70, 0.49, 0.14);
    vec3 sang = vec3(0.93, 0.74, 0.36);
    vec3 am = vec3(1.0, 0.86, 0.55);
    float aTia = clamp(max(tia, chi), 0.0, 1.0);
    vec3 mauTia = mix(vang, sang, luot * 0.6);
    vec3 c = mauTia * aTia + am * quang * (1.0 - aTia);
    float al = aTia + quang * (1.0 - aTia);
    // Mờ dần về mép dưới đầu trang: chỗ nối với phần sau không bị cắt thẳng
    float hien = uIntro * (1.0 - smoothstep(uRes.y * 0.70, uRes.y * 0.97, px.y));
    // Tia không chạm thanh menu: tắt dần ở dải trên cùng đầu trang
    hien *= smoothstep(70.0, 160.0, px.y);
    gl_FragColor = vec4(c * hien, al * hien);
  }
`;

const DUST_VERT = /* glsl */`
  attribute vec3 aData;  // x: chiều sâu, y: tốc độ, z: pha
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uIntro;
  varying float vAlpha;
  void main() {
    float depth = aData.x;
    float t = uTime * aData.y;
    vec3 p = position;
    p.y = mod(p.y + 1.1 + t * 0.022, 2.2) - 1.1;
    p.x += sin(t * 0.5 + aData.z * 6.2831) * 0.03;
    gl_Position = vec4(p.xy, 0.0, 1.0);
    gl_PointSize = (1.0 + depth * depth * 3.4) * uPixelRatio;
    float flicker = 0.5 + 0.5 * sin(uTime * (0.5 + aData.y) + aData.z * 6.2831);
    vAlpha = (0.12 + 0.88 * depth) * flicker * uIntro;
  }
`;
const DUST_FRAG = /* glsl */`
  precision mediump float;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha * 0.42;
    gl_FragColor = vec4(vec3(0.80, 0.56, 0.16) * a, a);
  }
`;

export async function taoHaoQuang({ canvas, khung, touch = false, gsap = null }) {
  // Lấy ngữ cảnh ngay trên canvas sẽ dùng; không có thì dừng êm, giữ quầng sáng CSS.
  const thuocTinh = { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' };
  const context = canvas.getContext('webgl2', thuocTinh);
  if (!context) throw new Error('Không có WebGL 2');
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...thuocTinh });
  const pixelRatio = () => {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    return Math.max(1, Math.min(window.devicePixelRatio || 1, touch ? 1.25 : 1.5, Math.sqrt(3000000 / (w * h))));
  };
  renderer.setPixelRatio(pixelRatio());
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();

  const uniforms = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTam: { value: new THREE.Vector2(0, 0) },
    uBk: { value: 200 },
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uPr: { value: 1 },
    uDai: { value: 1 },
  };
  scene.add(new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, uniforms,
      transparent: true, depthTest: false, depthWrite: false, blending: THREE.NormalBlending, premultipliedAlpha: true
    })
  ));

  // Bụi vàng thưa hơn (28/11): nhiều hạt quá trông rối, kém trang nghiêm
  const COUNT = touch ? 50 : 110;
  const pos = new Float32Array(COUNT * 3);
  const data = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i += 1) {
    pos[i * 3] = Math.random() * 2.2 - 1.1;
    pos[i * 3 + 1] = Math.random() * 2.2 - 1.1;
    data[i * 3] = Math.random();
    data[i * 3 + 1] = 0.25 + Math.random() * 0.8;
    data[i * 3 + 2] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aData', new THREE.BufferAttribute(data, 3));
  const dustUniforms = { uTime: uniforms.uTime, uIntro: uniforms.uIntro, uPixelRatio: { value: renderer.getPixelRatio() } };
  const dust = new THREE.Points(geo, new THREE.ShaderMaterial({
    vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, uniforms: dustUniforms,
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.NormalBlending, premultipliedAlpha: true
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  // Tâm và bán kính hào quang theo khung tranh (đo lại khi đổi cỡ)
  function doTam() {
    const c = canvas.getBoundingClientRect();
    const k = khung.getBoundingClientRect();
    uniforms.uTam.value.set(k.left + k.width / 2 - c.left, k.top + k.height * 0.5 - c.top);
    uniforms.uBk.value = k.width * 0.47;
  }
  let lastW = 0;
  let lastH = 0;
  function resize() {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    if (w !== lastW || h !== lastH) {
      lastW = w;
      lastH = h;
      renderer.setPixelRatio(pixelRatio());
      dustUniforms.uPixelRatio.value = renderer.getPixelRatio();
      uniforms.uPr.value = renderer.getPixelRatio();
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
      uniforms.uDai.value = w < 700 ? 0.78 : 1.0;
    }
    doTam();
  }

  const timer = new THREE.Timer();
  let time = 0;
  let visible = true;
  let raf = 0;
  let lastDraw = 0;
  function frame(stamp) {
    raf = 0;
    if (!visible || document.hidden) return;
    // Vẽ khi sang bước 40 ms mới (25 khung/giây), cùng nhịp với các vòng lặp khác của trang (site.js, NHIP)
    const slot = Math.floor(stamp / 40);
    if (slot === lastDraw) { raf = requestAnimationFrame(frame); return; }
    lastDraw = slot;
    timer.update();
    time += Math.min(timer.getDelta(), 0.05);
    uniforms.uTime.value = time;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; kick(); });
  io.observe(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  ro.observe(khung);
  document.addEventListener('visibilitychange', kick);
  resize();
  renderer.render(scene, camera);
  kick();
  if (gsap) gsap.to(uniforms.uIntro, { value: 1, duration: 3, ease: 'power2.out', delay: 0.3 });
  else uniforms.uIntro.value = 1;

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', kick);
      renderer.dispose();
    }
  };
}
