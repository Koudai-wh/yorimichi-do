#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const SITE = (process.env.SITE_URL || "https://yorimichi-do.pages.dev").replace(/\/$/, "");
const TODAY = new Date().toISOString().slice(0, 10);

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function navBar(active) {
  const items = [
    ["/", "トップ", "home"],
    ["/omikuji/", "おみくじ", "omikuji"],
    ["/shindan/", "性格診断", "shindan"],
    ["/roulette/", "ルーレット", "roulette"],
    ["/countdown/", "カウントダウン", "countdown"],
    ["/omoshiro/", "おもしろ画像", "omoshiro"]
  ];
  return `<header class="site-nav"><div class="wrap site-nav-inner"><a class="brand-mini" href="/"><span class="brand-crest" aria-hidden="true">寄</span>よりみち堂</a><nav class="nav-links" aria-label="メインナビゲーション">${items.map(([href, label, key]) => `<a href="${href}"${active === key ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav></div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="wrap"><div class="footer-brand"><div class="footer-brand-name">よりみち堂</div><p>今日に、ちょっとした運と笑いを。無料・登録不要の和モダンあそびポータル</p></div><div class="footer-cols"><div class="footer-col"><h3>メインコンテンツ</h3><ul><li><a href="/omikuji/">おみくじ・恋みくじを引く</a></li><li><a href="/shindan/">和モダン性格診断（全8タイプ）</a></li><li><a href="/roulette/">無料ウェブ・ルーレット</a></li><li><a href="/countdown/">イベントカウントダウン</a></li><li><a href="/omoshiro/">おもしろ画像集＆メーカー</a></li></ul></div><div class="footer-col"><h3>人気イベント</h3><ul><li><a href="/countdown/christmas/">クリスマスカウントダウン</a></li><li><a href="/countdown/new-year/">年越し・お正月カウントダウン</a></li><li><a href="/countdown/">バレンタイン・GW・ハロウィン</a></li></ul></div><div class="footer-col"><h3>おすすめ機能</h3><ul><li><a href="/omikuji/#history">引いたおみくじの履歴</a></li><li><a href="/omoshiro/#maker">オリジナル一言画像メーカー</a></li><li><a href="/shindan/#all-types">性格診断 全8タイプ一覧</a></li></ul></div><div class="footer-col"><h3>サイト案内</h3><ul><li><a href="/">ホーム</a></li><li><a href="/about/">このサイトについて・プライバシー</a></li><li><a href="/sitemap.xml">サイトマップ</a></li></ul></div></div><div class="footer-copy">© 2026 YORIMICHI-DO（よりみち堂） All Rights Reserved.</div></div></footer>`;
}

function breadcrumbHtml(crumbs) {
  return `<nav class="wrap breadcrumb" aria-label="パンくずリスト">${crumbs.map((c, i) => i < crumbs.length - 1 ? `<a href="${c.url}">${esc(c.name)}</a><span aria-hidden="true">›</span>` : `<span aria-current="page">${esc(c.name)}</span>`).join("")}</nav>`;
}

function breadcrumbLd(crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": crumbs.map((c, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "name": c.name,
      "item": SITE + c.url
    }))
  };
}

function faqLd(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(([q, a]) => ({
      "@type": "Question",
      "name": q,
      "acceptedAnswer": { "@type": "Answer", "text": a }
    }))
  };
}

function faqSection(title, paragraphs, faqs) {
  return `<section class="seo-guide"><div class="wrap-narrow"><h2>${esc(title)}</h2>${paragraphs.map(p => `<p>${p}</p>`).join("")}<h2>よくある質問</h2><div class="faq-list">${faqs.map(([q, a]) => `<article class="faq-item"><h3>Q. ${esc(q)}</h3><p>${esc(a)}</p></article>`).join("")}</div></div></section>`;
}

function layout({ pathUrl, title, desc, keywords, active, schemas = [], body, scripts = [] }) {
  const canonical = SITE + pathUrl;
  const ldTags = schemas.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n  ");
  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#d80000">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="keywords" content="${esc(keywords)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${canonical}">
  <meta property="og:locale" content="ja_JP">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="よりみち堂">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE}/images/ogp.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${SITE}/images/ogp.jpg">
  <link rel="icon" type="image/svg+xml" href="/images/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="/assets/style.css">
  ${ldTags}
</head>
<body>
  ${navBar(active)}
  <main>
    ${body}
  </main>
  ${footer()}
  <script src="/assets/common.js"></script>
  ${scripts.map(s => `<script src="${s}"></script>`).join("\n  ")}
</body>
</html>
`;
}

const pages = [];

// 1. Homepage
const homeFaqs = [
  ["よりみち堂のコンテンツはすべて無料で使えますか？", "はい。おみくじ、性格診断、ルーレット、イベントカウントダウン、おもしろ画像集のすべてを無料・会員登録不要でお楽しみいただけます。"],
  ["入力したニックネームや診断結果はサーバーに保存されますか？", "いいえ。入力内容やおみくじの履歴、カスタムカウントダウンはお使いのブラウザー内（localStorage）だけで処理・保存され、外部サーバーへ送信されません。"],
  ["スマートフォンでも画像保存やルーレットは動きますか？", "はい。スマートフォン・タブレット・PCの最新ブラウザーに対応しています。おみくじ結果や性格診断カード、一言ネタ画像はPNG画像として保存できます。"]
];

pages.push({
  file: "index.html",
  url: "/",
  priority: "1.0",
  html: layout({
    pathUrl: "/",
    title: "よりみち堂｜無料おみくじ・性格診断・ルーレット・イベントカウントダウン・おもしろ画像集",
    desc: "毎日ちょっと楽しくなる和モダンあそびサイト「よりみち堂」。恋みくじ・無料おみくじ、10問の性格診断、カスタムルーレット、クリスマスや年越しカウントダウン、おもしろ画像集を登録不要で今すぐ楽しめます。",
    keywords: "おみくじ 無料,恋みくじ,性格診断 面白い,ルーレット ウェブ,クリスマス カウントダウン,年越し カウントダウン,おもしろ画像,暇つぶし",
    active: "home",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "よりみち堂",
        "alternateName": "YORIMICHI-DO",
        "url": SITE + "/",
        "description": "おみくじ・性格診断・ルーレット・イベントカウントダウン・おもしろ画像集を無料で楽しめる和モダンエンタメサイト"
      },
      faqLd(homeFaqs)
    ],
    scripts: ["/assets/countdown.js"],
    body: `
    <section class="hero">
      <div class="hero-card">
        <div class="hero-subbrand">和モダンあそび処</div>
        <h1 class="hero-title">よりみち堂</h1>
        <div class="split-badge" aria-label="運勢とあそび"><span>大吉</span><span>あそび</span></div>
        <p class="hero-tagline">今日に、ちょっとした<span class="gold-mark">運と笑い</span>を。<br>おみくじ・性格診断・ルーレット・カウントダウン・おもしろ画像集。</p>
        <div class="hero-actions">
          <a class="btn" href="/omikuji/">今日のおみくじをひく</a>
          <a class="btn btn-outline" href="/shindan/">性格診断をためす</a>
        </div>
        <p class="hero-note">すべて無料・登録不要・ブラウザー内で完結</p>
      </div>
    </section>

    <section class="band-blush">
      <div class="wrap">
        <div class="seal-grid" aria-label="よりみち堂の特徴">
          <div class="seal"><small>恋・総合・金運</small><strong>4種おみくじ</strong></div>
          <div class="seal"><small>10問でわかる</small><strong>8タイプ診断</strong></div>
          <div class="seal"><small>スマホで保存</small><strong>結果画像生成</strong></div>
          <div class="seal"><small>登録不要</small><strong>完全無料</strong></div>
        </div>

        <div class="cd-spotlight" id="home-cd-board">
          <span class="cd-badge">LIVE COUNTDOWN</span>
          <h2 class="cd-event-title" id="home-cd-title">次のイベントまで</h2>
          <p class="cd-event-date" id="home-cd-date">リアルタイムでカウントダウン中</p>
          <div class="cd-board" aria-live="polite">
            <div class="cd-unit"><span class="cd-num" id="home-cd-d">--</span><span class="cd-label">日</span></div>
            <div class="cd-unit"><span class="cd-num" id="home-cd-h">--</span><span class="cd-label">時間</span></div>
            <div class="cd-unit"><span class="cd-num" id="home-cd-m">--</span><span class="cd-label">分</span></div>
            <div class="cd-unit"><span class="cd-num" id="home-cd-s">--</span><span class="cd-label">秒</span></div>
          </div>
          <div class="hero-actions">
            <a class="btn btn-sm" href="/countdown/">全イベント一覧を見る</a>
            <a class="btn btn-sm btn-outline" href="/countdown/christmas/">クリスマス</a>
            <a class="btn btn-sm btn-outline" href="/countdown/new-year/">年越し・お正月</a>
          </div>
        </div>
      </div>
    </section>

    <section class="band-white">
      <div class="wrap">
        <div class="sec-head">
          <span class="kicker">FIVE CONTENTS</span>
          <h2>5つのあそび場</h2>
          <p>気分転換や友達との話題づくり、今日の運試しまで。好きなコーナーにふらっと寄り道してみてください。</p>
        </div>
        <div class="hub-grid">
          <a class="hub-card" href="/omikuji/">
            <span class="hub-tag">人気No.1</span>
            <div class="hub-icon" aria-hidden="true">⛩️</div>
            <h3>おみくじ・恋みくじ</h3>
            <p>36枚の赤い札から直感で1枚を選ぶ本格おみくじ。恋みくじ・総合・仕事・金運の4モード対応で、結果カードやスマホ壁紙も保存できます。</p>
            <span class="hub-cta">おみくじを引く →</span>
          </a>
          <a class="hub-card" href="/shindan/">
            <span class="hub-tag">全8タイプ</span>
            <div class="hub-icon" aria-hidden="true">🏮</div>
            <h3>和モダン性格診断</h3>
            <p>10問の直感アンケートで「紅鯉」「月うさぎ」「白狐」など8つの和風タイプを診断。4軸バランスや相性、あるあるまで詳しくわかります。</p>
            <span class="hub-cta">診断をはじめる →</span>
          </a>
          <a class="hub-card" href="/roulette/">
            <span class="hub-tag">音・紙吹雪付</span>
            <div class="hub-icon" aria-hidden="true">🎡</div>
            <h3>カスタムルーレット</h3>
            <p>今日のごはん決めや順番決め、罰ゲーム抽選に。項目を自由に編集でき、ワンクリックのプリセットや重複なしモードも完備。</p>
            <span class="hub-cta">ルーレットを回す →</span>
          </a>
          <a class="hub-card" href="/countdown/">
            <span class="hub-tag">秒単位更新</span>
            <div class="hub-icon" aria-hidden="true">⏳</div>
            <h3>イベントカウントダウン</h3>
            <p>クリスマス、年越し、バレンタイン、GW、ハロウィンまで日本の主要10イベントをリアルタイム秒読み。自分の記念日も追加できます。</p>
            <span class="hub-cta">残り時間を見る →</span>
          </a>
          <a class="hub-card" href="/omoshiro/">
            <span class="hub-tag">画像メーカー付</span>
            <div class="hub-icon" aria-hidden="true">😂</div>
            <h3>おもしろ画像集</h3>
            <p>動物ゆるネタ・日常あるある・和風シュールなオリジナル画像を収録。「ウケた！」投票や、オリジナル一言ネタ画像メーカーでも遊べます。</p>
            <span class="hub-cta">画像を見て笑う →</span>
          </a>
          <a class="hub-card" href="/countdown/new-year/">
            <span class="hub-tag">季節特集</span>
            <div class="hub-icon" aria-hidden="true">🎍</div>
            <h3>年越し・お正月特集</h3>
            <p>大晦日の年越しカウントダウンをリアルタイムで表示。年の瀬の運試しに、おみくじやルーレットと合わせてお楽しみください。</p>
            <span class="hub-cta">年越しまであと何日？ →</span>
          </a>
        </div>
      </div>
    </section>

    ${faqSection(
      "よりみち堂について — 毎日ちょっと楽しい無料の和モダンエンタメサイト",
      [
        "「よりみち堂」は、ちょっとした空き時間や気分転換に、無料・登録不要ですぐ遊べるオンラインエンターテインメントサイトです。神社の境内に並ぶ赤いおみくじ札のようなワクワク感と、見やすく心地よい和モダンデザインを大切にしています。",
        "恋愛や毎日の運勢を占える<strong>おみくじ</strong>、自分の隠れた強みがわかる<strong>性格診断</strong>、迷ったときの意思決定を助ける<strong>ルーレット</strong>、クリスマスや年越しを待ちわびる<strong>イベントカウントダウン</strong>、クスッと笑える<strong>おもしろ画像集</strong>の5つをひとつのサイトにまとめました。"
      ],
      homeFaqs
    )}`
  })
});

