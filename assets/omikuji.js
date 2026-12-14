"use strict";

(function () {
  const FORTUNES = {
    koi: {
      label: "恋みくじ",
      badge: "大吉・大凶 二択勝負",
      items: [
        { rank: "大吉", isKyo: false, msg: "付き合ってって\n言えなくていい\n好きって言おう", wish: "素直なひと言が二人の距離を一気に縮める。", love: "目を合わせて笑うだけで十分伝わる日。", wait: "向こうから連絡が来る予感。少しだけ待ってみて。", money: "大切な人とのカフェ代は惜しまず吉。", item: "白いハンカチ・赤いリップ" },
        { rank: "大吉", isKyo: false, msg: "迷っている時間が\nいちばんもったいない\n今夜、連絡しよう", wish: "一歩踏み出せば流れは一気にあなたの味方に。", love: "短いメッセージほど相手の心に深く刺さる。", wait: "夕方の通知に嬉しい知らせあり。", money: "身の回りを整えると良縁も巡る。", item: "お気に入りのマグカップ" },
        { rank: "大吉", isKyo: false, msg: "気づいてるよ、\nあなたのやさしさ\nちゃんと届いてる", wish: "誠実な積み重ねが形になって返ってくる。", love: "焦らず自然体でいるほど魅力が輝く。", wait: "ふとした偶然の再会に期待。", money: "小さな贈り物に幸運あり。", item: "桜色の小物" },
        { rank: "大大吉", isKyo: false, msg: "奇跡みたいな偶然が\nもうすぐそこまで\n迎えに来ている", wish: "思い描いた以上の展開が訪れる超大吉。", love: "告白・アプローチともに絶好のタイミング。", wait: "予想外のタイミングで嬉しい誘いあり。", money: "臨時収入や嬉しいご馳走の予感。", item: "金色のアクセサリー" },
        { rank: "大吉", isKyo: false, msg: "「また会いたい」\nそのひと言で\n世界が変わる", wish: "別れ際のひとことが次の約束を呼ぶ。", love: "聞き役に回ると相手の心が一気に開く。", wait: "週末の予定に思わぬチャンス。", money: "自分磨きへの投資は大吉。", item: "甘い香りのハンドクリーム" },
        { rank: "大凶", isKyo: true, msg: "既読スルーは\nただ寝落ちしてるだけ\n深読みしすぎ注意", wish: "考えすぎるほど空回り。まずはスマホを置いて深呼吸。", love: "追撃メッセージはぐっと我慢が吉。", wait: "今は来ない。自分の時間を楽しんで待つべし。", money: "衝動買いで気分転換すると後悔しがち。", item: "温かいほうじ茶" },
        { rank: "大凶", isKyo: true, msg: "今は追うより\n自分の魅力を\n磨くターン", wish: "焦って動くより一呼吸置くことで逆に好転する。", love: "無理に合わせなくていい。自分を大切に。", wait: "遅れてやって来る。期待しすぎず気楽に。", money: "節約を意識すると運気回復。", item: "新しいノートとペン" },
        { rank: "大凶", isKyo: true, msg: "その恋、\n少しだけ距離を置くと\n本音が見えてくる", wish: "一度立ち止まる勇気が本当の幸せにつながる。", love: "友達に相談するとハッとする視点がもらえる。", wait: "まだ先。まずは美味しいものを食べよう。", money: "甘いスイーツで自分にご褒美だけOK。", item: "青いペン" }
      ]
    },
    general: {
      label: "総合おみくじ",
      badge: "毎日の運勢チェック",
      items: [
        { rank: "大大吉", isKyo: false, msg: "何を始めても\n追い風が吹く\n最高の一日", wish: "願っていたことが思いがけないスピードで叶う。", love: "笑顔が最高の魅力に。素敵な縁が舞い込む。", wait: "吉報とともにすぐ現れる。", money: "思わぬラッキーや評価アップの兆し。", item: "赤い小物" },
        { rank: "大吉", isKyo: false, msg: "小さな親切が\n大きな幸運になって\n返ってくる日", wish: "人のために動いたことが自分の幸運を呼ぶ。", love: "穏やかで心地よい時間が流れる。", wait: "近い人から嬉しい誘いあり。", money: "堅実な選択が後々大きな実りに。", item: "お気に入りの腕時計" },
        { rank: "中吉", isKyo: false, msg: "焦らずマイペースで\nちょうどいい結果に\nたどり着く", wish: "7割の力で続けることが一番の近道。", love: "飾らない会話が好印象を生む。", wait: "少し遅れるが必ず良い知らせがある。", money: "必要なものだけ選べば安心。", item: "緑茶・抹茶スイーツ" },
        { rank: "小吉", isKyo: false, msg: "いつもの帰り道に\nちょっとした発見と\n小さな幸せ", wish: "欲張らず身近な目標から片づけると吉。", love: "あいさつを丁寧にするだけで好感度UP。", wait: "忘れたころにふと連絡あり。", money: "小銭の整理をすると金運安定。", item: "文庫本" },
        { rank: "吉", isKyo: false, msg: "深呼吸して笑えば\nだいたいのことは\nうまくいく", wish: "力を抜いた瞬間に良いアイデアが降りてくる。", love: "聞き上手になると距離が縮まる。", wait: "気長に待つほど良い展開に。", money: "普段通りのやりくりで安泰。", item: "白いスニーカー" },
        { rank: "末吉", isKyo: false, msg: "今は種まきのとき\n芽が出る日を信じて\nコツコツと", wish: "すぐ結果が出なくても着実に前に進んでいる。", love: "焦らず友達関係から温めるのが吉。", wait: "もう少しかかる。準備を整えておこう。", money: "今は貯める時期。大きな出費は様子見。", item: "木製のキーホルダー" },
        { rank: "凶", isKyo: true, msg: "無理して頑張らなくていい\n今日は早く寝て\n運気を回復しよう", wish: "一度仕切り直すことで災いを避けられる。", love: "言葉選びはいつもより優しく慎重に。", wait: "今日は期待せず自分の休息を優先。", money: "財布の紐は固く締めて吉。", item: "あったかいスープ" }
      ]
    },
    work: {
      label: "仕事・学業みくじ",
      badge: "勝負・試験・キャリア",
      items: [
        { rank: "大吉", isKyo: false, msg: "これまでの努力が\nようやく誰かの目に\n留まるとき", wish: "自信を持って提案・挑戦すれば道が拓ける。", love: "同じ目標を持つ仲間との絆が深まる。", wait: "頼れる協力者が現れる。", money: "成果が評価や報酬に結びつく兆し。", item: "お気に入りの万年筆・ボールペン" },
        { rank: "中吉", isKyo: false, msg: "最初にいちばん面倒な\n1つを片づければ\nあとは全部ラク", wish: "優先順位を3つに絞ると効率が倍増。", love: "短い感謝のひとことが周囲を動かす。", wait: "ヒントは意外な人との雑談にある。", money: "スキルアップの本を買うと吉。", item: "付箋メモ" },
        { rank: "小吉", isKyo: false, msg: "完璧じゃなくていい\nまず60点で出して\nあとから磨こう", wish: "小さく始めるほど結果が大きく育つ。", love: "相談上手になると味方が増える。", wait: "焦らず待てば良い返事が届く。", money: "作業環境のちょっとした改善にツキあり。", item: "ブラックコーヒー" },
        { rank: "凶", isKyo: true, msg: "集中が切れたら\n15分の散歩が\n最強の突破口", wish: "力みすぎに注意。見直しとバックアップを忘れずに。", love: "ひとりで抱え込まず早めに共有しよう。", wait: "返信は少し遅れがち。気長に待とう。", money: "サブスクや固定費の見直しが吉。", item: "ミントタブレット" }
      ]
    },
    money: {
      label: "金運みくじ",
      badge: "財運・お買い物・開運",
      items: [
        { rank: "大吉", isKyo: false, msg: "財布の中を\nすっきり整えた瞬間\n金運が動き出す", wish: "レシート整理と感謝の気持ちが豊かさを呼ぶ。", love: "ケチらず気持ちよく使うほど巡りが良い。", wait: "お得な情報や掘り出し物に出会う。", money: "臨時収入やポイント還元にツキあり。", item: "黄色のハンカチ" },
        { rank: "中吉", isKyo: false, msg: "「本当に好き？」と\n3秒考えて買うものは\n全部あたり", wish: "質の良いものを選ぶ目が冴える日。", love: "ちょっとした差し入れが信頼を呼ぶ。", wait: "欲しかったものがセールになる予感。", money: "地道な積立・貯蓄が着実に育つ。", item: "小銭入れ" },
        { rank: "小吉", isKyo: false, msg: "大きな一発より\n毎日の小さな節約が\n最強の財運", wish: "暮らしを整えることで無駄が減る。", love: "おうちカフェや自炊に幸せあり。", wait: "慌てて契約せず比較検討すると吉。", money: "収支をメモするだけで運気UP。", item: "マイボトル" },
        { rank: "凶", isKyo: true, msg: "深夜のネットショッピング\nカートに入れたら\n一晩寝かせよう", wish: "衝動買いに要注意。翌朝見直すと冷静になれる。", love: "見栄を張らないほうが好印象。", wait: "おいしい話には一歩引いて確認を。", money: "今日はノーマネーデーにすると吉。", item: "温かいお茶" }
      ]
    }
  };

  let currentMode = "koi";
  let lastResult = null;
  const SLIP_COUNT = 36;
  const HISTORY_KEY = "yorimichi_omikuji_history_v1";

  const slipGrid = document.getElementById("slip-grid");
  const drawArea = document.getElementById("omikuji-draw-area");
  const resultArea = document.getElementById("omikuji-result-area");
  const modeTabs = document.querySelectorAll(".mode-tab");
  const nickInput = document.getElementById("omikuji-nick");
  const shuffleBtn = document.getElementById("shuffle-slips");
  const historyList = document.getElementById("omikuji-history-list");

  if (!slipGrid) return;

  function renderSlips() {
    const mode = FORTUNES[currentMode];
    slipGrid.innerHTML = "";
    const labelText = currentMode === "koi" ? "恋みくじ" : currentMode === "money" ? "金運札" : currentMode === "work" ? "仕事札" : "おみくじ";
    for (let i = 0; i < SLIP_COUNT; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slip-card";
      btn.style.animationDelay = (i * 18) + "ms";
      btn.setAttribute("aria-label", `${mode.label}の札 ${i + 1}番を引く`);
      btn.textContent = labelText;
      btn.addEventListener("click", () => drawSlip(btn));
      slipGrid.appendChild(btn);
    }
  }

  function drawSlip(btn) {
    if (slipGrid.dataset.busy === "1") return;
    slipGrid.dataset.busy = "1";
    btn.classList.add("drawing");
    Yorimichi.playTone(520, 0.08, "triangle", 0.08);
    setTimeout(() => Yorimichi.playTone(660, 0.08, "triangle", 0.08), 160);
    setTimeout(() => {
      const mode = FORTUNES[currentMode];
      const item = mode.items[Yorimichi.randInt(mode.items.length)];
      const nick = (nickInput && nickInput.value.trim()) || "";
      const now = new Date();
      const dateStr = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`;
      lastResult = {
        modeKey: currentMode,
        modeLabel: mode.label,
        nick,
        dateStr,
        ...item
      };
      saveHistory(lastResult);
      showResult(lastResult);
      slipGrid.dataset.busy = "0";
    }, 520);
  }

  function showResult(r) {
    drawArea.hidden = true;
    resultArea.hidden = false;

    const frame = document.getElementById("fortune-frame");
    frame.classList.toggle("is-kyo", !!r.isKyo);

    document.getElementById("result-owner").textContent = r.nick ? `${r.nick}さんの${r.modeLabel}の結果` : `あなたの${r.modeLabel}の結果`;
    document.getElementById("result-mode-label").textContent = r.modeLabel;
    document.getElementById("result-rank").textContent = r.rank;
    document.getElementById("result-big-msg").textContent = r.msg;
    document.getElementById("result-date-tag").textContent = `${r.dateStr} ・ YORIMICHI-DO`;

    document.getElementById("detail-wish").textContent = r.wish;
    document.getElementById("detail-love").textContent = r.love;
    document.getElementById("detail-wait").textContent = r.wait;
    document.getElementById("detail-money").textContent = r.money;
    document.getElementById("detail-item").textContent = r.item;

    document.querySelectorAll(".reaction-btn").forEach(b => b.classList.remove("active"));
    document.getElementById("reaction-msg").textContent = "";

    if (!r.isKyo) {
      Yorimichi.playFanfare();
      Yorimichi.confetti();
    } else {
      Yorimichi.playTone(300, 0.25, "sine", 0.08);
    }

    resultArea.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Generate downloadable PNG card or phone wallpaper via Canvas
  function generateImage(wallpaper = false) {
    if (!lastResult) return;
    const r = lastResult;
    const canvas = document.createElement("canvas");
    const w = wallpaper ? 1080 : 1200;
    const h = wallpaper ? 1920 : 800;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    const mainColor = r.isKyo ? "#222222" : "#d80000";
    // Background
    if (wallpaper) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, r.isKyo ? "#e8e8e8" : "#bfeef9");
      grad.addColorStop(0.55, "#ffffff");
      grad.addColorStop(1, r.isKyo ? "#dcdcdc" : "#ffeaea");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }

    const padX = wallpaper ? 70 : 48;
    const cardY = wallpaper ? 480 : 48;
    const cardW = w - padX * 2;
    const cardH = wallpaper ? 920 : h - 96;

    // White card surface
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cardX(padX), cardY, cardW, cardH);

    // Thick border
    ctx.lineWidth = 18;
    ctx.strokeStyle = mainColor;
    ctx.strokeRect(padX, cardY, cardW, cardH);

    // Header bar
    const headH = 110;
    ctx.fillStyle = mainColor;
    ctx.fillRect(padX, cardY, cardW, headH);

    ctx.fillStyle = "#ffd866";
    ctx.font = "bold 34px serif";
    ctx.textAlign = "left";
    ctx.fillText(r.modeLabel, padX + 34, cardY + 68);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 58px serif";
    ctx.textAlign = "center";
    ctx.fillText(r.rank, w / 2, cardY + 76);

    ctx.font = "bold 30px serif";
    ctx.textAlign = "right";
    ctx.fillText("よりみち堂", padX + cardW - 34, cardY + 68);

    // Main bold message
    const lines = r.msg.split("\n");
    ctx.fillStyle = mainColor;
    const fontSize = wallpaper ? 74 : 84;
    ctx.font = `900 ${fontSize}px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif`;
    ctx.textAlign = "center";
    const lineH = fontSize * 1.38;
    const startY = cardY + headH + (cardH - headH - lines.length * lineH) / 2 + fontSize * 0.85;
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, startY + idx * lineH);
    });

    // Footer text inside card
    ctx.fillStyle = "#888888";
    ctx.font = "500 26px serif";
    const stamp = `${r.nick ? r.nick + " ・ " : ""}${r.dateStr} ・ YORIMICHI-DO`;
    ctx.fillText(stamp, w / 2, cardY + cardH - 36);

    const a = document.createElement("a");
    a.download = `yorimichi-omikuji-${wallpaper ? "wallpaper" : "card"}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  }
  function cardX(x) { return x; }

  function saveHistory(entry) {
    try {
      const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      list.unshift({ date: entry.dateStr, mode: entry.modeLabel, rank: entry.rank, msg: entry.msg.replace(/\n/g, " ") });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
      renderHistory();
    } catch (_) {}
  }

  function renderHistory() {
    if (!historyList) return;
    try {
      const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      if (!list.length) {
        historyList.innerHTML = "<li style='color:#777;'>まだ履歴がありません。上の札から1枚引いてみてください。</li>";
        return;
      }
      historyList.innerHTML = list.map(x =>
        `<li style="padding:10px 0;border-bottom:1px solid #f0e4e4;display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;">
          <span style="font-size:0.78rem;color:#777;">${x.date}</span>
          <span style="font-size:0.78rem;padding:1px 8px;border-radius:999px;background:#ffeaea;color:#d80000;font-weight:700;">${x.mode}・${x.rank}</span>
          <span style="font-family:var(--serif);font-size:0.92rem;">${x.msg}</span>
        </li>`
      ).join("");
    } catch (_) {}
  }

  modeTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      modeTabs.forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      currentMode = tab.dataset.mode;
      drawArea.hidden = false;
      resultArea.hidden = true;
      renderSlips();
    });
  });

  if (shuffleBtn) {
    shuffleBtn.addEventListener("click", () => {
      Yorimichi.playTone(440, 0.06);
      renderSlips();
    });
  }

  const redrawBtn = document.getElementById("redraw-btn");
  if (redrawBtn) {
    redrawBtn.addEventListener("click", () => {
      resultArea.hidden = true;
      drawArea.hidden = false;
      renderSlips();
      drawArea.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const dlCardBtn = document.getElementById("dl-card-btn");
  if (dlCardBtn) dlCardBtn.addEventListener("click", () => generateImage(false));
  const dlWallBtn = document.getElementById("dl-wall-btn");
  if (dlWallBtn) dlWallBtn.addEventListener("click", () => generateImage(true));

  const shareBtn = document.getElementById("share-omikuji-btn");
  if (shareBtn) {
    shareBtn.addEventListener("click", () => {
      if (!lastResult) return;
      Yorimichi.shareX(`【よりみち堂 ${lastResult.modeLabel}】結果は「${lastResult.rank}」！\n「${lastResult.msg.replace(/\n/g, " ")}」 #よりみち堂 #おみくじ`);
    });
  }

  document.querySelectorAll(".reaction-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".reaction-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const msgEl = document.getElementById("reaction-msg");
      if (btn.dataset.react === "zukyun") {
        msgEl.textContent = "ズキュン！この言葉をお守りにして今日を楽しもう！";
        Yorimichi.confetti(["#d80000", "#ff6b8b", "#ffd866"]);
      } else {
        msgEl.textContent = "ポイッ！悪い運気は水に流して、もう1回引き直してもOK！";
      }
    });
  });

  renderSlips();
  renderHistory();
})();
