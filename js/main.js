// 望遠鏡觀測站:雙圓視窗 + 視差景深 + 變倍拉近
// 視差:各圖層依 data-depth 以不同速率跟隨視線(lerp 平滑),外加手持微晃。
// 變倍:點擊卡片後,world 以卡片為 transform-origin 放大,倍率表同步轉動。

const world = document.getElementById("world");
const layers = [...document.querySelectorAll(".layer")];
const cards = [...document.querySelectorAll(".card")];
const magEl = document.getElementById("mag");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const BASE_MAG = 8.0;
const ZOOM_SCALE = 1.8;
const PAN_X = 90; // 視差最大位移(px)
const PAN_Y = 60;

let targetX = 0, targetY = 0; // 視線目標(-1..1)
let curX = 0, curY = 0;
let zoomedCard = null;

// ===== 視線跟隨 =====
window.addEventListener("pointermove", (e) => {
  targetX = (e.clientX / innerWidth) * 2 - 1;
  targetY = (e.clientY / innerHeight) * 2 - 1;
});

function tick(t) {
  curX += (targetX - curX) * 0.055;
  curY += (targetY - curY) * 0.055;

  // 手持微晃:兩組不同頻率的正弦疊加,似呼吸的顫動
  const wx = reduceMotion ? 0 : Math.sin(t * 0.0007) * 5 + Math.sin(t * 0.0017) * 2.5;
  const wy = reduceMotion ? 0 : Math.cos(t * 0.0009) * 4 + Math.sin(t * 0.0013) * 2;

  // 拉近時視差收斂,只留微微漂移
  const damp = zoomedCard ? 0.18 : 1;

  for (const layer of layers) {
    const d = parseFloat(layer.dataset.depth);
    const x = -curX * PAN_X * d * damp + wx * d;
    const y = -curY * PAN_Y * d * damp + wy * d;
    layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ===== 倍率表 =====
let magAnim = null;

function animateMag(from, to, dur) {
  cancelAnimationFrame(magAnim);
  const t0 = performance.now();
  (function step(now) {
    const k = Math.min((now - t0) / dur, 1);
    const ease = 1 - Math.pow(1 - k, 3);
    magEl.textContent = "×" + (from + (to - from) * ease).toFixed(1);
    if (k < 1) magAnim = requestAnimationFrame(step);
  })(t0);
}

// ===== 變倍拉近 =====
function zoomTo(card) {
  zoomedCard = card;

  // 細節先無動畫展開再量測:內容本來就在標籤上,拉近自然看清,
  // 也讓置中計算用的是最終尺寸
  const detail = card.querySelector(".card-detail");
  if (detail) detail.style.transition = "none";
  card.classList.add("active");
  void card.offsetHeight; // 強制 reflow,讓 rect 含展開後的高度

  const wr = world.getBoundingClientRect();
  const cr = card.getBoundingClientRect();
  const ox = cr.left + cr.width / 2 - wr.left;
  const oy = cr.top + cr.height / 2 - wr.top;

  // 以卡片為縮放中心,並把它平移到視野正中(望遠鏡對準目標的感覺)
  const dx = innerWidth / 2 - (cr.left + cr.width / 2);
  const dy = innerHeight / 2 - (cr.top + cr.height / 2);
  world.style.transformOrigin = `${ox}px ${oy}px`;
  world.style.transform = `translate(${dx}px, ${dy}px) scale(${ZOOM_SCALE})`;
  world.classList.add("zoomed");
  document.body.classList.add("zoomed");
  if (detail) requestAnimationFrame(() => { detail.style.transition = ""; });

  animateMag(BASE_MAG, parseFloat(card.dataset.mag) || 20, 1100);
}

function zoomOut() {
  if (!zoomedCard) return;
  const card = zoomedCard;
  zoomedCard = null;
  world.style.transform = "translate(0, 0) scale(1)";
  world.classList.remove("zoomed");
  document.body.classList.remove("zoomed");
  card.classList.remove("active");
  animateMag(parseFloat(card.dataset.mag) || 20, BASE_MAG, 900);
}

for (const card of cards) {
  card.addEventListener("click", (e) => {
    if (e.target.closest("a")) return; // 卡片內連結照常運作
    e.stopPropagation();
    if (zoomedCard === card) zoomOut();
    else if (zoomedCard) { zoomOut(); }
    else zoomTo(card);
  });
}

document.getElementById("viewport").addEventListener("click", zoomOut);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") zoomOut();
});

// ===== 開場:淡入 + 對焦 =====
requestAnimationFrame(() => document.body.classList.add("ready"));