// 2. Omikuji Page
const omikujiFaqs = [
  ["オンラインおみくじの結果はランダムですか？", "はい。ブラウザーの暗号学的乱数（Web Crypto API）を用いて、どの札を選んでも公平に抽選される仕組みになっています。"],
  ["恋みくじではどんな運勢が出ますか？", "恋みくじモードでは、背中を押す「大吉」「大大吉」と、ちょっと立ち止まって考えさせてくれる「大凶」を中心に、心に刺さるひとことメッセージと詳細運勢をお届けします。"],
  ["引いたおみくじ画像をスマホの壁紙にできますか？", "はい。結果画面の「結果カードを保存」または「スマホ壁紙を保存」ボタンを押すと、そのままPNG画像としてダウンロードできます。"]
];
const omikujiCrumbs = [{ name: "トップ", url: "/" }, { name: "おみくじ・恋みくじ", url: "/omikuji/" }];

pages.push({
  file: "omikuji/index.html",
  url: "/omikuji/",
  priority: "0.95",
  html: layout({
    pathUrl: "/omikuji/",
    title: "無料オンラインおみくじ・恋みくじ｜36枚の札から選ぶ本格運勢占い｜よりみち堂",
    desc: "36枚の赤い札から直感で1枚を引く無料オンラインおみくじ。恋みくじ・総合おみくじ・仕事学業みくじ・金運みくじの4種類に対応。結果カードやスマホロック画面用の壁紙画像もその場でダウンロードできます。",
    keywords: "おみくじ 無料,オンライン おみくじ,恋みくじ 無料,今日のおみくじ,おみくじ 画像 保存,大吉 大凶",
    active: "omikuji",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "よりみち堂 無料おみくじ・恋みくじ",
        "url": SITE + "/omikuji/",
        "applicationCategory": "EntertainmentApplication",
        "operatingSystem": "All",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "JPY" }
      },
      breadcrumbLd(omikujiCrumbs),
      faqLd(omikujiFaqs)
    ],
    scripts: ["/assets/omikuji.js"],
    body: `
    <section class="sub-hero">
      <div class="sub-hero-kicker">OMIKUJI &amp; KOI-MIKUJI</div>
      <h1>おみくじ・恋みくじ</h1>
      <p>心を穏やかにして、36枚の赤い札からピンときた1枚を選んでください。</p>
    </section>
    ${breadcrumbHtml(omikujiCrumbs)}

    <section class="band-white" style="padding-top:16px;">
      <div class="wrap">
        <div class="mode-tabs" role="tablist" aria-label="おみくじの種類">
          <button type="button" class="mode-tab active" role="tab" aria-selected="true" data-mode="koi">💘 恋みくじ</button>
          <button type="button" class="mode-tab" role="tab" aria-selected="false" data-mode="general">⛩️ 総合おみくじ</button>
          <button type="button" class="mode-tab" role="tab" aria-selected="false" data-mode="work">💼 仕事・学業</button>
          <button type="button" class="mode-tab" role="tab" aria-selected="false" data-mode="money">💰 金運みくじ</button>
        </div>

        <div class="omikuji-panel" id="omikuji-draw-area">
          <div class="form-inline-row">
            <label for="omikuji-nick" style="font-family:var(--serif);font-weight:700;font-size:0.9rem;">お名前（任意）</label>
            <input id="omikuji-nick" class="input-field" type="text" maxlength="16" placeholder="例：さくら（空欄でもOK）">
          </div>
          <p class="slip-instruction">直感で好きな札を1枚タップしてください</p>
          <div class="slip-grid" id="slip-grid"></div>
          <div style="text-align:center;">
            <button type="button" id="shuffle-slips" class="btn btn-sm btn-outline">札をシャッフルして探し直す</button>
          </div>
        </div>

        <div class="omikuji-panel fortune-result" id="omikuji-result-area" hidden>
          <p id="result-owner" class="serif" style="font-size:1.1rem;font-weight:700;margin:0 0 18px;"></p>
          <div class="fortune-frame" id="fortune-frame">
            <div class="fortune-frame-head">
              <span class="left" id="result-mode-label">恋みくじ</span>
              <span class="center" id="result-rank">大吉</span>
              <span class="right">よりみち堂</span>
            </div>
            <div class="fortune-frame-body">
              <p class="fortune-big-msg" id="result-big-msg"></p>
              <p class="fortune-sub-copy" id="result-date-tag"></p>
            </div>
          </div>

          <dl class="fortune-details">
            <div class="fortune-detail-item"><dt>願望</dt><dd id="detail-wish"></dd></div>
            <div class="fortune-detail-item"><dt>恋愛・対人</dt><dd id="detail-love"></dd></div>
            <div class="fortune-detail-item"><dt>待人・連絡</dt><dd id="detail-wait"></dd></div>
            <div class="fortune-detail-item"><dt>金運</dt><dd id="detail-money"></dd></div>
            <div class="fortune-detail-item" style="grid-column:1 / -1;"><dt>ラッキーアイテム</dt><dd id="detail-item"></dd></div>
          </dl>

          <div class="hero-actions" style="margin-bottom:14px;">
            <button type="button" id="dl-card-btn" class="btn btn-sm">結果カードをPNG保存</button>
            <button type="button" id="dl-wall-btn" class="btn btn-sm btn-outline">スマホ壁紙を保存</button>
            <button type="button" id="share-omikuji-btn" class="btn btn-sm btn-dark">Xでシェア</button>
          </div>

          <div class="reaction-row">
            <button type="button" class="reaction-btn" data-react="zukyun">💘 心に刺さった（ズキュン！）</button>
            <button type="button" class="reaction-btn" data-react="poi">🗑️ 水に流す（ポイッ！）</button>
          </div>
          <p id="reaction-msg" class="serif" style="min-height:24px;color:var(--crimson);font-weight:700;margin:0 0 18px;"></p>

          <button type="button" id="redraw-btn" class="btn btn-outline">もう1回おみくじを引く</button>
        </div>

        <section id="history" style="margin-top:40px;">
          <div class="omikuji-panel">
            <h2 class="serif" style="margin:0 0 12px;font-size:1.15rem;color:var(--crimson);">最近引いたおみくじの履歴（この端末のみ保存）</h2>
            <ul id="omikuji-history-list" style="list-style:none;padding:0;margin:0;"></ul>
          </div>
        </section>
      </div>
    </section>

    ${faqSection(
      "おみくじの楽しみ方と吉凶の順番について",
      [
        "おみくじは「これからどう行動すると良いか」を考えるきっかけをくれる日本の伝統文化です。一般的におみくじの運勢は<strong>大大吉 ＞ 大吉 ＞ 中吉 ＞ 小吉 ＞ 吉 ＞ 末吉 ＞ 凶 ＞ 大凶</strong>の順とされますが、大凶や凶が出たときは「これから運気が上がるサイン」「気をつけるべきポイントを事前に知れた」と前向きに受け止めるのがおすすめです。",
        "よりみち堂のおみくじでは、恋愛に特化した<strong>恋みくじ</strong>をはじめ、毎日の総合運・仕事運・金運の4種類を何度でも無料で引けます。気に入った言葉が出たら、画像保存してお守りや待ち受け壁紙にしてみてください。"
      ],
      omikujiFaqs
    )}`
  })
});

