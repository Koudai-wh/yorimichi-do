"use strict";

(function () {
  const LIKES_KEY = "yorimichi_omoshiro_likes_v1";

  const MEMES = [
    {
      id: "cats-meeting",
      cat: "動物・ゆるネタ",
      img: "/images/funny-cats.jpg",
      alt: "ネクタイをして真剣に会議をする3匹の猫",
      caption: "月曜朝9時。議題は「今日のおやつをちゅ〜るにするか、かつお節にするか」",
      sub: "全員まじめな顔で眠気と戦っています。",
      baseLikes: 142
    },
    {
      id: "shiba-kotatsu",
      cat: "日常あるある",
      img: "/images/funny-shiba.jpg",
      alt: "こたつで完全に溶けてみかんを頭に乗せた柴犬",
      caption: "「あと5分だけ温まったら片づける」と宣言してから3時間が経過した姿",
      sub: "こたつの重力は地球の約4.5倍と言われています。",
      baseLikes: 218
    },
    {
      id: "frog-zen",
      cat: "和風シュール",
      img: "/images/funny-frog.jpg",
      alt: "蓮の葉の上で座禅を組んで光り輝くカエル",
      caption: "Wi-Fiが急に切れた瞬間、逆にすべての執着から解放されて悟りを開いたカエル",
      sub: "なお3分後に復旧したら秒でスマホを見始めました。",
      baseLikes: 165
    },
    {
      id: "penguin-alarms",
      cat: "日常あるある",
      img: "/images/funny-penguin.jpg",
      alt: "5個の目覚まし時計に囲まれて寝癖だらけのペンギン",
      caption: "5分おきにアラームを5個セットしたのに、無意識に全部止めた翌朝の絶望",
      sub: "「あと1回鳴るはず」はだいたい最後の1回。",
      baseLikes: 194
    },
    {
      id: "hamster-boss",
      cat: "動物・ゆるネタ",
      img: "/images/funny-hamster.jpg",
      alt: "大きな革の社長椅子に座って眼鏡をかけたハムスター",
      caption: "「君、今月のひまわりの種の査定だが…少し粒が小さくないかね？」",
      sub: "貫禄だけは上場企業の代表取締役クラス。",
      baseLikes: 173
    },
    {
      id: "daruma-diet",
      cat: "和風シュール",
      img: "/images/funny-daruma.jpg",
      alt: "三色団子とおにぎりを前に葛藤する達磨",
      caption: "「明日から本気でダイエットする」と365日連続で誓い続ける達磨",
      sub: "三色団子と目が合った時点でほぼ勝負あり。",
      baseLikes: 207
    },
    {
      id: "card-monday",
      cat: "名言パロディ",
      bg: "#d80000",
      fg: "#ffffff",
      tag: "社畜・学生あるある",
      caption: "日曜の21時に急に時間が3倍速で流れ始める現象に名前をつけたい",
      sub: "サザエさん症候群のさらにその先へ。",
      baseLikes: 158
    },
    {
      id: "card-reply",
      cat: "名言パロディ",
      bg: "#222222",
      fg: "#ffd966",
      tag: "LINEあるある",
      caption: "「了解です！」を打つまでに「りょ」「了解！」「承知しました」の間で3分悩む",
      sub: "結局「了解です！」＋スタンプで着地。",
      baseLikes: 131
    },
    {
      id: "card-fridge",
      cat: "日常あるある",
      bg: "#1d5b79",
      fg: "#ffffff",
      tag: "深夜の謎行動",
      caption: "さっき開けて何もないと確認した冷蔵庫を、10分後にもう一度開ける謎の希望",
      sub: "もしかしたらその間にプリンが生えているかもしれない。",
      baseLikes: 189
    }
  ];

  const gridEl = document.getElementById("meme-gallery-grid");
  if (!gridEl) return;

  let activeCat = "すべて";
  let likedMap = {};
  try { likedMap = JSON.parse(localStorage.getItem(LIKES_KEY) || "{}"); } catch (_) {}

  function saveLikes() {
    try { localStorage.setItem(LIKES_KEY, JSON.stringify(likedMap)); } catch (_) {}
  }

  // Render SVG data URI for text-poster meme cards
  function makePosterDataUrl(m) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="${m.bg}"/>
      <rect x="28" y="28" width="744" height="544" fill="none" stroke="${m.fg}" stroke-opacity="0.35" stroke-width="4" rx="14"/>
      <text x="400" y="130" text-anchor="middle" fill="${m.fg}" opacity="0.85" font-family="serif" font-size="28" font-weight="bold">【 ${m.tag} 】</text>
      <foreignObject x="70" y="175" width="660" height="320">
        <div xmlns="http://www.w3.org/1999/xhtml" style="color:${m.fg};font-family:'Hiragino Mincho ProN',serif;font-size:40px;font-weight:800;line-height:1.5;text-align:center;display:flex;align-items:center;justify-content:center;height:100%;">${m.caption}</div>
      </foreignObject>
      <text x="400" y="535" text-anchor="middle" fill="${m.fg}" opacity="0.65" font-family="serif" font-size="22">YORIMICHI-DO</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function renderGallery() {
    const list = activeCat === "すべて" ? MEMES : MEMES.filter(m => m.cat === activeCat);
    gridEl.innerHTML = list.map(m => {
      const src = m.img || makePosterDataUrl(m);
      const isLiked = !!likedMap[m.id];
      const count = m.baseLikes + (isLiked ? 1 : 0);
      return `<article class="meme-card">
        <div class="meme-media" data-open="${m.id}">
          <img src="${src}" alt="${m.alt || m.caption}" width="800" height="600" loading="lazy">
        </div>
        <div class="meme-body">
          <span class="meme-cat">${m.cat}</span>
          <p class="meme-caption">${m.caption}</p>
          <p style="margin:0;font-size:0.8rem;color:#777;">${m.sub}</p>
          <div class="meme-actions">
            <button type="button" class="like-btn${isLiked ? " liked" : ""}" data-like="${m.id}">😂 ウケた <span>${count}</span></button>
            <button type="button" class="chip-btn" data-open="${m.id}">拡大する</button>
          </div>
        </div>
      </article>`;
    }).join("");

    gridEl.querySelectorAll("[data-like]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.like;
        likedMap[id] = !likedMap[id];
        saveLikes();
        if (likedMap[id]) Yorimichi.playTone(680, 0.06);
        renderGallery();
      });
    });

    gridEl.querySelectorAll("[data-open]").forEach(el => {
      el.addEventListener("click", () => openModal(el.dataset.open));
    });
  }

  // Modal viewer
  const modal = document.getElementById("meme-modal");
  const modalImg = document.getElementById("modal-img");
  const modalCap = document.getElementById("modal-caption");
  const modalSub = document.getElementById("modal-sub");
  const modalClose = document.getElementById("modal-close");

  function openModal(id) {
    const m = MEMES.find(x => x.id === id);
    if (!m || !modal) return;
    modalImg.src = m.img || makePosterDataUrl(m);
    modalImg.alt = m.alt || m.caption;
    modalCap.textContent = m.caption;
    modalSub.textContent = m.sub;
    modal.hidden = false;
  }

  if (modalClose) modalClose.addEventListener("click", () => { modal.hidden = true; });
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });

  document.querySelectorAll("[data-cat-filter]").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("[data-cat-filter]").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      activeCat = tab.dataset.catFilter;
      renderGallery();
    });
  });

  // Original Funny One-Liner Image Maker (Canvas)
  const makerCanvas = document.getElementById("maker-canvas");
  const makerTop = document.getElementById("maker-top");
  const makerMain = document.getElementById("maker-main");
  const makerTheme = document.getElementById("maker-theme");
  const makerDl = document.getElementById("maker-dl-btn");

  const THEMES = {
    crimson: { bg: "#d80000", border: "#ffd966", fg: "#ffffff", tag: "#ffd966" },
    shrine: { bg: "#ffffff", border: "#d80000", fg: "#d80000", tag: "#222222" },
    ink: { bg: "#1f1f24", border: "#ffd966", fg: "#ffffff", tag: "#ffd966" },
    sakura: { bg: "#ffeaea", border: "#d80000", fg: "#333333", tag: "#d80000" }
  };

  function drawMaker() {
    if (!makerCanvas) return;
    const ctx = makerCanvas.getContext("2d");
    const w = makerCanvas.width;
    const h = makerCanvas.height;
    const th = THEMES[makerTheme.value] || THEMES.shrine;

    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 14;
    ctx.strokeStyle = th.border;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.fillStyle = th.tag;
    ctx.font = "bold 32px serif";
    ctx.textAlign = "center";
    ctx.fillText(makerTop.value.trim() || "今日のひとこと", w / 2, 115);

    const lines = (makerMain.value || "明日から\n本気出す").split(/\r?\n/).slice(0, 4);
    ctx.fillStyle = th.fg;
    const fs = lines.length > 2 ? 56 : 72;
    ctx.font = `900 ${fs}px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif`;
    const lh = fs * 1.38;
    const sy = (h - lines.length * lh) / 2 + fs * 0.95;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, sy + i * lh));

    ctx.fillStyle = th.tag;
    ctx.globalAlpha = 0.7;
    ctx.font = "500 22px serif";
    ctx.fillText("YORIMICHI-DO", w / 2, h - 52);
    ctx.globalAlpha = 1;
  }

  if (makerCanvas) {
    [makerTop, makerMain, makerTheme].forEach(el => el.addEventListener("input", drawMaker));
    makerDl.addEventListener("click", () => {
      drawMaker();
      const a = document.createElement("a");
      a.download = "yorimichi-omoshiro.png";
      a.href = makerCanvas.toDataURL("image/png");
      a.click();
    });
    drawMaker();
  }

  renderGallery();
})();
