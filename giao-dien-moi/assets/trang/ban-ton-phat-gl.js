/*
  Đầu trang chư Phật bằng WebGL (three.js), làm theo khuôn của assets/hero-gl.js ở trang chủ:
  - nền sơn mài lưu ly (ảnh GPT) trôi rất nhẹ theo chuột;
  - quầng sáng lưu ly thở chậm và các tia sáng vàng mảnh tỏa ra từ sau tranh, xoay rất chậm;
  - bụi vàng bay lên, dày hơn quanh vầng hào quang, có chiều sâu.

  Ngoại lệ có kiểm soát của THIET-KE §6 ("không WebGL ở trang con"), theo yêu cầu người dùng ngày 25/11/2026:
  three.js chỉ nạp khi trình duyệt rảnh sau khi trang tải xong; chỉ vẽ khi đầu trang đang hiện và thẻ đang mở;
  vẽ 25 khung/giây (bước 40 ms); giới hạn số điểm ảnh; không tạo ngữ cảnh WebGL "để thử";
  lỗi thì giữ nguyên bản CSS (ảnh nền, hào quang và bụi vàng bằng CSS).
*/
import * as THREE from '../../vendor/three.module.js';

const VERT = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */`
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uRes;
  uniform vec2 uSize;
  uniform vec2 uCenter;   // tâm vầng hào quang (sau tranh), tọa độ uv của canvas, gốc dưới trái
  uniform float uRadius;  // bán kính quầng sáng, tính theo chiều cao canvas
  uniform float uTime;
  uniform float uIntro;   // 0 → 1 lúc mở trang
  uniform vec2 uMouse;

  vec2 cover(vec2 uv, vec2 size) {
    float rs = uRes.x / uRes.y;
    float ri = size.x / size.y;
    vec2 scale = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    return (uv - 0.5) * scale / 1.04 + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    vec3 col = texture2D(uTex, cover(uv + uMouse * 0.006, uSize)).rgb;

    float aspect = uRes.x / uRes.y;
    vec2 p = (uv - uCenter) * vec2(aspect, 1.0);
    float r = length(p) / max(uRadius, 0.05);
    float a = atan(p.y, p.x);

    // Quầng lưu ly thở chậm sau tranh.
    float breath = 0.86 + 0.14 * sin(uTime * 0.55);
    float aura = exp(-r * r * 1.6) * breath;
    vec3 lapis = vec3(0.20, 0.40, 0.86);
    col += lapis * aura * 0.42 * uIntro;

    // Tia sáng vàng mảnh, hai lớp xoay ngược chiều nhau rất chậm; tắt dần ở sát tranh và ở xa.
    float t = uTime;
    float r1 = pow(0.5 + 0.5 * sin(a * 22.0 + t * 0.045), 14.0);
    float r2 = pow(0.5 + 0.5 * sin(a * 9.0 - t * 0.03 + 1.7), 8.0);
    float rays = (r1 * 0.55 + r2 * 0.45) * smoothstep(0.55, 1.05, r) * exp(-(r - 1.0) * 1.15);
    col += vec3(1.0, 0.80, 0.48) * rays * 0.16 * uIntro;

    // Viền sáng mảnh của vầng hào quang.
    float ring = exp(-pow((r - 1.02) * 26.0, 2.0));
    col += vec3(1.0, 0.85, 0.55) * ring * 0.05 * uIntro * breath;

    // Tối nhẹ bốn góc để mắt dồn về giữa.
    float vig = smoothstep(1.35, 0.35, length((vUv - 0.5) * vec2(1.1, 1.0)));
    col *= mix(0.66, 1.0, vig);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DUST_VERT = /* glsl */`
  attribute vec3 aData;  // x: chiều sâu, y: tốc độ, z: pha
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform vec2 uCenter;  // tâm hào quang, tọa độ clip (-1..1)
  uniform float uIntro;
  varying float vAlpha;
  void main() {
    float depth = aData.x;
    float t = uTime * aData.y;
    vec3 p = position;
    p.y = mod(p.y + 1.1 + t * 0.03, 2.2) - 1.1;
    p.x += sin(t * 0.6 + aData.z * 6.2831) * 0.03 + uMouse.x * 0.035 * depth;
    p.y += uMouse.y * 0.02 * depth;
    gl_Position = vec4(p.xy, 0.0, 1.0);
    gl_PointSize = (1.1 + depth * depth * 4.2) * uPixelRatio;
    float flicker = 0.5 + 0.5 * sin(uTime * (0.5 + aData.y) + aData.z * 6.2831);
    // Dày và sáng hơn quanh vầng hào quang.
    float near = exp(-pow(distance(p.xy * vec2(1.6, 1.0), uCenter * vec2(1.6, 1.0)) * 1.25, 2.0));
    vAlpha = (0.14 + 0.86 * depth) * flicker * (0.3 + 0.7 * near) * uIntro;
  }
