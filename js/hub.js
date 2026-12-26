/* 多风格小游戏主页渲染器（零依赖，唯一数据源 data/games.js） */
(() => {
  'use strict';

  const DATA = window.GAME_HUB_DATA;
  const STORAGE_KEY = 'miniGames.hubStyle.v1';
  const $ = id => document.getElementById(id);

  let activeStyle = resolveInitialStyle();
  let activeFilter = 'all';
  let searchQuery = '';

  function resolveInitialStyle() {
    const ids = DATA.styles.map(s => s.id);
    try {
      const fromUrl = new URLSearchParams(location.search).get('style');
      if (fromUrl && ids.includes(fromUrl)) return fromUrl;
    } catch (e) {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && ids.includes(saved)) return saved;
    } catch (e) {}
    return 'switch';
  }

  function el(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function showToast(msg) {
    const t = $('hub-toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function isPlayable(game) {
    return game.enabled !== false && !!game.playUrl;
  }

  function openGameOrWarn(game) {
    if (!isPlayable(game)) {
      showToast(game.disabledReason || '该游戏暂时关闭');
      return;
    }
    location.href = game.playUrl;
  }

  function badgeClass(style) {
    if (style === 'gold') return 'hub-badge gold';
    if (style === 'amber') return 'hub-badge amber';
    if (style === 'jade') return 'hub-badge jade';
    return 'hub-badge';
  }

  function getFilteredGames() {
    const f = DATA.filters.find(x => x.id === activeFilter);
    const q = searchQuery.trim().toLowerCase();
    return DATA.games.filter(g => {
      if (f && f.match && !f.match(g)) return false;
      if (!q) return true;
      const hay = [g.title, g.tagline || '', g.summary || '', ...(g.tags || []), ...(g.platforms || [])]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function makePlayButton(game, label, extraCls = '') {
    if (!isPlayable(game)) {
      const btn = el('button', `action-btn action-disabled ${extraCls}`.trim(), '🔒 暂关');
      btn.type = 'button';
      btn.addEventListener('click', () => showToast(game.disabledReason || '该游戏暂时关闭'));
      return btn;
    }
    const a = document.createElement('a');
    a.href = game.playUrl;
    a.className = `action-btn action-primary ${extraCls}`.trim();
    a.textContent = label || '▶ 开始游戏';
    return a;
  }

  function makeCoverBox(item, linkToPlay = false) {
    const tag = linkToPlay && isPlayable(item) ? 'a' : 'div';
    const box = el(tag, 'card-cover-box');
    if (tag === 'a') box.href = item.playUrl;
    window.GameCovers.renderCover(box, item);
    return box;
  }

  function makeFilterRow(count) {
    const row = el('div', 'filter-row');
    const chips = el('div', 'filter-chips');
    DATA.filters.forEach(f => {
      const b = el('button', 'filter-chip' + (f.id === activeFilter ? ' active' : ''), f.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        activeFilter = f.id;
        renderStage();
      });
      chips.appendChild(b);
    });
    row.appendChild(chips);
    row.appendChild(el('span', 'count-label', `共 ${count} / ${DATA.games.length} 款小游戏`));
    return row;
  }

  function makeEmptyState() {
    const box = el('div', 'hub-empty');
    box.appendChild(el('p', '', '没有找到匹配的游戏'));
    const btn = el('button', 'action-btn action-primary', '重置筛选');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      activeFilter = 'all';
      searchQuery = '';
      $('search-input').value = '';
      renderStage();
    });
    box.appendChild(btn);
    return box;
  }

  // ==================== 1. Switch 掌机陈列风（每款游戏一台独立 Switch！） ====================
  function buildSwitchUnit(game) {
    const playable = isPlayable(game);
    const unit = el('article', 'ns-unit' + (playable ? '' : ' is-disabled'));
    const jcLeftColor = (game.joycon && game.joycon.left) || '#00c3e3';
    const jcRightColor = (game.joycon && game.joycon.right) || '#ff4554';
    unit.style.setProperty('--jc-left', jcLeftColor);
    unit.style.setProperty('--jc-right', jcRightColor);

    // 机身顶部微露硬件细节（电源/音量/游戏卡槽）
    const topEdge = el('div', 'ns-top-edge');
    topEdge.setAttribute('aria-hidden', 'true');
    const edgeL = el('div', 'ns-edge-group');
    edgeL.append(el('span', 'ns-edge-bump pwr'), el('span', 'ns-edge-bump vol'));
    const edgeR = el('div', 'ns-edge-group');
    edgeR.appendChild(el('span', 'ns-edge-bump slot'));
    topEdge.append(edgeL, edgeR);
    unit.appendChild(topEdge);

    // 三段式 Switch 本体
    const consoleEl = el('div', 'ns-console');

    // 左 Joy-Con 手柄
    const jcL = el('div', 'ns-jc ns-jc-left');
    const minusWrap = el('div', 'ns-sym-btn');
    minusWrap.appendChild(el('span', 'ns-minus'));
    const stickL = el('div', 'ns-stick');
    const dpad = el('div', 'ns-diamond');
    [
      ['pos-n', '▲'],
      ['pos-w', '◀'],
      ['pos-e', '▶'],
      ['pos-s', '▼'],
    ].forEach(([cls, sym]) => {
      const b = el('button', `ns-round-btn ${cls}`, sym);
      b.type = 'button';
      b.tabIndex = -1;
      b.setAttribute('aria-hidden', 'true');
      dpad.appendChild(b);
    });
    const cap = el('div', 'ns-capture');
    jcL.append(minusWrap, stickL, dpad, cap);

    // 中央平板与 16:9 游戏屏幕
    const tablet = el('div', 'ns-tablet');
    const screen = el('div', 'ns-screen');

    const coverLayer = el(playable ? 'a' : 'div', 'ns-screen-cover');
    if (playable) {
      coverLayer.href = game.playUrl;
      coverLayer.setAttribute('aria-label', `启动 ${game.title}`);
    } else {
      coverLayer.addEventListener('click', () => showToast(game.disabledReason || '该游戏暂时关闭'));
    }
    window.GameCovers.renderCover(coverLayer, game);

    const scrim = el('div', 'ns-scrim');
    const glass = el('div', 'ns-glass');

    // 屏幕顶部状态角标
    const scrTop = el('div', 'ns-screen-top');
    scrTop.appendChild(el('span', badgeClass(game.badgeStyle), game.badge || '小游戏'));
    if (!playable) {
      scrTop.appendChild(el('span', 'hub-badge locked', '🔒 暂时关闭'));
    } else if (game.notice) {
      scrTop.appendChild(el('span', 'hub-badge warn', game.notice));
    }

    // 屏幕底部信息与主按钮
    const scrBot = el('div', 'ns-screen-bottom');
    const meta = el('div', 'ns-game-meta');
    meta.appendChild(el('h2', 'ns-game-title', game.title));
    meta.appendChild(el('p', 'ns-game-sub', game.tagline || game.summary));

    const btns = el('div', 'ns-btns');
    btns.appendChild(makePlayButton(game, '▶ 开始'));
    const dBtn = el('button', 'action-btn action-ghost ns-btn-detail', '详情');
    dBtn.type = 'button';
    dBtn.addEventListener('click', () => openDetail(game.id));
    btns.appendChild(dBtn);

    scrBot.append(meta, btns);
    screen.append(coverLayer, scrim, glass, scrTop, scrBot);
    tablet.appendChild(screen);

    // 右 Joy-Con 手柄
    const jcR = el('div', 'ns-jc ns-jc-right');
    const plusWrap = el('button', 'ns-sym-btn');
    plusWrap.type = 'button';
    plusWrap.title = '查看游戏详情';
    plusWrap.setAttribute('aria-label', `查看 ${game.title} 详情`);
    plusWrap.appendChild(el('span', 'ns-plus'));
    plusWrap.addEventListener('click', () => openDetail(game.id));

    const abxy = el('div', 'ns-diamond');
    [
      ['pos-n', 'X', false],
      ['pos-w', 'Y', false],
      ['pos-e', 'A', true],
      ['pos-s', 'B', false],
    ].forEach(([cls, sym, isA]) => {
      const b = el('button', `ns-round-btn ${cls}${isA ? ' btn-a' : ''}`, sym);
      b.type = 'button';
      if (isA) {
        b.title = playable ? `按 A 开始《${game.shortTitle || game.title}》` : '该游戏暂关';
        b.addEventListener('click', () => openGameOrWarn(game));
      } else {
        b.tabIndex = -1;
        b.setAttribute('aria-hidden', 'true');
      }
      abxy.appendChild(b);
    });

    const stickR = el('div', 'ns-stick');
    const homeBtn = el('button', 'ns-home-btn', '⌂');
    homeBtn.type = 'button';
    homeBtn.title = '游戏详情';
    homeBtn.setAttribute('aria-label', `打开 ${game.title} 详情`);
    homeBtn.addEventListener('click', () => openDetail(game.id));
    jcR.append(plusWrap, abxy, stickR, homeBtn);

    consoleEl.append(jcL, tablet, jcR);
    unit.appendChild(consoleEl);

    // 掌机下方轻铭牌（移动端点击查看完整介绍）
    const caption = el('div', 'ns-unit-caption');
    caption.appendChild(el('span', '', playable ? (game.controls || game.tagline) : (game.disabledReason || '暂时关闭')));
    const capDetail = el('button', 'ns-caption-link', '玩法与详情 ›');
    capDetail.type = 'button';
    capDetail.addEventListener('click', () => openDetail(game.id));
    caption.appendChild(capDetail);
    unit.appendChild(caption);

    return unit;
  }

  function renderSwitchView(root, games) {
    const head = el('section', 'ns-os-head');
    const left = el('div', 'ns-os-left');
    const logo = el('div', 'ns-logo-icon');
    logo.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="7" cy="8.5" r="1.5"/><rect x="13" y="3" width="8" height="18" rx="4"/><circle cx="17" cy="14" r="1.8" fill="#e60012"/></svg>';
    const txt = el('div');
    txt.appendChild(el('h1', 'ns-os-title', 'Switch 掌机游戏架'));
    txt.appendChild(el('p', 'ns-os-sub', '点击屏幕或右侧 A 键即开玩 · 点击 + / HOME 看详情'));
    left.append(logo, txt);

    const status = el('div', 'ns-os-status');
    status.appendChild(el('span', '', `卡带 ${games.length} 张`));
    const bat = el('span', 'ns-battery');
    bat.append(el('span', '', '100%'), el('span', 'ns-battery-ico'));
    status.appendChild(bat);
    head.append(left, status);
    root.appendChild(head);

    root.appendChild(makeFilterRow(games.length));
    if (!games.length) {
      root.appendChild(makeEmptyState());
      return;
    }

    const grid = el('section', 'ns-grid');
    games.forEach(g => grid.appendChild(buildSwitchUnit(g)));

    // 偶数/奇数占位卡：提醒用户后续可轻松添加更多游戏
    const addSlot = el('div', 'ns-add-slot');
    addSlot.setAttribute('role', 'button');
    addSlot.tabIndex = 0;
    addSlot.appendChild(el('strong', '', '＋ 预留游戏卡带槽位'));
    addSlot.appendChild(el('small', '', '编辑 data/games.js 即可自动生成新一台 Switch 掌机'));
    addSlot.addEventListener('click', () => $('guide-modal').showModal());
    grid.appendChild(addSlot);

    root.appendChild(grid);
  }

  // ==================== 2. 清爽合集大厅 (clean) ====================
  function renderCleanView(root, games) {
    const hero = el('section', 'clean-hero');
    hero.appendChild(el('h1', '', '即点即玩 · 3D 原创小游戏合集'));
    hero.appendChild(el('p', '', '免下载安装，手机与电脑浏览器秒开。后续新游戏只需写入 data/games.js 即可自动上架。'));
    root.appendChild(hero);
    root.appendChild(makeFilterRow(games.length));
    if (!games.length) { root.appendChild(makeEmptyState()); return; }

    const grid = el('section', 'clean-grid');
    games.forEach(g => {
      const card = el('article', 'clean-card' + (isPlayable(g) ? '' : ' is-disabled'));
      const cover = makeCoverBox(g, true);
      const corner = el('div', 'cover-corner');
      corner.appendChild(el('span', badgeClass(g.badgeStyle), g.badge || '小游戏'));
      if (g.notice) corner.appendChild(el('span', 'hub-badge warn', g.notice));
      cover.appendChild(corner);

      const body = el('div', 'clean-body');
      body.appendChild(el('h3', '', g.title));
      body.appendChild(el('p', '', g.summary));
      const tags = el('div', 'chip-row');
      (g.tags || []).slice(0, 4).forEach(t => tags.appendChild(el('span', 'mini-tag', t)));
      body.appendChild(tags);

      const foot = el('div', 'clean-foot');
      foot.appendChild(makePlayButton(g, '▶ 立即开玩', 'action-play'));
      const dBtn = el('button', 'action-btn action-light', '详情');
      dBtn.type = 'button';
      dBtn.addEventListener('click', () => openDetail(g.id));
      foot.appendChild(dBtn);
      body.appendChild(foot);

      card.append(cover, body);
      grid.appendChild(card);
    });
    root.appendChild(grid);
  }

  // ==================== 3. 极简直达磁贴 (poki) ====================
  function renderPokiView(root, games) {
    const head = el('div', 'poki-head');
    head.appendChild(el('h1', '', '🚀 点一下封面，立刻开玩！'));
    head.appendChild(el('span', 'hub-badge', `共 ${games.length} 款游戏`));
    root.appendChild(head);
    if (!games.length) { root.appendChild(makeEmptyState()); return; }

    const grid = el('section', 'poki-grid');
    games.forEach((g, idx) => {
      const tile = el('article', 'poki-tile' + (idx === 0 ? ' is-lead' : '') + (isPlayable(g) ? '' : ' is-disabled'));
      const playable = isPlayable(g);
      const link = el(playable ? 'a' : 'div', 'poki-link');
      if (playable) link.href = g.playUrl;
      else link.addEventListener('click', () => showToast(g.disabledReason || '该游戏暂时关闭'));
      window.GameCovers.renderCover(link, g);

      const label = el('div', 'poki-label');
      label.appendChild(el('span', '', g.shortTitle || g.title));
      label.appendChild(el('span', '', playable ? '▶' : '🔒'));
      link.appendChild(label);

      const corner = el('div', 'poki-corner-badge');
      if (g.notice) corner.appendChild(el('span', 'hub-badge warn', g.notice));
      else if (g.badge) corner.appendChild(el('span', badgeClass(g.badgeStyle), g.badge));

      const infoBtn = el('button', 'poki-info-btn', 'i');
      infoBtn.type = 'button';
      infoBtn.title = '查看游戏详情';
      infoBtn.addEventListener('click', e => { e.stopPropagation(); openDetail(g.id); });

      tile.append(link, corner, infoBtn);
      grid.appendChild(tile);
    });
    root.appendChild(grid);
  }

  // ==================== 4. 综合游戏门户 (portal) ====================
  function renderPortalView(root, games) {
    if (games.length) {
      const hero = el('section', 'portal-hero');
      const mainGame = games[0];
      const main = el('article', 'portal-hero-main');
      main.append(makeCoverBox(mainGame, false), el('div', 'portal-scrim'));
      const mc = el('div', 'portal-hero-content');
      mc.appendChild(el('span', badgeClass(mainGame.badgeStyle), mainGame.badge || '精选'));
      mc.appendChild(el('h1', '', mainGame.title));
      mc.appendChild(el('p', '', mainGame.tagline || mainGame.summary));
      const ma = el('div', 'modal-actions');
      ma.style.marginBottom = '0';
      ma.appendChild(makePlayButton(mainGame, '▶ 立即开玩', 'action-gold'));
      const md = el('button', 'action-btn action-ghost', '查看详情');
      md.type = 'button';
      md.addEventListener('click', () => openDetail(mainGame.id));
      ma.appendChild(md);
      mc.appendChild(ma);
      main.appendChild(mc);
      hero.appendChild(main);

      if (games.length > 1) {
        const side = el('div', 'portal-hero-side');
        games.slice(1, 3).forEach(sg => {
          const card = el('article', 'portal-hero-sub');
          card.append(makeCoverBox(sg, false), el('div', 'portal-scrim'));
          const sc = el('div', '');
          sc.style.position = 'relative';
          sc.style.zIndex = '2';
          sc.appendChild(el('span', badgeClass(sg.badgeStyle), sg.badge));
          sc.appendChild(el('h3', '', sg.title));
          sc.appendChild(el('p', '', sg.tagline));
          card.appendChild(sc);
          card.addEventListener('click', () => openDetail(sg.id));
          side.appendChild(card);
        });
        hero.appendChild(side);
      }
      root.appendChild(hero);
    }

    root.appendChild(makeFilterRow(games.length));
    const sec1 = el('div', 'portal-sec-head');
    const s1l = el('div');
    s1l.appendChild(el('h2', '', '🎮 即点即玩 · 原创 3D 小游戏'));
    s1l.appendChild(el('p', '', '免下载浏览器直开，持续扩充更多自研作品'));
    sec1.append(s1l, el('span', 'count-label', `${games.length} 款`));
    root.appendChild(sec1);

    if (!games.length) {
      root.appendChild(makeEmptyState());
    } else {
      const grid = el('section', 'portal-grid');
      games.forEach(g => {
        const card = el('article', 'portal-card' + (isPlayable(g) ? '' : ' is-disabled'));
        const cover = makeCoverBox(g, true);
        const corner = el('div', 'cover-corner');
        corner.appendChild(el('span', badgeClass(g.badgeStyle), g.badge));
        if (g.notice) corner.appendChild(el('span', 'hub-badge warn', g.notice));
        cover.appendChild(corner);

        const body = el('div', 'clean-body');
        body.appendChild(el('h3', '', g.title));
        body.appendChild(el('p', '', g.summary));
        const tags = el('div', 'chip-row');
        (g.tags || []).forEach(t => tags.appendChild(el('span', 'mini-tag', t)));
        body.appendChild(tags);
        const foot = el('div', 'clean-foot');
        foot.appendChild(makePlayButton(g, '▶ 立即开玩', g.badgeStyle === 'jade' ? 'action-jade action-play' : 'action-gold action-play'));
        const dBtn = el('button', 'action-btn action-ghost', '详情');
        dBtn.type = 'button';
        dBtn.addEventListener('click', () => openDetail(g.id));
        foot.appendChild(dBtn);
        body.appendChild(foot);
        card.append(cover, body);
        grid.appendChild(card);
      });
      root.appendChild(grid);
    }

    // 仅在 portal 风格展示扩展网游专栏演示
    if (DATA.extraNetgames && DATA.extraNetgames.length && !searchQuery.trim() && activeFilter === 'all') {
      const sec2 = el('div', 'portal-sec-head');
      const s2l = el('div');
      s2l.appendChild(el('h2', '', '🌐 网络游戏与新作导览（扩展专栏示例）'));
      s2l.appendChild(el('p', '', '仅「综合门户」风格展示此栏目，便于后续收录网游介绍与专题'));
      sec2.append(s2l, el('span', 'count-label', `${DATA.extraNetgames.length} 篇`));
      root.appendChild(sec2);

      const list = el('section', 'showcase-list');
      DATA.extraNetgames.forEach(ng => {
        const card = el('article', 'showcase-card');
        const cover = makeCoverBox(ng, false);
        const body = el('div', 'showcase-body');
        body.appendChild(el('h3', '', ng.title));
        body.appendChild(el('p', '', ng.summary));
        const ul = el('ul');
        (ng.highlights || []).forEach(h => ul.appendChild(el('li', '', h)));
        body.appendChild(ul);
        const act = el('div');
        const a = el('a', 'action-btn action-ghost', ng.externalLabel || '前往官网 ↗');
        a.href = ng.externalUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        act.appendChild(a);
        body.appendChild(act);
        card.append(cover, body);
        list.appendChild(card);
      });
      root.appendChild(list);
    }
  }

  // ==================== 5. 复古街机霓虹 (arcade) ====================
  function renderArcadeView(root, games) {
    const marquee = el('section', 'arcade-marquee');
    marquee.appendChild(el('h1', '', 'ARCADE HALL · 烟斗街机厅'));
    marquee.appendChild(el('span', 'arcade-coin', 'FREE PLAY · 0 COIN'));
    root.appendChild(marquee);
    if (!games.length) { root.appendChild(makeEmptyState()); return; }

    const grid = el('section', 'arcade-grid');
    games.forEach((g, i) => {
      const cab = el('article', 'arcade-cab' + (isPlayable(g) ? '' : ' is-disabled'));
      const head = el('div', 'arcade-cab-head');
      head.appendChild(el('span', '', `CAB-${g.code || String(i + 1).padStart(2, '0')}`));
      head.appendChild(el('span', '', g.notice || g.badge || 'INSERT COIN'));

      const scr = el('div', 'arcade-screen');
      scr.appendChild(makeCoverBox(g, true));

      const body = el('div', 'arcade-body');
      body.appendChild(el('h3', '', g.title));
      body.appendChild(el('p', '', g.tagline));
      const foot = el('div', 'clean-foot');
      foot.appendChild(makePlayButton(g, '▶ PRESS START', 'arcade-start action-play'));
      const dBtn = el('button', 'action-btn action-ghost', 'INFO');
      dBtn.type = 'button';
      dBtn.addEventListener('click', () => openDetail(g.id));
      foot.appendChild(dBtn);
      body.appendChild(foot);

      cab.append(head, scr, body);
      grid.appendChild(cab);
    });
    root.appendChild(grid);
  }

  // ==================== 6. 潮玩贴纸手账 (zine) ====================
  function renderZineView(root, games) {
    const head = el('div', 'zine-head');
    head.appendChild(el('h1', '', '🎨 脑洞小游戏贴纸册'));
    head.appendChild(el('span', '', `ISSUE #${String(games.length).padStart(2, '0')}`));
    root.appendChild(head);
    if (!games.length) { root.appendChild(makeEmptyState()); return; }

    const grid = el('section', 'zine-grid');
    games.forEach(g => {
      const card = el('article', 'zine-card' + (isPlayable(g) ? '' : ' is-disabled'));
      const cover = makeCoverBox(g, true);
      const corner = el('div', 'cover-corner');
      corner.appendChild(el('span', badgeClass(g.badgeStyle), g.badge || 'NEW'));
      if (g.notice) corner.appendChild(el('span', 'hub-badge warn', g.notice));
      cover.appendChild(corner);

      const body = el('div', 'clean-body');
      body.appendChild(el('h3', '', g.title));
      body.appendChild(el('p', '', g.summary));
      const tags = el('div', 'chip-row');
      (g.tags || []).slice(0, 3).forEach(t => tags.appendChild(el('span', 'mini-tag', t)));
      body.appendChild(tags);
      const foot = el('div', 'clean-foot');
      foot.appendChild(makePlayButton(g, '▶ 开玩！', 'zine-btn action-play'));
      const dBtn = el('button', 'action-btn zine-detail-btn', '详情');
      dBtn.type = 'button';
      dBtn.addEventListener('click', () => openDetail(g.id));
      foot.appendChild(dBtn);
      body.appendChild(foot);
      card.append(cover, body);
      grid.appendChild(card);
    });
    root.appendChild(grid);
  }

  const RENDERERS = {
    switch: renderSwitchView,
    clean: renderCleanView,
    poki: renderPokiView,
    portal: renderPortalView,
    arcade: renderArcadeView,
    zine: renderZineView,
  };

  function renderStyleBar() {
    const wrap = $('style-pills');
    wrap.innerHTML = '';
    DATA.styles.forEach(st => {
      const b = el('button', 'style-pill' + (st.id === activeStyle ? ' active' : ''), `${st.icon} ${st.label}`);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(st.id === activeStyle));
      b.title = st.desc;
      b.addEventListener('click', () => {
        activeStyle = st.id;
        document.body.dataset.style = st.id;
        try { localStorage.setItem(STORAGE_KEY, st.id); } catch (e) {}
        try {
          const u = new URL(location.href);
          u.searchParams.set('style', st.id);
          history.replaceState(null, '', u.pathname + u.search + u.hash);
        } catch (e) {}
        renderStyleBar();
        renderStage();
      });
      wrap.appendChild(b);
    });
    const cur = DATA.styles.find(s => s.id === activeStyle);
    $('current-style-desc').textContent = cur ? `当前风格：${cur.label} — ${cur.desc}` : '';
  }

  function renderStage() {
    document.body.dataset.style = activeStyle;
    const root = $('stage-root');
    root.innerHTML = '';
    const games = getFilteredGames();
    const fn = RENDERERS[activeStyle] || renderSwitchView;
    fn(root, games);
  }

  // ==================== 详情弹窗（支持 #game/<id>） ====================
  const modal = $('detail-modal');
  function openDetail(id, pushHash = true) {
    const g = DATA.games.find(x => x.id === id);
    if (!g) return;
    window.GameCovers.renderCover($('detail-media'), g);

    const badges = $('detail-badges');
    badges.innerHTML = '';
    if (g.badge) badges.appendChild(el('span', badgeClass(g.badgeStyle), g.badge));
    if (g.notice) badges.appendChild(el('span', 'hub-badge warn', g.notice));
    (g.platforms || []).forEach(p => badges.appendChild(el('span', 'hub-badge', p)));

    $('detail-title').textContent = g.title;
    $('detail-tagline').textContent = g.tagline || g.summary || '';

    const actions = $('detail-actions');
    actions.innerHTML = '';
    actions.appendChild(makePlayButton(g, '▶ 立即开始游戏'));

    const specs = $('detail-specs');
    specs.innerHTML = '';
    (g.specs || []).forEach(sp => {
      const box = el('div', 'spec-box');
      box.append(el('small', '', sp.label), el('strong', '', sp.value));
      specs.appendChild(box);
    });

    const content = $('detail-content');
    content.innerHTML = '';
    if (g.paragraphs && g.paragraphs.length) {
      content.appendChild(el('h3', '', '游戏简介'));
      g.paragraphs.forEach(p => content.appendChild(el('p', '', p)));
    }
    if (g.highlights && g.highlights.length) {
      content.appendChild(el('h3', '', '核心亮点'));
      const ul = el('ul');
      g.highlights.forEach(h => ul.appendChild(el('li', '', h)));
      content.appendChild(ul);
    }

    if (pushHash && location.hash !== `#game/${id}`) {
      history.replaceState(null, '', location.pathname + location.search + `#game/${id}`);
    }
    if (!modal.open) modal.showModal();
  }

  function closeDetail() {
    if (modal.open) modal.close();
    if (location.hash.startsWith('#game/')) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  $('detail-close').addEventListener('click', closeDetail);
  modal.addEventListener('click', e => { if (e.target === modal) closeDetail(); });
  modal.addEventListener('cancel', e => { e.preventDefault(); closeDetail(); });

  const guideModal = $('guide-modal');
  $('btn-guide').addEventListener('click', () => guideModal.showModal());
  $('guide-close').addEventListener('click', () => guideModal.close());
  $('guide-ok').addEventListener('click', () => guideModal.close());
  guideModal.addEventListener('click', e => { if (e.target === guideModal) guideModal.close(); });

  $('search-input').addEventListener('input', e => {
    searchQuery = e.target.value;
    renderStage();
  });

  function syncFromHash() {
    const m = location.hash.match(/^#game\/(.+)$/);
    if (m) openDetail(decodeURIComponent(m[1]), false);
  }
  addEventListener('hashchange', syncFromHash);

  // 初始化
  $('brand-mark').textContent = DATA.site.brandMark;
  $('site-title').textContent = DATA.site.title;
  $('site-subtitle').textContent = DATA.site.subtitle;
  $('footer-title').textContent = `${DATA.site.title} · ${DATA.site.subtitle}`;
  $('footer-desc').textContent = DATA.site.footerDesc;

  renderStyleBar();
  renderStage();
  syncFromHash();
})();
