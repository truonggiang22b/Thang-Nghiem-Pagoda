# Cột bát bảo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace exhibit 22 (GPT watercolour) in Gian VI of kien-truc.html with the "Cột bát bảo": GPT-redrawn pilaster + round lotus form + eight close-ups in one compact viewer.

**Architecture:** Static page. A Python export tool turns the GPT originals on D: into WebP assets; HTML holds all eight entries (no-JS fallback = list); a small IIFE `assets/trang/bat-bao.js` toggles state classes; styles live in a new `assets/trang/bat-bao.css` loaded after `ngu-tri-trien-lam.css`.

**Tech Stack:** HTML/CSS/vanilla JS, Pillow, Playwright (system Chrome as in `tools/kiem-tra.py`).

**Spec:** `docs/superpowers/specs/2026-11-30-bat-bao-cot-design.md`

## Global Constraints
- No upscaling; GPT outputs only cropped/downscaled, no extra sharpening; WebP q90.
- Label "Tranh minh họa" stays on the GPT images. No photo credits on this page.
- Meanings copied verbatim from the current paragraph of exhibit 22; no "Bấm vào…" wording; no italics.
- Start state: nothing selected (round form + general label). Hover only highlights; click/Enter/tap opens; click again or Esc closes; ↑/↓ moves.
- Column keeps its dark wood border (user, 30/11).
- Deploy only when the user confirms in the current turn; deploy from branch HEAD.

## Review Focus
- Touch devices (no hover): first tap must open, not only highlight → test with `has_touch` context.
- Keyboard only: Tab reaches the eight symbol buttons; Esc returns focus to the button → test.
- Lightbox: close-up links inside inactive layers must not break `album.js` (img lookup) → test opening the lightbox from an active close-up.
- Phone 390 px: no horizontal overflow, viewer text readable → overflow check in the test.
- Reduced motion: transitions off → CSS rule (checked by reading, not tested).

---

### Task 1: Export the images

**Files:**
- Create: `giao-dien-moi/tools/xuat-anh-bat-bao.py`
- Output: `giao-dien-moi/assets/anh/kien-truc-bat-bao-cot.webp` (crop x 380–645 of `a1-tru.png`, native 265×1536), `kien-truc-bat-bao-tron-{800,480}.webp`, `kien-truc-bat-bao-<so>-<ma>-{800,480}.webp` for the eight `c1-*` (square crop centred on the gold bounding box, side ≤ source, then downscale)
- Remove from page use: `kien-truc-bt-bat-bao-*.webp` (file deletion only after Task 2 no longer references it)

- [ ] Step 1: write the tool; it asserts every output ≤ its source size and prints sizes.
- [ ] Step 2: run `python -X utf8 giao-dien-moi/tools/xuat-anh-bat-bao.py` → 19 files, no assertion error.
- [ ] Step 3: view the column and two close-ups at 100% to confirm crop and centring.

### Task 2: Markup, style, behaviour

**Files:**
- Modify: `giao-dien-moi/kien-truc.html` (replace `figure.tl-o-b` exhibit 22; add `<link>` to `bat-bao.css`, `<script>` to `bat-bao.js` before vendor scripts like `ngu-tri.js`)
- Create: `giao-dien-moi/assets/trang/bat-bao.css`, `giao-dien-moi/assets/trang/bat-bao.js`
- Rerun: `giao-dien-moi/tools/xuat-phong-kien-truc-trien-lam.py` (Hán subset)
- Test: `giao-dien-moi/tools/kiem-bat-bao.py`

**Interfaces (DOM contract used by JS and test):**
- `section#gian-phap .bb` root; `.bb-cot` column with `img` and `ol.bb-nut > li > button.bb-o[data-so="1..8"][aria-controls="bb-ct-<so>"][aria-expanded]` positioned by `--y`/`--h` (% of column height).
- `.bb-xem` viewer: `.bb-mo-dau` (round form + label, `id="bb-mo-dau"`), and eight `.bb-ct#bb-ct-<so>` (close-up `a.tl-vat-anh[data-xem][data-chu]`, `.bb-ct-so`, `.tl-han`, `h4`, `p`).
- State: root `.bb.co-mo` when an entry is open; button/li `.is-mo`; inactive `.bb-ct` get `inert`. Hash `#bb-<so>` opens that entry.

- [ ] Step 1: write `tools/kiem-bat-bao.py` (desktop 1440×900 and phone 390×844 with touch) asserting: initial `.bb.co-mo` absent and `#bb-mo-dau` visible; click button 2 → `#bb-ct-2` visible, `aria-expanded="true"`, other `.bb-ct` inert; click again → closed; open 3, press Esc → closed and focus on button 3; ArrowDown from 3 → 4 open; hover 5 (desktop) → only highlight, not open; tap 6 (phone) → open; clicking `#bb-ct-6 a[data-xem]` opens `dialog[open]`; no console/page errors; `scrollWidth <= innerWidth`.
- [ ] Step 2: run it → FAIL (no `.bb`).
- [ ] Step 3: implement markup, CSS (desktop: column height `clamp(520px, 78svh, 780px)`, viewer beside; phone ≤760: column ~30vw left, viewer right; `.js` hides inactive `.bb-ct`; reduced-motion off), JS.
- [ ] Step 4: rerun font tool → "thiếu 0"; run the test → PASS.
- [ ] Step 5: `python tools/kiem-tra.py kien-truc.html` (from giao-dien-moi) → no errors, overflow 0; look at the Gian VI screenshots desktop + phone.
- [ ] Step 6: commit HTML, CSS, JS, tool, test, assets, spec, plan; remove the unused `kien-truc-bt-bat-bao-*` files and the BAT_BAO entry in `tools/xuat-anh-kien-truc.py` if nothing else references them.