`;

const DUST_FRAG = /* glsl */`
  precision mediump float;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(1.0, 0.85, 0.56, a * vAlpha * 0.62);
  }
`;

// Giải mã ảnh nền ngoài luồng chính từ đúng tệp trình duyệt đã chọn theo srcset (đã có trong bộ nhớ đệm).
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

// canvas: nằm trong .ph-hero-media, phủ kín; img: ảnh nền đang hiện; stage: khung tranh (tâm hào quang).
export async function createPhatGL({ canvas, img, stage, touch = false, gsap = null }) {
  const bitmap = await bitmapOf(img);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  // Nền là ảnh mềm, không cần vẽ ở mật độ điểm ảnh tối đa: giới hạn 1,5 lần và khoảng 3 triệu điểm ảnh.
  const pixelRatio = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    return Math.max(1, Math.min(window.devicePixelRatio || 1, touch ? 1.25 : 1.5, Math.sqrt(3000000 / (w * h))));
  };
  renderer.setPixelRatio(pixelRatio());
  renderer.setClearColor(0x0d1830, 1);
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
    uCenter: { value: new THREE.Vector2(0.5, 0.5) },
    uRadius: { value: 0.4 },
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uMouse: { value: new THREE.Vector2() }
  };
  scene.add(new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false })
  ));

  const COUNT = touch ? 120 : 280;
  const pos = new Float32Array(COUNT * 3);
  const data = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i += 1) {
    // Gom quanh giữa khung theo chiều ngang (phân bố gần chuông), rải đều theo chiều dọc.
    const g = (Math.random() + Math.random() + Math.random()) / 3;
    pos[i * 3] = (g * 2 - 1) * 1.25;
    pos[i * 3 + 1] = Math.random() * 2.2 - 1.1;
    data[i * 3] = Math.random();
    data[i * 3 + 1] = 0.25 + Math.random() * 0.85;
    data[i * 3 + 2] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aData', new THREE.BufferAttribute(data, 3));
  const dustUniforms = {
    uTime: uniforms.uTime,
    uIntro: uniforms.uIntro,
    uMouse: uniforms.uMouse,
    uPixelRatio: { value: renderer.getPixelRatio() },
    uCenter: { value: new THREE.Vector2() }
  };
  const dust = new THREE.Points(geo, new THREE.ShaderMaterial({
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
    uniforms: dustUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  let lastW = 0;
  let lastH = 0;
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    renderer.setPixelRatio(pixelRatio());
    dustUniforms.uPixelRatio.value = renderer.getPixelRatio();
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }

  // Tâm hào quang bám theo khung tranh (canvas trôi theo nhịp cuộn nên đo lại mỗi khung hình vẽ; chỉ đọc, không ghi bố cục).
  function track() {
    if (!stage) return;
    const c = canvas.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    if (!c.height) return;
    const x = (s.left + s.width / 2 - c.left) / c.width;
    const y = 1 - (s.top + s.height / 2 - c.top) / c.height;
    uniforms.uCenter.value.set(x, y);
    uniforms.uRadius.value = (Math.max(s.height, s.width) * 0.62) / c.height;
    dustUniforms.uCenter.value.set(x * 2 - 1, y * 2 - 1);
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
    if (slot === lastDraw) {
      raf = requestAnimationFrame(frame);
      return;
    }
    lastDraw = slot;
    timer.update();
    time += Math.min(timer.getDelta(), 0.05);
    uniforms.uTime.value = time;
    mouse.lerp(mouseTarget, 0.05);
    uniforms.uMouse.value.copy(mouse);
    track();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  const onPointer = (event) => {
    mouseTarget.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  io.observe(canvas);
  if (!touch) window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', kick);
  resize();
  track();
  renderer.initTexture(tex);
  renderer.render(scene, camera);
  kick();

  // Ánh sáng hiện dần sau khi canvas đã thay ảnh nền.
  if (gsap) gsap.to(uniforms.uIntro, { value: 1, duration: 2.8, ease: 'power2.out', delay: 0.2 });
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
