// ゲーム共通の結果ダイアログ(見た目・広告の枠・最高記録・共有・「作品を見る」・キー操作をまとめて受け持つ)
//
// 使い方:
//   1. 結果の中身を <dialog> に決まった形で書く(ゲームの画面の中ならどこに置いてもよい)
//        <dialog id="result" class="result" data-best="high" data-best-key="towerClimb.best">
//          <p class="result-head">50枚 出し切った！</p>   (任意。成績の読み方を変えるときだけ)
//          <p class="result-value">12.34秒</p>             (成績。大きく出る)
//          <p class="result-note">…</p>                     (任意。成績の補足を短く。内訳・到達ステージなど)
//          <p class="result-best"></p>                      (最高記録。中身は record() が入れる)
//          <canvas class="result-image" width="600" height="400" aria-label="…"></canvas>
//                                                           (任意。独自の中身は絵にして、この canvas に描く。img でもよい)
//          <div class="result-btns">
//            <button id="share" type="button">共有</button>   (押したときの流れは共通。中身は shareContent で渡す)
//            <button id="retry" type="button" data-primary>もう一回</button>   (ボタンの種類と名前はゲームが決める)
//          </div>
//        </dialog>
//   2. 結果を出すときは $('result').showModal()、閉じるときは $('result').close()
//      最高記録: 結果を出すときに $('result').record?.(成績の数値, 表示の書式) を呼ぶ。
//        保存・新記録の判定・「最高記録 ○○」/「新記録！」の表示と演出をこちらでやる。戻り値は { isNew, best }
//        data-best="high"(大きいほど良い)か "low"(小さいほど良い。タイムなど)、data-best-key に localStorage のキー
//      共有: 共有ボタンを押したときの中身を返す関数を、ゲームの初期化で渡しておく
//        $('result').shareContent = () => ({ text: 共有文面, canvas: 結果画像の canvas(無くてもよい) });
//      開いてから行う処理は、開いたときに送る resultopen イベントで行う(data-work は showModal() の直後にはまだ開いていない)
//        const whenOpen = fn => $('result').open ? fn() : $('result').addEventListener('resultopen', fn, { once:true });
//   3. </body> の直前で読み込む(howto.js の直後)
//        <script src="/common/js/result.js" defer></script>
//
// 任意の指定(<dialog> の属性):
//   data-work   作ったもの(塔・絵・料理など)を見せる結果。「作品を見る」と「結果に戻る」が付き、
//               showModal() のあと作品を WORK_HOLD だけ見せてから開く(完成の演出は showModal() の前に終えておく)
//   data-no-ad  途中のステージクリアなど、広告を出さない回。showModal() の前に付け外しする(「次に遊ぶ」も出さない)
// 色はゲームの :root に書く: --result-bg(パネル)/ --result-fg(文字)/ --result-accent(主ボタン・新記録)/ --result-accent-fg
//
// このスクリプトがやること:
//   - 見た目(全ゲーム共通。幅 344px・不透明・角丸。色だけ上の変数で変わる)
//   - <dialog> を画面いっぱいの透明な入れ物にし、ゲームが書いた中身は起動時に「結果のパネル」(.result-panel)へ移す。
//     パネルは画面の真ん中(シートを出すときは、シートの上の空きの真ん中)。中身が画面に収まらないときは入れ物ごと縦に送れる。
//     ゲームの HTML は今のままでよい
//   - 「次に遊ぶ」: ほかのゲームを NEXT_COUNT 本、横に並べたシート(.result-next)を画面の下に出す。
//     最初は上の端(PEEK)だけのぞかせ、タップか上へのスワイプで下からせり上がって開く。下へのスワイプか見出しのタップ、
//     シートの外のタップで閉じる(のぞく状態に戻る)。閉じているあいだにサムネイルを押しても、移らずに開くだけ。
//     並びは、まだ遊んでいないものを人気の順(人気に無いものは新しい順)、足りない分は遊んだものからランダム。
//     色はサイトの色(端末のライト/ダーク)で、パネル(ゲームの色)とは分ける。押すと同じタブでそのゲームへ移る。
//     途中のステージクリア(data-no-ad)では出さない
//   - 広告の枠をパネルの先頭に入れ、common/js/result-ad.js を読み込む(大きさ・読み込み・計測はそちらが受け持つ)
//   - 枠の下端から最初のボタンまで GAP px あける(足りなければ、出すたびに測って枠の下に足す)
//   - 最高記録の保存・判定・表示(言い回しは全ゲームで「最高記録 ○○」と「新記録！」にそろえる)
//   - 共有: 共有シート(画像つき → 文面だけ)→ 出せなかったら文面をコピーし、共有される内容の画面を出す(3段階)
//   - 独自の中身の絵(.result-image)を、ダイアログに収まる大きさで出す
//   - <dialog> の showModal で最前面に出す。隅のボタンやゲーム画面の拡大縮小の影響を受けず、外は押せない
//   - 結果はボタンだけで進む: Esc で閉じない。PC のスペース / Enter は主ボタン(data-primary)を押したことにする。
//     結果を出している間は、キー操作をゲームに渡さない
//   - data-work のとき「作品を見る」で結果ごと隠し、「結果に戻る」で戻す(ゲームの状態は変えない)。
//     隠している間のスペース / Enter はゲームに渡さない(やり直しにならないように)
//
// 単体の HTML として開くとこのスクリプトが無いので、ブラウザ標準の簡素なダイアログになり、
// 広告・最高記録・共有は動かない。結果の文字とボタンは出て動くので、それで正常。
(() => {
  'use strict';

  const GAP = 160;   // 広告の枠の下端から最初のボタンまで(px)。決まりは 150px 以上、iPhone の文字の高さの差を見て 160
  const WORK_HOLD = 1000;   // data-work のとき、showModal() のあと作品だけを見せてからダイアログを開くまで(ミリ秒)
  const SHARE_INSTANT = 0.5;   // 共有がこの秒数より早くキャンセル扱いで終わったら、共有シートは出ていなかったとみなす
  const NEXT_COUNT = 10;   // 「次に遊ぶ」に並べる本数
  // 「次に遊ぶ」のシートを閉じているときに、画面の下にのぞかせる高さ(px)。つまみ・見出し・サムネイルの頭が見える。
  // パネルの下の空きが足りない画面では、パネルのボタンにかからないよう PEEK_MIN(つまみだけ)まで低くする
  const PEEK = 76;
  const PEEK_MIN = 20;
  const PLAYED_KEY = 'site.played';   // 遊んだゲーム(新しい順のフォルダ名)。howto.js とトップページと同じ

  const dlg = document.querySelector('dialog.result');
  if (!dlg) return;

  // ---------- 見た目 ----------
  const FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",system-ui,sans-serif';
  const style = document.createElement('style');
  style.textContent = `
    /* <dialog> は画面いっぱいの透明な入れ物。中に「結果のパネル」と「次に遊ぶ」を縦に並べ、入れ物ごと送る */
    dialog.result{
      --rbg:var(--result-bg,#fff);--rfg:var(--result-fg,#222);
      --rac:var(--result-accent,#222);--racfg:var(--result-accent-fg,#fff);
      box-sizing:border-box;position:fixed;inset:0;width:auto;height:auto;max-width:none;max-height:none;
      margin:0;padding:12px 0;border:0;background:transparent;
      overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;
      color:var(--rfg);text-align:center;font:15px/1.5 ${FONT};
      touch-action:manipulation;-webkit-user-select:none;user-select:none;
    }
    dialog.result[open]{display:flex;flex-direction:column;align-items:center;gap:12px;animation:result-in .2s ease-out}
    dialog.result > *{flex-shrink:0}
    /* パネルは画面の真ん中。「次に遊ぶ」を出すときは、下にのぞくシートの分をあけて、その上の空きの真ん中に置く */
    dialog.result{--peek:${PEEK}px}
    dialog.result.has-next{padding-bottom:calc(var(--peek) + 12px)}
    dialog.result > .result-panel{margin-block:auto}
    /* 結果のパネル(ゲームが書いた中身はここに移る)。絶対配置の飾り(紙吹雪など)の基準もここ */
    dialog.result .result-panel{
      position:relative;box-sizing:border-box;width:min(calc(100vw - 24px),344px);
      padding:24px 20px 20px;border-radius:18px;
      background:var(--rbg);color:var(--rfg);box-shadow:0 12px 32px rgba(0,0,0,.25);
      display:flex;flex-direction:column;
    }
    dialog.result .result-panel > *{flex-shrink:0}   /* 中身が高いときに要素を縮めない(縮むと広告の下の余白が食われる)。収まらない分は送る */
    dialog.result [hidden]{display:none!important}   /* ボタンの display:block より強く、hidden を付けた要素は出さない */
    dialog.result::backdrop{background:rgba(0,0,0,.5)}
    @keyframes result-in{from{opacity:0}to{opacity:1}}
    dialog.result .result-head{margin:0 0 4px;font-size:16px;font-weight:bold;letter-spacing:.06em;color:var(--rac)}
    dialog.result .result-value{margin:0 0 4px;font-size:52px;font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums;white-space:nowrap}
    dialog.result .result-best{margin:0 0 4px;font-size:15px;font-weight:bold;font-variant-numeric:tabular-nums;opacity:.7}
    dialog.result .result-best:empty{display:none}
    /* 成績の補足(内訳・到達ステージなど)。短い文を1〜2行 */
    dialog.result .result-note{margin:0 0 4px;font-size:14px;line-height:1.5;opacity:.8;font-variant-numeric:tabular-nums}
    dialog.result .result-note:empty{display:none}
    /* 新記録：文字が小さい所からふくらんで出て、そのあとは縮小と拡大をくり返す。
       動かすのは行の中の文字(.rb-tx)だけ(行そのものの transform はゲームが使ってよい)。行の高さは変えない */
    dialog.result .result-best.new{opacity:1;font-size:18px;color:var(--rac)}
    dialog.result .result-best.new .rb-tx{display:inline-block;animation:rb-in .5s cubic-bezier(.2,1.4,.4,1) both,rb-pulse 1.2s ease-in-out .5s infinite}
    @keyframes rb-in{0%{transform:scale(.2);opacity:0}60%{transform:scale(1.3);opacity:1}100%{transform:scale(.92);opacity:1}}
    @keyframes rb-pulse{0%,100%{transform:scale(.92)}50%{transform:scale(1.18)}}
    /* 「結果に戻る」で出し直したときは、出てくる動きをやり直さない(縮小と拡大だけ続ける) */
    dialog.result .result-best.new.still .rb-tx{animation:rb-pulse 1.2s ease-in-out infinite}
    /* 独自の中身の絵：縦横比を保ったまま、幅いっぱい・高さは画面の3割までに収める */
    dialog.result .result-image{display:block;flex:none;width:auto;height:auto;max-width:100%;max-height:min(30dvh,260px);margin:8px auto 0;touch-action:manipulation!important}   /* ゲームが canvas に touch-action:none を当てていても、絵の上からダイアログをスクロールできるように */
    dialog.result .result-btns{display:flex;flex-direction:column;gap:10px;margin-top:16px}
    dialog.result .result-btns button{
      display:block;width:100%;min-height:50px;margin:0;padding:0 16px;border:0;border-radius:999px;
      font:bold 17px/1.2 ${FONT};cursor:pointer;touch-action:manipulation;
      background:transparent;color:var(--rac);box-shadow:inset 0 0 0 2px var(--rac);
    }
    /* 主ボタン(もう一回など)は一番下に置く。連打する場所を広告から一番遠くするため */
    dialog.result .result-btns [data-primary]{order:9;background:var(--rac);color:var(--racfg);box-shadow:none}
    dialog.result button:focus-visible,.result-back:focus-visible{outline:3px solid var(--rac);outline-offset:2px}
    .result-back{
      position:fixed;z-index:1000;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);
      min-width:120px;min-height:44px;margin:0;padding:0 20px;border:0;border-radius:22px;
      font:bold 15px/1 ${FONT};cursor:pointer;touch-action:manipulation;
      background:var(--result-bg,#fff);color:var(--result-fg,#222);box-shadow:0 2px 10px rgba(0,0,0,.25);
    }
    .result-back[hidden]{display:none}
    /* 共有シートが出ない環境で、共有される内容(結果画像と文面)をそのまま見せる */
    dialog.result-share{
      box-sizing:border-box;width:min(calc(100vw - 32px),340px);max-height:calc(100dvh - 32px);overflow:auto;
      margin:auto;padding:16px;border:0;border-radius:14px;touch-action:pan-y;
      background:var(--result-bg,#fff);color:var(--result-fg,#222);font:14px/1.6 ${FONT};
    }
    dialog.result-share::backdrop{background:rgba(0,0,0,.5)}
    dialog.result-share img{display:block;width:100%;height:auto;border-radius:8px}
    dialog.result-share img:not([src]){display:none}
    dialog.result-share p{margin:12px 0;white-space:pre-wrap;word-break:break-all;-webkit-user-select:text;user-select:text}
    dialog.result-share button{
      display:block;width:100%;min-height:48px;margin:0;border:0;border-radius:24px;
      font:bold 16px/1 ${FONT};cursor:pointer;touch-action:manipulation;
      background:var(--result-accent,#222);color:var(--result-accent-fg,#fff);
    }
    /* 次に遊ぶ: 画面の下に固定したシート。閉じているときは上の端(--peek)だけのぞき、.open で下からせり上がる。
       サイトの色と丸ゴシック(ゲームの世界とは分ける)。9:16 のサムネイルを横に並べ、横に送れる。
       ゲームの CSS(section・h2・ul などへの指定)が効かないよう、要素は div で組む(howto.js の「ほかのゲーム」と同じ) */
    dialog.result .result-next{
      position:fixed;z-index:1;left:50%;bottom:0;box-sizing:border-box;width:min(100%,760px);margin:0;
      padding:8px 0 calc(20px + env(safe-area-inset-bottom,0px));border-radius:18px 18px 0 0;
      background:#FFFFFF;color:#1A1A2E;text-align:left;box-shadow:0 -8px 24px rgba(0,0,0,.28);
      font:500 13px/1.4 "Hiragino Maru Gothic ProN","M PLUS Rounded 1c",system-ui,sans-serif;
      transform:translate(-50%,calc(100% - var(--peek) - env(safe-area-inset-bottom,0px)));
      transition:transform .3s cubic-bezier(.2,.8,.2,1);
      touch-action:pan-x;cursor:pointer;   /* 縦の指の動きはこちらで受けて、開け閉めに使う */
    }
    dialog.result .result-next.open{transform:translate(-50%,0);cursor:auto}
    dialog.result .result-next:not(.open) a{pointer-events:none}   /* 閉じているときは、どこを押しても開くだけ */
    dialog.result .result-next .rn-head{margin:0;padding:0 16px;cursor:pointer}
    dialog.result .result-next .rn-grab{display:block;width:36px;height:4px;margin:0 auto 6px;border-radius:2px;background:currentColor;opacity:.3}
    dialog.result .result-next .rn-row{display:flex;align-items:center;justify-content:space-between;margin:0;padding:0}
    dialog.result .result-next .rn-title{margin:0;padding:0;font-size:14px;font-weight:800;line-height:20px}
    /* 「ゲーム一覧」(遊び方パネルの「ほかのゲーム」と同じ)。押せる高さは 42px、見出しの行の高さは変えない */
    dialog.result .result-next .rn-all{
      display:flex;align-items:center;gap:5px;height:42px;margin:-12px -12px -10px 0;padding:0 12px;
      color:inherit;font-size:13px;font-weight:700;line-height:20px;text-decoration:none;-webkit-touch-callout:none;
    }
    dialog.result .result-next .rn-all::after{content:"";width:6px;height:6px;border-top:2px solid;border-right:2px solid;transform:rotate(45deg)}
    dialog.result .result-next .rn-list{
      display:flex;gap:8px;margin:0;padding:10px 16px 0;
      overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;
    }
    dialog.result .result-next .rn-list::-webkit-scrollbar{display:none}
    dialog.result .result-next .rn-item{flex:0 0 96px;margin:0;padding:0}
    dialog.result .result-next .rn-item a{
      position:relative;display:block;box-sizing:border-box;aspect-ratio:9/16;overflow:hidden;margin:0;padding:0;border-radius:10px;
      background:#EDEDF2;color:#FFFFFF;text-decoration:none;-webkit-touch-callout:none;
    }
    dialog.result .result-next img{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none;margin:0;object-fit:cover}
    dialog.result .result-next .nm{
      position:absolute;inset:auto 0 0;padding:22px 5px 7px 6px;
      background:linear-gradient(to top,rgba(16,16,28,.84) 0%,rgba(16,16,28,.74) 62%,rgba(16,16,28,0) 100%);
    }
    dialog.result .result-next .nm span{
      display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;
      font-size:11px;font-weight:700;line-height:1.3;word-break:keep-all;overflow-wrap:anywhere;
    }
    /* 黒い絵が暗い帯に溶けないように、細い縁を重ねる(トップページと同じ) */
    dialog.result .result-next .rn-item a::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(128,128,145,.3);pointer-events:none}
    dialog.result .result-next a:focus-visible{outline:3px solid #2F5BFF;outline-offset:-3px}
    @media (prefers-color-scheme:dark){
      dialog.result .result-next{background:#1B1D24;color:#ECEDF2}
      dialog.result .result-next .rn-item a{background:#282B34}
    }
    /* 背の低い画面(小さいスマホ)では、ボタン・余白・絵を少し詰めて、パネルが画面に収まるようにする */
    @media (max-height:640px){
      dialog.result .result-panel{padding:16px 16px 14px}
      dialog.result .result-value{font-size:44px}
      dialog.result .result-btns{gap:8px;margin-top:12px}
      dialog.result .result-btns button{min-height:44px;font-size:16px}
      dialog.result .result-image{max-height:min(22dvh,200px)}
    }
    @media (prefers-reduced-motion:reduce){
      dialog.result[open],dialog.result .result-best.new .rb-tx{animation:none!important}
      dialog.result .result-next{transition:none}
    }
  `;
  document.head.appendChild(style);

  // ダイアログの操作がゲーム側に届くと、裏でゲームが進んだりやり直したりするので止める(ボタン自身には届く)
  const STOP_EVENTS = [
    'pointerdown', 'pointermove', 'pointerup', 'pointercancel',
    'mousedown', 'mousemove', 'mouseup',
    'touchstart', 'touchmove', 'touchend', 'touchcancel',
    'click', 'wheel', 'contextmenu',
  ];

  // ---------- 部品 ----------
  // ゲームが <dialog> に書いた中身を、結果のパネルへそのまま移す(要素の参照・イベントはそのまま使える)。
  // <dialog> は入れ物になり、パネルの下に「次に遊ぶ」が入る
  const panel = document.createElement('div');
  panel.className = 'result-panel';
  panel.append(...dlg.childNodes);
  dlg.append(panel);
  // 広告の枠はパネルの先頭。大きさ・読み込み・表示の待ち・計測は result-ad.js がやる
  const ad = document.createElement('div');
  ad.className = 'result-ad';
  panel.prepend(ad);
  const adScript = document.createElement('script');
  adScript.src = 'common/js/result-ad.js';
  document.head.appendChild(adScript);

  let btns = dlg.querySelector('.result-btns');
  if (!btns) { btns = document.createElement('div'); btns.className = 'result-btns'; panel.appendChild(btns); }
  const primary = () => dlg.querySelector('[data-primary]');

  // 作ったものを見せる結果: 「作品を見る」で結果ごと隠し、「結果に戻る」で戻す
  // (id は決まり。result-ad.js は #back-result で戻した結果を、新しい回の結果と分けて数える)
  let viewBtn = null, backBtn = null, workHidden = false;
  if (dlg.hasAttribute('data-work')) {
    viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.id = 'view-work';
    viewBtn.textContent = '查看作品';
    btns.appendChild(viewBtn);
    backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.id = 'back-result';
    backBtn.className = 'result-back';
    backBtn.textContent = '返回结果';
    backBtn.hidden = true;
    document.body.appendChild(backBtn);
  }

  // ---------- 最高記録 ----------
  // 言い回しは全ゲーム共通: 「最高記録 ○○」、更新したら最高記録の行の代わりに「新記録！」を演出付きで出す。
  // 記録が無いとき(初めての回)に良い成績なら、それも新記録。0 以下の成績は記録にしない
  const memBest = {};   // localStorage が使えない環境では、そのページの間だけ覚えておく
  dlg.record = (value, format = v => String(v)) => {
    const key = dlg.dataset.bestKey || 'result.best:' + location.pathname;
    const low = dlg.dataset.best === 'low';
    let best = null;
    try {
      const v = parseFloat(localStorage.getItem(key));
      if (isFinite(v) && v > 0) best = v;
    } catch (e) {}
    if (best === null && isFinite(memBest[key])) best = memBest[key];
    const valid = isFinite(value) && value > 0;
    const isNew = valid && (best === null || (low ? value < best : value > best));
    if (isNew) {
      best = value;
      memBest[key] = value;
      try { localStorage.setItem(key, String(value)); } catch (e) {}
    }
    let el = dlg.querySelector('.result-best');
    if (!el) { el = document.createElement('p'); el.className = 'result-best'; btns.before(el); }
    el.classList.remove('new', 'still');
    void el.offsetWidth;   // もう一回のあとの新記録でも演出を最初から再生するため
    el.textContent = isNew ? '' : best === null ? '' : '最高纪录 ' + format(best);
    if (isNew) {
      // 演出で動かすのは中の文字だけにする。.new が付いている間だけ動くので、
      // ゲームが .new を付け直せば最初から再生される(textContent は「新記録！」のまま)
      const tx = document.createElement('span');
      tx.className = 'rb-tx';
      tx.textContent = '新纪录！';
      el.appendChild(tx);
    }
    el.classList.toggle('new', isNew);
    return { isNew, best };
  };

  // ---------- 共有 ----------
  // ゲームは dlg.shareContent に「{ text, canvas } を返す関数」を入れておく。押したら上から順に試す:
  //   1) 画像を渡せる共有シート: 文面 + 結果画像   2) 画像を渡せない共有シート: 文面だけ
  //   3) 共有シートが無い・出せなかった: 文面をコピーし、共有される内容の画面を出す
  // 共有シートを開いてから自分で閉じたキャンセルでは何もしない。
  // シートを出せないアプリ内ブラウザは、すぐにキャンセル扱いで返すことがあるので、SHARE_INSTANT 秒未満なら 3) にする
  let shareView = null;
  function openShareView(text, url){
    if (!shareView) {
      shareView = document.createElement('dialog');
      shareView.className = 'result-share';
      shareView.setAttribute('aria-label', '分享内容');
      shareView.innerHTML = '<img alt="分享的结果图片"><p></p><button type="button">关闭</button>';
      shareView.querySelector('button').addEventListener('click', () => shareView.close());
      shareView.addEventListener('close', () => shareBtn?.focus({ preventScroll:true }));
      // 文面は選んでコピーできるように、ゲームの「文字選択を止める」処理に届かせない
      for (const type of [...STOP_EVENTS, 'selectstart']) shareView.addEventListener(type, e => e.stopPropagation());
      document.body.appendChild(shareView);
    }
    const img = shareView.querySelector('img');
    if (url) img.src = url; else img.removeAttribute('src');
    shareView.querySelector('p').textContent = text;
    shareView.showModal();
    shareView.querySelector('button').focus({ preventScroll:true });
  }
  // 結果画像を PNG にする(共有シートは押した操作の続きで呼ぶ必要があるので、同期で作る)
  function pngFile(url){
    const bin = atob(url.split(',')[1]);
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new File([buf], 'result.png', { type:'image/png' });
  }
  const shareBtn = dlg.querySelector('#share,[data-share]');
  shareBtn?.addEventListener('click', () => {
    const c = typeof dlg.shareContent === 'function' ? dlg.shareContent() : null;
    if (!c || !c.text) return;
    const url = c.canvas ? c.canvas.toDataURL('image/png') : '';
    const file = url ? pngFile(url) : null;
    const fallback = () => {
      navigator.clipboard?.writeText(c.text).catch(() => {});
      openShareView(c.text, url);
    };
    const start = performance.now();
    const failed = err => {
      const instant = performance.now() - start < SHARE_INSTANT * 1000;
      if (!err || err.name !== 'AbortError' || instant) fallback();
    };
    // 画像を渡すときも text を必ず一緒に渡す(片方だけだと本文が消える)
    if (file && navigator.canShare && navigator.canShare({ files:[file] })) {
      navigator.share({ text:c.text, files:[file] }).catch(failed);
      return;
    }
    if (navigator.share) {
      navigator.share({ text:c.text }).catch(failed);
      return;
    }
    fallback();
  });

  // ---------- 次に遊ぶ ----------
  // ほかのゲームをパネルの下に横に並べる。一覧はトップページと同じ /games/games.json(公開しているゲームだけが載る)。
  // 並びは、まだ遊んでいないものを人気の順(人気に無いものは一覧の順 = 新しい順)。足りない分は遊んだものからランダム。
  // 並びはそのページで初めて出すときに1回だけ決める(もう一回のたびに入れ替わらないように)
  const here = (() => {
    try { return decodeURIComponent((location.pathname.match(/^\/games\/([^/]+)/) || [])[1] || ''); } catch (e) { return ''; }
  })();
  const next = document.createElement('div');
  next.className = 'result-next';
  next.setAttribute('role', 'region');
  next.setAttribute('aria-label', '接下来玩的游戏');
  next.hidden = true;
  next.innerHTML = '<div class="rn-head"><span class="rn-grab"></span><div class="rn-row"><div class="rn-title">接下来玩</div><a class="rn-all" href="../../">返回主页</a></div></div><div class="rn-list" role="list"></div>';
  dlg.append(next);

  // 計測(Google アナリティクスのイベント。gtag は本番にだけ入るので、検証サイト・ローカルでは何もしない)
  //   result_next_expand  のぞいているシートを開いた。1回の結果につき最初の1回だけ。
  //                       method = tap(タップ)/ swipe(上へのスワイプ)/ key(キーボードでサムネイルに来た)
  //   result_next_open    サムネイルを押した。content_id = 移った先、from_game = 元のゲーム、position = 何番目
  //   result_next_all     シートの「ゲーム一覧」でトップへ移った(シートが閉じているときは開くだけなので送らない)
  //   見る割合: 開いた = result_next_expand ÷ result_view(result-ad.js)、押した = result_next_open ÷ result_view
  // 計測に失敗しても、シートの動きやゲームへ移ることには影響させない
  function track(name, params){
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params); } catch (e) {}
  }

  // シートの開け閉め。のぞいているシートは、タップか上へのスワイプで開く。
  // 開いているときは、下へのスワイプ・見出しのタップ・シートの外のタップで閉じる。結果を閉じたら閉じた状態に戻す
  const SWIPE = 24;   // 縦にこれだけ動いたらスワイプとみなす(px)
  let swipeX = 0, swipeY = null, swiped = false;
  let expandSent = false;   // この回の結果で result_next_expand を送ったか(新しい結果を出すたびに戻す)
  // how(開き方)を渡したときだけ、閉じた状態から開いたら計測を送る
  const setSheet = (on, how) => {
    const was = next.classList.contains('open');
    next.classList.toggle('open', on);
    if (on && !was && how && !expandSent && !next.hidden) {
      expandSent = true;
      track('result_next_expand', { from_game:here, method:how });
    }
  };
  next.addEventListener('pointerdown', e => { swipeX = e.clientX; swipeY = e.clientY; swiped = false; });
  // 指がシートの外へ出ても追えるように、動きは入れ物(画面全体)で見る
  dlg.addEventListener('pointermove', e => {
    if (swipeY === null) return;
    const dx = e.clientX - swipeX, dy = e.clientY - swipeY;
    if (Math.abs(dy) > SWIPE && Math.abs(dy) > Math.abs(dx)) { setSheet(dy < 0, 'swipe'); swiped = true; swipeY = null; }
  });
  for (const type of ['pointerup', 'pointercancel']) dlg.addEventListener(type, () => { swipeY = null; });
  next.addEventListener('click', e => {
    if (swiped) { swiped = false; e.preventDefault(); return; }
    if (!next.classList.contains('open')) { e.preventDefault(); setSheet(true, 'tap'); return; }
    // ページを移る前に送り切れるように beacon で送る
    if (e.target.closest('.rn-all')) { track('result_next_all', { from_game:here, transport_type:'beacon' }); return; }
    if (e.target.closest('.rn-head')) setSheet(false);
  });
  // シートの外(パネルなど)を押したら閉じる。押したもの(共有のボタンなど)はそのまま働く
  dlg.addEventListener('pointerdown', e => { if (!next.contains(e.target)) setSheet(false); });
  // キーボードでサムネイルに来たら開く
  next.addEventListener('focusin', () => setSheet(true, 'key'));
  dlg.addEventListener('close', () => setSheet(false));

  let gamesList = null;   // games.json を読む約束(ページのあいだ1回だけ読む)
  function loadGames(){
    if (!gamesList) {
      gamesList = fetch('games/games.json', { cache:'no-cache' })
        .then(r => r.ok ? r.json() : [])
        .then(list => Array.isArray(list) ? list : [])
        .catch(() => []);
    }
    return gamesList;
  }
  // 最初の結果までに読み終えておく(ページの読み込みが終わって手が空いてから)
  const prefetch = () => (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => loadGames(), { timeout:5000 });
  if (document.readyState === 'complete') prefetch(); else addEventListener('load', prefetch, { once:true });

  function readPlayed(){
    try {
      const v = JSON.parse(localStorage.getItem(PLAYED_KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }   // 保存を使えない設定のとき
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

  // サムネイルは最初は静止画だけを読み、画面に近づいたものだけ動く絵に替える(トップページと同じ)。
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

  function markPlayed(dir){
    try {
      const v = readPlayed().filter(d => d !== dir);
      localStorage.setItem(PLAYED_KEY, JSON.stringify([dir].concat(v).slice(0, 500)));
    } catch (e) {}
  }
  // 押したら、遊んだ記録を付けて、計測を送る(移るのはリンクのまま、同じタブで)。
  // gtag は本番にだけ入る。ページを移る前に送り切れるように beacon で送る
  function openNext(g, i){
    markPlayed(g.dir);
    track('result_next_open', {
      content_type:'result_next', content_id:g.dir, from_game:here, position:i + 1, transport_type:'beacon',
    });
  }
  function buildNext(list){
    const ul = next.querySelector('.rn-list');
    list.forEach((g, i) => {
      const li = document.createElement('div');
      li.className = 'rn-item';
      li.setAttribute('role', 'listitem');
      const a = document.createElement('a');
      a.href = '/' + g.path;
      const pic = g.still || g.anim;
      if (pic) {
        const img = document.createElement('img');
        img.alt = '';
        img.width = 96;
        img.height = 171;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = '/' + pic;
        img.dataset.still = img.getAttribute('src');
        if (g.still && g.anim) img.dataset.anim = '/' + g.anim;
        a.appendChild(img);
      }
      // 名前は下の端に重ねる。改行してよい位置は一覧の label(U+200B)と同じ
      const nm = document.createElement('span');
      nm.className = 'nm';
      const tx = document.createElement('span');
      String(g.label || g.title || g.dir).split('​').forEach((part, k) => {
        if (k) tx.appendChild(document.createElement('wbr'));
        tx.appendChild(document.createTextNode(part));
      });
      nm.appendChild(tx);
      a.appendChild(nm);
      a.addEventListener('click', () => openNext(g, i));
      li.appendChild(a);
      ul.appendChild(li);
    });
    if (thumbWatch) for (const img of ul.querySelectorAll('img[data-anim]')) thumbWatch.observe(img);
  }

  let nextWanted = false;   // この回の結果に「次に遊ぶ」を出すか(途中のステージクリアでは出さない)
  let nextState = 'idle';   // idle → loading → ready(並べた)/ none(出せるゲームが無い・一覧を読めない)
  function applyNext(){
    next.hidden = !(nextWanted && nextState === 'ready');
    // 一覧を待っているあいだもパネルは上に寄せておく(届いたときにパネルが動かないように)
    dlg.classList.toggle('has-next', nextWanted && (nextState === 'ready' || nextState === 'loading'));
    fitPeek();
  }
  // のぞかせる高さは、パネルを一番上に置いたときの中身(ボタンなど)の下の空きに合わせて PEEK_MIN〜PEEK にする。
  // 中身とのあいだは 12px あける(空きが少ないときは、パネルの下の余白にはかかってよい)。
  // 空きが余るときは、パネルがシートの上の空きの真ん中に下がる。
  // パネルの高さは広告の大きさ・成績の文字で、空きは画面の高さで変わるので、そのたびに測り直す
  function fitPeek(){
    if (!dlg.open || !dlg.classList.contains('has-next')) return;
    const top = parseFloat(getComputedStyle(dlg).paddingTop) || 0;
    const contentBottom = top + panel.offsetHeight - (parseFloat(getComputedStyle(panel).paddingBottom) || 0);
    const room = dlg.clientHeight - contentBottom - 12;
    dlg.style.setProperty('--peek', Math.round(Math.max(PEEK_MIN, Math.min(PEEK, room))) + 'px');
  }
  if ('ResizeObserver' in window) new ResizeObserver(fitPeek).observe(panel);
  addEventListener('resize', fitPeek);
  function showNext(on){
    nextWanted = on;
    if (on && nextState === 'idle') {
      nextState = 'loading';
      loadGames().then(list => {
        const picks = pickNext(list);
        if (picks.length) { buildNext(picks); nextState = 'ready'; } else nextState = 'none';
        applyNext();
      });
    }
    applyNext();
  }

  // ---------- 開閉 ----------
  // ゲームは今までどおり showModal() / close() を呼ぶだけ。その前後でこちらの準備をする
  const nativeShow = HTMLDialogElement.prototype.showModal;
  const nativeClose = HTMLDialogElement.prototype.close;
  let expectClose = 0;   // こちらかゲームが閉じた回数のうち、close イベントがまだ来ていないもの(Esc などで勝手に閉じたのと分ける)

  // 作ったものを見せる結果(data-work)は、作品を WORK_HOLD だけ見せてから開く。
  // ゲームは完成の演出が終わったところで showModal() を呼ぶ。開いたら resultopen を送る
  // (開いてから動かす演出・寸法を測る処理は、resultopen を待つか、すでに open ならすぐ行う)
  let holdTimer = 0;
  function show(){
    if (dlg.open || holdTimer) return;
    if (dlg.hasAttribute('data-work')) {
      holdTimer = setTimeout(() => { holdTimer = 0; open(); }, WORK_HOLD);
      return;
    }
    open();
  }
  function open(){
    ad.hidden = dlg.hasAttribute('data-no-ad');
    expandSent = false;   // 新しい結果なので、シートを開いた計測をまた送れるようにする
    showNext(!ad.hidden);
    const p = primary();
    if (p) p.autofocus = true;   // 開いたときのフォーカスを主ボタンに(広告の中に入らないように)
    nativeShow.call(dlg);
    dlg.scrollTop = 0;
    fitValues();
    keepGap();
    fitPeek();
    dlg.dispatchEvent(new Event('resultopen'));
  }
  dlg.showModal = show;
  dlg.close = function(v){
    clearTimeout(holdTimer);   // 作品を見せている間に始め直したら、開かずにやめる
    holdTimer = 0;
    setWorkHidden(false);
    if (!dlg.open) return;
    expectClose++;
    nativeClose.call(dlg, v);
  };
  // 結果はボタンだけで進む。Esc では閉じない
  dlg.addEventListener('cancel', e => e.preventDefault());
  // それでも閉じられた場合(ブラウザによっては Esc を止められない)は出し直す。ボタンの無い画面に取り残さない
  dlg.addEventListener('close', () => {
    if (expectClose > 0) { expectClose--; return; }
    if (workHidden || dlg.open) return;
    nativeShow.call(dlg);
  });

  // 成績(.result-value)は1行で出す。長い数字(km の距離など)で幅に収まらないときは、収まるまで文字を小さくする。
  // 数え上げなどで開いたあとに文字が変わったときも測り直す
  const MIN_VALUE_PX = 24;
  function fitValues(){
    for (const v of dlg.querySelectorAll('.result-value')) {
      v.style.fontSize = '';
      if (!dlg.open || !v.clientWidth) continue;
      let size = parseFloat(getComputedStyle(v).fontSize);
      while (v.scrollWidth > v.clientWidth + 1 && size > MIN_VALUE_PX) {
        size -= 2;
        v.style.fontSize = size + 'px';
      }
    }
  }
  const valueWatch = new MutationObserver(() => { if (dlg.open) fitValues(); });
  for (const v of dlg.querySelectorAll('.result-value')) valueWatch.observe(v, { childList:true, characterData:true, subtree:true });

  // 枠の下端から最初のボタンまで GAP px。中身の量はゲームと回で違うので、出すたびに測って足りない分を枠の下に足す
  // (枠より下の中身は枠の大きさが変わっても一緒に動くので、大きさが決まる前に測ってよい)
  function keepGap(){
    ad.style.marginBottom = '';
    if (ad.hidden) return;
    const first = [...panel.querySelectorAll('button,a[href]')].find(b => b.getClientRects().length);   // 「次に遊ぶ」は数えない
    if (!first) return;
    const gap = first.getBoundingClientRect().top - ad.getBoundingClientRect().bottom;
    if (gap < GAP) ad.style.marginBottom = (parseFloat(getComputedStyle(ad).marginBottom) || 0) + (GAP - gap) + 'px';
  }

  function setWorkHidden(on){
    if (!backBtn || workHidden === on) return;
    workHidden = on;
    backBtn.hidden = !on;
  }
  if (viewBtn) {
    viewBtn.addEventListener('click', () => {
      setWorkHidden(true);
      expectClose++;
      nativeClose.call(dlg);
      backBtn.focus({ preventScroll:true });
    });
    backBtn.addEventListener('click', () => {
      setWorkHidden(false);
      dlg.querySelector('.result-best.new')?.classList.add('still');   // 新記録の出てくる動きはやり直さない
      nativeShow.call(dlg);   // 中身は変えない
      dlg.scrollTop = 0;
      viewBtn.focus({ preventScroll:true });
    });
  }

  // ---------- キー操作 ----------
  // 結果を出している間は、キーをゲームに渡さない(裏でゲームが動いたり、二重にやり直したりしないように)。
  // スペース / Enter はボタンの上ならボタン自身に任せ、それ以外では主ボタンを押したことにする。
  // 作品を見ている間(開く前に作品を見せている間も)は、スペース / Enter だけ止める(回転などの操作はゲームに任せる)
  document.addEventListener('keydown', e => {
    const t = e.target instanceof Element ? e.target : null;
    if (t && t.closest('dialog') && !dlg.contains(t)) return;   // 共有の画面・遊び方など、ほかのダイアログはそのまま
    const go = e.key === ' ' || e.key === 'Enter';
    if (dlg.open) {
      e.stopPropagation();
      if (go && !(t && t.closest('button,a[href]'))) { e.preventDefault(); if (!e.repeat) primary()?.click(); }
    } else if ((workHidden || holdTimer) && go) {
      e.stopPropagation();
      if (t !== backBtn) e.preventDefault();
    }
  }, true);

  // パネルの操作がゲーム側に届くと、裏でゲームが進んだりやり直したりするので止める(ボタン自身には届く)
  for (const el of [dlg, backBtn]) {
    if (!el) continue;
    for (const type of STOP_EVENTS) el.addEventListener(type, e => e.stopPropagation());
  }
})();