// 3. Shindan (Personality Test) Page
const shindanFaqs = [
  ["性格診断はどのくらいの時間で終わりますか？", "全10問・直感で選ぶ4択形式なので、およそ1分〜2分で診断結果までご覧いただけます。"],
  ["何種類の性格タイプがありますか？", "行動力・共感力・発想力・マイペース度の4軸スコアから、「情熱の紅鯉」「静寂の月うさぎ」「孤高の白狐」など全8種類の和モダン性格タイプに分類されます。"],
  ["診断結果を友達に共有できますか？", "はい。結果画面から診断結果カードをPNG画像として保存したり、X（旧Twitter）へそのまま投稿して友達と相性を比べることができます。"]
];
const shindanCrumbs = [{ name: "トップ", url: "/" }, { name: "和モダン性格診断", url: "/shindan/" }];

pages.push({
  file: "shindan/index.html",
  url: "/shindan/",
  priority: "0.9",
  html: layout({
    pathUrl: "/shindan/",
    title: "無料・和モダン性格診断（全8タイプ）｜10問でわかるあなたの隠れた本質｜よりみち堂",
    desc: "10問の直感質問に答えるだけで、あなたの性格タイプを8種類の和風キャラクターで診断！行動力・共感力・発想力・マイペース度の4軸グラフ、あるある、相性の良いタイプも無料でわかります。",
    keywords: "性格診断 無料,性格診断 面白い,性格タイプ診断 登録不要,10問 性格診断,相性 診断,和風 性格診断",
    active: "shindan",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "よりみち堂 和モダン性格診断",
        "url": SITE + "/shindan/",
        "applicationCategory": "EntertainmentApplication",
        "operatingSystem": "All",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "JPY" }
      },
      breadcrumbLd(shindanCrumbs),
      faqLd(shindanFaqs)
    ],
    scripts: ["/assets/shindan.js"],
    body: `
    <section class="sub-hero">
      <div class="sub-hero-kicker">PERSONALITY TEST</div>
      <h1>和モダン性格診断</h1>
      <p>10問の直感アンケートで、あなたの中に眠る8つの和風タイプと4軸バランスを診断します。</p>
    </section>
    ${breadcrumbHtml(shindanCrumbs)}

    <section class="band-white" style="padding-top:16px;">
      <div class="wrap-narrow">
        <div class="quiz-box" id="shindan-start" style="text-align:center;">
          <div class="seal-grid" style="margin-bottom:24px;">
            <div class="seal"><small>サクッと</small><strong>全10問</strong></div>
            <div class="seal"><small>個性豊かな</small><strong>8タイプ</strong></div>
            <div class="seal"><small>相性もわかる</small><strong>4軸分析</strong></div>
          </div>
          <p style="margin:0 0 24px;color:var(--muted);">あまり深く考えず、「普段の自分ならこうするな」という直感で選んでみてください。</p>
          <button type="button" id="shindan-start-btn" class="btn">性格診断をはじめる</button>
        </div>

        <div class="quiz-box" id="shindan-quiz" hidden>
          <div class="progress-track"><div class="progress-fill" id="quiz-progress-fill" style="width:0%"></div></div>
          <div class="quiz-meta"><span id="quiz-step">第 1 問 / 全 10 問</span><span id="quiz-pct">0%</span></div>
          <h2 class="quiz-q" id="quiz-q-text"></h2>
          <div class="quiz-choices" id="quiz-choices"></div>
          <div style="text-align:center;margin-top:20px;">
            <button type="button" id="quiz-back-btn" class="btn btn-sm btn-outline" hidden>← 前の質問にもどる</button>
          </div>
        </div>

        <div class="quiz-box fortune-result" id="shindan-result" hidden>
          <p class="serif" style="color:var(--crimson);font-weight:700;letter-spacing:0.15em;margin:0 0 8px;">あなたの診断結果</p>
          <div id="shindan-type-emoji" style="font-size:4rem;line-height:1.2;"></div>
          <h2 id="shindan-type-name" class="serif" style="font-size:clamp(1.5rem,4vw,2.1rem);margin:8px 0 8px;color:var(--ink);"></h2>
          <p id="shindan-type-catch" style="font-weight:700;color:var(--crimson);margin:0 0 18px;"></p>
          <p id="shindan-type-desc" style="text-align:left;max-width:560px;margin:0 auto 22px;color:#444;"></p>

          <div class="stat-bars" id="shindan-stat-bars"></div>

          <dl class="fortune-details" style="margin-top:24px;">
            <div class="fortune-detail-item"><dt>あなたの強み</dt><dd id="shindan-strength"></dd></div>
            <div class="fortune-detail-item"><dt>相性の良いタイプ</dt><dd id="shindan-match"></dd></div>
            <div class="fortune-detail-item"><dt>このタイプのあるある</dt><dd id="shindan-aruaru"></dd></div>
            <div class="fortune-detail-item"><dt>今日のラッキー行動</dt><dd id="shindan-lucky"></dd></div>
          </dl>

          <div class="hero-actions">
            <button type="button" id="shindan-dl-btn" class="btn btn-sm">結果カードをPNG保存</button>
            <button type="button" id="shindan-share-btn" class="btn btn-sm btn-dark">Xで結果をシェア</button>
            <button type="button" id="shindan-retry-btn" class="btn btn-sm btn-outline">もう一度診断する</button>
          </div>
        </div>

        <section id="all-types" style="margin-top:44px;">
          <div class="sec-head" style="margin-bottom:20px;">
            <span class="kicker">ALL 8 TYPES</span>
            <h2>全8タイプ一覧</h2>
          </div>
          <div class="fortune-details" id="all-types-grid" style="max-width:100%;"></div>
        </section>
      </div>
    </section>

    ${faqSection(
      "よりみち堂の性格診断について",
      [
        "本診断では、日常のちょっとした選択から<strong>「行動力」「共感力」「発想力」「マイペース度」</strong>の4つの傾向を数値化し、日本の縁起物や和のモチーフになぞらえた8つの性格タイプを判定します。",
        "友達や家族、職場の仲間と結果を比べ合うと、お互いの強みや得意な役割が見えて会話が弾みます。診断結果は何度でも無料でやり直せます。"
      ],
      shindanFaqs
    )}`
  })
});

