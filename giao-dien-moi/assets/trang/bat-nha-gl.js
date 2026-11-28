/*
  Đầu trang Bát Nhã Tâm Kinh bằng WebGL (three.js), theo khuôn assets/trang/ban-ton-phat-gl.js của trang Dược Sư:
  - mặt biển dưới đường chân trời lăn tăn rất nhẹ (lệch mẫu ảnh theo sóng);
  - vệt trăng trên mặt nước lấp lánh;
  - quầng trăng thở chậm;
  - bụi vàng bay lên.
  Ảnh nền vẽ đúng như CSS đang hiện (object-fit: cover, object-position 62% 55%) để khớp với ảnh tĩnh bên dưới.

  Ngoại lệ có kiểm soát của THIET-KE §6 (người dùng cho dùng three.js ở trang này, 26/11/2026): chỉ nạp lúc rảnh sau
  khi tải xong; chỉ vẽ khi đầu trang đang hiện và thẻ đang mở; 25 khung/giây (bước 40 ms); giới hạn 1,5× mật độ điểm ảnh
  và 3 triệu điểm ảnh; lỗi thì giữ ảnh tĩnh.
*/
import * as THREE from '../../vendor/three.module.js';

// Vị trí trên tranh (đo trên ảnh, gốc trên trái): trăng, đường chân trời, vệt trăng trên mặt nước
const TRANG = [0.600, 0.193];
const BAN_KINH_TRANG = 0.07;   // theo bề rộng ảnh
const CHAN_TROI = 0.441;
const VET_TRANG = 0.585;
const CANH = [0.62, 0.55];     // object-position của ảnh trong CSS

const VERT = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */`
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uRes;      // cỡ canvas (px CSS)
  uniform vec2 uSize;     // cỡ ảnh
  uniform vec2 uCanh;     // object-position
  uniform float uTime;
  uniform float uIntro;
  uniform vec2 uMouse;
  uniform vec2 uTrang;
  uniform float uBkTrang;
  uniform float uChanTroi;
  uniform float uVet;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  void main() {
    // Toạ độ ảnh (gốc trên trái) ứng với điểm này của canvas, theo object-fit: cover
    float s = max(uRes.x / uSize.x, uRes.y / uSize.y);
    vec2 hienRa = uSize * s;
    vec2 lech = (uRes - hienRa) * uCanh;
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
    vec2 a = (px - lech) / hienRa;                 // 0..1 trên ảnh, gốc trên trái
    a += uMouse * vec2(0.004, 0.003);

    float t = uTime;
    float nuoc = smoothstep(uChanTroi + 0.004, uChanTroi + 0.03, a.y);
    float sau = smoothstep(uChanTroi, 1.0, a.y);   // càng gần càng gợn rõ
    vec2 song = vec2(
      sin(a.y * 210.0 + t * 1.05 + sin(a.x * 26.0 + t * 0.4) * 2.2),
      sin(a.x * 70.0 - t * 0.8 + a.y * 46.0)
    ) * vec2(0.0011, 0.0016) * nuoc * (0.35 + sau);
    vec3 col = texture2D(uTex, vec2(a.x, 1.0 - a.y) + vec2(song.x, -song.y)).rgb;

    // Vệt trăng lấp lánh trên mặt nước
    float vet = exp(-pow((a.x - uVet) / (0.045 + 0.06 * sau), 2.0)) * nuoc;
    float lap = pow(noise(vec2(a.x * 260.0, a.y * 90.0 - t * 0.9)), 14.0) + pow(noise(vec2(a.x * 140.0 + 7.0, a.y * 60.0 + t * 0.6)), 18.0);
    col += vec3(1.0, 0.92, 0.72) * lap * vet * 1.6 * uIntro;

    // Quầng trăng thở chậm
    vec2 d = (a - uTrang) * vec2(uSize.x / uSize.y, 1.0);
    float r = length(d) / (uBkTrang * uSize.x / uSize.y);
    float tho = 0.75 + 0.25 * sin(t * 0.55);
    col += vec3(1.0, 0.88, 0.62) * exp(-pow(max(r - 1.0, 0.0) * 1.6, 2.0)) * smoothstep(0.95, 1.15, r) * 0.22 * tho * uIntro;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const DUST_VERT = /* glsl */`
  attribute vec3 aData;  // x: chiều sâu, y: tốc độ, z: pha
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uIntro;
  varying float vAlpha;
  void main() {
    float depth = aData.x;
    float t = uTime * aData.y;
    vec3 p = position;
    p.y = mod(p.y + 1.1 + t * 0.025, 2.2) - 1.1;
    p.x += sin(t * 0.55 + aData.z * 6.2831) * 0.03 + uMouse.x * 0.03 * depth;
    gl_Position = vec4(p.xy, 0.0, 1.0);
    gl_PointSize = (1.0 + depth * depth * 3.6) * uPixelRatio;
    float flicker = 0.5 + 0.5 * sin(uTime * (0.5 + aData.y) + aData.z * 6.2831);
    vAlpha = (0.12 + 0.88 * depth) * flicker * uIntro;
  }
