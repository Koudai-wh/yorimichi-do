"use strict";

(function () {
  const CUSTOM_KEY = "yorimichi_custom_countdown_v1";

  // Homepage spotlight countdown (if present)
  const homeBoard = document.getElementById("home-cd-board");
  if (homeBoard) {
    const updateHome = () => {
      const upcoming = Yorimichi.getUpcomingEvents();
      const top = upcoming[0];
      const titleEl = document.getElementById("home-cd-title");
      const dateEl = document.getElementById("home-cd-date");
      if (titleEl) titleEl.textContent = `${top.emoji} ${top.name}まで`;
      if (dateEl) dateEl.textContent = `${top.target.getFullYear()}年${top.month}月${top.day}日 0:00 まで`;
      const d = top.diff;
      document.getElementById("home-cd-d").textContent = String(d.days);
      document.getElementById("home-cd-h").textContent = String(d.hours).padStart(2, "0");
      document.getElementById("home-cd-m").textContent = String(d.minutes).padStart(2, "0");
      document.getElementById("home-cd-s").textContent = String(d.seconds).padStart(2, "0");
    };
    updateHome();
    setInterval(updateHome, 1000);
  }

  // Dedicated Countdown Page or Single Event Page (christmas / new-year)
  const mainBoard = document.getElementById("main-cd-board");
  if (!mainBoard) return;

  const fixedEventId = mainBoard.dataset.fixedEvent || "";
  let selectedId = fixedEventId || Yorimichi.getUpcomingEvents()[0].id;
  let customEvents = loadCustom();

  function loadCustom() {
    try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]"); }
    catch (_) { return []; }
  }
  function saveCustom() {
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(customEvents)); }
    catch (_) {}
  }

  function getAllEvents(now = new Date()) {
    const base = Yorimichi.getUpcomingEvents(now);
    const custom = customEvents.map(c => {
      const target = new Date(c.date + "T00:00:00");
      return {
        id: c.id,
        name: c.name,
        emoji: "⭐",
        color: "#d80000",
        desc: "あなたが登録した大切な日までのマイカウントダウンです。",
        target,
        diff: Yorimichi.diffParts(target, now),
        isCustom: true
      };
    });
    return [...base, ...custom];
  }

  const spotlightBox = document.getElementById("cd-spotlight-box");
  const titleEl = document.getElementById("cd-title");
  const dateEl = document.getElementById("cd-date");
  const descEl = document.getElementById("cd-desc");
  const numD = document.getElementById("cd-d");
  const numH = document.getElementById("cd-h");
  const numM = document.getElementById("cd-m");
  const numS = document.getElementById("cd-s");
  const gridEl = document.getElementById("event-grid");

  function render() {
    const now = new Date();
    const list = getAllEvents(now);
    const current = list.find(e => e.id === selectedId) || list[0];

    titleEl.textContent = `${current.emoji} ${current.name}まで`;
    const t = current.target;
    dateEl.textContent = `${t.getFullYear()}年${t.getMonth() + 1}月${t.getDate()}日 0:00 時点`;
    descEl.textContent = current.desc;
    if (spotlightBox) spotlightBox.style.borderColor = current.color;

    numD.textContent = String(current.diff.days);
    numH.textContent = String(current.diff.hours).padStart(2, "0");
    numM.textContent = String(current.diff.minutes).padStart(2, "0");
    numS.textContent = String(current.diff.seconds).padStart(2, "0");
    [numD, numH, numM, numS].forEach(el => { el.style.color = current.color; });

    if (gridEl) {
      gridEl.innerHTML = list.map(ev => {
        const active = ev.id === current.id ? " active" : "";
        const dateLabel = `${ev.target.getFullYear()}/${ev.target.getMonth() + 1}/${ev.target.getDate()}`;
        const delBtn = ev.isCustom ? `<button type="button" class="chip-btn" data-del="${ev.id}" aria-label="削除">削除</button>` : (ev.url ? `<a class="chip-btn" href="${ev.url}">専用ページ →</a>` : "");
        return `<article class="event-card${active}" data-ev="${ev.id}" tabindex="0" role="button">
          <div class="event-card-top">
            <h3>${ev.emoji} ${ev.name}</h3>
            <span style="font-size:0.8rem;color:#777;">${dateLabel}</span>
          </div>
          <div class="event-mini-time" style="color:${ev.color}">あと ${ev.diff.days}日 ${String(ev.diff.hours).padStart(2,"0")}:${String(ev.diff.minutes).padStart(2,"0")}:${String(ev.diff.seconds).padStart(2,"0")}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span style="font-size:0.82rem;color:#666;">${ev.desc}</span>
            ${delBtn}
          </div>
        </article>`;
      }).join("");

      gridEl.querySelectorAll(".event-card").forEach(card => {
        card.addEventListener("click", (e) => {
          if (e.target.closest("a, button")) return;
          selectedId = card.dataset.ev;
          render();
          spotlightBox.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      });

      gridEl.querySelectorAll("[data-del]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          customEvents = customEvents.filter(c => c.id !== btn.dataset.del);
          saveCustom();
          if (selectedId === btn.dataset.del) selectedId = Yorimichi.getUpcomingEvents()[0].id;
          render();
        });
      });
    }
  }

  // Custom countdown form
  const customForm = document.getElementById("custom-cd-form");
  if (customForm) {
    customForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("custom-cd-name").value.trim();
      const date = document.getElementById("custom-cd-date").value;
      if (!name || !date) return;
      const id = "custom-" + Date.now();
      customEvents.push({ id, name, date });
      saveCustom();
      selectedId = id;
      customForm.reset();
      render();
      Yorimichi.confetti();
    });
  }

  const shareCdBtn = document.getElementById("share-cd-btn");
  if (shareCdBtn) {
    shareCdBtn.addEventListener("click", () => {
      const list = getAllEvents();
      const cur = list.find(e => e.id === selectedId) || list[0];
      Yorimichi.shareX(`${cur.emoji} ${cur.name}まであと ${cur.diff.days}日${cur.diff.hours}時間${cur.diff.minutes}分！ #カウントダウン #よりみち堂`);
    });
  }

  render();
  setInterval(render, 1000);
})();
