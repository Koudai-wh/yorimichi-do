"use strict";

(function () {
  const canvas = document.getElementById("roulette-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const PALETTE = [
    "#d80000", "#f4a261", "#2a9d8f", "#e76f51",
    "#457b9d", "#e9c46a", "#c1121f", "#5e60ce",
    "#f28482", "#3a86ff", "#8ac926", "#ff595e"
  ];

  const PRESETS = {
    lunch: ["ラーメン", "カレー", "お寿司", "パスタ", "定食", "ハンバーガー", "うどん・そば", "焼肉"],
    weekend: ["映画を観る", "カフェでのんびり", "散歩・公園", "ショッピング", "おうちで昼寝", "温泉・銭湯"],
    yesno: ["YES（やる！）", "NO（やめる）", "YES（今すぐ！）", "ちょっと保留", "YES（全力で）", "NO（別の案に）"],
    order: ["1番目", "2番目", "3番目", "4番目", "5番目", "6番目"],
    party: ["モノマネ披露", "最近の恥ずかしい話", "隣の人のいい所を3つ", "1分間フリートーク", "ジュースおごり", "セーフ！（免除）"],
    trip: ["京都", "沖縄", "北海道", "箱根・熱海", "金沢", "福岡", "大阪", "軽井沢"]
  };

  const itemsInput = document.getElementById("roulette-items");
  const spinBtn = document.getElementById("roulette-spin-btn");
  const centerBtn = document.getElementById("wheel-center-btn");
  const resultBanner = document.getElementById("roulette-result");
  const soundToggle = document.getElementById("roulette-sound");
  const removeToggle = document.getElementById("roulette-remove-hit");
  const historyEl = document.getElementById("roulette-history");
  const shareBtn = document.getElementById("roulette-share-btn");

  let items = [];
  let angle = 0; // radians
  let spinning = false;
  let history = [];

  // Load items from URL hash if shared
  if (location.hash && location.hash.startsWith("#items=")) {
    try {
      const decoded = decodeURIComponent(location.hash.slice(7));
      if (decoded.trim()) itemsInput.value = decoded;
    } catch (_) {}
  }

  function parseItems() {
    items = itemsInput.value
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean)
      .slice(0, 24);
    if (!items.length) items = ["大吉", "中吉", "小吉", "もう一回"];
    drawWheel();
  }

  function drawWheel() {
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 14;
    ctx.clearRect(0, 0, size, size);

    const n = items.length;
    const arc = (Math.PI * 2) / n;

    // Outer decorative gold rim
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.fillStyle = "#f0b011";
    ctx.fill();
    ctx.restore();

    for (let i = 0; i < n; i++) {
      const start = angle + i * arc - Math.PI / 2;
      const end = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = PALETTE[i % PALETTE.length];
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      const fontSize = n > 14 ? 20 : n > 8 ? 24 : 28;
      ctx.font = `bold ${fontSize}px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif`;
      const label = items[i].length > 10 ? items[i].slice(0, 9) + "…" : items[i];
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 4;
      ctx.fillText(label, r - 22, 0);
      ctx.restore();
    }
  }

  function getHitIndex(currentAngle) {
    const n = items.length;
    const arc = (Math.PI * 2) / n;
    const norm = (((-currentAngle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(norm / arc) % n;
  }

  function spin() {
    if (spinning) return;
    parseItems();
    if (items.length < 2) {
      resultBanner.textContent = "項目を2つ以上入力してください";
      return;
    }
    spinning = true;
    resultBanner.textContent = "抽選中…";

    const startAngle = angle;
    const extraSpins = 6 + Yorimichi.randInt(4);
    const randomOffset = (Yorimichi.randInt(36000) / 36000) * Math.PI * 2;
    const totalDelta = extraSpins * Math.PI * 2 + randomOffset;
    const duration = 4200;
    const startTime = performance.now();
    let lastSlice = getHitIndex(angle);

    function frame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - t, 3.4);
      angle = startAngle + totalDelta * ease;
      drawWheel();

      const curSlice = getHitIndex(angle);
      if (curSlice !== lastSlice) {
        lastSlice = curSlice;
        if (soundToggle && soundToggle.checked) {
          Yorimichi.playTone(720 + (curSlice % 4) * 50, 0.03, "triangle", 0.05);
        }
      }

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        spinning = false;
        const hitIdx = getHitIndex(angle);
        const winner = items[hitIdx];
        resultBanner.textContent = `🎉 「${winner}」 に決定！`;
        if (soundToggle && soundToggle.checked) Yorimichi.playFanfare();
        Yorimichi.confetti();

        history.unshift(winner);
        renderHistory();

        if (removeToggle && removeToggle.checked && items.length > 2) {
          const next = items.filter((_, i) => i !== hitIdx);
          itemsInput.value = next.join("\n");
          setTimeout(parseItems, 600);
        }
      }
    }
    requestAnimationFrame(frame);
  }

  function renderHistory() {
    if (!historyEl) return;
    historyEl.innerHTML = history.slice(0, 12).map((h, i) =>
      `<li style="padding:6px 0;border-bottom:1px solid #f0e4e4;display:flex;justify-content:space-between;">
        <span>${history.length - i}回目</span><strong>${h}</strong>
      </li>`
    ).join("");
  }

  itemsInput.addEventListener("input", parseItems);
  spinBtn.addEventListener("click", spin);
  centerBtn.addEventListener("click", spin);

  document.querySelectorAll("[data-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const list = PRESETS[btn.dataset.preset];
      if (!list) return;
      itemsInput.value = list.join("\n");
      parseItems();
      resultBanner.textContent = `「${btn.textContent}」をセットしました`;
    });
  });

  const shuffleBtn = document.getElementById("roulette-shuffle-btn");
  if (shuffleBtn) {
    shuffleBtn.addEventListener("click", () => {
      parseItems();
      for (let i = items.length - 1; i > 0; i--) {
        const j = Yorimichi.randInt(i + 1);
        [items[i], items[j]] = [items[j], items[i]];
      }
      itemsInput.value = items.join("\n");
      parseItems();
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      const url = location.origin + location.pathname + "#items=" + encodeURIComponent(itemsInput.value.trim());
      const ok = await Yorimichi.copyText(url);
      resultBanner.textContent = ok ? "このルーレットの共有URLをコピーしました！" : "URLをコピーできませんでした";
    });
  }

  parseItems();
})();