// 4. Roulette Page
const rouletteFaqs = [
  ["ルーレットの抽選は本当に公平ですか？", "はい。ブラウザー標準の暗号学的乱数（crypto.getRandomValues）を使用して停止角度を決定しているため、偏りのない公平な抽選が行えます。"],
  ["最大いくつの項目までルーレットに入れられますか？", "最大24項目まで登録できます。改行区切りで入力するだけで、リアルタイムに盤面が更新されます。"],
  ["作成したルーレットを友達に共有できますか？", "はい。「このルーレットのURLをコピー」ボタンを押すと、入力した項目入りのURLが生成されるため、LINEやチャットでそのまま共有できます。"]
];
const rouletteCrumbs = [{ name: "トップ", url: "/" }, { name: "無料ルーレット", url: "/roulette/" }];

pages.push({
  file: "roulette/index.html",
  url: "/roulette/",
  priority: "0.9",
  html: layout({
    pathUrl: "/roulette/",
    title: "無料オンラインルーレット｜項目を自由に編集・プリセット＆効果音付き｜よりみち堂",
    desc: "ブラウザーですぐ使える無料ウェブ・ルーレット。ランチ決め・順番決め・抽選・罰ゲームなど好きな項目を入力して滑らかに回転！プリセット、重複なしモード、効果音ON/OFF、URL共有に対応。",
    keywords: "ルーレット 無料,ルーレット ウェブ,オンライン ルーレット,抽選 ルーレット,ランチ ルーレット,ルーレット 作成",
    active: "roulette",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "よりみち堂 無料オンラインルーレット",
        "url": SITE + "/roulette/",
        "applicationCategory": "UtilitiesApplication",
        "operatingSystem": "All",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "JPY" }
      },
      breadcrumbLd(rouletteCrumbs),
      faqLd(rouletteFaqs)
    ],
    scripts: ["/assets/roulette.js"],
    body: `
    <section class="sub-hero">
      <div class="sub-hero-kicker">CUSTOM ROULETTE</div>
      <h1>無料オンラインルーレット</h1>
      <p>迷ったときは運まかせ！好きな項目を入れてワンタップで公平に抽選できます。</p>
    </section>
    ${breadcrumbHtml(rouletteCrumbs)}

    <section class="band-white" style="padding-top:16px;">
      <div class="wrap">
        <div class="roulette-layout">
          <div class="roulette-stage">
            <div class="roulette-result-banner" id="roulette-result" aria-live="polite">「スタート」を押して回そう！</div>
            <div class="wheel-wrap">
              <div class="wheel-pointer" aria-hidden="true"></div>
              <canvas id="roulette-canvas" width="760" height="760" aria-label="ルーレット盤面"></canvas>
              <button type="button" id="wheel-center-btn" class="wheel-center-btn">スタート</button>
            </div>
            <div class="hero-actions">
              <button type="button" id="roulette-spin-btn" class="btn">ルーレットを回す</button>
              <button type="button" id="roulette-shuffle-btn" class="btn btn-sm btn-outline">並びをシャッフル</button>
            </div>
          </div>

          <div class="roulette-controls">
            <h2 class="serif" style="margin:0 0 8px;font-size:1.1rem;color:var(--crimson);">ワンクリック・プリセット</h2>
            <div class="preset-chips">
              <button type="button" class="chip-btn" data-preset="lunch">🍜 今日のごはん</button>
              <button type="button" class="chip-btn" data-preset="weekend">🌤️ 休日の過ごし方</button>
              <button type="button" class="chip-btn" data-preset="yesno">⭕ YES / NO</button>
              <button type="button" class="chip-btn" data-preset="order">🔢 順番決め</button>
              <button type="button" class="chip-btn" data-preset="party">🎤 罰ゲーム・お題</button>
              <button type="button" class="chip-btn" data-preset="trip">✈️ 旅行先</button>
            </div>

            <label for="roulette-items" style="display:block;font-weight:700;font-size:0.9rem;margin-bottom:6px;">項目リスト（1行に1項目・最大24件）</label>
            <textarea id="roulette-items" spellcheck="false">ラーメン
カレー
お寿司
パスタ
定食
ハンバーガー
うどん・そば
焼肉</textarea>

            <div style="display:flex;flex-direction:column;gap:8px;margin:14px 0 18px;font-size:0.88rem;">
              <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="roulette-sound" checked> 回転音・ファンファーレを鳴らす</label>
              <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="roulette-remove-hit"> 当たった項目を自動で除外する（重複なし）</label>
            </div>

            <button type="button" id="roulette-share-btn" class="btn btn-sm btn-outline" style="width:100%;">このルーレットの共有URLをコピー</button>

            <div style="margin-top:22px;">
              <h3 class="serif" style="margin:0 0 8px;font-size:0.95rem;color:var(--muted);">抽選履歴</h3>
              <ul id="roulette-history" style="list-style:none;padding:0;margin:0;font-size:0.86rem;"></ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    ${faqSection(
      "オンラインルーレットの活用シーン",
      [
        "「今日のお昼ごはんが決まらない」「飲み会やゲームで発表の順番を決めたい」「イベントや配信で公平な抽選をしたい」――そんなときにインストール不要ですぐ使えるウェブ・ルーレットです。",
        "当選項目を自動で外す<strong>重複なしモード</strong>を使えば、ビンゴや席替え・発表順の決定にもぴったりです。"
      ],
      rouletteFaqs
    )}`
  })
});

