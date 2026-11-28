/*
  Vòng ảnh 3D (three.js): các tấm ảnh cong theo mặt trong một hình trụ bao quanh người xem.
  Kéo để xoay (có quán tính), cuộn trang làm vòng trôi nhẹ, để yên thì vòng tự xoay rất chậm.
  Di chuột lên ảnh: ảnh sáng lên, viền vàng; bấm (không kéo) để mở album.
*/
import * as THREE from 'three';

const VERT = /* glsl */`
  varying vec2 vUv;
  varying float vEdge;
  uniform float uCurve;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    // Ảnh xa tâm nhìn tối dần.
    vEdge = clamp(abs(atan(world.x, -world.z)) / 1.05, 0.0, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FRAG = /* glsl */`
  precision highp float;
  varying vec2 vUv;
  varying float vEdge;
  uniform sampler2D uTex;
  uniform vec2 uScale;
  uniform float uShift;
  uniform float uHover;
  uniform float uReady;
  uniform float uAspect;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * uScale / (1.0 + uHover * 0.05) + 0.5;
    uv.x += uShift;
    vec3 col = texture2D(uTex, uv).rgb;
    col = mix(vec3(0.07, 0.045, 0.035), col, uReady);

    // Sắc ấm nhẹ, sáng lên khi di chuột.
    col *= mix(vec3(1.0), vec3(1.05, 0.98, 0.9), 0.5);
    float light = mix(0.38, 1.0, 1.0 - smoothstep(0.15, 1.0, vEdge));
    col *= mix(light, 1.08, uHover);

    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float box = roundedBox(p, vec2(uAspect * 0.5, 0.5), 0.045);
    float alpha = 1.0 - smoothstep(-0.002, 0.002, box);
    float rim = smoothstep(0.012, 0.0, abs(box + 0.012)) * uHover;
    col = mix(col, vec3(0.89, 0.79, 0.56), rim);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createRing({ canvas, items, onActive, onOpen }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  // Hỏi thông số card đồ họa một lần lúc khởi tạo: hỏi lúc card đang bận sẽ bắt luồng chính chờ (đo được 258 ms).
  const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

  const R = 9;
  const W = 2.35;
  const H = 3.05;
  const GAP = 0.32;
  const STEP = (W + GAP) / R;
  const N = items.length;
  const TOTAL = N * STEP;

  // Tấm ảnh uốn theo mặt trong hình trụ bán kính R (mép cong về phía người xem).
  const geometry = new THREE.PlaneGeometry(W, H, 36, 1);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const a = x / R;
    position.setX(i, R * Math.sin(a));
    position.setZ(i, R * (1 - Math.cos(a)));
  }
  position.needsUpdate = true;

  const cards = items.map((item, i) => {
    const uniforms = {
      uTex: { value: null },
      uScale: { value: new THREE.Vector2(1, 1) },
      uShift: { value: 0 },
      uHover: { value: 0 },
      uReady: { value: 0 },
      uAspect: { value: W / H },
      uCurve: { value: 1 }
    };
    // Một mặt: DoubleSide kèm transparent khiến mỗi tấm bị vẽ hai lần.
    const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.index = i;
    scene.add(mesh);
    return { item, mesh, uniforms, hover: 0, loaded: false };
  });

  // Ảnh được giải mã và thu về 1200 px ngoài luồng chính (createImageBitmap), rồi xếp hàng;
  // mỗi khung hình chỉ đưa lên card đồ họa một ảnh, để không khung nào phải gánh cả 16 ảnh (đo được 585 ms).
  const uploadQueue = [];
  // Giải mã LẦN LƯỢT từng ảnh (không cả 16 ảnh cùng lúc): giải mã song song chiếm hết các lõi CPU khoảng 0,1–0,2 giây,
  // các luồng vẽ của trình duyệt bị chậm theo và trang khựng đúng lúc cuộn tới vòng ảnh (đo ngày 25/11/2026).
  let decodeChain = Promise.resolve();
  // Màn hẹp (điện thoại): mỗi tấm ảnh chỉ hiện chừng 350–450 điểm ảnh, ảnh 640 px là đủ nét và đưa lên card đồ họa
  // nhẹ hơn khoảng ba lần rưỡi so với 1200 px (mỗi lần đưa ảnh lên là một khung hình nặng trên máy yếu).
  const TEX_W = Math.min(window.innerWidth, window.innerHeight) < 700 ? 640 : 1200;
  function loadTextures() {
    cards.forEach((card) => {
      if (card.loaded) return;
      card.loaded = true;
      decodeChain = decodeChain
        .then(() => fetch(TEX_W < 1200 && card.item.small ? card.item.small : card.item.src))
        .then((response) => response.blob())
        .then((blob) => createImageBitmap(blob, { resizeWidth: TEX_W, resizeQuality: 'high', imageOrientation: 'flipY' }))
        .then((bitmap) => {
          const tex = new THREE.Texture(bitmap);
          tex.flipY = false; // ảnh đã lật sẵn khi giải mã
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.anisotropy = maxAnisotropy;
          tex.needsUpdate = true;
          const ia = bitmap.width / bitmap.height;
          const ca = W / H;
          // Phủ kín tấm ảnh như object-fit: cover; chừa 12% bề ngang để trượt thị sai.
          card.uniforms.uScale.value.set(ia > ca ? (ca / ia) * 0.88 : 0.88, ia > ca ? 1 : (ia / ca));
          uploadQueue.push({ card, tex });
          pump();
          kick();
        })
        .catch(() => { /* ảnh lỗi: tấm ảnh giữ màu nền */ })
        .then(() => new Promise((resolve) => setTimeout(resolve, 30))); // chừa khoảng nghỉ giữa hai ảnh
    });
  }
  function uploadOne() {
    const job = uploadQueue.shift();
    if (!job) return;
    renderer.initTexture(job.tex);
    job.card.uniforms.uTex.value = job.tex;
    job.card.uniforms.uReady.value = 0.0001;
  }
  // Khi vòng ảnh còn ở ngoài màn hình (ảnh nạp từ lúc còn cách 900 px), đưa ảnh lên card đồ họa vào lúc
  // trình duyệt rảnh, mỗi lần một ảnh; tới khi cuộn tới nơi thì ảnh đã sẵn, vòng ảnh hiện ra không khựng.
  const whenIdle = window.requestIdleCallback
    ? (cb) => window.requestIdleCallback(cb, { timeout: 600 })
    : (cb) => window.setTimeout(() => cb({ timeRemaining: () => 10, didTimeout: true }), 80);
  // Chỉ làm khi người xem đã ngừng cuộn chừng 0,25 giây: mỗi lần đưa ảnh lên, khung vẽ WebGL bị coi là đã đổi và
  // trình duyệt xếp lại lớp của cả trang; làm giữa lúc đang vuốt thì khựng (điện thoại giả lập: khung 42–75 ms).
  let lastScroll = 0;
  window.addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  let pumping = false;
  function pump() {
    if (pumping || !uploadQueue.length) return;
    pumping = true;
    whenIdle((deadline) => {
      pumping = false;
      const still = performance.now() - lastScroll > 250;
      if (!visible && still && (deadline.didTimeout || deadline.timeRemaining() > 6)) uploadOne();
      if (uploadQueue.length) setTimeout(pump, still ? 0 : 200);
    });
  }

  let rotation = 0;
  let target = 0;
  let scrollOffset = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartTarget = 0;
  let dragMoved = 0;
  let hovered = -1;
  let activeIndex = -1;
  let visible = false;
  let raf = 0;
  let lastTime = performance.now();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-10, -10);
  let pointerInside = false;
  let frameCount = 0;
  let lastW = 0;
  let lastH = 0;
  const meshes = cards.map((c) => c.mesh);
  const shownMeshes = [];

  const wrap = (x) => ((((x + TOTAL / 2) % TOTAL) + TOTAL) % TOTAL) - TOTAL / 2;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    // Gán lại kích thước canvas sẽ cấp lại vùng vẽ: chỉ làm khi kích thước thật sự đổi.
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w;
    lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Màn hình hẹp: lùi tầm nhìn để vẫn thấy hơn một tấm ảnh.
    camera.fov = w / h < 0.9 ? 52 : 36;
    camera.updateProjectionMatrix();
  }

  function layout() {
    const angle = rotation + scrollOffset;
    let best = Infinity;
    let center = 0;
    cards.forEach((card, i) => {
      const theta = wrap(i * STEP - angle);
      card.mesh.position.set(R * Math.sin(theta), 0, -R * Math.cos(theta));
      card.mesh.rotation.y = -theta;
      card.mesh.visible = Math.abs(theta) < 1.9;
      card.uniforms.uShift.value = -theta * 0.05;
      if (Math.abs(theta) < best) { best = Math.abs(theta); center = i; }
    });
    return center;
  }

  function frame(now) {
    raf = 0;
    if (!visible) return;
    // Không để dt âm: mốc giờ của khung hình đầu tiên có thể sớm hơn lúc kick() ghi lastTime; dt âm từng kéo
    // uReady của ảnh vừa đưa lên xuống dưới 0, ảnh kẹt tối mãi (ảnh đầu vòng, 25/11/2026).
    const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
    lastTime = now;
    if (!dragging && hovered < 0) target += dt * 0.035;
    rotation += (target - rotation) * Math.min(1, dt * 5.5);

    // Đang hiện: cách 6 khung hình mới đưa một ảnh lên (không dồn 16 khung nặng liền nhau lúc vòng ảnh vừa ló vào).
    if (frameCount % 6 === 0) uploadOne();
    const center = layout();

    // Chỉ dò chuột khi con trỏ nằm trên khung, cách một khung hình một lần.
    frameCount += 1;
    let nextHover = hovered;
    if (!pointerInside || dragging) {
      nextHover = -1;
    } else if (frameCount % 2 === 0) {
      shownMeshes.length = 0;
      for (const m of meshes) if (m.visible) shownMeshes.push(m);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(shownMeshes, false)[0];
      nextHover = hit ? hit.object.userData.index : -1;
    }
    if (nextHover !== hovered) {
      hovered = nextHover;
      canvas.style.cursor = hovered >= 0 ? 'pointer' : '';
    }
    let doiHieuUng = false;
    cards.forEach((card, i) => {
      const dich = i === hovered ? 1 : 0;
      card.hover += (dich - card.hover) * Math.min(1, dt * 8);
      if (Math.abs(dich - card.hover) > 0.004) doiHieuUng = true;
      card.uniforms.uHover.value = card.hover;
      if (card.uniforms.uReady.value > 0 && card.uniforms.uReady.value < 1) {
        card.uniforms.uReady.value = Math.min(1, card.uniforms.uReady.value + dt * 1.6);
        doiHieuUng = true;
      }
    });

    const shown = hovered >= 0 ? hovered : center;
    if (shown !== activeIndex) {
      activeIndex = shown;
      onActive?.(activeIndex);
    }

    // Đứng yên (vòng chỉ tự trôi rất chậm, 2°/giây): vẽ theo nhịp 40 ms chung với các vòng lặp khác (site.js, NHIP)
    // thay vì mỗi khung 120 Hz (đo 27/11: vòng ảnh đứng yên vẽ 121 khung/giây, gần 1 tỉ điểm ảnh/giây). Đang kéo, đang
    // cuộn, ảnh đang sáng lên / hiện dần thì vẽ mọi khung.
    const goc = rotation + scrollOffset;
    const slot = Math.floor(now / 40);
    const dongYen = !dragging && !doiHieuUng && Math.abs(target - rotation) < 0.02 && Math.abs(goc - gocDaVe) < 0.01;
    if (!dongYen || slot !== slotDaVe) {
      renderer.render(scene, camera);
      slotDaVe = slot;
      gocDaVe = goc;
    }
    raf = requestAnimationFrame(frame);
  }
  let slotDaVe = -1;
  let gocDaVe = NaN;
  const kick = () => {
    if (!raf && visible) {
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  function setPointer(event) {
    pointerInside = true;
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -(((event.clientY - rect.top) / rect.height) * 2 - 1));
  }
  const onDown = (event) => {
    dragging = true;
    dragMoved = 0;
    dragStartX = event.clientX;
    dragStartTarget = target;
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('is-dragging');
  };
  const onMove = (event) => {
    setPointer(event);
    if (!dragging) return;
    const dx = event.clientX - dragStartX;
    dragMoved = Math.max(dragMoved, Math.abs(dx));
    target = dragStartTarget - dx * (STEP / 180);
  };
  const onUp = (event) => {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove('is-dragging');
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (dragMoved < 6) {
      setPointer(event);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(cards.map((c) => c.mesh).filter((m) => m.visible))[0];
      if (hit) onOpen?.(hit.object.userData.index);
    } else {
      // Dừng vào đúng một tấm ảnh.
      target = Math.round(target / STEP) * STEP;
    }
  };
  const onLeave = () => {
    pointer.set(-10, -10);
    pointerInside = false;
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize);

  // Nạp ảnh sớm, từ lúc khung còn cách 1800 px; nhưng chỉ vẽ khi khung thực sự nằm trong màn hình
  // (vẽ cả lúc ở ngoài màn hình làm card đồ họa bận vô ích khi đang cuộn).
  const ioLoad = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    loadTextures();
    ioLoad.disconnect();
  }, { rootMargin: '1800px 0px' });
  ioLoad.observe(canvas);
  // Chỉ vẽ khi ít nhất 1/5 khung đã vào màn hình: lúc vòng ảnh mới ló ở đáy màn hình (người xem còn đang đọc phần
  // trên, nơi có hiệu ứng hiện dần), vẽ WebGL mỗi khung hình cộng thêm làm điện thoại yếu khựng (đo: khung 42–83 ms).
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
    if (visible) {
      resize();
      kick();
    }
  }, { threshold: [0, 0.2] });
  io.observe(canvas);

  resize();
  layout();
  // Biên dịch shader sẵn từ lúc tải trang, không đợi tới lần vẽ đầu.
  renderer.compileAsync(scene, camera).catch(() => {});

  return {
    step(direction) {
      // Tính theo tấm ảnh đang ở giữa (vòng có thể đang tự trôi), để mỗi lần bấm đúng một tấm.
      const k = Math.round((rotation + scrollOffset) / STEP);
      target = (k + direction) * STEP - scrollOffset;
      kick();
    },
    setScroll(progress) { scrollOffset = (progress - 0.5) * STEP * 3; },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ioLoad.disconnect();
      window.removeEventListener('resize', resize);
      renderer.dispose();
    }
  };
}
