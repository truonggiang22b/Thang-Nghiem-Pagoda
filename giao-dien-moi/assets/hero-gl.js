/*
  Ảnh đầu trang bằng WebGL (three.js).
  - Chuyển ảnh như mực loang: vùng ảnh mới lan ra từ một điểm, mép gợn theo nhiễu và ánh vàng nhẹ.
  - Ảnh phóng chậm (Ken Burns) và lệch rất nhẹ theo chuột.
  - Bụi vàng lơ lửng bay lên chậm, như hạt bụi trong ánh sáng điện thờ.
  - Máy tính, máy tính bảng nằm ngang (bề rộng > 900px): đầu trang chia hai khối. Ảnh nét chỉ phủ khối phải (để không bị
    kéo to); khối trái là phần tiếp của chính ảnh ấy, nhòe và tối dần, mép nối gợn như mực thấm giấy (uMode = 1, uSplit).
  Nhịp trình chiếu do main.js giữ; module này chỉ vẽ và chuyển cảnh khi được gọi.
*/
import * as THREE from 'three';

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
  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform vec2 uRes;
  uniform vec2 uSize0;
  uniform vec2 uSize1;
  uniform float uZoom0;
  uniform float uZoom1;
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uOrigin;
  uniform float uMaxD;
  uniform float uSplit;
  uniform float uMode;
  uniform sampler2D uBlur0;
  uniform sampler2D uBlur1;
  uniform vec2 uFocus0;   // tâm giữ lại của ảnh khi không chia đôi (điện thoại): data-tieu-diem trên thẻ ảnh
  uniform vec2 uFocus1;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  // Phủ kín khung như object-fit: cover, rồi phóng quanh tâm; foc là điểm muốn giữ ở giữa khung (0,5 = chính giữa ảnh),
  // tự kẹp để không lộ mép ảnh.
  vec2 cover(vec2 uv, vec2 size, float zoom, vec2 shift, vec2 foc) {
    float rs = uRes.x / uRes.y;
    float ri = size.x / size.y;
    vec2 scale = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    vec2 h = 0.5 * scale / zoom;
    return (uv - 0.5) * scale / zoom + clamp(foc, h, 1.0 - h) + shift;
  }

  // Chia đôi: phủ kín khối phải [uSplit, 1] như object-fit: cover.
  vec2 coverRect(vec2 uv, vec2 size, float zoom, vec2 shift) {
    float rw = 1.0 - uSplit;
    vec2 q = vec2((uv.x - uSplit) / rw, uv.y);
    float rs = uRes.x * rw / uRes.y;
    float ri = size.x / size.y;
    vec2 scale = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    return (q - 0.5) * scale / zoom + 0.5 + shift;
  }

  // Ảnh nét bên phải; bên trái là bản nhòe của chính ảnh (gần mép: phần tiếp của khung ảnh; xa: cả ảnh), tối dần về mép trái.
  // Nhiễu cho mép nối chỉ tính trong dải [uSplit − 0,08; uSplit + 0,17]; ngoài dải chỉ đọc một hoặc hai ảnh.
  vec3 sceneOf(sampler2D tex, sampler2D blur, vec2 size, float zoom, vec2 uv, vec2 shift) {
    vec2 st = coverRect(uv, size, zoom, shift);
    if (uv.x > uSplit + 0.17) return texture2D(tex, st).rgb;
    float k = smoothstep(0.0, uSplit, uv.x);
    vec3 near = texture2D(blur, st).rgb;
    vec3 far = texture2D(blur, cover(uv, size, 1.0, shift * 0.5, vec2(0.5))).rgb;
    vec3 bg = mix(far, near, k * k) * mix(0.2, 0.62, k * k);
    if (uv.x < uSplit - 0.08) return bg;
    float n = fbm(vec2(uv.y * 2.4, uTime * 0.025) + 7.0);
    float streak = noise(vec2(uv.y * 55.0, 1.7));
    float edgeX = uSplit + (n - 0.5) * 0.09 + (streak - 0.5) * 0.016;
    float m = smoothstep(edgeX - 0.02, edgeX + 0.11, uv.x);
    return mix(bg, texture2D(tex, st).rgb, m);
  }

  void main() {
    vec2 uv = vUv;
    vec2 shift = uMouse * 0.012;
    float aspect = uRes.x / uRes.y;

    // Nhiễu mực loang chỉ tính lúc đang chuyển ảnh; lúc thường shader chỉ đọc một ảnh.
    vec3 col;
    if (uProgress > 0.0005) {
      vec2 p = (uv - uOrigin) * vec2(aspect, 1.0);
      float d = length(p);
      float n = fbm(uv * vec2(aspect, 1.0) * 2.6 + vec2(uTime * 0.04, -uTime * 0.03));
      float front = uProgress * (uMaxD + 0.7) - 0.35;
      float field = d + (n - 0.5) * 0.6;
      float mask = 1.0 - smoothstep(front - 0.16, front, field);
      float edge = smoothstep(0.2, 0.0, abs(field - front + 0.08)) * step(uProgress, 0.9995);
      vec2 warp = normalize(p + 1e-4) * edge * 0.022;
      vec3 c0, c1;
      if (uMode > 0.5) {
        c0 = sceneOf(uTex0, uBlur0, uSize0, uZoom0, uv + warp, shift);
        c1 = sceneOf(uTex1, uBlur1, uSize1, uZoom1, uv - warp, shift);
      } else {
        c0 = texture2D(uTex0, cover(uv + warp, uSize0, uZoom0, shift, uFocus0)).rgb;
        c1 = texture2D(uTex1, cover(uv - warp, uSize1, uZoom1, shift, uFocus1)).rgb;
      }
      col = mix(c0, c1, mask) + vec3(0.95, 0.68, 0.32) * edge * 0.2;
    } else if (uMode > 0.5) {
      col = sceneOf(uTex0, uBlur0, uSize0, uZoom0, uv, shift);
    } else {
      col = texture2D(uTex0, cover(uv, uSize0, uZoom0, shift, uFocus0)).rgb;
    }

    // Tối nhẹ bốn góc và hạt phim rất mịn.
    float vig = smoothstep(1.3, 0.35, length((vUv - 0.5) * vec2(1.15, 1.0)));
    col *= mix(0.74, 1.0, vig);
    // Không thêm hạt nhiễu: hạt nhảy theo từng khung hình làm ảnh trông lấm tấm, kém nét.

    gl_FragColor = vec4(col, 1.0);
  }