// 5. Countdown Main Page + Dedicated Christmas & New Year SEO Pages
const cdFaqs = [
  ["イベントの日程は毎年自動で更新されますか？", "はい。お使いの端末の日時をもとに、クリスマス・年越し・バレンタイン・GW・ハロウィンなど全10イベントの次回開催日を自動で計算して秒単位でカウントダウンします。"],
  ["誕生日や推し活の予定など、自分のイベントも追加できますか？", "はい。ページ下部の「マイカウントダウンを追加」フォームからイベント名と日付を登録できます。登録データはお使いのブラウザー内に保存されます。"],
  ["クリスマスや年越しだけの専用ページはありますか？", "はい。クリスマス専用ページ（/countdown/christmas/）と年越し・お正月専用ページ（/countdown/new-year/）を用意していますので、そのままブックマークしてご利用いただけます。"]
];
const cdCrumbs = [{ name: "トップ", url: "/" }, { name: "イベントカウントダウン", url: "/countdown/" }];

pages.push({
  file: "countdown/index.html",
  url: "/countdown/",
  priority: "0.95",
  html: layout({
    pathUrl: "/countdown/",
    title: "イベントカウントダウン｜クリスマス・年越し・バレンタイン・GW・ハロウィンまであと何日？｜よりみち堂",
    desc: "クリスマス、大晦日・年越し、お正月、バレンタイン、お花見、ゴールデンウィーク、七夕、夏休み、ハロウィンまで「あと何日・何時間・何分・何秒」かをリアルタイム表示！自分の記念日カウントダウンも作成できます。",
    keywords: "カウントダウン,クリスマス あと何日,年越し カウントダウン,お正月 あと何日,バレンタイン カウントダウン,ゴールデンウィーク あと何日,ハロウィン カウントダウン",
    active: "countdown",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "よりみち堂 日本の有名イベントカウントダウン",
        "url": SITE + "/countdown/",
        "applicationCategory": "UtilitiesApplication",
        "operatingSystem": "All",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "JPY" }
      },
      breadcrumbLd(cdCrumbs),
      faqLd(cdFaqs)
    ],
    scripts: ["/assets/countdown.js"],
    body: `
    <section class="sub-hero">
      <div class="sub-hero-kicker">EVENT COUNTDOWN</div>
      <h1>有名イベント カウントダウン</h1>
      <p>クリスマス・年越し・バレンタイン・GW・ハロウィンまであと何日？リアルタイムで秒読み表示します。</p>
    </section>
    ${breadcrumbHtml(cdCrumbs)}

    <section class="band-white" style="padding-top:16px;">
      <div class="wrap">
        <div class="cd-spotlight" id="cd-spotlight-box" style="margin-bottom:36px;">
          <span class="cd-badge">REALTIME TIMER</span>
          <h2 class="cd-event-title" id="cd-title">読み込み中…</h2>
          <p class="cd-event-date" id="cd-date"></p>
          <div class="cd-board" id="main-cd-board" aria-live="polite">
            <div class="cd-unit"><span class="cd-num" id="cd-d">--</span><span class="cd-label">日</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-h">--</span><span class="cd-label">時間</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-m">--</span><span class="cd-label">分</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-s">--</span><span class="cd-label">秒</span></div>
          </div>
          <p id="cd-desc" style="margin:0 auto 18px;max-width:540px;font-size:0.9rem;color:var(--muted);"></p>
          <button type="button" id="share-cd-btn" class="btn btn-sm btn-dark">残り日数をXでシェア</button>
        </div>

        <div class="sec-head" style="margin-bottom:20px;">
          <span class="kicker">ALL EVENTS</span>
          <h2>日本の主要イベント一覧（クリックで切替）</h2>
        </div>
        <div class="event-grid" id="event-grid"></div>

        <div class="omikuji-panel" style="margin-top:36px;">
          <h2 class="serif" style="margin:0 0 10px;font-size:1.15rem;color:var(--crimson);">⭐ マイカウントダウンを追加（誕生日・旅行・試験など）</h2>
          <form id="custom-cd-form" class="form-inline-row" style="justify-content:flex-start;margin-bottom:0;">
            <input type="text" id="custom-cd-name" class="input-field" placeholder="例：自分の誕生日、沖縄旅行" required style="flex:1 1 220px;">
            <input type="date" id="custom-cd-date" class="input-field" required>
            <button type="submit" class="btn btn-sm">追加する</button>
          </form>
        </div>
      </div>
    </section>

    ${faqSection(
      "イベントカウントダウンの見方と楽しみ方",
      [
        "クリスマスイブ・クリスマス・年越し（お正月）・バレンタイン・ホワイトデー・新年度（お花見）・ゴールデンウィーク・七夕・お盆・ハロウィンの10大イベントを、開催が近い順に自動で並べ替えて表示しています。",
        "下のカードをクリックすると上部の大きなタイマーが即座に切り替わります。プレゼントの準備や旅行計画、年末のカウントダウン配信などにもご活用ください。"
      ],
      cdFaqs
    )}`
  })
});

