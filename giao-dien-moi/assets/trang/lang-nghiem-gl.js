/*
  Đầu trang Thần chú Lăng Nghiêm bằng WebGL (three.js), theo khuôn assets/trang/bat-nha-gl.js:
  - sóng chuông vàng lan ra từ quả đại hồng chung lúc mở trang và mỗi lần "Thỉnh chuông" (ba vòng nối nhau, mép
    vòng làm ảnh khúc xạ nhẹ như không khí rung), quả chuông lóe sáng;
  - quầng sáng từ trên cao thở chậm (luồng tia từ đỉnh tranh xuống gác chuông);
  - bụi vàng bay lên chậm, sáng bừng khi sóng chuông đi qua.
  Ảnh nền vẽ đúng như CSS đang hiện (object-fit: cover, object-position 68% 40%) để khớp với ảnh tĩnh bên dưới.

  Ngoại lệ có kiểm soát của THIET-KE §6 (như Dược Sư, Bát Nhã): chỉ nạp lúc rảnh sau khi tải xong; chỉ vẽ khi đầu trang
  đang hiện và thẻ đang mở; 25 khung/giây (cùng nhịp 40 ms với các vòng lặp nền); giới hạn 1,5× mật độ điểm ảnh và 3 triệu điểm ảnh; lỗi thì giữ ảnh tĩnh.
*/
import * as THREE from '../../vendor/three.module.js';

const NGUON_SANG = [0.672, -0.07]; // nơi các tia sáng trên đỉnh tranh tụ lại (gốc trên trái, theo ảnh)
const SO_DANH = 4;                  // nhớ bốn lần thỉnh chuông gần nhất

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
  uniform vec2 uChuong;   // tâm quả chuông (theo ảnh, gốc trên trái)
  uniform vec2 uNguon;    // nơi tia sáng tụ lại
  uniform vec4 uDanh;     // thời điểm các lần thỉnh chuông (âm: chưa có)

  float vong(float r, float dt, out float lech) {
    float tong = 0.0;
    lech = 0.0;
    for (int j = 0; j < 3; j++) {
      float tj = dt - float(j) * 0.42;
      if (tj < 0.0) continue;
      float R = 0.035 + tj * 0.2;
      float w = 0.005 + tj * 0.007;
      float tat = exp(-tj * 0.5) * (1.0 - float(j) * 0.24);
      float x = (r - R) / w;
      float p = exp(-x * x);
      tong += p * tat;
      lech += -x * p * tat;
    }
    return tong;
  }

  void main() {
    // Toạ độ ảnh (gốc trên trái) ứng với điểm này của canvas, theo object-fit: cover
    float s = max(uRes.x / uSize.x, uRes.y / uSize.y);
    vec2 hienRa = uSize * s;
    vec2 lechAnh = (uRes - hienRa) * uCanh;
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
    vec2 a = (px - lechAnh) / hienRa;
    a += uMouse * vec2(0.003, 0.002);

    float asp = uSize.x / uSize.y;
    vec2 d = (a - uChuong) * vec2(asp, 1.0);   // đơn vị: chiều cao ảnh
    float r = length(d);
    vec2 huong = r > 0.0001 ? d / r : vec2(0.0);

    float song = 0.0;
    float lech = 0.0;
    float loe = 0.0;
    for (int k = 0; k < ${SO_DANH}; k++) {
      float t0 = uDanh[k];
      if (t0 < 0.0) continue;
      float dt = uTime - t0;
      if (dt < 0.0 || dt > 9.0) continue;
      float l;
      song += vong(r, dt, l);
      lech += l;
      loe += exp(-dt * 1.1) * exp(-r * r / 0.01);
    }
    vec2 uv = a - huong * lech * 0.0024 / vec2(asp, 1.0);
    vec3 col = texture2D(uTex, vec2(uv.x, 1.0 - uv.y)).rgb;

    // Quầng sáng trên cao thở chậm: chùm tia từ đỉnh tranh xuống
    vec2 q = (a - uNguon) * vec2(asp, 1.0);
    float goc = atan(q.x, q.y);
    float xa = length(q);
    float non = exp(-pow(goc / 0.46, 2.0));
    float tia = 0.55 + 0.45 * sin(goc * 44.0 + sin(goc * 11.0 + uTime * 0.12) * 2.4);
    float tho = 0.7 + 0.3 * sin(uTime * 0.42);
    col += vec3(1.0, 0.86, 0.58) * non * tia * exp(-xa * 1.7) * tho * 0.17 * uIntro;

    col += vec3(1.0, 0.84, 0.52) * song * 0.4;
    col += vec3(1.0, 0.9, 0.68) * loe * 0.42;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const BUI_VERT = /* glsl */`
  attribute vec3 aData;  // x: chiều sâu, y: tốc độ, z: pha
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uIntro;
  uniform vec2 uChuongClip; // tâm chuông trên canvas (-1..1)
  uniform float uKhung;     // tỉ lệ rộng/cao của canvas
  uniform float uTiLe;      // chiều cao ảnh hiện ra / chiều cao canvas
  uniform vec4 uDanh;
  varying float vAlpha;
  void main() {
    float depth = aData.x;
    float t = uTime * aData.y;
    vec3 p = position;
    p.y = mod(p.y + 1.1 + t * 0.022, 2.2) - 1.1;
    p.x += sin(t * 0.5 + aData.z * 6.2831) * 0.028 + uMouse.x * 0.03 * depth;
    // Sóng chuông đi qua thì hạt bừng sáng
    vec2 d = (p.xy - uChuongClip) * vec2(uKhung, 1.0) * 0.5 / uTiLe;
    float r = length(d);
    float bung = 0.0;
    for (int k = 0; k < ${SO_DANH}; k++) {
      float dt = uTime - uDanh[k];
      if (uDanh[k] < 0.0 || dt < 0.0 || dt > 9.0) continue;
      float x = (r - (0.035 + dt * 0.2)) / (0.03 + dt * 0.02);
      bung += exp(-x * x) * exp(-dt * 0.45);
    }
    gl_Position = vec4(p.xy, 0.0, 1.0);
    gl_PointSize = (1.0 + depth * depth * 3.4 + bung * 2.5) * uPixelRatio;
    float flicker = 0.5 + 0.5 * sin(uTime * (0.5 + aData.y) + aData.z * 6.2831);
    vAlpha = ((0.12 + 0.88 * depth) * flicker + bung * 1.4) * uIntro;
  }
`;
const BUI_FRAG = /* glsl */`
  precision mediump float;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(1.0, 0.86, 0.56, smoothstep(0.5, 0.0, d) * min(vAlpha, 1.6) * 0.5);
  }
`;

async function bitmapOf(img) {
  if (!img.complete || !img.naturalWidth) {
    await new Promise((resolve, reject) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', reject, { once: true });
    });
  }
  const blob = await (await fetch(img.currentSrc || img.src)).blob();
  return createImageBitmap(blob, { imageOrientation: 'flipY' });
}

