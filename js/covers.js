/* 双模式高清 16:9 封面渲染引擎：有 coverImage 时加载图片，否则按 coverTheme 用 Canvas 绘制 */
(() => {
  'use strict';

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  // 1. 躲避子弹 3D · 猪笼城寨
  function drawPigStyGun(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2c3d63');
    sky.addColorStop(0.52, '#a96f62');
    sky.addColorStop(1, '#201815');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    const sun = g.createRadialGradient(w * 0.5, h * 0.44, 12, w * 0.5, h * 0.44, h * 0.62);
    sun.addColorStop(0, 'rgba(255,226,158,0.94)');
    sun.addColorStop(0.35, 'rgba(244,165,98,0.46)');
    sun.addColorStop(1, 'rgba(244,165,98,0)');
    g.fillStyle = sun;
    g.fillRect(0, 0, w, h);

    const drawWing = (x, ww) => {
      g.fillStyle = '#211c1a';
      g.fillRect(x, h * 0.12, ww, h * 0.88);
      for (let fl = 0; fl < 4; fl++) {
        const y = h * (0.18 + fl * 0.19);
        g.fillStyle = '#3a302b';
        g.fillRect(x, y + h * 0.12, ww, 4);
        for (let c = 0; c < 3; c++) {
          const wx = x + 16 + (c * (ww - 44)) / 2;
          g.fillStyle = (fl + c) % 2 === 0 ? 'rgba(255,204,112,0.62)' : 'rgba(20,16,14,0.65)';
          g.fillRect(wx, y, 24, 34);
        }
      }
    };
    drawWing(0, w * 0.24);
    drawWing(w * 0.76, w * 0.24);

    g.fillStyle = '#1b1614';
    g.fillRect(w * 0.30, h * 0.28, w * 0.40, h * 0.72);
    g.fillStyle = '#2c221d';
    g.fillRect(w * 0.26, h * 0.24, w * 0.48, h * 0.06);
    g.fillStyle = '#c89b44';
    roundRect(g, w * 0.39, h * 0.32, w * 0.22, h * 0.105, 6);
    g.strokeStyle = '#e5be6a';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#e5be6a';
    g.font = `bold ${Math.round(h * 0.058)}px "KaiTi","STKaiti","Microsoft YaHei",serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('豬籠城寨', w * 0.5, h * 0.372);

    [w * 0.305, w * 0.695].forEach(lx => {
      const glow = g.createRadialGradient(lx, h * 0.42, 4, lx, h * 0.42, 44);
      glow.addColorStop(0, 'rgba(255,80,48,0.85)');
      glow.addColorStop(1, 'rgba(255,80,48,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(lx, h * 0.42, 44, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#d9281e';
      g.beginPath();
      g.ellipse(lx, h * 0.42, 11, 14, 0, 0, Math.PI * 2);
      g.fill();
    });

    [0.37, 0.455, 0.545, 0.63].forEach(px => {
      const cx = w * px;
      const gy = h * 0.74;
      g.fillStyle = '#0d0e12';
      g.fillRect(cx - 12, gy - 54, 24, 54);
      g.fillStyle = '#f3f5f8';
      g.beginPath();
      g.moveTo(cx - 6, gy - 54);
      g.lineTo(cx + 6, gy - 54);
      g.lineTo(cx, gy - 32);
      g.closePath();
      g.fill();
      g.fillStyle = '#0c0d10';
      g.fillRect(cx - 1.5, gy - 54, 3, 18);
      g.fillStyle = '#d4a682';
      g.beginPath();
      g.arc(cx, gy - 64, 8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#0b0c10';
      g.fillRect(cx - 13, gy - 71, 26, 4);
      g.fillRect(cx - 8, gy - 90, 16, 20);
    });

    // 金色高速子弹与音爆气浪 + 预警轨迹线
    const bx = w * 0.69;
    const by = h * 0.54;
    g.strokeStyle = 'rgba(255,48,48,0.75)';
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(w * 0.14, h * 0.41);
    g.lineTo(bx, by);
    g.stroke();

    g.strokeStyle = 'rgba(255,244,200,0.48)';
    g.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const t = i / 4;
      const rx = bx - 30 - i * 44;
      const ry = by - 7 - i * 10;
      g.beginPath();
      g.ellipse(rx, ry, 7 + t * 8, 16 + t * 18, -0.22, 0, Math.PI * 2);
      g.stroke();
    }

    g.save();
    g.translate(bx, by);
    g.rotate(0.22);
    const bGrad = g.createLinearGradient(-28, 0, 28, 0);
    bGrad.addColorStop(0, '#c87e28');
    bGrad.addColorStop(0.65, '#ffe082');
    bGrad.addColorStop(1, '#fff6d6');
    g.fillStyle = bGrad;
    g.beginPath();
    g.moveTo(-26, -8);
    g.lineTo(10, -8);
    g.quadraticCurveTo(32, 0, 10, 8);
    g.lineTo(-26, 8);
    g.closePath();
    g.fill();
    g.restore();
  }

  // 2. 拉拉粑粑 3D · 奇幻闯关
  function drawToiletPoop(g, w, h) {
    // 明亮搞笑的公厕暖瓷砖渐变
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#3a6f7f');
    bg.addColorStop(0.48, '#629ca8');
    bg.addColorStop(1, '#d8c593');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // 墙面瓷砖格线
    g.strokeStyle = 'rgba(255,255,255,0.16)';
    g.lineWidth = 1.5;
    for (let x = 0; x < w; x += 54) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h * 0.58);
      g.stroke();
    }
    for (let y = 0; y < h * 0.58; y += 36) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }

    // 左右厕所隔板
    g.fillStyle = '#4e6f7d';
    g.fillRect(0, 0, w * 0.16, h * 0.56);
    g.fillRect(w * 0.84, 0, w * 0.16, h * 0.56);
    g.fillStyle = '#36505b';
    g.fillRect(w * 0.16 - 5, 0, 5, h * 0.56);
    g.fillRect(w * 0.84, 0, 5, h * 0.56);

    // 地板与中央湛蓝冲水沟槽
    const floor = g.createLinearGradient(0, h * 0.55, 0, h);
    floor.addColorStop(0, '#e6d39d');
    floor.addColorStop(1, '#b89f61');
    g.fillStyle = floor;
    g.fillRect(0, h * 0.55, w, h * 0.45);

    const trench = g.createLinearGradient(0, h * 0.62, 0, h * 0.78);
    trench.addColorStop(0, '#1875b8');
    trench.addColorStop(0.45, '#4fc3f7');
    trench.addColorStop(1, '#0b4f82');
    g.fillStyle = trench;
    g.fillRect(0, h * 0.61, w, h * 0.17);

    // 水花浪纹
    g.strokeStyle = 'rgba(235,250,255,0.75)';
    g.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const wx = 30 + i * 108;
      g.beginPath();
      g.moveTo(wx, h * 0.68);
      g.quadraticCurveTo(wx + 24, h * 0.635, wx + 48, h * 0.68);
      g.stroke();
    }

    // 闪耀黄金光环
    const cx = w * 0.34;
    const cy = h * 0.47;
    const halo = g.createRadialGradient(cx, cy, 8, cx, cy, 120);
    halo.addColorStop(0, 'rgba(255,238,140,0.88)');
    halo.addColorStop(0.45, 'rgba(255,194,56,0.34)');
    halo.addColorStop(1, 'rgba(255,194,56,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, 120, 0, Math.PI * 2);
    g.fill();

    // 三层螺旋黄金便便
    g.save();
    g.translate(cx, h * 0.60);
    const drawTier = (rx, ry, oy, c1, c2) => {
      const gr = g.createLinearGradient(-rx, oy - ry, rx, oy + ry);
      gr.addColorStop(0, c1);
      gr.addColorStop(1, c2);
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(0, oy, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#6e4500';
      g.lineWidth = 2.5;
      g.stroke();
    };
    drawTier(52, 22, 0, '#ffe47a', '#c98800');
    drawTier(39, 18, -24, '#ffeb94', '#d19000');
    drawTier(25, 14, -44, '#fff1ad', '#d69900');
    // 顶部卷尖
    g.fillStyle = '#ffe985';
    g.beginPath();
    g.moveTo(-12, -52);
    g.quadraticCurveTo(2, -88, 18, -72);
    g.quadraticCurveTo(10, -64, 12, -52);
    g.closePath();
    g.fill();
    g.strokeStyle = '#6e4500';
    g.lineWidth = 2.5;
    g.stroke();
    // 闪亮表情
    g.fillStyle = '#3f2800';
    g.beginPath();
    g.arc(-13, -24, 5, 0, Math.PI * 2);
    g.arc(13, -24, 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#3f2800';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, -16, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    g.restore();

    // 漂浮的呆萌小黄鸭（奖励）
    const dx = w * 0.72;
    const dy = h * 0.62;
    g.save();
    g.translate(dx, dy);
    g.fillStyle = '#ffd52e';
    g.strokeStyle = '#8a5d00';
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(0, 0, 38, 22, -0.05, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(-18, -26, 20, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // 鸭嘴
    g.fillStyle = '#ff7b1c';
    g.beginPath();
    g.ellipse(-38, -24, 12, 6, 0.1, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // 眼睛
    g.fillStyle = '#222';
    g.beginPath();
    g.arc(-23, -30, 3.5, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 头顶粉色重心安全条 HUD 示意
    const gw = 190;
    const gx = w * 0.5 - gw * 0.5;
    const gy = h * 0.17;
    g.fillStyle = 'rgba(15,23,42,0.58)';
    roundRect(g, gx, gy, gw, 16, 8);
    g.fill();
    g.fillStyle = '#ff9ec8';
    roundRect(g, gx + 54, gy, 82, 16, 6);
    g.fill();
    g.fillStyle = '#fff';
    roundRect(g, gx + 92, gy - 4, 6, 24, 3);
    g.fill();

    // 星星点缀
    const drawStar = (sx, sy, r, color) => {
      g.fillStyle = color;
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.38;
        const a = (i * Math.PI) / 4;
        if (i === 0) g.moveTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
        else g.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
      }
      g.closePath();
      g.fill();
    };
    drawStar(w * 0.23, h * 0.29, 13, '#fff59d');
    drawStar(w * 0.48, h * 0.35, 10, '#ffecb3');
    drawStar(w * 0.78, h * 0.30, 12, '#fff59d');
  }

  // 3. 竹巅对掌 · 内力争锋
  function drawBambooSumo(g, w, h) {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#102826');
    bg.addColorStop(0.55, '#1d4d46');
    bg.addColorStop(1, '#0d191a');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    const moon = g.createRadialGradient(w * 0.5, h * 0.34, 8, w * 0.5, h * 0.34, h * 0.55);
    moon.addColorStop(0, 'rgba(232,248,240,0.68)');
    moon.addColorStop(0.4, 'rgba(130,218,198,0.24)');
    moon.addColorStop(1, 'rgba(130,218,198,0)');
    g.fillStyle = moon;
    g.fillRect(0, 0, w, h);

    for (let i = 0; i < 16; i++) {
      const x = (i / 15) * w + Math.sin(i * 3.1) * 18;
      const bw = 6 + (i % 3) * 5;
      g.fillStyle = `rgba(10,24,22,${0.30 + (i % 4) * 0.14})`;
      g.fillRect(x, 0, bw, h);
    }

    g.fillStyle = '#183a2d';
    g.fillRect(w * 0.24, h * 0.69, w * 0.52, h * 0.06);
    g.fillStyle = '#2f7a5e';
    g.fillRect(w * 0.26, h * 0.69, w * 0.48, h * 0.018);

    const cx = w * 0.5;
    const cy = h * 0.44;
    for (let r = 1; r <= 4; r++) {
      g.strokeStyle = `rgba(245,202,99,${0.66 - r * 0.13})`;
      g.lineWidth = 4 - r * 0.6;
      g.beginPath();
      g.arc(cx, cy, r * 30, 0, Math.PI * 2);
      g.stroke();
    }
    const burst = g.createRadialGradient(cx, cy, 2, cx, cy, 58);
    burst.addColorStop(0, '#fff7d4');
    burst.addColorStop(0.4, 'rgba(245,202,99,0.78)');
    burst.addColorStop(1, 'rgba(245,202,99,0)');
    g.fillStyle = burst;
    g.beginPath();
    g.arc(cx, cy, 58, 0, Math.PI * 2);
    g.fill();

    const drawFighter = (fx, dir, tint) => {
      g.fillStyle = tint;
      g.beginPath();
      g.arc(fx, h * 0.34, 18, 0, Math.PI * 2);
      g.fill();
      g.save();
      g.translate(fx, h * 0.54);
      g.rotate(dir * 0.16);
      roundRect(g, -22, -46, 44, 92, 16);
      g.fill();
      g.restore();
      g.strokeStyle = tint;
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(fx + dir * 10, h * 0.44);
      g.lineTo(cx - dir * 10, cy);
      g.stroke();
      g.beginPath();
      g.moveTo(fx - 12, h * 0.60);
      g.lineTo(fx - dir * 24, h * 0.69);
      g.stroke();
      g.beginPath();
      g.moveTo(fx + 12, h * 0.60);
      g.lineTo(fx + dir * 12, h * 0.69);
      g.stroke();
    };
    drawFighter(w * 0.34, 1, '#0e2c26');
    drawFighter(w * 0.66, -1, '#471817');
  }

  // 4. 通用武侠绯红主题
  function drawWuxiaCrimson(g, w, h) {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#230d12');
    bg.addColorStop(0.55, '#691b22');
    bg.addColorStop(1, '#120a0e');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w * 0.65, h * 0.38, 10, w * 0.65, h * 0.38, w * 0.48);
    glow.addColorStop(0, 'rgba(255,190,108,0.45)');
    glow.addColorStop(1, 'rgba(255,80,60,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,214,132,0.85)';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(w * 0.48, h * 0.62, h * 0.56, Math.PI * 1.15, Math.PI * 1.88);
    g.stroke();
    g.strokeStyle = 'rgba(255,112,86,0.55)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(w * 0.48, h * 0.62, h * 0.66, Math.PI * 1.22, Math.PI * 1.92);
    g.stroke();
    for (let i = 0; i < 28; i++) {
      g.fillStyle = `rgba(255,196,120,${0.2 + (i % 5) * 0.14})`;
      g.beginPath();
      g.arc((i * 73) % w, (i * 41) % h, 2 + (i % 3), 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(255,232,196,0.92)';
    g.font = `900 ${Math.round(h * 0.14)}px "KaiTi","STKaiti","Microsoft YaHei",serif`;
    g.textAlign = 'left';
    g.textBaseline = 'bottom';
    g.fillText('武侠竞技', w * 0.07, h * 0.84);
  }

  // 5. 通用战术青蓝主题
  function drawTacticalCyan(g, w, h) {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0a1628');
    bg.addColorStop(0.55, '#12384f');
    bg.addColorStop(1, '#09111c');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,70,85,0.18)';
    g.beginPath();
    g.moveTo(w * 0.62, 0);
    g.lineTo(w, 0);
    g.lineTo(w * 0.78, h);
    g.lineTo(w * 0.40, h);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(64,230,220,0.28)';
    g.lineWidth = 1.5;
    for (let x = 0; x < w; x += 48) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x - 100, h);
      g.stroke();
    }
    const cx = w * 0.66;
    const cy = h * 0.46;
    g.strokeStyle = 'rgba(255,95,109,0.85)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy, 42, 0, Math.PI * 2);
    g.stroke();
    [[-64, -30], [30, 64]].forEach(([a, b]) => {
      g.beginPath();
      g.moveTo(cx + a, cy);
      g.lineTo(cx + b, cy);
      g.stroke();
      g.beginPath();
      g.moveTo(cx, cy + a);
      g.lineTo(cx, cy + b);
      g.stroke();
    });
    g.fillStyle = '#eaf7ff';
    g.font = `900 ${Math.round(h * 0.13)}px "Microsoft YaHei",system-ui,sans-serif`;
    g.textAlign = 'left';
    g.textBaseline = 'bottom';
    g.fillText('5V5 战术', w * 0.07, h * 0.84);
  }

  // 6. 默认街机紫霓虹主题
  function drawDefault(g, w, h) {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#1d1636');
    bg.addColorStop(1, '#0d1420');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const orb = g.createRadialGradient(w * 0.7, h * 0.3, 10, w * 0.7, h * 0.3, w * 0.5);
    orb.addColorStop(0, 'rgba(138,108,255,0.45)');
    orb.addColorStop(1, 'rgba(138,108,255,0)');
    g.fillStyle = orb;
    g.fillRect(0, 0, w, h);
  }

  const THEMES = {
    'pig-sty-gun': drawPigStyGun,
    'toilet-poop': drawToiletPoop,
    'bamboo-sumo': drawBambooSumo,
    'wuxia-crimson': drawWuxiaCrimson,
    'tactical-cyan': drawTacticalCyan,
    'arcade-violet': drawDefault,
  };

  function makeCanvas(theme) {
    const cv = document.createElement('canvas');
    cv.width = 640;
    cv.height = 360;
    const g = cv.getContext('2d');
    const fn = THEMES[theme] || drawDefault;
    fn(g, cv.width, cv.height);
    return cv;
  }

  function renderCover(container, item) {
    container.innerHTML = '';
    if (item.coverImage) {
      const img = document.createElement('img');
      img.src = item.coverImage;
      img.alt = item.title;
      img.loading = 'lazy';
      img.onerror = () => {
        container.innerHTML = '';
        container.appendChild(makeCanvas(item.coverTheme));
      };
      container.appendChild(img);
      return;
    }
    container.appendChild(makeCanvas(item.coverTheme));
  }

  window.GameCovers = { renderCover };
})();