// 5b. Dedicated Christmas Countdown SEO Page
const xmasCrumbs = [{ name: "トップ", url: "/" }, { name: "カウントダウン", url: "/countdown/" }, { name: "クリスマス", url: "/countdown/christmas/" }];
const xmasFaqs = [
  ["クリスマスは何月何日ですか？", "毎年12月25日です。前夜の12月24日がクリスマスイブにあたります。"],
  ["このカウントダウンはどの時刻を基準にしていますか？", "お使いの端末のローカル時刻をもとに、次の12月25日 午前0時00分までの残り日数・時間・分・秒をリアルタイム表示しています。"]
];
pages.push({
  file: "countdown/christmas/index.html",
  url: "/countdown/christmas/",
  priority: "0.85",
  html: layout({
    pathUrl: "/countdown/christmas/",
    title: "クリスマス カウントダウン｜クリスマスまであと何日・何時間・何秒？リアルタイム表示｜よりみち堂",
    desc: "クリスマス（12月25日）まであと何日・何時間・何分・何秒かをリアルタイムで秒読み表示！プレゼント準備やパーティー計画、恋みくじ・ルーレットもあわせて楽しめます。",
    keywords: "クリスマス カウントダウン,クリスマス あと何日,12月25日 カウントダウン,クリスマスイブ あと何日",
    active: "countdown",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": "クリスマス 2026",
        "startDate": "2026-12-25T00:00:00+09:00",
        "endDate": "2026-12-25T23:59:59+09:00",
        "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
        "location": { "@type": "VirtualLocation", "url": SITE + "/countdown/christmas/" }
      },
      breadcrumbLd(xmasCrumbs),
      faqLd(xmasFaqs)
    ],
    scripts: ["/assets/countdown.js"],
    body: `
    <section class="sub-hero">
      <div class="sub-hero-kicker">CHRISTMAS COUNTDOWN</div>
      <h1>🎅 クリスマス カウントダウン</h1>
      <p>12月25日のクリスマス当日まで、あと何日・何時間・何分・何秒かをリアルタイムでお届けします。</p>
    </section>
    ${breadcrumbHtml(xmasCrumbs)}
    <section class="band-white" style="padding-top:16px;">
      <div class="wrap-narrow">
        <div class="cd-spotlight" id="cd-spotlight-box">
          <span class="cd-badge" style="background:#b3001b;">CHRISTMAS LIVE</span>
          <h2 class="cd-event-title" id="cd-title">🎅 クリスマスまで</h2>
          <p class="cd-event-date" id="cd-date"></p>
          <div class="cd-board" id="main-cd-board" data-fixed-event="christmas" aria-live="polite">
            <div class="cd-unit"><span class="cd-num" id="cd-d">--</span><span class="cd-label">日</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-h">--</span><span class="cd-label">時間</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-m">--</span><span class="cd-label">分</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-s">--</span><span class="cd-label">秒</span></div>
          </div>
          <p id="cd-desc" style="margin:0 auto 20px;color:var(--muted);"></p>
          <div class="hero-actions">
            <button type="button" id="share-cd-btn" class="btn btn-sm btn-dark">残り日数をXでシェア</button>
            <a class="btn btn-sm btn-outline" href="/countdown/new-year/">🎍 年越しカウントダウンへ</a>
            <a class="btn btn-sm btn-outline" href="/countdown/">全イベント一覧</a>
          </div>
        </div>
      </div>
    </section>
    ${faqSection("クリスマスをもっと楽しむヒント", ["クリスマスまでのカウントダウンを見ながら、プレゼント交換の順番を<a href='/roulette/'>ルーレット</a>で決めたり、<a href='/omikuji/'>恋みくじ</a>で冬の恋愛運を占ったりするのもおすすめです。"], xmasFaqs)}`
  })
});

