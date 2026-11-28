// Trang Bát Nhã Tâm Kinh: chữ ấn triện, tụng cùng, chú giải hình tượng và chuỗi 108 hạt.
// Bọc trong hàm để không trùng tên biến với site-pages.js.
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Chuông: tiếng bát chuông tổng hợp bằng Web Audio ---------- */

  let bellOn = true;
  let audioContext = null;

  const ringBell = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!bellOn || !AudioCtx) {
      return;
    }
    audioContext ||= new AudioCtx();
    audioContext.resume?.();
    const now = audioContext.currentTime;
    const master = audioContext.createGain();
    master.gain.value = 0.16;
    master.connect(audioContext.destination);
    // Các bội âm không điều hoà và một âm lệch nhẹ tạo tiếng ngân rung của bát chuông.
    [[1, 1], [1.008, 0.6], [2.76, 0.42], [5.4, 0.2], [8.93, 0.08]].forEach(([ratio, level]) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const decay = 7 / Math.sqrt(ratio);
      oscillator.type = 'sine';
      oscillator.frequency.value = 196 * ratio;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      oscillator.connect(gain).connect(master);
      oscillator.start(now);
      oscillator.stop(now + decay + 0.2);
    });
  };

  /* ---------- Ấn triện: kéo mỗi âm tiết vừa khít một ô vuông ---------- */

  const SEAL_FONT = '800 100px "Big Shoulders Stencil Display"';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  // Giới hạn tỉ lệ để chữ quá ngắn hoặc quá dài không bị kéo méo.
  const MIN_RATIO = 0.62;
  const MAX_RATIO = 2.1;

  const fitSeals = () => {
    const context = document.createElement('canvas').getContext('2d');
    if (!context) {
      return;
    }
    context.font = SEAL_FONT;
    document.querySelectorAll('.seal').forEach((seal) => {
      seal.querySelectorAll('.seal-cell').forEach((cell, index) => {
        cell.style.setProperty('--i', index);
        const word = cell.textContent.trim();
        const metrics = context.measureText(word);
        let x = -metrics.actualBoundingBoxLeft;
        let y = -metrics.actualBoundingBoxAscent;
        let width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
        let height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
        if (!(width > 0 && height > 0)) {
          return;
        }
        const ratio = width / height;
        if (ratio < MIN_RATIO) {
          const nextWidth = height * MIN_RATIO;
          x -= (nextWidth - width) / 2;
          width = nextWidth;
        } else if (ratio > MAX_RATIO) {
          const nextHeight = width / MAX_RATIO;
          y -= (nextHeight - height) / 2;
          height = nextHeight;
        }
        // viewBox ôm sát nét chữ; preserveAspectRatio="none" kéo nét chữ phủ kín ô.
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.setAttribute('focusable', 'false');
        const text = document.createElementNS(SVG_NS, 'text');
        text.textContent = word;
        svg.append(text);
        cell.replaceChildren(svg);
      });
    });
  };

  if (document.fonts?.load) {
    document.fonts.load(SEAL_FONT, 'Bát Nhã').then((faces) => {
      if (faces.length) {
        fitSeals();
      }
    }).catch(() => {});
  }

  /* ---------- Mandala xoay chậm ---------- */

  // Không dùng animation CSS: khi đó trình duyệt xoay một ảnh bitmap dựng sẵn bằng GPU nên nét bị nhòe
  // (đo được độ nét giảm khoảng 3 lần). Đặt góc tĩnh khoảng 12 lần mỗi giây thì mandala được vẽ lại
  // từ vector ở đúng góc, luôn sắc nét; mỗi bước chỉ lệch 0,08° nên mắt vẫn thấy quay liền mạch.
  const rings = [...document.querySelectorAll('.bn-mandala-ring')];
  if (rings.length && !reduceMotion) {
    const DEGREES_PER_SECOND = 1;
    const STEP_MS = 80;
    const visible = new Set(rings);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      });
      rings.forEach((ring) => observer.observe(ring));
    }
    let lastStep = 0;
    const turn = (now) => {
      if (now - lastStep >= STEP_MS) {
        const angle = ((now / 1000) * DEGREES_PER_SECOND) % 360;
        visible.forEach((ring) => {
          ring.style.transform = `rotate(${angle.toFixed(2)}deg)`;
        });
        lastStep = now;
      }
      window.requestAnimationFrame(turn);
    };
    window.requestAnimationFrame(turn);
  }

  /* ---------- Chú giải hình tượng ---------- */

  // Mỗi danh sách chú giải (hình tượng, mandala) chỉ điều khiển các điểm đánh số trong cùng section.
  document.querySelectorAll('.bn-icon-list').forEach((list) => {
    const scope = list.closest('section');
    const items = list.querySelectorAll('li');
    const setIcon = (activeItem) => {
      items.forEach((item) => {
        const isActive = item === activeItem;
        item.classList.toggle('is-active', isActive);
        scope.querySelector(`.bn-marker[data-marker="${item.dataset.marker}"]`)?.classList.toggle('is-active', isActive);
      });
    };

    let lastPointer = 'mouse';
    items.forEach((item) => {
      item.addEventListener('pointerdown', (event) => {
        lastPointer = event.pointerType;
      });
      item.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') {
          setIcon(item);
        }
      });
      item.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'mouse') {
          setIcon(null);
        }
      });
      // Chuột: rê vào đã sáng, bấm giữ nguyên. Chạm: bấm lần nữa để tắt.
      item.addEventListener('click', () => {
        if (lastPointer === 'mouse') {
          setIcon(item);
          return;
        }
        setIcon(item.classList.contains('is-active') ? null : item);
      });
    });
  });

  /* ---------- Tụng cùng ---------- */

  const sutra = document.querySelector('.bn-sutra');
  const chantBar = sutra?.querySelector('.bn-chant-bar');

  if (sutra && chantBar) {
    const leavesWrap = sutra.querySelector('.bn-leaves');
    const leaves = [...sutra.querySelectorAll('.bn-leaf')];
    const playButton = chantBar.querySelector('.bn-play');
    const paceButtons = chantBar.querySelectorAll('[data-pace]');
    const status = document.querySelector('#chantStatus');
    const beat = { slow: 760, medium: 540 };
    const state = { leaf: 0, syllable: 0, round: 0, timer: 0, playing: false, pace: 'slow' };

    // Tách câu Hán-Việt thành từng âm tiết; dấu câu quyết định nhịp nghỉ.
    leaves.forEach((leaf) => {
      leaf.querySelectorAll('.bn-han').forEach((line) => {
        const words = line.textContent.trim().split(/\s+/);
        line.replaceChildren();
        words.forEach((word, index) => {
          const span = document.createElement('span');
          span.className = 'syl';
          span.textContent = word;
          span.dataset.rest = /[.:!?]$/.test(word) ? '2' : /[,;]$/.test(word) ? '1' : '0';
          line.append(span);
          if (index < words.length - 1) {
            line.append(' ');
          }
        });
      });
    });

    const syllablesOf = (leaf) => leaf.querySelectorAll('.syl');
    const repeatLabel = (leaf, round) => {
      const label = leaf.querySelector('.bn-repeat');
      const total = Number(leaf.dataset.repeat || 1);
      if (label) {
        label.textContent = round === null ? 'Tụng ba lần' : `Lần ${round + 1} / ${total}`;
      }
    };

    const clearLeaf = (leaf) => {
      leaf.classList.remove('is-current');
      syllablesOf(leaf).forEach((syllable) => syllable.classList.remove('is-said', 'is-now'));
      repeatLabel(leaf, null);
    };

    const setPlayLabel = (label) => {
      playButton.textContent = label;
      playButton.setAttribute('aria-pressed', String(state.playing));
    };

    const finish = () => {
      state.playing = false;
      state.leaf = 0;
      state.syllable = 0;
      state.round = 0;
      leaves.forEach(clearLeaf);
      leavesWrap.classList.remove('is-chanting');
      setPlayLabel('Tụng lại');
      status.textContent = 'Đã tụng xong Tâm Kinh. Xin hồi hướng công đức.';
      ringBell();
    };

    const step = () => {
      const leaf = leaves[state.leaf];
      const syllables = syllablesOf(leaf);

      if (state.syllable === 0) {
        leaves.forEach((item) => item !== leaf && clearLeaf(item));
        syllables.forEach((syllable) => syllable.classList.remove('is-said', 'is-now'));
        leaf.classList.add('is-current');
        repeatLabel(leaf, leaf.dataset.repeat ? state.round : null);
        if (state.round === 0) {
          leaf.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        }
      }

      syllables.forEach((syllable, index) => {
        syllable.classList.toggle('is-said', index < state.syllable);
        syllable.classList.toggle('is-now', index === state.syllable);
      });

      const current = syllables[state.syllable];
      let delay = beat[state.pace] * (1 + Number(current.dataset.rest));
      state.syllable += 1;

      if (state.syllable >= syllables.length) {
        state.syllable = 0;
        state.round += 1;
        delay += beat[state.pace] * 2;
        if (state.round >= Number(leaf.dataset.repeat || 1)) {
          state.round = 0;
          state.leaf += 1;
        }
        if (state.leaf >= leaves.length) {
          state.timer = window.setTimeout(finish, delay);
          return;
        }
      }

      state.timer = window.setTimeout(step, delay);
    };

    const pause = () => {
      window.clearTimeout(state.timer);
      state.playing = false;
      setPlayLabel('Tiếp tục');
      status.textContent = 'Đã tạm dừng.';
    };

    const play = () => {
      if (state.leaf === 0 && state.syllable === 0 && state.round === 0) {
        ringBell();
      }
      state.playing = true;
      leavesWrap.classList.add('is-chanting');
      setPlayLabel('Tạm dừng');
      status.textContent = 'Đang tụng cùng.';
      step();
    };

    playButton.addEventListener('click', () => (state.playing ? pause() : play()));

    paceButtons.forEach((button) => {
      button.addEventListener('click', () => {
        state.pace = button.dataset.pace;
        paceButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      });
    });

    chantBar.querySelector('[data-toggle="meaning"]').addEventListener('click', (event) => {
      const isOn = sutra.classList.toggle('is-hide-meaning') === false;
      event.currentTarget.setAttribute('aria-pressed', String(isOn));
    });

    chantBar.querySelector('[data-toggle="bell"]').addEventListener('click', (event) => {
      bellOn = !bellOn;
      event.currentTarget.setAttribute('aria-pressed', String(bellOn));
    });

    chantBar.hidden = false;
  }

  /* ---------- Chuỗi 108 hạt ---------- */

  const mala = document.querySelector('.bn-mala');

  if (mala) {
    const BEADS = 108;
    const STORAGE_KEY = 'thang-nghiem:bat-nha:mala';
    const ring = mala.querySelector('.bn-mala-ring');
    const countButton = mala.querySelector('.bn-mala-btn');
    const countLabel = mala.querySelector('.bn-mala-count');
    const status = mala.querySelector('.bn-mala-status');
    const mantraSeals = document.querySelector('.bn-mantra-seals');
    const beads = [];

    // Hạt chuỗi xếp quanh vòng tròn, chừa khoảng trống cho hạt mẫu (guru) ở đỉnh.
    for (let index = 0; index < BEADS; index += 1) {
      const angle = ((-90 + 7 + index * (346 / (BEADS - 1))) * Math.PI) / 180;
      const bead = document.createElementNS(SVG_NS, 'circle');
      bead.setAttribute('class', 'bead');
      bead.setAttribute('cx', (200 + 170 * Math.cos(angle)).toFixed(2));
      bead.setAttribute('cy', (200 + 170 * Math.sin(angle)).toFixed(2));
      bead.setAttribute('r', '4.4');
      ring.append(bead);
      beads.push(bead);
    }
    const tassel = document.createElementNS(SVG_NS, 'path');
    tassel.setAttribute('class', 'tassel');
    tassel.setAttribute('d', 'M200 21V6M200 21L193 8M200 21L207 8');
    const guru = document.createElementNS(SVG_NS, 'circle');
    guru.setAttribute('class', 'guru');
    guru.setAttribute('cx', '200');
    guru.setAttribute('cy', '30');
    guru.setAttribute('r', '9');
    ring.append(tassel, guru);

    let count = 0;
    try {
      count = Math.max(0, Number.parseInt(window.localStorage.getItem(STORAGE_KEY), 10) || 0);
    } catch {
      count = 0;
    }

    const save = () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(count));
      } catch {
        // Không lưu được (chế độ riêng tư): bộ đếm vẫn chạy trong phiên này.
      }
    };

    const render = () => {
      const inRound = count === 0 ? 0 : ((count - 1) % BEADS) + 1;
      beads.forEach((bead, index) => {
        bead.classList.toggle('is-lit', index < inRound);
        bead.classList.toggle('is-latest', index === inRound - 1);
      });
      countLabel.textContent = String(inRound);
      return inRound;
    };

    const pulse = () => {
      if (reduceMotion || !mantraSeals) {
        return;
      }
      mantraSeals.classList.remove('is-pulse');
      void mantraSeals.offsetWidth;
      mantraSeals.classList.add('is-pulse');
    };

    countButton.addEventListener('click', () => {
      count += 1;
      save();
      const inRound = render();
      pulse();
      const rounds = Math.floor(count / BEADS);
      if (inRound === BEADS) {
        ringBell();
        status.textContent = `Viên mãn ${rounds === 1 ? 'một chuỗi' : `${rounds} chuỗi`} 108 biến. Xin hồi hướng công đức.`;
      } else {
        status.textContent = rounds > 0 ? `Biến thứ ${inRound} · đã tròn ${rounds} chuỗi` : `Biến thứ ${inRound}`;
      }
    });

    mala.querySelector('.bn-mala-reset').addEventListener('click', () => {
      count = 0;
      save();
      render();
      status.textContent = 'Đã bắt đầu lại chuỗi mới.';
    });

    render();
    if (count > 0) {
      status.textContent = `Tiếp tục từ biến thứ ${countLabel.textContent}.`;
    }
    mala.hidden = false;
  }
})();