export async function taoChuongGL({ canvas, img, touch = false, gsap = null, chuong = [0.68, 0.39], canh = [0.68, 0.4] }) {
  // Lấy ngữ cảnh ngay trên canvas sẽ dùng (không tạo canvas "để thử"); không có thì dừng êm, giữ ảnh tĩnh.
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
  renderer.setClearColor(0x100e1d, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();

  const tex = new THREE.Texture(bitmap);
  tex.flipY = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  const danh = new THREE.Vector4(-100, -100, -100, -100);
  const uniforms = {
    uTex: { value: tex },
    uRes: { value: new THREE.Vector2(1, 1) },
    uSize: { value: new THREE.Vector2(bitmap.width, bitmap.height) },
    uCanh: { value: new THREE.Vector2(canh[0], canh[1]) },
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uMouse: { value: new THREE.Vector2() },
    uChuong: { value: new THREE.Vector2(chuong[0], chuong[1]) },
    uNguon: { value: new THREE.Vector2(NGUON_SANG[0], NGUON_SANG[1]) },
    uDanh: { value: danh },
  };
  scene.add(new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false })
  ));

  const SO_HAT = touch ? 90 : 200;
  const pos = new Float32Array(SO_HAT * 3);
  const data = new Float32Array(SO_HAT * 3);
  for (let i = 0; i < SO_HAT; i += 1) {
    pos[i * 3] = Math.random() * 2.2 - 1.1;
    pos[i * 3 + 1] = Math.random() * 2.2 - 1.1;
    data[i * 3] = Math.random();
    data[i * 3 + 1] = 0.25 + Math.random() * 0.7;
    data[i * 3 + 2] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aData', new THREE.BufferAttribute(data, 3));
  const buiUniforms = {
    uTime: uniforms.uTime, uIntro: uniforms.uIntro, uMouse: uniforms.uMouse, uDanh: uniforms.uDanh,
    uPixelRatio: { value: renderer.getPixelRatio() },
    uChuongClip: { value: new THREE.Vector2() },
    uKhung: { value: 1 },
    uTiLe: { value: 1 },
  };
  const bui = new THREE.Points(geo, new THREE.ShaderMaterial({
    vertexShader: BUI_VERT, fragmentShader: BUI_FRAG, uniforms: buiUniforms,
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  bui.frustumCulled = false;
  scene.add(bui);

  let lastW = 0;
  let lastH = 0;
  function resize() {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    renderer.setPixelRatio(pixelRatio());
    buiUniforms.uPixelRatio.value = renderer.getPixelRatio();
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    // Tâm chuông trên canvas, để bụi biết sóng đang ở đâu
    const s = Math.max(w / bitmap.width, h / bitmap.height);
    const dw = bitmap.width * s;
    const dh = bitmap.height * s;
    const bx = (w - dw) * canh[0] + chuong[0] * dw;
    const by = (h - dh) * canh[1] + chuong[1] * dh;
    buiUniforms.uChuongClip.value.set((bx / w) * 2 - 1, 1 - (by / h) * 2);
    buiUniforms.uKhung.value = w / h;
    buiUniforms.uTiLe.value = dh / h;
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
    // Vẽ theo nhịp 40 ms (25 khung/giây), trùng bước của các vòng lặp nền trong lang-nghiem.js (BUOC): đầu trang chỉ phải
    // hợp thành lại 25 lần/giây, thay vì 30 lần của WebGL cộng 25 lần của làn sương lệch nhịp (đo 26/11: 65 → 25).
    const nhip = Math.floor(stamp / 40);
    if (nhip === lastDraw) { raf = requestAnimationFrame(frame); return; }
    lastDraw = nhip;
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
    // Một lần thỉnh chuông: đẩy thời điểm mới vào, bỏ lần cũ nhất
    thinh() {
      danh.set(time + 0.05, danh.x, danh.y, danh.z);
      kick();
    },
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