// 5c. Dedicated New Year Countdown SEO Page
const nyCrumbs = [{ name: "トップ", url: "/" }, { name: "カウントダウン", url: "/countdown/" }, { name: "年越し・お正月", url: "/countdown/new-year/" }];
const nyFaqs = [
  ["年越しカウントダウンは何時を目標にしていますか？", "次の1月1日 午前0時00分（元旦）までの残り日数・時間・分・秒をリアルタイムでカウントダウンしています。"],
  ["年越し後に初詣代わりのおみくじも引けますか？", "はい。よりみち堂のおみくじページでは、年明けの運試しにぴったりな総合おみくじ・恋みくじ・金運みくじをいつでも無料で引けます。"]
];
pages.push({
  file: "countdown/new-year/index.html",
  url: "/countdown/new-year/",
  priority: "0.85",
  html: layout({
    pathUrl: "/countdown/new-year/",
    title: "年越し・お正月 カウントダウン｜新年まであと何日・何秒？リアルタイム時計｜よりみち堂",
    desc: "大晦日の年越し・お正月（元旦 0:00）まであと何日・何時間・何分・何秒かをリアルタイム秒読み！年明けの瞬間を待つカウントダウンタイマーとして無料で使えます。",
    keywords: "年越し カウントダウン,大晦日 カウントダウン,お正月 あと何日,新年 カウントダウン,2027 カウントダウン",
    active: "countdown",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "Event",
        "name": "年越し・お正月 2027",
        "startDate": "2027-01-01T00:00:00+09:00",
        "endDate": "2027-01-01T23:59:59+09:00",
        "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
        "location": { "@type": "VirtualLocation", "url": SITE + "/countdown/new-year/" }
      },
      breadcrumbLd(nyCrumbs),
      faqLd(nyFaqs)
    ],
    scripts: ["/assets/countdown.js"],
    body: `
    <section class="sub-hero">
      <div class="sub-hero-kicker">NEW YEAR COUNTDOWN</div>
      <h1>🎍 年越し・お正月 カウントダウン</h1>
      <p>新しい年のはじまり（元旦 0:00）まであと何日・何秒？リアルタイムで年越しをカウントダウンします。</p>
    </section>
    ${breadcrumbHtml(nyCrumbs)}
    <section class="band-white" style="padding-top:16px;">
      <div class="wrap-narrow">
        <div class="cd-spotlight" id="cd-spotlight-box">
          <span class="cd-badge">NEW YEAR LIVE</span>
          <h2 class="cd-event-title" id="cd-title">🎍 年越し・お正月まで</h2>
          <p class="cd-event-date" id="cd-date"></p>
          <div class="cd-board" id="main-cd-board" data-fixed-event="new-year" aria-live="polite">
            <div class="cd-unit"><span class="cd-num" id="cd-d">--</span><span class="cd-label">日</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-h">--</span><span class="cd-label">時間</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-m">--</span><span class="cd-label">分</span></div>
            <div class="cd-unit"><span class="cd-num" id="cd-s">--</span><span class="cd-label">秒</span></div>
          </div>
          <p id="cd-desc" style="margin:0 auto 20px;color:var(--muted);"></p>
          <div class="hero-actions">
            <button type="button" id="share-cd-btn" class="btn btn-sm btn-dark">残り日数をXでシェア</button>
            <a class="btn btn-sm" href="/omikuji/">⛩️ 新年のおみくじを引く</a>
            <a class="btn btn-sm btn-outline" href="/countdown/">全イベント一覧</a>
          </div>
        </div>
      </div>
    </section>
    ${faqSection("年越しカウントダウンの楽しみ方", ["大晦日の夜にこのページを開いておけば、スマホやPCの画面で年明けの瞬間をリアルタイムに迎えられます。年が明けたらぜひ<a href='/omikuji/'>おみくじ</a>で新年の運勢を占ってみてください。"], nyFaqs)}`
  })
});

// 6. Omoshiro (Funny Image Gallery + Meme Maker) Page
const omoshiroFaqs = [
  ["掲載されているおもしろ画像はオリジナルですか？", "はい。よりみち堂のために制作したオリジナルイラストと日常あるあるネタカードを収録しています。"],
  ["オリジナルの一言ネタ画像を作ることはできますか？", "はい。ページ下部の「オリジナル一言ネタ画像メーカー」で、好きなテーマカラーとボケ文言を入力すると、その場でPNG画像を生成・保存できます。"]
];
const omoshiroCrumbs = [{ name: "トップ", url: "/" }, { name: "おもしろ画像集", url: "/omoshiro/" }];

