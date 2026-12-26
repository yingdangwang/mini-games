// ゲーム共通の「遊び方」パネル
//
// 使い方(ゲーム側に書くのはこの2つだけ):
//   1. 文章を HTML に直接書く。ボタンを置きたい親要素(#game など)の中に入れる
//        <section class="howto" hidden><h2>遊び方</h2><p>...</p></section>
//   2. </body> の直前で読み込む
//        <script src="/common/js/howto.js" defer></script>
//
// 任意の調整:
//   - ボタンの位置: section に data-pos="top-left"(既定)/ top-right / bottom-left / bottom-right
//   - 既存のメニューに入れる: section に data-pos="none" を書き(浮かせるボタンを作らない)、
//     メニューの中の好きな要素に data-howto-open を付ける(JS で後から作った要素でもよい)
//   - 浮かせるボタンは三本線(ハンバーガー)の丸いアイコン(44×44px)。画面を占めすぎないよう文字は出さない。
//     プレイ中も隠さない(結果ダイアログが画面を覆うので、結果のあいだは押せない。閉じれば押せる)
//   - 色: ゲームの :root に --howto-bg / --howto-fg を書く
//
// 文章は JS で作らず HTML に残す(クローラーが JS を実行しなくても読めるようにするため)。
//
// パネルの下には「ほかのゲーム」を並べる(このスクリプトが作る。ゲーム側には何も書かない)。
//   - パネル(ゲームの色)と帯(サイトの色)は別のカード。2つを合わせた高さを画面に収め、帯は開いた瞬間から見える。
//     文章が収まらない分はパネルの中で送る
//   - 閉じるのは、パネルの右上の ×(下にボタンを置くと、その分だけ文章が見えなくなるため)と、枠の外
//   - 文章の最後の「ゲーム一覧」のリンクは、帯が出ているあいだは帯の見出しの右に出す(HTML のリンクは残したまま隠す)
(() => {
  'use strict';

  const NEXT_COUNT = 10;   // 「ほかのゲーム」に並べる本数(結果ダイアログの「次に遊ぶ」と同じ)

  // ---------- 遊んだゲーム ----------
  // トップページの「次はこちら」に、まだ遊んでいないゲームを出すため、開いたゲームのフォルダ名を新しい順に残す。
  // この端末のブラウザの中だけで使い、どこにも送らない。ほかのゲームの中に埋め込まれたときは残さない
  try {
    const m = window.top === window && location.pathname.match(/^\/games\/([^/]+)\//);
    if (m) {
      const KEY = 'site.played', dir = decodeURIComponent(m[1]);
      let list = [];
      try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
      list = [dir, ...(Array.isArray(list) ? list : []).filter(d => d !== dir)].slice(0, 500);
      localStorage.setItem(KEY, JSON.stringify(list));
    }
  } catch (e) {}   // 保存を使えない設定のときは何もしない

  // ---------- 画面の大きさ(アプリ内ブラウザ) ----------
  // iPhone のアプリ内ブラウザ(X など)で画面が崩れるのを、ゲームに手を入れずにここで防ぐ。
  //  1. 上の帯がページに重なるブラウザでは、viewport-fit=cover のページは帯の下にもぐる。
  //     上のボタンだけが env(safe-area-inset-top) の分だけ下がり、もぐった絵と重なる。
  //     上のセーフエリアが 0 でないときは viewport-fit=cover を外し、ページを帯の下から始めてもらう(セーフエリアは 0 になる)。
  //     Safari は上のセーフエリアが 0、ホーム画面に置いたとき(standalone)は外さないので、どちらも今までどおり
  //  2. 画面の高さが変わったとき、resize が届いた時点では 100dvh がまだ前の値で、少し後に変わる(そのあと resize は来ない)。
  //     resize で測り直すゲームが前の大きさのまま描き、絵が引き伸ばされる。100dvh が変わったら resize を送り直す
  if (window.ResizeObserver) {
    const probe = css => {   // 測るためだけの、見えない要素
      const el = document.createElement('size-probe');
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;' + css;
      document.body.appendChild(el);
      return el;
    };
    const dvh = probe('height:100dvh'), safe = probe('height:env(safe-area-inset-top,0px)');
    const meta = document.querySelector('meta[name="viewport"]');
    const COVER = /\s*,?\s*viewport-fit\s*=\s*cover/i;
    // navigator.standalone があるのは iPhone・iPad だけ。Android のアプリ内ブラウザは、cover を外すと自分では避けてくれないので触らない
    const iosBrowser = window.top === window && 'standalone' in navigator && !navigator.standalone;
    let seenH = dvh.offsetHeight, seenSafe = safe.offsetHeight;   // 最後の resize の時点で、ゲームに見えていた値
    addEventListener('resize', () => { seenH = dvh.offsetHeight; seenSafe = safe.offsetHeight; }, true);
    const uncover = () => {
      if (safe.offsetHeight > 0 && iosBrowser && meta && COVER.test(meta.content)) meta.content = meta.content.replace(COVER, '');
    };
    uncover();   // 前の配置が見える時間を短くするため、読み込んだ時点ですぐに見る
    // resize は、ここ(ResizeObserver の中)からすぐには送らない。ここは、このフレームの描画(requestAnimationFrame)が済んだあとなので、
    // ゲームが resize で canvas を作り直すと、空の canvas が1フレーム映る。タイマーで、次のフレームの描画の前に送る
    let timer = 0;
    const ro = new ResizeObserver(() => {
      uncover();
      if ((dvh.offsetHeight !== seenH || safe.offsetHeight !== seenSafe) && !timer) {
        timer = setTimeout(() => { timer = 0; window.dispatchEvent(new Event('resize')); }, 0);
      }
    });
    ro.observe(dvh);
    ro.observe(safe);
  }

  const section = document.querySelector('section.howto');
  if (!section) return;

  // ---------- 見た目 ----------
  const style = document.createElement('style');
  style.textContent = `
    .howto-open{
      position:absolute;z-index:1000;display:flex;align-items:center;justify-content:center;
      width:44px;min-width:0;height:44px;min-height:0;padding:0;margin:0;border:0;border-radius:50%;
      font:bold 13px/1 "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",system-ui,sans-serif;
      background:var(--howto-bg,#181818);color:var(--howto-fg,#eee);box-shadow:0 2px 8px rgba(0,0,0,.15);
      cursor:pointer;touch-action:manipulation;
    }
    .howto-open svg{display:block;width:20px;height:20px}
    .howto-open[data-pos="top-left"]{top:calc(env(safe-area-inset-top,0px) + 10px);left:calc(env(safe-area-inset-left,0px) + 10px)}
    .howto-open[data-pos="top-right"]{top:calc(env(safe-area-inset-top,0px) + 10px);right:calc(env(safe-area-inset-right,0px) + 10px)}
    .howto-open[data-pos="bottom-left"]{bottom:calc(env(safe-area-inset-bottom,0px) + 10px);left:calc(env(safe-area-inset-left,0px) + 10px)}
    .howto-open[data-pos="bottom-right"]{bottom:calc(env(safe-area-inset-bottom,0px) + 10px);right:calc(env(safe-area-inset-right,0px) + 10px)}
    /* <dialog> は透明な入れ物。中に「遊び方のパネル」(ゲームの色)と「ほかのゲーム」(サイトの色)を縦に並べる。
       2つを合わせた高さを画面に収め(画面の高さ - 48px)、収まらない分はパネルの文章を送る。
       margin:auto は、ゲームの CSS が * で margin を 0 にしていても、画面の中央に出すため */
    .howto-dialog{
      box-sizing:border-box;width:min(calc(100vw - 32px),420px);max-height:calc(100dvh - 48px);margin:auto;padding:0;border:0;
      overflow:visible;background:transparent;color:var(--howto-fg,#eee);
      font:15px/1.7 "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",system-ui,sans-serif;
    }
    .howto-dialog[open]{display:flex;flex-direction:column;gap:12px}
    .howto-dialog::backdrop{background:rgba(0,0,0,.5)}
    .howto-panel{
      position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden;border-radius:16px;
      background:var(--howto-bg,#181818);color:var(--howto-fg,#eee);box-shadow:0 12px 32px rgba(0,0,0,.25);
    }
    .howto-dialog .howto{
      flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:24px 24px 20px;
      -webkit-user-select:text;user-select:text;
    }
    /* 開いたときのフォーカスは文章の枠に置く(下の「開閉」)。押すものではないので、枠線は出さない */
    .howto-dialog .howto:focus{outline:0}
    .howto-dialog h2{margin:20px 0 4px;font-size:16px;line-height:1.4}
    .howto-dialog h2:first-child{margin-top:0}
    .howto-dialog p{margin:0}
    .howto-dialog .howto-home{margin-top:12px}
    .howto-dialog .howto-home a{display:inline-block;padding:10px 0;color:inherit;font-weight:bold;text-decoration:underline}
    /* 閉じる: パネルの右上の ×。押せる範囲は 44px、見える丸は 32px。文章が下を通っても読めるよう、丸はパネルの色で塗る */
    .howto-dialog .howto-close{
      position:absolute;z-index:1;top:4px;right:4px;display:flex;align-items:center;justify-content:center;
      width:44px;min-width:0;height:44px;min-height:0;margin:0;padding:0;border:0;border-radius:0;
      background:transparent;box-shadow:none;color:inherit;outline:0;transform:none;cursor:pointer;touch-action:manipulation;
    }
    .howto-dialog .howto-close:hover,.howto-dialog .howto-close:active{background:transparent;box-shadow:none;transform:none}
    .howto-close span{
      position:relative;display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;
      background:var(--howto-bg,#181818);
    }
    .howto-close span::after{content:"";position:absolute;inset:0;border-radius:50%;border:1像素 solid currentColor;opacity:.4}
    .howto-close svg{display:block;width:14px;height:14px}
    /* キーボードで選んだときは、丸に沿った線だけを出す(ボタンの四角い枠線は上で消してある) */
    .howto-close:focus-visible span{outline:2px solid currentColor;outline-offset:2px}

    /* ほかのゲーム: サイトの色と丸ゴシック(ゲームの世界とは分ける。結果ダイアログの「次に遊ぶ」と同じ)。
       サムネイルは幅 96px、縦は 3:4 に切る(9:16 のままだと、その分だけ文章が見えなくなるため)。横に送れる。
       ゲームの CSS(section・h2・ul などへの指定)が効かないよう、要素は div で組む */
    .howto-next{
      flex:none;box-sizing:border-box;margin:0;padding:14px 0 16px;border-radius:16px;overflow:hidden;
      background:#FFFFFF;color:#1A1A2E;text-align:left;box-shadow:0 12px 32px rgba(0,0,0,.25);
      font:500 13px/1.4 "Hiragino Maru Gothic ProN","M PLUS Rounded 1c",system-ui,sans-serif;
      -webkit-user-select:none;user-select:none;
    }
    .howto-next[hidden]{display:none}
    .howto-next,.howto-next *{touch-action:pan-x pan-y}
    .howto-next .hn-head{display:flex;align-items:flex-start;justify-content:space-between;height:20px;margin:0;padding:0 4px 0 16px}
    .howto-next .hn-title{margin:0;padding:0;font-size:14px;font-weight:800;line-height:20px}
    /* 「ゲーム一覧」: 押せる範囲は、帯の上の端からサムネイルの上までの 44px */
    .howto-next .hn-all{
      display:flex;align-items:center;gap:5px;height:44px;margin:-14px 0 0;padding:0 12px;
      color:inherit;font-size:13px;font-weight:700;line-height:20px;text-decoration:none;-webkit-touch-callout:none;
    }
    .howto-next .hn-all::after{content:"";width:6px;height:6px;border-top:2px solid;border-right:2px solid;transform:rotate(45deg)}
    .howto-next .hn-list{
      display:flex;gap:8px;min-height:128px;margin:0;padding:10px 16px 0;
      overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;
    }
    .howto-next .hn-list::-webkit-scrollbar{display:none}
    .howto-next .hn-item{flex:0 0 96px;margin:0;padding:0}
    .howto-next .hn-item a{
      position:relative;display:block;aspect-ratio:3/4;overflow:hidden;margin:0;padding:0;border-radius:10px;
      background:#EDEDF2;color:#FFFFFF;text-decoration:none;-webkit-touch-callout:none;
    }
    .howto-next .hn-item img{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none;margin:0;object-fit:cover}
    .howto-next .nm{
      position:absolute;inset:auto 0 0;padding:22px 5px 7px 6px;
      background:linear-gradient(to top,rgba(16,16,28,.84) 0%,rgba(16,16,28,.74) 62%,rgba(16,16,28,0) 100%);
    }
    .howto-next .nm span{
      display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;
      font-size:11像素;font-weight:700;line-height:1.3;word-break:keep-all;overflow-wrap:anywhere;
    }
    /* 黒い絵が暗い帯に溶けないように、細い縁を重ねる(トップページと同じ) */
    .howto-next .hn-item a::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1像素 rgba(128,128,145,.3);pointer-events:none}
    .howto-next a:focus-visible{outline:3px solid #2F5BFF;outline-offset:-3px}
    @media (prefers-color-scheme:dark){
      .howto-next{background:#1B1D24;color:#ECEDF2}
      .howto-next .hn-item a{background:#282B34}
    }
    /* 帯が出ているあいだは、文章の最後の「ゲーム一覧」を隠す(同じリンクを帯の見出しの右に出している) */
    .howto-dialog.has-next .howto-home{display:none}
    /* 背の低い画面(横向きのスマホなど)では、帯を出すと文章がほとんど見えなくなるので、帯を出さない。リンクは文章の最後に戻す */
    @media (max-height:447px){
      .howto-dialog .howto-next{display:none}
      .howto-dialog.has-next .howto-home{display:block}
    }
  `;
  document.head.appendChild(style);

  // ---------- 部品 ----------
  // 既存のメニューに入れるゲーム(data-pos="none")では浮かせるボタンを作らない
  let openBtn = null;
  if (section.dataset.pos !== 'none') {
    openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'howto-open';
    openBtn.dataset.howtoOpen = '';
    openBtn.dataset.pos = section.dataset.pos || 'top-left';
    openBtn.setAttribute('aria-label', '玩法');
    openBtn.title = '玩法';
    // 三本線のアイコン(文字は出さず、読み上げは aria-label)
    openBtn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';
  }

  // <dialog> の showModal は最前面に出て背景も操作不能にするので、ゲームごとの z-index に左右されない
  const dialog = document.createElement('dialog');
  dialog.className = 'howto-dialog';
  dialog.setAttribute('aria-label', '玩法');

  const panel = document.createElement('div');
  panel.className = 'howto-panel';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'howto-close';
  closeBtn.setAttribute('aria-label', '关闭');
  closeBtn.title = '关闭';
  closeBtn.innerHTML = '<span><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></span>';

  // ほかのゲーム(中身は、初めてパネルを開いたときに並べる)
  const next = document.createElement('div');
  next.className = 'howto-next';
  next.setAttribute('role', 'region');
  next.setAttribute('aria-label', '其他游戏');
  next.hidden = true;
  next.innerHTML = '<div class="hn-head"><div class="hn-title" role="heading" aria-level="2">其他游戏</div></div><div class="hn-list" role="list"></div>';

  if (openBtn) section.parentNode.insertBefore(openBtn, section);
  section.hidden = false;
  panel.append(section, closeBtn);
  dialog.append(panel, next);
  document.body.appendChild(dialog);
  // <dialog> は開くと、中の最初のリンクかボタンにフォーカスを移して、それが見える所まで送る。
  // 任せると、文章の最後の「ゲーム一覧」が選ばれて一番下から始まったり、× に枠線が出たりするので、
  // 行き先を文章の枠にしておく(Tab では止まらない。キーボードの矢印では文章を送れる)
  section.tabIndex = -1;
  section.setAttribute('autofocus', '');

  // ---------- 計測 ----------
  // gtag は本番にだけ入る。ページを移る前に送り切れるように beacon で送る
  const here = (() => {
    try { return decodeURIComponent((location.pathname.match(/^\/games\/([^/]+)/) || [])[1] || ''); } catch (e) { return ''; }
  })();
  function track(name, params){
    try {
      if (typeof window.gtag === 'function') (function(){})('event', name, Object.assign({ from_game:here, transport_type:'beacon' }, params));
    } catch (e) {}
  }

  // ---------- ほかのゲーム ----------
  // 作りは結果ダイアログの「次に遊ぶ」と同じ。一覧はトップページと同じ /games/games.json(公開しているゲームだけが載る)。
  // 並びは、まだ遊んでいないものを人気の順(人気に無いものは一覧の順 = 新しい順)。足りない分は遊んだものからランダム。
  // 一覧を読むのは初めてパネルを開いたとき(開かない人のほうが多いので、先には読まない)。並びはそのとき1回だけ決める
  const PLAYED_KEY = 'site.played';   // 上の「遊んだゲーム」と同じ
  function readPlayed(){
    try {
      const v = JSON.parse(localStorage.getItem(PLAYED_KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }   // 保存を使えない設定のとき
  }
  function markPlayed(dir){
    try {
      const v = readPlayed().filter(d => d !== dir);
      localStorage.setItem(PLAYED_KEY, JSON.stringify([dir].concat(v).slice(0, 500)));
    } catch (e) {}
  }
  function pickNext(list){
    const played = new Set(readPlayed());
    const pool = list.filter(g => g && g.dir && g.path && g.dir !== here);
    const fresh = pool.filter(g => !played.has(g.dir)).sort((a, b) => (a.rank || 1e9) - (b.rank || 1e9));
    const seen = pool.filter(g => played.has(g.dir));
    for (let i = seen.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [seen[i], seen[j]] = [seen[j], seen[i]];
    }
    return fresh.concat(seen).slice(0, NEXT_COUNT);
  }

  // サムネイルは最初は静止画だけを読み、画面に見えているものだけ動く絵に替える(トップページと同じ)。
  // 「動きを減らす」設定や、データを節約する設定のときは替えない
  const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const thumbWatch = 'IntersectionObserver' in window && !saveData ? new IntersectionObserver(entries => {
    for (const e of entries) {
      const img = e.target;
      img.moving = e.isIntersecting && !noMotion.matches;
      if (!img.moving) {
        if (img.getAttribute('src') !== img.dataset.still) img.src = img.dataset.still;
        continue;
      }
      const pre = new Image();   // 動く絵を読み終えてから替える(読んでいる間も静止画を見せておく)
      pre.onload = () => { if (img.moving) img.src = img.dataset.anim; };
      pre.src = img.dataset.anim;
    }
  }, { rootMargin:'0px 120px' }) : null;

  function buildNext(list){
    const box = next.querySelector('.hn-list');
    list.forEach((g, i) => {
      const item = document.createElement('div');
      item.className = 'hn-item';
      item.setAttribute('role', 'listitem');
      const a = document.createElement('a');
      a.href = '/' + g.path;
      const pic = g.still || g.anim;
      if (pic) {
        const img = document.createElement('img');
        img.alt = '';
        img.width = 96;
        img.height = 128;
        img.decoding = 'async';
        img.draggable = false;
        img.src = '/' + pic;
        img.dataset.still = img.getAttribute('src');
        if (g.still && g.anim) img.dataset.anim = '/' + g.anim;
        a.appendChild(img);
      }
      // 名前は下の端に重ねる。改行してよい位置は一覧の label(U+200B)と同じ
      const nm = document.createElement('span');
      nm.className = 'nm';
      const tx = document.createElement('span');
      String(g.label || g.title || g.dir).split('\u200b').forEach((part, k) => {
        if (k) tx.appendChild(document.createElement('wbr'));
        tx.appendChild(document.createTextNode(part));
      });
      nm.appendChild(tx);
      a.appendChild(nm);
      // 押したら、遊んだ記録を付けて、計測を送る(移るのはリンクのまま、同じタブで)
      a.addEventListener('click', () => {
        markPlayed(g.dir);
        track('howto_next_open', { content_type:'howto_next', content_id:g.dir, position:i + 1 });
      });
      item.appendChild(a);
      box.appendChild(item);
    });
    if (thumbWatch) for (const img of box.querySelectorAll('img[data-anim]')) thumbWatch.observe(img);

    // 文章の最後の「ゲーム一覧」と同じリンクを、見出しの右に出す(文章の最後のほうは CSS で隠す)
    const home = section.querySelector('.howto-home a');
    if (home) {
      const all = document.createElement('a');
      all.className = 'hn-all';
      all.href = home.getAttribute('href');
      all.textContent = home.textContent;
      next.querySelector('.hn-head').appendChild(all);
    }
  }

  // idle → loading(場所だけ取って待つ。届いたときにパネルの高さが変わらないように)→ ready(並べた)/ none(出せない)
  let nextState = 'idle';
  function applyNext(){
    next.hidden = !(nextState === 'ready' || nextState === 'loading');
    dialog.classList.toggle('has-next', nextState === 'ready');
  }
  function loadNext(){
    if (nextState !== 'idle') return;
    nextState = 'loading';
    applyNext();
    fetch('./games/games.json', { cache:'no-cache' })
      .then(r => r.ok ? r.json() : [])
      .then(list => pickNext(Array.isArray(list) ? list : []))
      .catch(() => [])
      .then(picks => {
        if (picks.length) { buildNext(picks); nextState = 'ready'; } else nextState = 'none';
        applyNext();
      });
  }

  // ---------- 開閉 ----------
  // メニューの要素は後から作られることがあるので document で受ける。
  // ゲーム側が click を止めていても届くようキャプチャで拾う
  document.addEventListener('click', e => {
    if (dialog.open || !e.target.closest?.('[data-howto-open]')) return;
    loadNext();
    dialog.showModal();
    section.scrollTop = 0;   // 開くたびに先頭から(前に送った位置は残さない)
    track('howto_open', {});
  }, true);
  closeBtn.addEventListener('click', () => dialog.close());
  // 閉じるとフォーカスが開いたボタンに戻り、PC のスペースや Enter がゲームに届かず再び開いてしまうので外す
  dialog.addEventListener('close', () => document.activeElement?.blur());
  // 枠の外(背景)を押しても閉じる。文字を選択するドラッグが枠の外で終わった場合は閉じない。
  // パネルと帯のすき間は <dialog> の中なので、押しても閉じない(帯を押しそこねて閉じてしまわないように)
  const onBackdrop = e => {
    if (e.target !== dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let downOnBackdrop = false;
  dialog.addEventListener('pointerdown', e => { downOnBackdrop = onBackdrop(e); });
  dialog.addEventListener('click', e => { if (downOnBackdrop && onBackdrop(e)) dialog.close(); });

  // パネルとボタンの操作がゲーム側に届くと、裏でゲームが進んだりリスタートしたりするので止める
  const STOP = [
    'pointerdown', 'pointermove', 'pointerup', 'pointercancel',
    'mousedown', 'mousemove', 'mouseup',
    'touchstart', 'touchmove', 'touchend', 'touchcancel',
    'click', 'wheel', 'contextmenu', 'selectstart', 'keydown', 'keyup',
  ];
  for (const el of [openBtn, dialog]) {
    if (!el) continue;
    for (const type of STOP) el.addEventListener(type, e => e.stopPropagation());
  }
})();
