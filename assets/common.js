"use strict";

window.Yorimichi = (function () {
  // Secure random integer [0, max)
  function randInt(max) {
    if (window.crypto && crypto.getRandomValues) {
      const a = new Uint32Array(1);
      const limit = Math.floor(4294967296 / max) * max;
      let v;
      do {
        crypto.getRandomValues(a);
        v = a[0];
      } while (v >= limit);
      return v % max;
    }
    return Math.floor(Math.random() * max);
  }

  // Confetti celebration burst
  function confetti(colors = ["#d80000", "#f0b011", "#ff8fab", "#7cd4eb", "#ffffff"]) {
    let canvas = document.getElementById("confetti-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "confetti-canvas";
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pieces = Array.from({ length: 85 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 13 - 4,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));
    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.36;
        p.rot += p.vrot;
        p.life -= 0.012;
        if (p.life > 0 && p.y < canvas.height + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive && frame < 140) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(tick);
  }

  // Subtle Web Audio sound effects (no external audio files needed)
  let audioCtx = null;
  function playTone(freq = 660, duration = 0.06, type = "triangle", volume = 0.08) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(volume, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.22, "triangle", 0.09), i * 85);
    });
  }

  // Major Japanese annual events for automatic rolling countdown
  const EVENTS = [
    { id: "christmas-eve", name: "クリスマスイブ", month: 12, day: 24, emoji: "🎄", color: "#c81d25", desc: "聖なる夜まであと少し。プレゼントやディナーの準備はできましたか？" },
    { id: "christmas", name: "クリスマス", month: 12, day: 25, emoji: "🎅", color: "#b3001b", desc: "街がきらめくクリスマス当日までのカウントダウンです。", url: "/countdown/christmas/" },
    { id: "new-year", name: "年越し・お正月", month: 1, day: 1, emoji: "🎍", color: "#d80000", desc: "新しい年のはじまりまで、リアルタイムで秒読みします。", url: "/countdown/new-year/" },
    { id: "valentine", name: "バレンタインデー", month: 2, day: 14, emoji: "💝", color: "#e63973", desc: "大切な人へ想いを伝える日までのカウントダウン。" },
    { id: "whiteday", name: "ホワイトデー", month: 3, day: 14, emoji: "🎁", color: "#2b8ac6", desc: "感謝のお返しを用意するホワイトデーまであと何日？" },
    { id: "new-fiscal", name: "新年度・お花見シーズン", month: 4, day: 1, emoji: "🌸", color: "#e86f99", desc: "桜が舞い、新しい生活が始まる4月1日までのカウントダウン。" },
    { id: "gw", name: "ゴールデンウィーク", month: 4, day: 29, emoji: "🎏", color: "#2a9d8f", desc: "待ち遠しい春の大型連休（昭和の日）まであと何日？" },
    { id: "tanabata", name: "七夕", month: 7, day: 7, emoji: "🎋", color: "#3b5bdb", desc: "夜空に願いを込める7月7日の七夕まで。" },
    { id: "obon", name: "お盆・夏休み本番", month: 8, day: 13, emoji: "🎆", color: "#e76f51", desc: "花火や帰省、夏の思い出づくりの季節まで。" },
    { id: "halloween", name: "ハロウィン", month: 10, day: 31, emoji: "🎃", color: "#d95d00", desc: "仮装やお菓子で盛り上がる10月31日のハロウィンまで。" }
  ];

  function getNextOccurrence(month, day, now = new Date()) {
    const year = now.getFullYear();
    let target = new Date(year, month - 1, day, 0, 0, 0, 0);
    if (target.getTime() <= now.getTime()) {
      target = new Date(year + 1, month - 1, day, 0, 0, 0, 0);
    }
    return target;
  }

  function diffParts(target, now = new Date()) {
    const ms = Math.max(0, target.getTime() - now.getTime());
    const totalSec = Math.floor(ms / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    return { ms, days, hours, minutes, seconds };
  }

  function getUpcomingEvents(now = new Date()) {
    return EVENTS.map(ev => {
      const target = getNextOccurrence(ev.month, ev.day, now);
      return { ...ev, target, diff: diffParts(target, now) };
    }).sort((a, b) => a.target.getTime() - b.target.getTime());
  }

  function shareX(text, url = location.href) {
    const u = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(url);
    window.open(u, "_blank", "noopener,noreferrer");
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      return false;
    }
  }

  return { randInt, confetti, playTone, playFanfare, EVENTS, getNextOccurrence, diffParts, getUpcomingEvents, shareX, copyText };
})();