pages.push({
  file: "omoshiro/index.html",
  url: "/omoshiro/",
  priority: "0.9",
  html: layout({
    pathUrl: "/omoshiro/",
    title: "おもしろ画像集＆一言ネタ画像メーカー｜ゆる動物・日常あるある・和風シュール｜よりみち堂",
    desc: "ちょっとした暇つぶしにクスッと笑えるオリジナルおもしろ画像集！猫の会議・こたつ柴犬・悟りカエル・あるある名言に加え、好きな言葉でネタ画像を作れる無料ジェネレーターも使えます。",
    keywords: "おもしろ画像,おもしろ画像 暇つぶし,シュール 画像,日常 あるある,動物 おもしろ,ネタ画像 メーカー",
    active: "omoshiro",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": "よりみち堂 おもしろ画像集",
        "url": SITE + "/omoshiro/",
        "description": "動物ゆるネタ・日常あるある・和風シュールのオリジナルおもしろ画像ギャラリー"
      },
      breadcrumbLd(omoshiroCrumbs),
      faqLd(omoshiroFaqs)
    ],
    scripts: ["/assets/omoshiro.js"],
    body: `
    <section class="sub-hero">
      <div class="sub-hero-kicker">FUNNY GALLERY &amp; MAKER</div>
      <h1>おもしろ画像集</h1>
      <p>疲れたときにクスッと笑える、ゆる動物・日常あるある・和風シュールのオリジナルネタ画像ギャラリー。</p>
    </section>
    ${breadcrumbHtml(omoshiroCrumbs)}

    <section class="band-white" style="padding-top:16px;">
      <div class="wrap">
        <div class="mode-tabs" aria-label="カテゴリ絞り込み">
          <button type="button" class="mode-tab active" data-cat-filter="すべて">すべて</button>
          <button type="button" class="mode-tab" data-cat-filter="動物・ゆるネタ">🐾 動物・ゆるネタ</button>
          <button type="button" class="mode-tab" data-cat-filter="日常あるある">🏠 日常あるある</button>
          <button type="button" class="mode-tab" data-cat-filter="和風シュール">🎎 和風シュール</button>
          <button type="button" class="mode-tab" data-cat-filter="名言パロディ">💬 名言パロディ</button>
        </div>

        <div class="gallery-grid" id="meme-gallery-grid"></div>

        <section id="maker" style="margin-top:52px;">
          <div class="omikuji-panel">
            <div class="sec-head" style="margin-bottom:22px;">
              <span class="kicker">ORIGINAL GENERATOR</span>
              <h2>オリジナル一言ネタ画像メーカー</h2>
              <p>思いついたボケや名言を入力して、和モダン風のネタ画像をその場で作れます。</p>
            </div>
            <div class="roulette-layout">
              <div>
                <canvas id="maker-canvas" width="800" height="600" style="width:100%;border-radius:10px;border:1px solid #eadede;"></canvas>
              </div>
              <div style="display:flex;flex-direction:column;gap:14px;">
                <div>
                  <label for="maker-top" style="display:block;font-weight:700;font-size:0.88rem;margin-bottom:4px;">上の見出しタグ</label>
                  <input id="maker-top" class="input-field" style="width:100%;" value="今日の名言（？）" maxlength="20">
                </div>
                <div>
                  <label for="maker-main" style="display:block;font-weight:700;font-size:0.88rem;margin-bottom:4px;">メインのボケ・一言（改行OK・4行まで）</label>
                  <textarea id="maker-main" style="width:100%;min-height:110px;padding:10px;border:1.5px solid #d8cccc;border-radius:8px;font:inherit;">明日から
本気出す
（昨日も言った）</textarea>
                </div>
                <div>
                  <label for="maker-theme" style="display:block;font-weight:700;font-size:0.88rem;margin-bottom:4px;">配色テーマ</label>
                  <select id="maker-theme" class="input-field" style="width:100%;">
                    <option value="shrine">紅白おみくじ風</option>
                    <option value="crimson">深紅インパクト</option>
                    <option value="ink">墨黒×ゴールド</option>
                    <option value="sakura">桜ピンク</option>
                  </select>
                </div>
                <button type="button" id="maker-dl-btn" class="btn">このネタ画像をPNG保存</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </section>

    <div class="modal-backdrop" id="meme-modal" hidden role="dialog" aria-modal="true" aria-label="画像拡大表示">
      <div class="modal-box">
        <img id="modal-img" src="" alt="" style="width:100%;max-height:68vh;object-fit:contain;background:#f8f4f4;">
        <div style="padding:18px 20px;display:flex;flex-direction:column;gap:8px;">
          <p id="modal-caption" class="serif" style="margin:0;font-size:1.05rem;font-weight:800;"></p>
          <p id="modal-sub" style="margin:0;font-size:0.86rem;color:#666;"></p>
          <div style="text-align:right;margin-top:6px;">
            <button type="button" id="modal-close" class="btn btn-sm btn-outline">閉じる</button>
          </div>
        </div>
      </div>
    </div>

    ${faqSection(
      "おもしろ画像集の楽しみ方",
      [
        "通勤・通学の合間やちょっとした休憩時間にクスッと笑えるよう、ゆるい動物の表情や日常の「あるある」を和モダンなトーンでまとめました。",
        "気に入った作品には「😂 ウケた」ボタンを押して反応できます。さらに自分だけのネタ画像を作りたいときは、一言ネタ画像メーカーでPNG画像を無料作成できます。"
      ],
      omoshiroFaqs
    )}`
  })
});

// 7. About / Privacy Page
const aboutCrumbs = [{ name: "トップ", url: "/" }, { name: "このサイトについて", url: "/about/" }];
pages.push({
  file: "about/index.html",
  url: "/about/",
  priority: "0.4",
  html: layout({
    pathUrl: "/about/",
    title: "このサイトについて・プライバシーポリシー｜よりみち堂",
    desc: "よりみち堂の運営方針、プライバシー保護、免責事項についてご案内します。",
    keywords: "よりみち堂,プライバシーポリシー,免責事項",
    active: "about",
    schemas: [breadcrumbLd(aboutCrumbs)],
    body: `
    <section class="sub-hero">
      <div class="sub-hero-kicker">ABOUT &amp; PRIVACY</div>
      <h1>このサイトについて</h1>
      <p>よりみち堂の運営方針とプライバシーへの取り組みをご案内します。</p>
    </section>
    ${breadcrumbHtml(aboutCrumbs)}
    <section class="seo-guide" style="border-top:none;padding-top:16px;">
      <div class="wrap-narrow">
        <h2>運営コンセプト</h2>
        <p>「よりみち堂」は、おみくじ・性格診断・ルーレット・イベントカウントダウン・おもしろ画像集を無料・登録不要で楽しめる独立したエンターテインメントサイトです。</p>
        <h2>プライバシーポリシー</h2>
        <p>当サイトの各種コンテンツ（おみくじのニックネーム・履歴、性格診断の回答、ルーレットの項目、マイカウントダウンの日付、おもしろ画像のいいね状態）は、すべてご利用者のブラウザー内のみで処理・保存されます。個人を特定する情報を当サイトのサーバーへ収集・保存することはありません。</p>
        <h2>免責事項</h2>
        <p>当サイトのおみくじ・性格診断・ルーレットの結果はエンターテインメントを目的としたものです。結果に基づく行動や判断について当サイトは責任を負いかねますので、日々の楽しみとしてご利用ください。</p>
      </div>
    </section>`
  })
});

// Write all pages
for (const p of pages) {
  const fullPath = path.join(ROOT, p.file);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, p.html, "utf8");
}

// Generate sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url>
    <loc>${SITE}${p.url}</loc>
    <lastmod>${TODAY}</lastmod>
    <priority>${p.priority}</priority>
  </url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemapXml, "utf8");

// Generate robots.txt
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, "robots.txt"), robotsTxt, "utf8");

console.log(`Built Yorimichi-do (${pages.length} pages, sitemap.xml, robots.txt) for ${SITE}`);