`;

const DUST_VERT = /* glsl */`
  attribute vec3 aData;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  varying float vAlpha;
  void main() {
    float depth = aData.x;
    float t = uTime * aData.y;
    vec3 p = position;
    p.y = mod(p.y + 1.0 + t * 0.035, 2.2) - 1.1;
    p.x += sin(t * 0.7 + aData.z * 6.2831) * 0.025 + uMouse.x * 0.03 * depth;
    p.y += uMouse.y * 0.02 * depth;
    gl_Position = vec4(p.xy, 0.0, 1.0);
    gl_PointSize = (1.2 + depth * depth * 4.0) * uPixelRatio;
    float flicker = 0.55 + 0.45 * sin(uTime * (0.6 + aData.y) + aData.z * 6.2831);
    // Bụi dày hơn ở nửa phải, nơi có ánh sáng của ảnh; nhạt dần về phía chữ.
    float side = smoothstep(-0.6, 0.6, p.x);
    vAlpha = (0.18 + 0.82 * depth) * flicker * (0.35 + 0.65 * side);
  }
`;

const DUST_FRAG = /* glsl */`
  precision mediump float;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(1.0, 0.84, 0.55, a * vAlpha * 0.6);
  }
`;

function loadImage(img) {
  if (img.complete && img.naturalWidth) return Promise.resolve(img);
  return new Promise((resolve, reject) => {
    img.addEventListener('load', () => resolve(img), { once: true });
    img.addEventListener('error', reject, { once: true });
  });
}

// Giải mã ảnh ngoài luồng chính (createImageBitmap) từ đúng tệp trình duyệt đã chọn theo srcset
// (có sẵn trong bộ nhớ đệm). ImageBitmap cho kích thước điểm ảnh thật, không bị quy đổi theo mật độ như
// naturalWidth của ảnh có srcset. Ảnh được lật sẵn khi giải mã nên texture không cần lật nữa.
function sourceOf(img) {
  return loadImage(img)
    // force-cache: dùng đúng bản thẻ <img> vừa tải trong bộ nhớ đệm; mặc định (máy chủ gửi no-cache) trình duyệt tải lại cả tệp
    .then(() => fetch(img.currentSrc || img.src, { cache: 'force-cache' }))
    .then((response) => response.blob())
    .then((blob) => createImageBitmap(blob, { imageOrientation: 'flipY' }));
}

export async function createHeroGL({ canvas, images, reducedDust = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  // Vẽ theo mật độ điểm ảnh thật của màn hình để ảnh nét (màn 150%, 200%…), nhưng giới hạn khoảng
  // 4,3 triệu điểm ảnh mỗi khung (đủ cho màn 2560×1600): lúc thường shader chỉ đọc một ảnh nên vẫn nhẹ với card đồ họa tích hợp;
  // nhiễu mực loang chỉ tính trong 2 giây chuyển ảnh.
  const pixelRatio = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    return Math.max(1, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4300000 / (w * h))));
  };
  renderer.setPixelRatio(pixelRatio());
  renderer.setClearColor(0x110b09, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.Camera();

  // Ảnh đầu tiên phải sẵn sàng; các ảnh sau giải mã dần rồi xếp hàng đưa lên card đồ họa,
  // mỗi khung hình một ảnh, để lúc chuyển ảnh không phải nạp (đo được khựng 65 – 95 ms mỗi lần chuyển).
  const textures = images.map(() => null);
  // Bản nhòe 200 px của từng ảnh cho khối trái khi chia đôi: thu nhỏ rồi làm nhòe bằng canvas 2D (rẻ hơn làm nhòe trong shader).
  // Chỉ làm khi màn rộng (điện thoại không cần); xoay máy tính bảng sang ngang thì resize() làm bù.
  const blurs = images.map(() => null);
  const chiaDoi = () => window.innerWidth > 900;
  const makeBlur = (i) => {
    const bitmap = textures[i]?.image;
    if (blurs[i] || !bitmap) return blurs[i];
    const w = 200;
    const h = Math.max(1, Math.round(w * bitmap.height / bitmap.width));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.filter = 'blur(7px)';
    ctx.drawImage(bitmap, -14, -14, w + 28, h + 28);
    const t = new THREE.Texture(c);
    t.flipY = false;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    blurs[i] = t;
    return t;
  };
  const sizes = images.map((img) => new THREE.Vector2(img.naturalWidth || 1600, img.naturalHeight || 900));
  const uploadQueue = [];
  const makeTexture = (bitmap, i) => {
    const tex = new THREE.Texture(bitmap);
    tex.flipY = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    textures[i] = tex;
    if (chiaDoi()) makeBlur(i);
    sizes[i].set(bitmap.width, bitmap.height);
    return tex;
  };
  makeTexture(await sourceOf(images[0]), 0);
  // Các ảnh sau giải mã lần lượt từng ảnh (không song song), để lúc mở trang CPU còn chỗ cho hiệu ứng chữ và cuộn;
  // ảnh kế tiếp chỉ cần sau 7,5 giây nên vẫn kịp.
  let chain = Promise.resolve();
  const ready = images.map((img, i) => {
    if (i === 0) return Promise.resolve(textures[0]);
    chain = chain
      .then(() => sourceOf(img))
      .then((bitmap) => {
        const tex = makeTexture(bitmap, i);
        uploadQueue.push(tex);
        return tex;
      })
      .catch(() => null);
    return chain;
  });

  const uniforms = {
    uTex0: { value: textures[0] },
    uTex1: { value: textures[0] },
    uRes: { value: new THREE.Vector2(1, 1) },
    uSize0: { value: sizes[0].clone() },
    uSize1: { value: sizes[0].clone() },
    uZoom0: { value: 1.12 },
    uZoom1: { value: 1.12 },
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uOrigin: { value: new THREE.Vector2(0.7, 0.45) },
    uMaxD: { value: 1.6 },
    uSplit: { value: 0.37 },
    uMode: { value: 0 },
    uBlur0: { value: blurs[0] || textures[0] },
    uBlur1: { value: blurs[0] || textures[0] },
    uFocus0: { value: new THREE.Vector2(0.5, 0.5) },
    uFocus1: { value: new THREE.Vector2(0.5, 0.5) }
  };
  // Tâm giữ lại của từng ảnh khi ảnh phủ kín khung hẹp (điện thoại, máy tính bảng dọc): data-tieu-diem="x [y]" (0 – 1).
  // Khi chia đôi (máy tính) luôn lấy giữa ảnh, như bố cục đã duyệt.
  const tieuDiem = images.map((img) => {
    const [x = 0.5, y = 0.5] = (img.dataset.tieuDiem || '').split(/\s+/).filter(Boolean).map(Number);
    return new THREE.Vector2(x, 1 - y); // texture lật dọc khi giải mã (flipY)
  });
  const giua = new THREE.Vector2(0.5, 0.5);
  const tamCua = (i) => (chiaDoi() ? giua : tieuDiem[i] || giua);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false })
  );
  scene.add(plane);

  // Bụi vàng
  const COUNT = reducedDust ? 110 : 240;
  const pos = new Float32Array(COUNT * 3);
  const data = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i += 1) {
    pos[i * 3] = Math.random() * 2.2 - 1.1;
    pos[i * 3 + 1] = Math.random() * 2.2 - 1.1;
    data[i * 3] = Math.random();
    data[i * 3 + 1] = 0.25 + Math.random() * 0.9;
    data[i * 3 + 2] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dustGeo.setAttribute('aData', new THREE.BufferAttribute(data, 3));
  const dustUniforms = { uTime: uniforms.uTime, uPixelRatio: { value: renderer.getPixelRatio() }, uMouse: uniforms.uMouse };
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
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

  // Trạng thái trình chiếu
  const ZOOM_FROM = 1.04;
  const ZOOM_TO = 1.0;
  const ZOOM_SECONDS = 11;
  let current = 0;
  let currentStart = 0;
  let next = 0;
  let nextStart = 0;
  let transition = null; // { from, start, duration }
  const mouse = new THREE.Vector2();
  const mouseTarget = new THREE.Vector2();
  let running = true;
  let visible = true;
  let raf = 0;
  const timer = new THREE.Timer();
  // Thời gian chỉ trôi khi đang vẽ, nên tạm dừng hay cuộn đi rồi quay lại không bị giật.
  let time = 0;

  const zoomAt = (start, now) => {
    const t = Math.min(1, (now - start) / ZOOM_SECONDS);
    const e = 1 - Math.pow(1 - t, 2);
    return ZOOM_FROM + (ZOOM_TO - ZOOM_FROM) * e;
  };

  // Khoảng cách từ điểm loang tới góc xa nhất, để vệt loang phủ hết khung.
  function updateMaxD() {
    const { x: w, y: h } = uniforms.uRes.value;
    const o = uniforms.uOrigin.value;
    const aspect = w / h;
    const corners = [[0, 0], [1, 0], [0, 1], [1, 1]];
    uniforms.uMaxD.value = Math.max(...corners.map(([x, y]) => Math.hypot((x - o.x) * aspect, y - o.y)));
  }
  // Chỉ gọi khi cửa sổ đổi kích thước: gán lại kích thước canvas sẽ xóa và cấp lại vùng vẽ.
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
    // Mép khối trái = bề rộng khối chữ (.hero-inner chiếm đúng cột trái khi chia đôi, xem style.css mục 1b).
    const inner = canvas.closest('.hero')?.querySelector('.hero-inner');
    const wide = chiaDoi() && inner;
    if (wide) {
      textures.forEach((t, i) => { if (t) makeBlur(i); });
      uniforms.uBlur0.value = blurs[current] || uniforms.uBlur0.value;
      uniforms.uBlur1.value = blurs[next] || uniforms.uBlur1.value;
    }
    uniforms.uSplit.value = wide ? Math.min(0.6, inner.offsetWidth / w) : 0.37;
    uniforms.uMode.value = wide ? 1 : 0;
    uniforms.uFocus0.value.copy(tamCua(current));
    uniforms.uFocus1.value.copy(tamCua(next));
    updateMaxD();
  }

  // Lúc đứng yên chỉ vẽ 25 khung hình/giây (ảnh phóng rất chậm, bụi trôi chậm, mắt không phân biệt),
  // lúc chuyển ảnh vẽ khoảng 60: đỡ phần lớn việc cho card đồ họa khi vẽ ở độ phân giải thật của màn hình.
  let lastDraw = 0;
  let lastSlot = -1;
  function frame(stamp) {
    raf = 0;
    // Đang tạm dừng vẫn vẽ cho hết lần chuyển ảnh do người xem bấm chọn.
    if ((!running && !transition) || !visible) return;
    // Đứng yên: vẽ khi sang bước 40 ms mới, cùng nhịp với các vòng lặp khác của trang (site.js, NHIP), để vạch tiến độ,
    // vạch "cuộn xuống" và ảnh WebGL cùng làm card đồ họa vẽ lại một lần (25 lần/giây) chứ không lệch nhau.
    const slot = Math.floor(stamp / 40);
    if (transition ? stamp - lastDraw < 12 : slot === lastSlot) {
      raf = requestAnimationFrame(frame);
      return;
    }
    lastDraw = stamp;
    lastSlot = slot;
    const queued = uploadQueue.shift();
    if (queued) {
      renderer.initTexture(queued);
      const bi = textures.indexOf(queued);
      if (bi >= 0 && blurs[bi]) renderer.initTexture(blurs[bi]);
    }
    timer.update();
    time += Math.min(timer.getDelta(), 0.05);
    const now = time;
    uniforms.uTime.value = now;
    mouse.lerp(mouseTarget, 0.045);
    uniforms.uMouse.value.copy(mouse);
    uniforms.uZoom0.value = zoomAt(currentStart, now);
    if (transition) {
      const t = Math.min(1, (now - transition.start) / transition.duration);
      // Êm ở hai đầu, như hơi thở.
      uniforms.uProgress.value = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      uniforms.uZoom1.value = zoomAt(nextStart, now);
      if (t >= 1) {
        current = next;
        currentStart = nextStart;
        // Độ phóng của ảnh mới phải theo ảnh mới ngay trong khung này: uZoom0 đã tính ở đầu khung theo ảnh CŨ (đã phóng
        // gần hết, ~1,00), ảnh mới đang ở ~1,026 → nếu không gán lại, đúng một khung sau hiệu ứng loang ảnh co lại 2,5%
        // rồi nở ra ("giật một cái" sau mỗi lần đổi ảnh, người dùng báo 29/11/2026).
        uniforms.uZoom0.value = uniforms.uZoom1.value;
        uniforms.uTex0.value = uniforms.uTex1.value;
        uniforms.uBlur0.value = uniforms.uBlur1.value;
        uniforms.uSize0.value.copy(uniforms.uSize1.value);
        uniforms.uFocus0.value.copy(uniforms.uFocus1.value);
        uniforms.uProgress.value = 0;
        transition = null;
      }
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && (running || transition) && visible) raf = requestAnimationFrame(frame); };

  async function goTo(index) {
    if (index === current && !transition) return;
    const tex = textures[index] || await ready[index];
    if (!tex) return;
    if (transition) {
      // Đang chuyển dở: chốt ảnh đích hiện tại rồi chuyển tiếp.
      uniforms.uTex0.value = uniforms.uTex1.value;
      uniforms.uBlur0.value = uniforms.uBlur1.value;
      uniforms.uSize0.value.copy(uniforms.uSize1.value);
      uniforms.uFocus0.value.copy(uniforms.uFocus1.value);
      current = next;
      currentStart = nextStart;
    }
    const now = time;
    next = index;
    nextStart = now;
    uniforms.uTex1.value = tex;
    uniforms.uBlur1.value = blurs[index] || (chiaDoi() && makeBlur(index)) || tex;
    uniforms.uSize1.value.copy(sizes[index]);
    uniforms.uFocus1.value.copy(tamCua(index));
    uniforms.uOrigin.value.set(0.56 + Math.random() * 0.3, 0.3 + Math.random() * 0.4);
    updateMaxD();
    transition = { start: now, duration: 2.1 };
    kick();
  }

  const onPointer = (event) => {
    mouseTarget.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));
  };
  const onVisibility = () => { if (!document.hidden) kick(); };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  io.observe(canvas);
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);

  resize();
  renderer.render(scene, camera);
  kick();

  return {
    goTo,
    setRunning(value) { running = value; kick(); },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.dispose();
    }
  };
}
