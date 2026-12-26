/*
 * =====================================================================
 * 游戏主页唯一数据配置中心 (data/games.js)
 * ---------------------------------------------------------------------
 * 后续新增小游戏时，只需：
 *   1. 把小游戏静态文件放到 ./games/<新游戏目录>/
 *   2. 在下方 games 数组里复制一个对象并填入信息
 * 全部 6 种 UI 风格（Switch 掌机 / 清爽大厅 / 极简直达 / 综合门户 / 复古街机 / 潮玩手账）
 * 都会自动同步渲染，无需修改 index.html / hub.css / hub.js。
 *
 * 若某款游戏需要暂时关闭（例如纯联机游戏暂无法在 GitHub Pages 上运行），
 * 只需把 enabled 设为 false 并填写 disabledReason 即可置灰锁定。
 * =====================================================================
 */
window.GAME_HUB_DATA = {
  site: {
    brandMark: 'MG',
    title: '烟斗小游戏',
    subtitle: 'MINI GAMES LAB',
    footerDesc: '纯静态零构建 · 多风格可切换 3D 小游戏合集 · 持续收录原创脑洞新作',
  },

  // 顶部可一键切换的 6 套主页风格（支持 ?style=<id> 直链与 localStorage 记忆）
  styles: [
    {
      id: 'switch',
      icon: '🕹️',
      label: 'Switch 掌机',
      desc: '每款游戏都是一台独立横置 Switch 掌机：手机一栏一个，电脑双列自适应',
    },
    {
      id: 'clean',
      icon: '✨',
      label: '清爽大厅',
      desc: '现代明亮浅色毛玻璃卡片合集，支持分类筛选与详情速览',
    },
    {
      id: 'poki',
      icon: '🚀',
      label: '极简直达',
      desc: '高饱和大封面磁贴流，点封面一键秒开游戏，零多余文字干扰',
    },
    {
      id: 'portal',
      icon: '🌐',
      label: '综合门户',
      desc: '深空黑金杂志风：顶部焦点推荐大图 + 即玩小游戏 + 网游导览扩展专栏',
    },
    {
      id: 'arcade',
      icon: '👾',
      label: '复古街机',
      desc: '暗夜霓虹街机厅灯箱机柜，带扫描线、投币编号与 PRESS START 按键',
    },
    {
      id: 'zine',
      icon: '🎨',
      label: '潮玩手账',
      desc: '温暖手账纸底 + 粗黑描边波普硬阴影与贴纸角标，俏皮醒目',
    },
  ],

  // 分类筛选（供 Switch / 清爽大厅 / 综合门户等风格使用）
  filters: [
    { id: 'all', label: '全部游戏' },
    { id: 'action', label: '动作闪避', match: item => item.tags.some(t => /动作|闪避|物理/.test(t)) },
    { id: 'funny', label: '搞笑闯关', match: item => item.tags.some(t => /搞笑|闯关|收集/.test(t)) },
    { id: 'duel', label: '武侠对决', match: item => item.tags.some(t => /武侠|对决|相扑|AI/.test(t)) },
  ],

  // 全部自研小游戏列表（唯一数据源）
  games: [
    {
      id: 'dodge-a-bullet',
      enabled: true,
      featured: true,
      code: '01',
      title: '躲避子弹 3D · 猪笼城寨',
      shortTitle: '躲避子弹 3D',
      tagline: '双脚锁地只弯腰，在《功夫》猪笼城寨躲避民国枪手交叉火力',
      summary: '站在青石圆础上，通过 120Hz 弹簧脊椎物理与屈膝铁板桥 IK 闪避 4 名礼帽西装枪手的子弹，支持 4 位高清 PBR 主角热切换。',
      badge: '功夫 3D',
      badgeStyle: 'gold',
      notice: '',
      controls: '拖拽 / 方向键 / WASD 弯腰闪避',
      playUrl: './games/dodge-a-bullet/',
      coverTheme: 'pig-sty-gun',
      // 若以后准备了自定义 16:9 封面图，取消下行注释即可替换 Canvas 封面：
      // coverImage: './assets/covers/dodge-a-bullet.jpg',
      accent: '#f0b951',
      joycon: { left: '#e6392e', right: '#f5b335' },
      platforms: ['Web 3D', '手机触屏', 'PC 键盘'],
      tags: ['3D 物理', '动作闪避', '功夫城寨', '4角色切换'],
      specs: [
        { label: '游玩方式', value: '即点即玩（单机）' },
        { label: '操作方式', value: '拖拽 / WASD / 方向键' },
        { label: '主角阵容', value: '4 位 PBR 高模热切换' },
        { label: '场景主题', value: '猪笼城寨（夕照 / 夜灯）' },
      ],
      paragraphs: [
        '《躲避子弹 3D · 猪笼城寨》把经典的“后仰躲子弹”街机玩法搬进了 1940 年代功夫风四层筒子楼大院：正前方「豬籠城寨」青砖牌坊下，四名穿戴黑色高顶礼帽、黑西装与白衬衫黑领带的复古枪手轮番开火。',
        '每颗子弹在发射前都会经过 97 姿态网格的可解性预判，杜绝无解必死局；紧贴身体 16 厘米内闪过即可触发「极限擦弹」火花粒子与连击音效。',
      ],
      highlights: [
        '120Hz 级联欠阻尼弹簧脊椎 + 屈膝铁板桥双骨 IK，手感弹韧真实',
        '右上角支持 4 位高清 PBR 主角按需加载与实时热切换',
        '实时红/青白预警轨迹线 + 极限擦弹火花粒子与 WebAudio 音效',
        '240Hz Verlet 布娃娃子弹时间倒地 + 5 机位音爆气浪重播',
      ],
    },
    {
      id: 'poop10',
      enabled: true,
      featured: true,
      code: '02',
      title: '拉拉粑粑 3D · 奇幻闯关',
      shortTitle: '拉拉粑粑 3D',
      tagline: '按住控重心、起身躲水流障碍，挑战 6 大脑洞厕所章节',
      summary: '从荒废公园、午夜公厕到火山边缘、南极冰洞、云间漫步与宇宙空间站！手绘揉皱厕纸 UI、5 大魔性角色与万物图鉴等你收集。',
      badge: '搞笑闯关',
      badgeStyle: 'amber',
      notice: '',
      controls: '长按屏幕 / 鼠标左键 控重心与起身躲水',
      playUrl: './games/poop10/',
      coverTheme: 'toilet-poop',
      accent: '#ff9ec8',
      joycon: { left: '#ffd12e', right: '#29b6f6' },
      platforms: ['Web 3D', '竖屏手机优化', 'PC 鼠标'],
      tags: ['搞笑闯关', '收集图鉴', '3D 物理', '魔性语音'],
      specs: [
        { label: '关卡章节', value: '6 大主题场景 × 3 小关' },
        { label: '操作方式', value: '单指长按 / 松手起身' },
        { label: '角色与收集', value: '5 位程序化角色 + 万物图鉴' },
        { label: 'UI 风格', value: '手绘揉皱厕纸 9-Slice' },
      ],
      paragraphs: [
        '《拉拉粑粑 3D · 奇幻闯关》是一款脑洞大开的轻量化 3D 搞笑平衡闯关小游戏。玩家需要长按蹲姿稳住晃动重心指针，同时盯紧沟槽里突如其来的水流障碍——及时起身闪避，撞上小黄鸭还能额外加生命！',
        '6 大章节各有专属环境机制：荒废公园、午夜公厕、会喷火球的火山边缘、打滑加速的南极冰洞、雷云高空的云间漫步，以及低重力漂浮的宇宙空间站，配齐搞笑语音与双段切换程序 BGM。',
      ],
      highlights: [
        '极简操作：只需鼠标左键 / 手机单指按住与松手即可完整通关',
        '真实沟槽水流碰撞物理，包含小黄鸭、彩虹鸭、保龄球与隐藏成就',
        '笑脸黄豆 / 方块人 / 马里奥大叔 / 乐高 / 熊猫头 5 位超轻程序化角色',
        '手绘透明底 WebP 九宫格厕纸 UI 与多语言界面（内置简体中文默认）',
      ],
    },
    {
      id: 'palm-sumo',
      enabled: true,
      featured: true,
      code: '03',
      title: '竹巅对掌 · 内力争锋',
      shortTitle: '竹巅对掌',
      tagline: '水墨竹林云海之巅，240Hz 对称物理 4 档 AI 内力博弈',
      summary: '站在弹性青竹杠两端角力：松手蓄气、上滑实推、下滑撤手卸力、左右调宽防穿掌，顶死双掌触发 4.0 秒太极气眼狂点拼内力！',
      badge: 'AI 单机版',
      badgeStyle: 'jade',
      notice: '在线 1v1 暂关 · 开放 4 档 AI',
      controls: '上滑实推 / 下滑撤手 / 左右调宽 / 连点拼内力',
      playUrl: './games/palm-sumo/',
      coverTheme: 'bamboo-sumo',
      accent: '#24b399',
      joycon: { left: '#00c3e3', right: '#ff4554' },
      platforms: ['Web 3D', '手机触屏', 'PC 键鼠'],
      tags: ['武侠对决', '手推相扑', 'AI 对战', '3D 物理'],
      specs: [
        { label: '联机状态', value: '在线 1v1 暂关（静态托管）' },
        { label: '开放模式', value: '4 档 AI 对战（1局 / BO3）' },
        { label: '物理内核', value: '240Hz 真实重心与下盘稳度' },
        { label: '操作方式', value: '单指拖拽 / 键盘方向键' },
      ],
      paragraphs: [
        '站在云海之上的弹性青竹杠两端，你与对手脚踝锁桩、以双掌虚实相交角力。松手收掌蓄气、上滑实推破功、下滑撤手卸力、左右调节掌宽——削弱对手下盘稳度并让其失去平衡跌落竹巅即可取胜！',
        '由于 GitHub Pages 为纯静态托管环境，依赖 Node.js WebSocket 服务器的「在线 1v1 切磋」已暂时关闭，完整保留纯前端 240Hz 对称物理与 4 档难度 AI（新手到读心大师）随时开战。',
      ],
      highlights: [
        '真实倒立摆物理重心 + 下盘稳度（3 命制），对手内力隐匿更具心理博弈',
        '双掌顶死 0.85 秒触发 4.0 秒太极气眼狂点死斗，胜负悬念拉满',
        '17 关节 Verlet 布娃娃坠崖演出 + 程序化武侠打击音效',
        '已适配纯静态 GitHub Pages 环境，无任何断连报错',
      ],
    },
  ],

  // 扩展栏目示例（仅在「综合门户 portal」风格下展示，体现模块化扩展能力）
  extraNetgames: [
    {
      id: 'naraka-guide',
      title: '《永劫无间》东方武侠动作竞技网游',
      tagline: '飞索穿梭 × 冷兵器猜拳振刀，60 人快节奏东方武侠竞技',
      summary: '网易 24 工作室打造的东方奇幻武侠多人动作竞技游戏，以高自由度飞索位移与“普攻 / 蓄力 / 振刀”三元克制为核心乐趣。',
      badge: '网游导览',
      coverTheme: 'wuxia-crimson',
      platforms: ['PC', 'PS5', 'Xbox', '手游'],
      tags: ['武侠动作', '多人竞技', '冷兵器博弈'],
      externalUrl: 'https://www.yjwujian.cn/',
      externalLabel: '前往官方网站 ↗',
      highlights: [
        '独创全地图自由飞索系统，实现立体追击与脱战',
        '清晰的普攻 / 蓄力 / 振刀三元冷兵器博弈',
      ],
    },
    {
      id: 'valorant-guide',
      title: '《无畏契约》5v5 英雄战术射击网游',
      tagline: '精准枪法 × 英雄技能协同，高竞技性爆破攻防对抗',
      summary: '结合硬核短 TTK 战术射击与多元特工技能体系，强调地图控制、经济规划与团队道具配合的 5v5 竞技网游。',
      badge: '网游导览',
      coverTheme: 'tactical-cyan',
      platforms: ['PC', '主机'],
      tags: ['5v5 战术射击', '电子竞技'],
      externalUrl: 'https://val.qq.com/',
      externalLabel: '前往国服官网 ↗',
      highlights: [
        '硬核急停爆头反馈与清晰的高对比度画面可读性',
        '四大职责特工技能分工明确，攻防博弈套路丰富',
      ],
    },
  ],

  /*
   * ===================== 快速新增小游戏模板 =====================
   * 复制下方对象粘贴到 games[] 数组末尾即可自动出现在全部 6 套风格中：
   *
   * {
   *   id: 'new-game-slug',
   *   enabled: true,            // 若需暂时关闭（如联机服未部署），改为 false
   *   disabledReason: '',       // enabled: false 时显示的原因，如 '联机服务维护中'
   *   featured: false,
   *   code: '04',
   *   title: '新游戏完整名称',
   *   shortTitle: '新游戏简称',
   *   tagline: '一句话卖点（15~26 字最佳）',
   *   summary: '卡片简短介绍（1~2 句）',
   *   badge: '新品',
   *   badgeStyle: 'gold',       // 'gold' | 'amber' | 'jade' | 'default'
   *   notice: '',               // 可选状态角标，如 'AI 单机版'
   *   controls: '点击 / 滑动',
   *   playUrl: './games/new-game-slug/',
   *   coverTheme: 'arcade-violet', // 'pig-sty-gun' | 'toilet-poop' | 'bamboo-sumo' | 'wuxia-crimson' | 'tactical-cyan' | 'arcade-violet'
   *   // coverImage: './assets/covers/new-game.jpg', // 可选自定义 16:9 封面
   *   accent: '#a78bfa',
   *   joycon: { left: '#7c3aed', right: '#ec4899' }, // Switch 掌机左右手柄专属配色
   *   platforms: ['Web', '手机 / PC'],
   *   tags: ['休闲', '动作闪避'],
   *   specs: [{ label: '操作方式', value: '点击 / 滑动' }],
   *   paragraphs: ['详细简介段落...'],
   *   highlights: ['特色亮点 1', '特色亮点 2'],
   * }
   */
};
