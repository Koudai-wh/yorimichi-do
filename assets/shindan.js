"use strict";

(function () {
  // 4 axes: action (行動力), empathy (共感力), idea (発想力), pace (マイペース度)
  const QUESTIONS = [
    {
      q: "休日の朝、予定がまっさらだったらまず何をする？",
      choices: [
        { text: "思い立ってすぐ外に出かける", s: { action: 3, idea: 1 } },
        { text: "好きな飲み物を淹れてのんびり二度寝", s: { pace: 3, empathy: 1 } },
        { text: "仲の良い友達に「今日ひま？」と連絡する", s: { empathy: 3, action: 1 } },
        { text: "やりたかった趣味や調べものを始める", s: { idea: 3, pace: 1 } }
      ]
    },
    {
      q: "レストランでメニューを決めるとき、あなたはどのタイプ？",
      choices: [
        { text: "パッと見て直感で3秒以内に決める", s: { action: 3, idea: 1 } },
        { text: "店員さんのおすすめや期間限定に惹かれる", s: { idea: 3, empathy: 1 } },
        { text: "一緒の人の注文を見てバランスを考える", s: { empathy: 3, pace: 1 } },
        { text: "じっくり見比べて納得してから選ぶ", s: { pace: 3, idea: 1 } }
      ]
    },
    {
      q: "友達から急に悩みの相談を受けたら？",
      choices: [
        { text: "「じゃあ今すぐこうしよう！」と解決策を一緒に動く", s: { action: 3, empathy: 1 } },
        { text: "まずは「大変だったね」と最後まで寄り添って聞く", s: { empathy: 3, pace: 1 } },
        { text: "ちょっと面白い別の視点を提案して気分を変える", s: { idea: 3, action: 1 } },
        { text: "冷静に状況を整理して落ち着いたアドバイスをする", s: { pace: 3, idea: 1 } }
      ]
    },
    {
      q: "お祭りの屋台で最初に引き寄せられるのは？",
      choices: [
        { text: "行列ができていて活気のある屋台", s: { action: 2, empathy: 2 } },
        { text: "見たこともない変わり種メニューの屋台", s: { idea: 3, action: 1 } },
        { text: "金魚すくいや射的などじっくり遊べる屋台", s: { pace: 3, idea: 1 } },
        { text: "みんなでシェアして食べられそうな屋台", s: { empathy: 3, pace: 1 } }
      ]
    },
    {
      q: "新しいプロジェクトや文化祭の準備で任されたい役割は？",
      choices: [
        { text: "先頭に立って引っ張るリーダー・実行係", s: { action: 3, empathy: 1 } },
        { text: "誰も思いつかない企画を考えるアイデア担当", s: { idea: 3, action: 1 } },
        { text: "チームの雰囲気を和ませる調整・サポート役", s: { empathy: 3, pace: 1 } },
        { text: "裏方でデザインや進行を完璧に仕上げる職人役", s: { pace: 3, idea: 1 } }
      ]
    },
    {
      q: "スマホの通知が10件たまっていたらどう感じる？",
      choices: [
        { text: "すぐ全部チェックしてサクッと返信する", s: { action: 3, empathy: 1 } },
        { text: "誰からだろうと少しワクワクして開く", s: { empathy: 3, idea: 1 } },
        { text: "落ち着いて読めるタイミングまでそっと置いておく", s: { pace: 3 } },
        { text: "面白い話題から優先して返信する", s: { idea: 3, pace: 1 } }
      ]
    },
    {
      q: "旅行の計画を立てるとしたら？",
      choices: [
        { text: "行き先だけ決めて現地のノリで動く", s: { action: 2, idea: 2 } },
        { text: "同行者の行きたい場所を全部リストアップする", s: { empathy: 3, action: 1 } },
        { text: "穴場スポットやフォトジェニックな場所を徹底リサーチ", s: { idea: 3, pace: 1 } },
        { text: "移動時間に余裕を持たせたのんびり行程にする", s: { pace: 3, empathy: 1 } }
      ]
    },
    {
      q: "ちょっと落ち込んだときの回復方法は？",
      choices: [
        { text: "体を動かしたり外に出て気分を切り替える", s: { action: 3 } },
        { text: "信頼できる人と話して笑う", s: { empathy: 3 } },
        { text: "映画・音楽・創作の世界に没頭する", s: { idea: 3, pace: 1 } },
        { text: "ひとり静かにお風呂に入って早く寝る", s: { pace: 3 } }
      ]
    },
    {
      q: "人から言われていちばん嬉しい褒め言葉は？",
      choices: [
        { text: "「行動力がすごい！頼りになる！」", s: { action: 3 } },
        { text: "「一緒にいるとすごく安心する」", s: { empathy: 3 } },
        { text: "「その発想はなかった！センスいいね」", s: { idea: 3 } },
        { text: "「ブレなくて落ち着いてるね」", s: { pace: 3 } }
      ]
    },
    {
      q: "もし1つだけ不思議な道具をもらえるなら？",
      choices: [
        { text: "世界中のどこへでも一瞬で行ける扉", s: { action: 3, idea: 1 } },
        { text: "動物や植物の気持ちがわかるイヤリング", s: { empathy: 3, idea: 1 } },
        { text: "思い描いたアイデアが形になるスケッチブック", s: { idea: 3, pace: 1 } },
        { text: "好きなときだけ時間をゆっくりにできる懐中時計", s: { pace: 3 } }
      ]
    }
  ];

  const TYPES = [
    {
      id: "koi",
      name: "情熱の紅鯉（べにこい）タイプ",
      emoji: "🎏",
      catch: "思いついたら即行動！周りを明るく巻き込むムードメーカー",
      match: (s) => s.action >= s.empathy && s.action >= s.idea && s.action >= s.pace && s.empathy >= s.pace,
      desc: "思い立ったらすぐ動けるフットワークの軽さと、周囲を元気にするエネルギーの持ち主。逆境でも「なんとかなる！」と突破口を開ける頼もしさがあります。",
      strength: "決断力・突破力・人を引きつける明るさ",
      aruaru: "計画より先にチケットや道具を買いがち／沈黙がちょっと苦手",
      goodMatch: "陽だまりの金魚タイプ・縁の下の達磨タイプ",
      lucky: "新しいことに1つだけ今日申し込む"
    },
    {
      id: "fujin",
      name: "自由な風神タイプ",
      emoji: "🌪️",
      catch: "常識にとらわれないスピード感と発想の冒険家",
      match: (s) => s.action >= s.empathy && s.idea >= s.pace,
      desc: "好奇心が向く方へ風のように軽やかに飛び出すタイプ。人が迷っている間に3つくらい新しいことを試している、生まれつきの開拓者です。",
      strength: "変化への強さ・スピード感・ユニークな着眼点",
      aruaru: "同時に複数の趣味が進行中／ルーティン作業だと急に眠くなる",
      goodMatch: "静寂の月うさぎタイプ・戦略の折り鶴タイプ",
      lucky: "いつもと違う駅やカフェに寄り道する"
    },
    {
      id: "kingyo",
      name: "陽だまりの金魚タイプ",
      emoji: "🐠",
      catch: "いるだけで場がやわらぐ、優しさと愛され力の塊",
      match: (s) => s.empathy >= s.action && s.empathy >= s.idea && s.empathy >= s.pace,
      desc: "人の小さな変化や気持ちにすぐ気づける、あたたかい心の持ち主。あなたの何気ないひと言に救われている人が身近にたくさんいます。",
      strength: "圧倒的な共感力・気配り・チームの調和力",
      aruaru: "断りきれずに予定が埋まりがち／人の笑顔を見ると自分のことのように嬉しい",
      goodMatch: "情熱の紅鯉タイプ・ひらめき招き猫タイプ",
      lucky: "自分のためのご褒美スイーツを買う"
    },
    {
      id: "manekineko",
      name: "ひらめき招き猫タイプ",
      emoji: "🐱",
      catch: "ユーモアとセンスで幸運を招き寄せるアイデア職人",
      match: (s) => s.idea >= s.action && s.idea >= s.pace && s.empathy >= 6,
      desc: "ユニークな発想力と人懐っこさをあわせ持つタイプ。日常のちょっとした出来事から面白いネタや企画を見つける才能があります。",
      strength: "企画力・センス・人を笑顔にする言葉選び",
      aruaru: "お風呂や寝る直前に神アイデアを思いつく／雑貨屋さんに何時間でもいられる",
      goodMatch: "陽だまりの金魚タイプ・孤高の白狐タイプ",
      lucky: "思いついたことをスマホのメモに3つ書く"
    },
    {
      id: "orizuru",
      name: "戦略の折り鶴タイプ",
      emoji: "🦢",
      catch: "クリエイティブな感性と冷静な分析力を併せ持つ設計者",
      match: (s) => s.idea >= s.empathy && s.idea >= s.action,
      desc: "美しい仕組みや新しい視点を探求するのが好きな知性派。表面的な流行に流されず、自分なりの美学とロジックで物事を形にしていきます。",
      strength: "独創性・洞察力・完成度の高さ",
      aruaru: "こだわり始めると細部まで完璧にしたくなる／静かなカフェが最高の仕事場",
      goodMatch: "自由な風神タイプ・縁の下の達磨タイプ",
      lucky: "気になっていた本や記事を1本じっくり読む"
    },
    {
      id: "tsukiusagi",
      name: "静寂の月うさぎタイプ",
      emoji: "🐇",
      catch: "穏やかな空気感と芯の強さを秘めた癒し系マイペース",
      match: (s) => s.pace >= s.action && s.empathy >= s.idea,
      desc: "周りが慌ただしくても自分のリズムを崩さない、安心感あふれる人。やわらかい雰囲気の奥に、大切なものを守り抜くしっかりした芯を持っています。",
      strength: "安定感・丁寧さ・長く続く信頼関係",
      aruaru: "予定のない週末が何よりの贅沢／一度好きになったお店にずっと通う",
      goodMatch: "自由な風神タイプ・情熱の紅鯉タイプ",
      lucky: "温かい飲み物を飲みながら空を見上げる"
    },
    {
      id: "shirakitsune",
      name: "孤高の白狐（しろきつね）タイプ",
      emoji: "🦊",
      catch: "鋭い直感と独自の世界観を持つミステリアスな観察者",
      match: (s) => s.pace >= s.empathy && s.idea >= s.action,
      desc: "一歩引いた目線で物事の本質を見抜くクールな感性の持ち主。ひとりの時間でエネルギーを充電し、ここぞという場面でハッとする発言をします。",
      strength: "本質を見抜く力・自立心・独自の美学",
      aruaru: "大勢の飲み会より少人数の深い話が好き／「何考えてるか読めない」と言われがち",
      goodMatch: "ひらめき招き猫タイプ・情熱の紅鯉タイプ",
      lucky: "夜に好きな音楽を聴きながら散歩する"
    },
    {
      id: "daruma",
      name: "縁の下の達磨（だるま）タイプ",
      emoji: "🎎",
      catch: "七転び八起きの粘り強さで最後に必ず勝つ大器晩成型",
      match: () => true,
      desc: "派手さよりも着実な積み重ねを大切にする、圧倒的な信頼の持ち主。どんなに時間がかかっても投げ出さず、最後には周囲から一番頼られる存在になります。",
      strength: "継続力・誠実さ・ブレないメンタル",
      aruaru: "地味にコツコツ続ける作業が意外と好き／いざというときの底力がすごい",
      goodMatch: "情熱の紅鯉タイプ・戦略の折り鶴タイプ",
      lucky: "やりかけの小さなタスクを1つ終わらせる"
    }
  ];

  const startView = document.getElementById("shindan-start");
  const quizView = document.getElementById("shindan-quiz");
  const resultView = document.getElementById("shindan-result");
  const startBtn = document.getElementById("shindan-start-btn");
  const qText = document.getElementById("quiz-q-text");
  const qChoices = document.getElementById("quiz-choices");
  const qStep = document.getElementById("quiz-step");
  const qPct = document.getElementById("quiz-pct");
  const qFill = document.getElementById("quiz-progress-fill");
  const backBtn = document.getElementById("quiz-back-btn");

  if (!startBtn) return;

  let index = 0;
  let answers = [];
  let latestType = null;
  let latestScores = null;

  function computeScores() {
    const s = { action: 0, empathy: 0, idea: 0, pace: 0 };
    answers.forEach((choiceIdx, qIdx) => {
      const sc = QUESTIONS[qIdx].choices[choiceIdx].s;
      Object.keys(sc).forEach(k => { s[k] += sc[k]; });
    });
    return s;
  }

  function renderQuestion() {
    const q = QUESTIONS[index];
    const pct = Math.round((index / QUESTIONS.length) * 100);
    qStep.textContent = `第 ${index + 1} 問 / 全 ${QUESTIONS.length} 問`;
    qPct.textContent = `${pct}%`;
    qFill.style.width = `${pct}%`;
    qText.textContent = q.q;
    backBtn.hidden = index === 0;
    qChoices.innerHTML = "";
    q.choices.forEach((c, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.innerHTML = `<span class="choice-num">${i + 1}</span><span>${c.text}</span>`;
      btn.addEventListener("click", () => {
        Yorimichi.playTone(540 + i * 40, 0.05, "triangle", 0.06);
        answers[index] = i;
        index++;
        if (index < QUESTIONS.length) renderQuestion();
        else showResult();
      });
      qChoices.appendChild(btn);
    });
  }

  function showResult() {
    quizView.hidden = true;
    resultView.hidden = false;
    const s = computeScores();
    latestScores = s;
    const type = TYPES.find(t => t.match(s)) || TYPES[TYPES.length - 1];
    latestType = type;

    document.getElementById("shindan-type-emoji").textContent = type.emoji;
    document.getElementById("shindan-type-name").textContent = type.name;
    document.getElementById("shindan-type-catch").textContent = type.catch;
    document.getElementById("shindan-type-desc").textContent = type.desc;
    document.getElementById("shindan-strength").textContent = type.strength;
    document.getElementById("shindan-aruaru").textContent = type.aruaru;
    document.getElementById("shindan-match").textContent = type.goodMatch;
    document.getElementById("shindan-lucky").textContent = type.lucky;

    const maxScore = Math.max(12, s.action, s.empathy, s.idea, s.pace);
    const axes = [
      ["行動力", s.action],
      ["共感力", s.empathy],
      ["発想力", s.idea],
      ["マイペース度", s.pace]
    ];
    const barsEl = document.getElementById("shindan-stat-bars");
    barsEl.innerHTML = axes.map(([label, val]) => {
      const p = Math.min(100, Math.max(15, Math.round((val / maxScore) * 100)));
      return `<div class="stat-bar-row"><label><span>${label}</span><span>${p}%</span></label><div class="stat-bar-bg"><div class="stat-bar-val" style="width:${p}%"></div></div></div>`;
    }).join("");

    Yorimichi.playFanfare();
    Yorimichi.confetti();
    resultView.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function downloadResultCard() {
    if (!latestType) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 675);
    grad.addColorStop(0, "#c8eff9");
    grad.addColorStop(1, "#ffeaea");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 675);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(48, 48, 1104, 579);
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#d80000";
    ctx.strokeRect(48, 48, 1104, 579);

    ctx.fillStyle = "#d80000";
    ctx.font = "bold 32px serif";
    ctx.textAlign = "center";
    ctx.fillText("よりみち堂・和モダン性格診断", 600, 120);

    ctx.font = "96px sans-serif";
    ctx.fillText(latestType.emoji, 600, 240);

    ctx.fillStyle = "#222222";
    ctx.font = "bold 56px serif";
    ctx.fillText(latestType.name, 600, 330);

    ctx.fillStyle = "#d80000";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(latestType.catch, 600, 395);

    ctx.fillStyle = "#555555";
    ctx.font = "500 26px sans-serif";
    ctx.fillText("強み: " + latestType.strength, 600, 470);
    ctx.fillText("相性のいいタイプ: " + latestType.goodMatch, 600, 520);

    ctx.fillStyle = "#888888";
    ctx.font = "500 22px serif";
    ctx.fillText("YORIMICHI-DO", 600, 585);

    const a = document.createElement("a");
    a.download = `yorimichi-shindan-${latestType.id}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  }

  startBtn.addEventListener("click", () => {
    index = 0;
    answers = [];
    startView.hidden = true;
    resultView.hidden = true;
    quizView.hidden = false;
    renderQuestion();
  });

  backBtn.addEventListener("click", () => {
    if (index > 0) {
      index--;
      renderQuestion();
    }
  });

  document.getElementById("shindan-retry-btn").addEventListener("click", () => {
    index = 0;
    answers = [];
    resultView.hidden = true;
    quizView.hidden = false;
    renderQuestion();
  });

  document.getElementById("shindan-dl-btn").addEventListener("click", downloadResultCard);
  document.getElementById("shindan-share-btn").addEventListener("click", () => {
    if (!latestType) return;
    Yorimichi.shareX(`【よりみち堂 性格診断】私は「${latestType.name}」でした！\n${latestType.catch} #よりみち堂 #性格診断`);
  });

  // Render full 8-type encyclopedia on the page for browsing & SEO richness
  const typeListEl = document.getElementById("all-types-grid");
  if (typeListEl) {
    typeListEl.innerHTML = TYPES.map(t =>
      `<article class="fortune-detail-item">
        <dt style="font-size:0.95rem;margin-bottom:4px;">${t.emoji} ${t.name}</dt>
        <dd style="font-size:0.84rem;color:#555;">${t.catch}</dd>
      </article>`
    ).join("");
  }
})();