`;
const DUST_FRAG = /* glsl */`
  precision mediump float;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(1.0, 0.86, 0.58, smoothstep(0.5, 0.0, d) * vAlpha * 0.55);
  }
`;

async function bitmapOf(img) {
  if (!img.complete || !img.naturalWidth) {
    await new Promise((resolve, reject) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', reject, { once: true });
    });
  }
  // force-cache: dùng đúng bản thẻ <img> vừa tải trong bộ nhớ đệm, không tải lại cả tệp (máy chủ gửi no-cache)
  const blob = await (await fetch(img.currentSrc || img.src, { cache: 'force-cache' })).blob();
  return createImageBitmap(blob, { imageOrientation: 'flipY' });
}

export async function taoBienGL({ canvas, img, touch = false, gsap = null }) {
  // Lấy ngữ cảnh ngay trên canvas sẽ dùng (không tạo canvas "để thử"); không có thì dừng êm, giữ ảnh tĩnh,
  // trước khi three.js kịp ghi lỗi ra console.
  const thuocTinh = { antialias: false, alpha: false, powerPreference: 'high-performance' };
  const context = canvas.getContext('webgl2', thuocTinh);
  if (!context) throw new Error('Không có WebGL 2');
  const bitmap = await bitmapOf(img);
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...thuocTinh });
  const pixelRatio = () => {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    return Math.max(1, Math.min(window.devicePixelRatio || 1, touch ? 1.25 : 1.5, Math.sqrt(3000000 / (w * h))));
  };
  renderer.setPixelRatio(pixelRatio());
  renderer.setClearColor(0x070b18, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();

  const tex = new THREE.Texture(bitmap);
  tex.flipY = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  const uniforms = {
    uTex: { value: tex },
    uRes: { value: new THREE.Vector2(1, 1) },
    uSize: { value: new THREE.Vector2(bitmap.width, bitmap.height) },
    uCanh: { value: new THREE.Vector2(CANH[0], CANH[1]) },
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uMouse: { value: new THREE.Vector2() },
    uTrang: { value: new THREE.Vector2(TRANG[0], TRANG[1]) },
    uBkTrang: { value: BAN_KINH_TRANG },
    uChanTroi: { value: CHAN_TROI },
    uVet: { value: VET_TRANG },
  };
  scene.add(new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false })
  ));

  const COUNT = touch ? 90 : 220;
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
  const dustUniforms = { uTime: uniforms.uTime, uIntro: uniforms.uIntro, uMouse: uniforms.uMouse, uPixelRatio: { value: renderer.getPixelRatio() } };
  const dust = new THREE.Points(geo, new THREE.ShaderMaterial({
    vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, uniforms: dustUniforms,
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  let lastW = 0;
  let lastH = 0;
  function resize() {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    renderer.setPixelRatio(pixelRatio());
    dustUniforms.uPixelRatio.value = renderer.getPixelRatio();
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }

  const mouse = new THREE.Vector2();
  const mouseTarget = new THREE.Vector2();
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
    mouse.lerp(mouseTarget, 0.05);
    uniforms.uMouse.value.copy(mouse);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  const onPointer = (e) => mouseTarget.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; kick(); });
  io.observe(canvas);
  if (!touch) window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', kick);
  resize();
  renderer.initTexture(tex);
  renderer.render(scene, camera);
  kick();
  if (gsap) gsap.to(uniforms.uIntro, { value: 1, duration: 2.6, ease: 'power2.out', delay: 0.2 });
  else uniforms.uIntro.value = 1;

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', kick);
      renderer.dispose();
    }
  };
}
