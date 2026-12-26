/* Dodge a Bullet 3D — Core game loop, PBR protagonist rig, physics IK, graze mechanics, ragdoll & 5-cam replay */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const FONT = '"PingFang SC","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif';
  const HASHTAG = '#躲避子弹3D';

  // ---- Combat & difficulty ramp constants ----
  const BULLET_SPEED_START = 3.2;
  const BULLET_SPEED_MAX = 6.5;
  const FIRE_INTERVAL_START = 1.6;
  const FIRE_INTERVAL_MIN = 0.45;
  const FIRE_JITTER = 0.3;
  const RAMP_TIME = 70;
  const FIRST_SHOT_DELAY = 1.15;
  const AIM_SPREAD = 0.1;
  const SHOOTERS = [
    [-2.7, 10.2], [-0.95, 11.7], [1.0, 11.3], [2.75, 9.8],
  ];
  const BULLET_R = 0.036;
  const BULLET_LEN = 0.21;
  const BULLET_NOSE = 0.5;
  const DODGE_Z = -1.6;
  const AIM_LINE_R = 0.0055;
  const REMOVE_Z = -14;
  const HIT_SHRINK = 0.85;
  const DODGE_MARGIN = 0.09;
  const GRAZE_DIST = 0.16; // Near-miss graze clearance threshold (meters)
  const POSE_DIRS = 24;
  const POSE_MAGS = [0.35, 0.6, 0.8, 1.0];
  const REACT_TIME = 0.45;
  const CLASH_TIME = 1.4;
  const AIM_TRIES = 12;
  const RETRY_DELAY = 0.15;
  const DRAG_FULL = 110;

  // ---- Spring spine & arm physics constants ----
  const WOBBLE_LEAN = [12, 0.3];
  const WOBBLE_SPINE = [40, 0.3];
  const WOBBLE_ARM = [9, 0.16];
  const WOBBLE_FORE = [11, 0.13];
  const WOBBLE_HIP = [13, 0.25];
  const LEAN_OVER = 1.2;
  const ARM_FLING = 0.07;
  const HIP_BOUNCE = 0.012;
  const HIP_BOUNCE_MAX = 0.06;
  const PHYS_DT = 1 / 120;
  const SETTLE_TIME = 0.75;
  const BEND_BACK = 1.35;
  const BEND_FWD = 1.4;
  const BEND_SIDE = 1.25;
  const SPINE_N = 6;
  const SPINE_SHARE = [0.8, 0.86, 0.9, 0.94, 0.97, 1.0, 1.3];
  const THIGH_BACK = Math.PI / 2;
  const HIP_COUNTER = 0.14;
  const ARM_ARCH_L = [0.15, -0.25, 1];
  const ARM_ARCH_R = [0.35, 1, -0.1];

  // ---- Verlet ragdoll constants ----
  const GRAVITY = 9.8;
  const RAG_DT = 1 / 240;
  const RAG_ITER = 16;
  const RAG_DAMP = 0.996;
  const RAG_STEP_MAX_V = 5;
  const RAG_FRICTION = 0.6;
  const RAG_BOUNCE = 0.15;
  const RAG_INHERIT = 0.4;
  const RAG_MAX_V = 2;
  const HIT_IMPULSE = 2.5;
  const HIT_IMPULSE_R = 0.25;
  const HIT_TOPPLE = 0.9;
  const KNEE_BUCKLE = 0.9;
  const KNEE_FWD = 0.03;
  const RAG_POINTS = [
    ['hip', 10, 0.11], ['sp2', 8, 0.12], ['sp4', 10, 0.12], ['neck', 3, 0.06], ['head', 5, 0.11],
    ['shL', 2, 0.06], ['shR', 2, 0.06], ['elL', 1.5, 0.05], ['elR', 1.5, 0.05], ['haL', 0.8, 0.04], ['haR', 0.8, 0.04],
    ['hipL', 6, 0.08], ['hipR', 6, 0.08], ['knL', 3.5, 0.06], ['knR', 3.5, 0.06],
    ['anL', 1.2, 0.05], ['anR', 1.2, 0.05], ['toeL', 0.4, 0.04], ['toeR', 0.4, 0.04],
  ];
  const RAG_MIN_DIST = [
    ['knL', 'sp4', 0.45], ['knR', 'sp4', 0.45], ['anL', 'sp4', 0.7], ['anR', 'sp4', 0.7],
    ['anL', 'neck', 0.85], ['anR', 'neck', 0.85],
  ];
  const RAG_LINKS = [
    ['hip', 'hipL', 1], ['hip', 'hipR', 1], ['hipL', 'hipR', 1], ['hip', 'sp2', 1], ['hipL', 'sp2', 1], ['hipR', 'sp2', 1],
    ['sp4', 'shL', 1], ['sp4', 'shR', 1], ['shL', 'shR', 1], ['sp4', 'neck', 1], ['neck', 'shL', 1], ['neck', 'shR', 1],
    ['sp2', 'sp4', 1], ['sp2', 'shL', 0.6], ['sp2', 'shR', 0.6],
    ['hip', 'sp4', 0.25], ['hipL', 'sp4', 0.25], ['hipR', 'sp4', 0.25],
    ['neck', 'head', 1], ['sp4', 'head', 0.4], ['shL', 'head', 0.2], ['shR', 'head', 0.2],
    ['shL', 'elL', 1], ['elL', 'haL', 1], ['shR', 'elR', 1], ['elR', 'haR', 1],
    ['hipL', 'knL', 1], ['knL', 'anL', 1], ['anL', 'toeL', 1], ['knL', 'toeL', 0.8],
    ['hipR', 'knR', 1], ['knR', 'anR', 1], ['anR', 'toeR', 1], ['knR', 'toeR', 0.8],
  ];

  // ---- Camera & replay constants ----
  const DEATH_SLOW = 0.22;
  const DEATH_SLOW_HOLD = 1.2;
  const RAG_SETTLE_TIME = 4;
  const DEATH_TIME = 2.8;
  const DEATH_CAM_DIST = 4.2;
  const DEATH_CAM_H = 1.7;
  const DEATH_CAM_ORBIT = 0.6;
  const OVER_VIEW_SHIFT = 0.24;
  const REPLAY_BEFORE = 3;
  const REPLAY_SHOTS = [
    { at: -3,   kind: 'orbit', a0: 3.05, spin: -0.1, dist: 3.1, h: 0.85 },
    { at: -2,   kind: 'shooter', i: 1, fov: 26 },
    { at: -1,   kind: 'orbit', a0: 0.6, spin: 0.3, dist: 2.3, h: 0.95 },
    { at: 0,    kind: 'orbit', a0: 1.6, spin: 0.2, dist: 2.1, h: 1.15 },
    { at: 0.45, kind: 'orbit', a0: 2.4, spin: 0.5, dist: 1.5, h: 4.2 },
  ];
  const WAKE_LEN = 2.2;
  const WAKE_R0 = 0.03;
  const WAKE_R1 = 0.13;
  const WAKE_OPACITY = 0.38;
  const RING_GAP = 0.45;
  const RING_LIFE = 2.6;
  const RING_R0 = 0.05;
  const RING_R1 = 0.32;
  const RING_OPACITY = 0.65;
  const CAM_POS = [0, 2.48, -2.4];
  const CAM_LOOK = [0, 0.72, 6];
  const CAM_POS_WIDE = [0, 3.05, -3.95];
  const CAM_LOOK_WIDE = [0, 0.72, 5];
  const CAM_FOV = 58;
  const CAM_FOV_WIDE = 52;
  const CAM_FOLLOW_X = 0.6;
  const CAM_FOLLOW_BACK = 1.0;
  const CAM_FOLLOW_T = 0.12;

  // ---- Renderer, Scene & Arena ----
  const cv = $('cv');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 450);

  const arena = window.buildArenaScene(scene, renderer);

  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  function setCamBase(){
    const wide = innerWidth >= innerHeight;
    camPos.fromArray(wide ? CAM_POS_WIDE : CAM_POS);
    camLook.fromArray(wide ? CAM_LOOK_WIDE : CAM_LOOK);
  }
  function resize(){
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? CAM_FOV : CAM_FOV_WIDE;
    setCamBase();
    camera.updateProjectionMatrix();
  }
  resize();
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  addEventListener('resize', resize);

  // ---- Quad Protagonist Catalog, On-Demand Loader & Hot-Swap Rig ----
  const HERO_CATALOG = {
    char1: { id: 'char1', label: '角色一', src: './js/hero-model.js?v=7' },
    char2: { id: 'char2', label: '角色二', src: './js/hero-model-2.js?v=7' },
    char3: { id: 'char3', label: '角色三', src: './js/hero-model-3.js?v=7' },
    char4: { id: 'char4', label: '角色四', src: './js/hero-model-4.js?v=7' },
  };
  const HERO_KEY = 'dodgeABullet.heroId.v4';
  let savedHero = null;
  try { savedHero = localStorage.getItem(HERO_KEY); } catch (e) {}
  const initialHeroId = HERO_CATALOG[savedHero] ? savedHero : 'char4';

  const UP = new THREE.Vector3(0, 1, 0);
  const rig = new THREE.Group();
  scene.add(rig);

  const fromB64 = str => {
    const bin = atob(str);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u.buffer;
  };

  const pendingScripts = {};
  function loadHeroScript(id){
    const entry = HERO_CATALOG[id];
    if (!entry) return Promise.reject(new Error('Unknown hero: ' + id));
    if (window.HERO_MODELS && window.HERO_MODELS[id]) return Promise.resolve(window.HERO_MODELS[id]);
    if (pendingScripts[id]) return pendingScripts[id];
    pendingScripts[id] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = entry.src;
      s.async = true;
      s.onload = () => {
        if (window.HERO_MODELS && window.HERO_MODELS[id]){
          resolve(window.HERO_MODELS[id]);
        } else {
          delete pendingScripts[id];
          reject(new Error('Hero model data missing for ' + id));
        }
      };
      s.onerror = () => {
        delete pendingScripts[id];
        reject(new Error('Failed to load ' + entry.src));
      };
      document.head.appendChild(s);
    });
    return pendingScripts[id];
  }

  // Mutable active character context & bone-derived proportions
  const builtHeroes = {};
  let activeHero = null;
  let modelNodes = [], modelRoot = null, person = null;
  let restWorldQ = new Map(), spineFrac = [0, 0.25, 0.5, 0.75, 1], DRIVE = [];
  let hipsBone = null, legOff = { L: new THREE.Vector3(), R: new THREE.Vector3() }, hipsParentInv = new THREE.Matrix4();
  let ANKLE_Y = 0.08, FOOT_X = 0.16, FOOT_Z = -0.02;
  const TOE = new THREE.Vector3(0.03, -0.06, 0.13);
  let HIP_Y = 0.92, HIP_X = 0.09, THIGH = 0.42, SHIN = 0.42;
  let SPINE_LEN = 0.55, SEG_LEN = SPINE_LEN / SPINE_N;
  let NECK_LEN = 0.10, HEAD_H = 0.24;
  let SHOULDER_W = 0.18, CLAVICLE_X = 0.05, SHOULDER_DROP = 0.06;
  let UPPER_ARM = 0.27, FOREARM = 0.22;

  const SPINE_BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'];
  const sa = new THREE.Vector3(), sb = new THREE.Vector3();
  const legHip = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  const legKnee = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  const spineAt = (f, out) => {
    const x = f * SPINE_N, k = Math.min(SPINE_N - 1, Math.floor(x));
    return out.lerpVectors(J[SPK[k]], J[SPK[k + 1]], x - k);
  };
  const spineDir = i => out => out.subVectors(spineAt(spineFrac[i + 1], sb), spineAt(spineFrac[i], sa));
  const jointDir = (a, b) => out => out.subVectors(J[b], J[a]);

  function buildHeroInstance(id){
    const MODEL = window.HERO_MODELS[id];
    const nodes = MODEL.nodes.map(n => {
      const o = n.name.startsWith('mixamorig:') ? new THREE.Bone() : new THREE.Object3D();
      o.name = n.name.replace('mixamorig:', '');
      o.position.fromArray(n.t);
      o.quaternion.fromArray(n.r);
      o.scale.fromArray(n.s);
      return o;
    });
    const root = new THREE.Group();
    MODEL.nodes.forEach((n, i) => (n.parent < 0 ? root : nodes[n.parent]).add(nodes[i]));

    const geo = new THREE.BufferGeometry();
    const unpack = (q, k) => {
      const src = new Uint16Array(fromB64(q.data));
      const out = new Float32Array(src.length);
      for (let i = 0; i < src.length; i++){
        const c = i % k;
        out[i] = q.min[c] + (src[i] / 65535) * (q.max[c] - q.min[c]);
      }
      return out;
    };
    geo.setAttribute('position', new THREE.BufferAttribute(unpack(MODEL.pos, 3), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(unpack(MODEL.uv, 2), 2));
    const nq = new Int8Array(fromB64(MODEL.nrm));
    const nrm = new Float32Array(nq.length);
    for (let i = 0; i < nq.length; i++) nrm[i] = nq[i] / 127;
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(fromB64(MODEL.jnt)), 4));
    const wq = new Uint8Array(fromB64(MODEL.wgt));
    const wf = new Float32Array(wq.length);
    for (let i = 0; i < wq.length; i++) wf[i] = wq[i] / 255;
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(wf, 4));
    geo.setIndex(new THREE.BufferAttribute(
      MODEL.indexType === 16 ? new Uint16Array(fromB64(MODEL.idx)) : new Uint32Array(fromB64(MODEL.idx)),
      1
    ));
    geo.computeBoundingSphere();
    geo.boundingSphere.radius *= 1.8;

    const loadTex = (src, isSRGB) => {
      const img = new Image();
      const tex = new THREE.Texture(img);
      tex.flipY = MODEL.flipY;
      tex.encoding = isSRGB ? THREE.sRGBEncoding : THREE.LinearEncoding;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      img.onload = () => { tex.needsUpdate = true; };
      img.src = src;
      return tex;
    };

    const mat = new THREE.MeshStandardMaterial({
      map: loadTex(MODEL.tex.map, true),
      normalMap: loadTex(MODEL.tex.normalMap, false),
      roughnessMap: loadTex(MODEL.tex.roughnessMap, false),
      metalnessMap: loadTex(MODEL.tex.metalnessMap, false),
      roughness: 1.0,
      metalness: 1.0,
      normalScale: new THREE.Vector2(1.0, 1.0),
      skinning: true,
    });
    MODEL.groups.forEach(g => geo.addGroup(g.start, g.count, 0));
    const mesh = new THREE.SkinnedMesh(geo, [mat]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    nodes[MODEL.meshNode].add(mesh);
    root.updateMatrixWorld(true);
    const ibm = new Float32Array(fromB64(MODEL.ibm));
    const bones = MODEL.joints.map(i => nodes[i]);
    mesh.bind(
      new THREE.Skeleton(bones, bones.map((b, j) => new THREE.Matrix4().fromArray(ibm, j * 16))),
      new THREE.Matrix4()
    );

    // Measure exact bone rest poses & proportions
    const bone = name => nodes.find(o => o.name === name);
    const rWQ = new Map(), rPos = new Map();
    root.updateMatrixWorld(true);
    nodes.forEach(o => {
      const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
      o.matrixWorld.decompose(p, q, sc);
      rWQ.set(o, q);
      rPos.set(o, p);
    });
    const restDir = (a, b) => rPos.get(bone(b)).clone().sub(rPos.get(bone(a))).normalize();
    const distB = (a, b) => rPos.get(bone(a)).distanceTo(rPos.get(bone(b)));

    const hipY = (rPos.get(bone('LeftUpLeg')).y + rPos.get(bone('RightUpLeg')).y) / 2;
    const metrics = {
      ANKLE_Y: (rPos.get(bone('LeftFoot')).y + rPos.get(bone('RightFoot')).y) / 2,
      FOOT_X: Math.abs(rPos.get(bone('LeftFoot')).x - rPos.get(bone('RightFoot')).x) / 2,
      FOOT_Z: (rPos.get(bone('LeftFoot')).z + rPos.get(bone('RightFoot')).z) / 2,
      TOE: rPos.get(bone('LeftToeBase')).clone().sub(rPos.get(bone('LeftFoot'))),
      HIP_Y: hipY,
      HIP_X: Math.abs(rPos.get(bone('LeftUpLeg')).x - rPos.get(bone('RightUpLeg')).x) / 2,
      THIGH: (distB('LeftUpLeg', 'LeftLeg') + distB('RightUpLeg', 'RightLeg')) / 2,
      SHIN: (distB('LeftLeg', 'LeftFoot') + distB('RightLeg', 'RightFoot')) / 2,
      SPINE_LEN: Math.max(0.35, rPos.get(bone('Neck')).y - hipY),
      NECK_LEN: Math.max(0.05, rPos.get(bone('Head')).y - rPos.get(bone('Neck')).y),
      HEAD_H: Math.max(0.22, rPos.get(bone('HeadTop_End')).y - rPos.get(bone('Head')).y),
      SHOULDER_W: Math.abs(rPos.get(bone('LeftArm')).x - rPos.get(bone('RightArm')).x) / 2,
      CLAVICLE_X: Math.abs(rPos.get(bone('LeftShoulder')).x - rPos.get(bone('RightShoulder')).x) / 2,
      SHOULDER_DROP: Math.max(0.02, rPos.get(bone('Neck')).y - (rPos.get(bone('LeftArm')).y + rPos.get(bone('RightArm')).y) / 2),
      UPPER_ARM: (distB('LeftArm', 'LeftForeArm') + distB('RightArm', 'RightForeArm')) / 2,
      FOREARM: (distB('LeftForeArm', 'LeftHand') + distB('RightForeArm', 'RightHand')) / 2,
    };

    const sFrac = SPINE_BONES.map(nm => clamp((rPos.get(bone(nm)).y - hipY) / (rPos.get(bone('Neck')).y - hipY), 0, 1));
    const drive = [
      ['Hips', UP, spineDir(0)],
      ['Spine', UP, spineDir(1)],
      ['Spine1', UP, spineDir(2)],
      ['Spine2', UP, spineDir(3)],
      ['Neck', UP, out => out.copy(dirs[SPINE_N])],
      ['Head', UP, out => out.copy(dirs[SPINE_N])],
      ...['Left', 'Right'].flatMap(sd => {
        const s = sd === 'Left' ? 'L' : 'R';
        return [
          [sd + 'Shoulder', restDir(sd + 'Shoulder', sd + 'Arm'), jointDir('cl' + s, 'sh' + s)],
          [sd + 'Arm', restDir(sd + 'Arm', sd + 'ForeArm'), jointDir('sh' + s, 'el' + s)],
          [sd + 'ForeArm', restDir(sd + 'ForeArm', sd + 'Hand'), jointDir('el' + s, 'ha' + s)],
          [sd + 'Hand', restDir(sd + 'ForeArm', sd + 'Hand'), jointDir('el' + s, 'ha' + s)],
          [sd + 'UpLeg', restDir(sd + 'UpLeg', sd + 'Leg'), out => out.subVectors(legKnee[s], legHip[s])],
          [sd + 'Leg', restDir(sd + 'Leg', sd + 'Foot'), out => out.subVectors(J['an' + s], legKnee[s])],
          [sd + 'Foot', restDir(sd + 'Foot', sd + 'ToeBase'), jointDir('an' + s, 'toe' + s)],
        ];
      }),
    ].map(([nm, rest, cur]) => ({ b: bone(nm), rest, cur }));

    const hBone = bone('Hips');
    return {
      id,
      modelNodes: nodes,
      modelRoot: root,
      person: mesh,
      restWorldQ: rWQ,
      restPos: rPos,
      metrics,
      spineFrac: sFrac,
      DRIVE: drive,
      hipsBone: hBone,
      legOff: {
        L: rPos.get(bone('LeftUpLeg')).clone().sub(rPos.get(hBone)),
        R: rPos.get(bone('RightUpLeg')).clone().sub(rPos.get(hBone)),
      },
      hipsParentInv: hBone.parent.matrixWorld.clone().invert(),
    };
  }

  function syncHeroTabs(id){
    document.querySelectorAll('#hero-switch .hero-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.hero === id);
    });
  }

  function activateHero(id){
    if (activeHero) rig.remove(activeHero.modelRoot);
    if (!builtHeroes[id]) builtHeroes[id] = buildHeroInstance(id);
    const inst = builtHeroes[id];
    activeHero = inst;
    rig.add(inst.modelRoot);

    modelNodes = inst.modelNodes;
    modelRoot = inst.modelRoot;
    person = inst.person;
    restWorldQ = inst.restWorldQ;
    spineFrac = inst.spineFrac;
    DRIVE = inst.DRIVE;
    hipsBone = inst.hipsBone;
    legOff = inst.legOff;
    hipsParentInv = inst.hipsParentInv;

    const m = inst.metrics;
    ANKLE_Y = m.ANKLE_Y; FOOT_X = m.FOOT_X; FOOT_Z = m.FOOT_Z;
    TOE.copy(m.TOE);
    HIP_Y = m.HIP_Y; HIP_X = m.HIP_X;
    THIGH = m.THIGH; SHIN = m.SHIN;
    SPINE_LEN = m.SPINE_LEN; SEG_LEN = SPINE_LEN / SPINE_N;
    NECK_LEN = m.NECK_LEN; HEAD_H = m.HEAD_H;
    SHOULDER_W = m.SHOULDER_W; CLAVICLE_X = m.CLAVICLE_X; SHOULDER_DROP = m.SHOULDER_DROP;
    UPPER_ARM = m.UPPER_ARM; FOREARM = m.FOREARM;
    footL.set(FOOT_X, ANKLE_Y, FOOT_Z);
    footR.set(-FOOT_X, ANKLE_Y, FOOT_Z);
    poseGrid = null;

    syncHeroTabs(id);
    try { localStorage.setItem(HERO_KEY, id); } catch (e) {}
  }

  // ---- Joint & Collision Capsule Setup ----
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 14);
  const J = {};
  const SPK = Array.from({ length: SPINE_N + 1 }, (_, k) => 'sp' + k);
  [
    ...SPK, 'hip', 'waist', 'chest', 'neck', 'neckTop', 'head', 'headTop', 'clL', 'clR',
    'toeL', 'toeR', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR', 'elLc', 'elRc', 'haLc', 'haRc',
    'hipL', 'hipR', 'knL', 'knR', 'anL', 'anR',
  ].forEach(k => { J[k] = new THREE.Vector3(); });

  const PARTS = [
    ...[0.14, 0.14, 0.135, 0.13, 0.14, 0.13].map((r, k) => [SPK[k], SPK[k + 1], r]),
    ['neck', 'neckTop', 0.055],
    ['head', 'head', 0.105], ['clL', 'shL', 0.06], ['clR', 'shR', 0.06],
    ['shL', 'elLc', 0.06], ['elLc', 'haLc', 0.042], ['shR', 'elRc', 0.06], ['elRc', 'haRc', 0.042],
    ['hipL', 'hipR', 0.1], ['hipL', 'knL', 0.09], ['knL', 'anL', 0.065], ['hipR', 'knR', 0.09], ['knR', 'anR', 0.065],
    ['anL', 'toeL', 0.05], ['anR', 'toeR', 0.05],
  ];

  const tv = new THREE.Vector3();
  function placeCyl(m, a, b, r){
    tv.subVectors(b, a);
    const len = tv.length() || 1e-4;
    m.position.addVectors(a, b).multiplyScalar(0.5);
    if (r === undefined) m.scale.set(1, len, 1); else m.scale.set(r, len, r);
    m.quaternion.setFromUnitVectors(UP, tv.divideScalar(len));
  }

  // ---- Spine Physics & Analytic Leg IK ----
  const segs = Array.from({ length: SPINE_N + 1 }, () => ({ l: new THREE.Vector2(), v: new THREE.Vector2() }));
  const segL = segs.map(g => g.l);
  const leanTarget = new THREE.Vector2();
  const footL = new THREE.Vector3(FOOT_X, ANKLE_Y, FOOT_Z);
  const footR = new THREE.Vector3(-FOOT_X, ANKLE_Y, FOOT_Z);
  const dirs = segs.map(() => new THREE.Vector3());
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tC = new THREE.Vector3(), tD = new THREE.Vector3();
  const KNEE_HINT = new THREE.Vector3(0, 0, 1);

  function solveKnee(hipP, footP, out){
    tA.subVectors(hipP, footP);
    let len = clamp(tA.length(), Math.abs(THIGH - SHIN) + 1e-3, THIGH + SHIN - 1e-3);
    tA.normalize();
    const a = (SHIN * SHIN - THIGH * THIGH + len * len) / (2 * len);
    const h = Math.sqrt(Math.max(0, SHIN * SHIN - a * a));
    tB.copy(KNEE_HINT).addScaledVector(tA, -tA.dot(KNEE_HINT)).normalize();
    out.copy(footP).addScaledVector(tA, a).addScaledVector(tB, h);
  }

  function bendDir(out, x, z, share){
    const m = Math.min(LEAN_OVER, Math.hypot(x, z));
    const ux = m > 1e-4 ? x / m : 0, uz = m > 1e-4 ? z / m : 0;
    const wb = Math.max(0, -uz), wf = Math.max(0, uz), ws = Math.abs(ux);
    const maxA = (BEND_BACK * wb + BEND_FWD * wf + BEND_SIDE * ws) / ((wb + wf + ws) || 1);
    const a = maxA * m * share;
    return out.set(ux * Math.sin(a), Math.cos(a), uz * Math.sin(a));
  }

  const body = {
    hip: 0, hv: 0,
    arms: [0, 1].map(() => ({ u: new THREE.Vector3(0, -1, 0), uv: new THREE.Vector3(), f: new THREE.Vector3(0, -1, 0), fv: new THREE.Vector3() })),
  };
  const armT = [0, 1].map(() => ({ u: new THREE.Vector3(), f: new THREE.Vector3() }));
  const staticL = (x, z) => { const v = { x, y: z }; return segs.map(() => v); };
  const kneeTop = new THREE.Vector3();

  function computePose(Ls = segL, hipOff = body.hip, dyn = true){
    const lx = Ls[0].x, lz = Ls[0].y;
    const bl = clamp(-lz, 0, 1);
    const th = THIGH_BACK * bl;
    kneeTop.set(0, ANKLE_Y + SHIN, footL.z);
    const hx = -lx * HIP_COUNTER;
    const hy = kneeTop.y + THIGH * Math.cos(th) - (THIGH + SHIN - (HIP_Y - ANKLE_Y)) * (1 - bl) - 0.05 * Math.min(1, Math.abs(lx)) + hipOff;
    const hz = kneeTop.z - THIGH * Math.sin(th) - Math.max(0, lz) * HIP_COUNTER;
    placeBody(Ls, hx, hy, hz, dyn);
  }

  function placeBody(Ls, hx, hy, hz, dyn){
    J.hip.set(hx, hy, hz);
    for (let k = 0; k <= SPINE_N; k++) bendDir(dirs[k], Ls[k].x, Ls[k].y, SPINE_SHARE[k]);
    J.sp0.copy(J.hip);
    for (let k = 0; k < SPINE_N; k++) J[SPK[k + 1]].copy(J[SPK[k]]).addScaledVector(dirs[k], SEG_LEN);
    J.waist.copy(J.sp2);
    J.chest.copy(J[SPK[SPINE_N - 2]]);
    J.neck.copy(J[SPK[SPINE_N]]);
    const hd = dirs[SPINE_N];
    J.neckTop.copy(J.neck).addScaledVector(hd, NECK_LEN);
    J.head.copy(J.neckTop).addScaledVector(hd, HEAD_H / 2);
    J.headTop.copy(J.neckTop).addScaledVector(hd, HEAD_H);

    const t = dirs[SPINE_N - 1];
    tC.set(1, 0, 0).addScaledVector(t, -t.x).normalize();
    const shoulderBase = tA.copy(J.neck).addScaledVector(t, -SHOULDER_DROP);
    J.shL.copy(shoulderBase).addScaledVector(tC, SHOULDER_W);
    J.shR.copy(shoulderBase).addScaledVector(tC, -SHOULDER_W);
    J.clL.copy(shoulderBase).addScaledVector(tC, CLAVICLE_X);
    J.clR.copy(shoulderBase).addScaledVector(tC, -CLAVICLE_X);

    const ul = Ls[SPINE_N - 1];
    const m = Math.min(1, Math.hypot(ul.x, ul.y));
    const ux = m > 1e-4 ? ul.x / m : 0, uz = m > 1e-4 ? ul.y / m : 0;
    const ab = clamp(-ul.y, 0, 1);
    [[J.shL, J.elL, J.haL, J.elLc, J.haLc, 1], [J.shR, J.elR, J.haR, J.elRc, J.haRc, -1]].forEach(([sh, el, ha, elc, hac, s], i) => {
      const T = armT[i];
      T.u.copy(t).multiplyScalar(-(1 - 0.5 * m))
        .addScaledVector(tC, s * (0.20 + 0.80 * m))
        .add(tD.set(-ux * 0.3 * m, 0, 0.06 - uz * 0.3 * m)).normalize();
      T.f.copy(T.u).add(tD.set(0, 0.08, 0.30)).normalize();
      if (ab > 0){
        const AA = s > 0 ? ARM_ARCH_L : ARM_ARCH_R;
        tD.copy(tC).multiplyScalar(s * AA[0]).addScaledVector(t, AA[1]).addScaledVector(UP, AA[2]).normalize();
        T.u.lerp(tD, ab).normalize();
        T.f.lerp(T.u, ab * 0.75).normalize();
      }
      elc.copy(sh).addScaledVector(T.u, UPPER_ARM);
      hac.copy(elc).addScaledVector(T.f, FOREARM);
      const A = dyn ? body.arms[i] : T;
      el.copy(sh).addScaledVector(A.u, UPPER_ARM);
      ha.copy(el).addScaledVector(A.f, FOREARM);
    });

    J.hipL.copy(J.hip).add(tA.set(HIP_X, 0, 0));
    J.hipR.copy(J.hip).add(tA.set(-HIP_X, 0, 0));
    J.anL.copy(footL);
    J.anR.copy(footR);
    J.toeL.copy(footL).add(TOE);
    J.toeR.copy(footR).add(tA.copy(TOE).setX(-TOE.x));
    solveKnee(J.hipL, J.anL, J.knL);
    solveKnee(J.hipR, J.anR, J.knR);
  }

  const springAcc = (x, v, target, [w, z]) => w * w * (target - x) - 2 * z * w * v;
  function springV3(x, v, target, prm, h){
    v.x += springAcc(x.x, v.x, target.x, prm) * h;
    v.y += springAcc(x.y, v.y, target.y, prm) * h;
    v.z += springAcc(x.z, v.z, target.z, prm) * h;
    x.addScaledVector(v, h).normalize();
  }
  const prevChest = new THREE.Vector3(), chestVel = new THREE.Vector3(), flingT = new THREE.Vector3();
  let physAcc = 0;
  function physics(dt){
    physAcc += dt;
    while (physAcc >= PHYS_DT){
      physAcc -= PHYS_DT;
      const h = PHYS_DT;
      segs.forEach((g, k) => {
        const target = k === 0 ? leanTarget : segs[k - 1].l;
        const prm = k === 0 ? WOBBLE_LEAN : WOBBLE_SPINE;
        g.v.x += springAcc(g.l.x, g.v.x, target.x, prm) * h;
        g.v.y += springAcc(g.l.y, g.v.y, target.y, prm) * h;
        g.l.addScaledVector(g.v, h);
        if (g.l.length() > LEAN_OVER) g.l.setLength(LEAN_OVER);
      });
      body.hv += springAcc(body.hip, body.hv, -Math.min(HIP_BOUNCE_MAX, HIP_BOUNCE * segs[0].v.length()), WOBBLE_HIP) * h;
      body.hip += body.hv * h;
      computePose();
      chestVel.subVectors(J.chest, prevChest).divideScalar(h);
      prevChest.copy(J.chest);
      body.arms.forEach((A, i) => {
        flingT.copy(armT[i].u).addScaledVector(chestVel, -ARM_FLING).normalize();
        springV3(A.u, A.uv, flingT, WOBBLE_ARM, h);
        flingT.copy(armT[i].f).addScaledVector(chestVel, -ARM_FLING * 1.4).normalize();
        springV3(A.f, A.fv, flingT, WOBBLE_FORE, h);
      });
    }
    computePose();
  }

  function resetBody(){
    segs.forEach(g => { g.l.set(0, 0); g.v.set(0, 0); });
    body.hip = 0; body.hv = 0; physAcc = 0;
    computePose(staticL(0, 0), 0, false);
    body.arms.forEach((A, i) => { A.u.copy(armT[i].u); A.f.copy(armT[i].f); A.uv.set(0, 0, 0); A.fv.set(0, 0, 0); });
    computePose();
    prevChest.copy(J.chest);
  }

  // ---- Skeleton Driving Helpers (active character's DRIVE & spineFrac swapped dynamically) ----
  const hipsDQ = new THREE.Quaternion();
  const curQ = new Map();
  const tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion(), dQ = new THREE.Quaternion(), curDir = new THREE.Vector3();
  const worldQOf = o => curQ.get(o) || (o.parent === modelRoot || !o.parent ? restWorldQ.get(o) : tmpQ2.copy(worldQOf(o.parent)).multiply(o.quaternion));

  function poseModel(){
    curQ.clear();
    hipsBone.position.copy(spineAt(spineFrac[0], tA)).applyMatrix4(hipsParentInv);
    for (const d of DRIVE){
      const want = new THREE.Quaternion();
      if (d.rest){
        d.cur(curDir).normalize();
        dQ.setFromUnitVectors(d.rest, curDir);
        want.copy(dQ).multiply(restWorldQ.get(d.b));
      } else {
        want.copy(restWorldQ.get(d.b));
      }
      d.b.quaternion.copy(tmpQ.copy(worldQOf(d.b.parent)).invert().multiply(want));
      curQ.set(d.b, want);
      if (d.b === hipsBone){
        hipsDQ.copy(dQ);
        ['L', 'R'].forEach(s => {
          legHip[s].copy(legOff[s]).applyQuaternion(hipsDQ).add(spineAt(spineFrac[0], tB));
          if (state === 'dying' || state === 'over') legKnee[s].copy(J['kn' + s]);
          else solveKnee(legHip[s], J['an' + s], legKnee[s]);
        });
      }
    }
  }

  // ---- Hit Marker Sticking via Skinned Triangle Barycentric Coords ----
  const VISIBLE_JOINT = { elLc: 'elL', haLc: 'haL', elRc: 'elR', haRc: 'haR' };
  const mark = { v: [0, 0, 0], w: [1, 0, 0] };
  const markRay = new THREE.Raycaster(), markTri = new THREE.Triangle(), markBary = new THREE.Vector3();
  const mv = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const hitMark = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xff2f3d })
  );
  hitMark.visible = false;
  rig.add(hitMark);

  const skinnedVertex = (i, out) => person.boneTransform(i, out).applyMatrix4(person.matrixWorld);
  function updateSkin(){ rig.updateMatrixWorld(true); person.skeleton.update(); }
  function stickHitMark(b){
    updateSkin();
    const dir = tB.copy(b.vel).normalize();
    markRay.set(tA.copy(b.pos).addScaledVector(dir, -3), dir);
    markRay.far = 3.5;
    const hit = markRay.intersectObject(person, false)[0];
    if (hit){
      mark.v = [hit.face.a, hit.face.b, hit.face.c];
      mv.forEach((q, k) => skinnedVertex(mark.v[k], q));
      markTri.set(mv[0], mv[1], mv[2]).getBarycoord(hit.point, markBary);
      mark.w = [markBary.x, markBary.y, markBary.z];
    } else {
      const p = PARTS[hitInfo.part];
      const core = tC.lerpVectors(J[VISIBLE_JOINT[p[0]] || p[0]], J[VISIBLE_JOINT[p[1]] || p[1]], hitInfo.t).addScaledVector(hitInfo.n, p[2]);
      let best = 0, bd = Infinity;
      const n = person.geometry.attributes.position.count;
      const step = Math.max(1, Math.floor(n / 4000));
      for (let i = 0; i < n; i += step){
        const d = skinnedVertex(i, mv[0]).distanceToSquared(core);
        if (d < bd){ bd = d; best = i; }
      }
      mark.v = [best, best, best];
      mark.w = [1, 0, 0];
    }
    placeHitMark();
  }
  function placeHitMark(){
    updateSkin();
    hitMark.position.set(0, 0, 0);
    mv.forEach((q, k) => hitMark.position.addScaledVector(skinnedVertex(mark.v[k], q), mark.w[k]));
    rig.worldToLocal(hitMark.position);
  }
  function updateBodyMeshes(){
    poseModel();
    if (hitMark.visible) placeHitMark();
  }

  // ---- New Procedural Shadow Tactical Shooters ----
  const shooters = SHOOTERS.map(([x, z], i) => {
    const sh = window.createShooter(THREE, i);
    sh.root.position.set(x, 0, z);
    sh.root.lookAt(0, 0, 0);
    scene.add(sh.root);
    return sh;
  });

  // ---- Bullet Geometry, Laser Aim Lines & Graze Sparks ----
  const bulletGeo = (() => {
    const R = BULLET_R, L = BULLET_LEN, y0 = -L / 2, yBody = y0 + L * (1 - BULLET_NOSE), pts = [];
    pts.push(new THREE.Vector2(0, y0), new THREE.Vector2(R * 0.88, y0), new THREE.Vector2(R, y0 + R * 0.14), new THREE.Vector2(R, yBody));
    const N = 10;
    for (let i = 1; i <= N; i++){
      const k = i / N;
      pts.push(new THREE.Vector2(R * Math.pow(1 - Math.pow(k, 1.7), 0.7) + R * 0.05 * k, yBody + (L / 2 - yBody) * k));
    }
    return new THREE.LatheGeometry(pts, 20);
  })();
  const bulletMat = new THREE.MeshStandardMaterial({
    color: 0xe6ad5c, emissive: 0x6b3206, emissiveIntensity: 1.1, roughness: 0.24, metalness: 0.78,
  });
  const aimMat = new THREE.MeshBasicMaterial({ color: 0xcff6ff, transparent: true, opacity: 0.44, depthWrite: false });
  const aimHitMat = new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.9, depthWrite: false });
  let bullets = [];

  // Graze gold spark pool
  const sparkGeo = new THREE.OctahedronGeometry(0.022, 0);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 1 });
  const sparks = [];
  function spawnGrazeSparks(pos){
    for (let i = 0; i < 14; i++){
      const m = new THREE.Mesh(sparkGeo, sparkMat.clone());
      m.position.copy(pos);
      const a = Math.random() * Math.PI * 2;
      const up = (Math.random() - 0.2) * 3.2;
      const sp = 1.6 + Math.random() * 2.8;
      scene.add(m);
      sparks.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(a) * sp, up, Math.sin(a) * sp),
        life: 0.42 + Math.random() * 0.22,
        maxLife: 0.64,
      });
    }
  }
  function updateSparks(dt){
    for (let i = sparks.length - 1; i >= 0; i--){
      const p = sparks[i];
      p.life -= dt;
      if (p.life <= 0){ scene.remove(p.mesh); p.mesh.material.dispose(); sparks.splice(i, 1); continue; }
      p.vel.y -= 7.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += 12 * dt;
      p.mesh.rotation.y += 9 * dt;
      const q = p.life / p.maxLife;
      p.mesh.scale.setScalar(q * 1.15);
      p.mesh.material.opacity = q;
    }
  }

  let grazePopTimer = 0;
  function showGrazePop(combo){
    const el = $('graze-pop');
    el.textContent = combo > 1 ? `⚡ 极限擦弹 ×${combo}` : '⚡ 极限擦弹!';
    el.classList.add('show');
    clearTimeout(grazePopTimer);
    grazePopTimer = setTimeout(() => el.classList.remove('show'), 750);
  }

  // ---- 97-Pose Fair Dodgeability Grid ----
  let poseGrid = null;
  function buildPoseGrid(){
    poseGrid = [];
    const add = (x, z) => {
      computePose(staticL(x, z), 0, false);
      poseGrid.push({ x, z, parts: PARTS.map(p => [J[p[0]].clone(), J[p[1]].clone(), p[2] * HIT_SHRINK + BULLET_R + DODGE_MARGIN]) });
    };
    add(0, 0);
    for (let i = 0; i < POSE_DIRS; i++){
      const a = (i / POSE_DIRS) * Math.PI * 2;
      POSE_MAGS.forEach(m => add(Math.cos(a) * m, Math.sin(a) * m));
    }
    computePose();
  }
  const lineEnd = new THREE.Vector3(), otherDir = new THREE.Vector3();
  function poseClear(pose, from, dir){
    lineEnd.copy(from).addScaledVector(dir, 60);
    for (const [a, b, r] of pose.parts) if (segDist(from, lineEnd, a, b) < r) return false;
    return true;
  }
  const arrival = (posZ, velZ) => posZ / -velZ;
  function canDodge(from, dir, speed){
    if (!poseGrid) buildPoseGrid();
    const t = arrival(from.z, dir.z * speed);
    const near = bullets.filter(b => !b.counted && Math.abs(arrival(b.pos.z, b.vel.z) - t) < CLASH_TIME);
    for (const pose of poseGrid){
      if (REACT_TIME + SETTLE_TIME > t) continue;
      if (!poseClear(pose, from, dir)) continue;
      if (near.every(b => poseClear(pose, b.start, otherDir.copy(b.vel).normalize()))) return true;
    }
    return false;
  }

  const muzzleTmp = new THREE.Vector3();
  function fire(speed){
    const aimKeys = ['head', 'chest', 'waist'];
    for (let n = 0; n < AIM_TRIES; n++){
      const idx = Math.floor(Math.random() * shooters.length);
      const s = shooters[idx];
      s.getMuzzleWorld(muzzleTmp);
      const target = J[aimKeys[Math.floor(Math.random() * aimKeys.length)]].clone();
      target.x += (Math.random() * 2 - 1) * AIM_SPREAD;
      target.y += (Math.random() * 2 - 1) * AIM_SPREAD;
      const dir = target.sub(muzzleTmp).normalize();
      if (!canDodge(muzzleTmp, dir, speed)) continue;

      const vel = dir.multiplyScalar(speed);
      const mesh = new THREE.Mesh(bulletGeo, bulletMat);
      mesh.castShadow = true;
      const aim = new THREE.Mesh(cylGeo, aimMat);
      mesh.position.copy(muzzleTmp);
      mesh.quaternion.setFromUnitVectors(UP, tv.copy(vel).normalize());
      scene.add(mesh, aim);
      bullets.push({
        pos: muzzleTmp.clone(), prev: muzzleTmp.clone(), start: muzzleTmp.clone(),
        vel, mesh, aim, counted: false, minClearance: Infinity, closestPt: muzzleTmp.clone(),
      });
      s.triggerFire();
      if (window.GameAudio) window.GameAudio.playShot(clamp(muzzleTmp.x / 3.5, -0.85, 0.85));
      return true;
    }
    return false;
  }
  function removeBullet(b){ scene.remove(b.mesh, b.aim); }

  // ---- 3D Segment Distance & Continuous Collision Detection (CCD) ----
  const d1 = new THREE.Vector3(), d2 = new THREE.Vector3(), rr = new THREE.Vector3(), c1 = new THREE.Vector3(), c2 = new THREE.Vector3();
  let segS = 0, segT = 0;
  function segDist(p1, q1, p2, q2){
    d1.subVectors(q1, p1); d2.subVectors(q2, p2); rr.subVectors(p1, p2);
    const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(rr);
    let s = 0, t = 0;
    if (a <= 1e-9 && e <= 1e-9){ segS = segT = 0; c1.copy(p1); c2.copy(p2); return rr.length(); }
    if (a <= 1e-9){
      t = clamp(f / e, 0, 1);
    } else {
      const c = d1.dot(rr);
      if (e <= 1e-9){
        s = clamp(-c / a, 0, 1);
      } else {
        const b = d1.dot(d2), den = a * e - b * b;
        s = den > 1e-9 ? clamp((b * f - c * e) / den, 0, 1) : 0;
        t = (b * s + f) / e;
        if (t < 0){ t = 0; s = clamp(-c / a, 0, 1); }
        else if (t > 1){ t = 1; s = clamp((b - c) / a, 0, 1); }
      }
    }
    c1.copy(p1).addScaledVector(d1, s);
    c2.copy(p2).addScaledVector(d2, t);
    segS = s; segT = t;
    return c1.distanceTo(c2);
  }

  const hitInfo = { part: 0, t: 0, n: new THREE.Vector3() };
  function bulletHits(b){
    let first = 2;
    PARTS.forEach((p, i) => {
      const d = segDist(b.prev, b.pos, J[p[0]], J[p[1]]);
      const rad = p[2] * HIT_SHRINK + BULLET_R;
      const clearance = d - rad;
      if (clearance < b.minClearance){
        b.minClearance = clearance;
        b.closestPt.copy(c1);
      }
      if (d >= rad || segS >= first) return;
      first = segS;
      hitInfo.part = i;
      hitInfo.t = segT;
      hitInfo.n.subVectors(c1, c2);
      if (hitInfo.n.lengthSq() < 1e-8) hitInfo.n.copy(b.vel).negate();
      hitInfo.n.normalize();
    });
    return first < 2;
  }

  // ---- Game State ----
  let state = 'loading';
  let elapsed = 0, nextShot = FIRST_SHOT_DELAY;
  let dodged = 0, grazes = 0, combo = 0, maxCombo = 0;

  function updateHud(){
    $('count').textContent = dodged + '发';
    $('graze-badge').textContent = '⚡ 擦弹 ' + grazes;
  }

  function reset(){
    bullets.forEach(removeBullet);
    bullets = [];
    sparks.forEach(p => { scene.remove(p.mesh); p.mesh.material.dispose(); });
    sparks.length = 0;
    frames = []; recT = 0; replayedOnce = false;
    elapsed = 0; nextShot = FIRST_SHOT_DELAY;
    dodged = 0; grazes = 0; combo = 0; maxCombo = 0;
    leanTarget.set(0, 0);
    resetBody();
    hitMark.visible = false;
    rig.position.set(0, 0, 0);
    rig.quaternion.identity();
    camOff.set(0, 0, 0);
    camera.clearViewOffset();
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    shooters.forEach(s => s.reset());
    updateHud();
    $('graze-pop').classList.remove('show');
    $('result').close();
    $('hud-top').classList.remove('hidden');
    state = 'playing';
  }

  // ---- Camera follow during gameplay ----
  const camOff = new THREE.Vector3(), camGoal = new THREE.Vector3();
  function updatePlayCam(dt){
    camGoal.set(J.head.x * CAM_FOLLOW_X, 0, Math.min(0, J.head.z) * CAM_FOLLOW_BACK);
    camOff.lerp(camGoal, 1 - Math.exp(-dt / CAM_FOLLOW_T));
    camera.position.copy(camPos).add(camOff);
    camera.lookAt(tA.copy(camLook).add(camOff));
  }

  // ---- 240Hz Verlet Ragdoll ----
  const fallDir = new THREE.Vector3();
  const deathSide = new THREE.Vector3(), deathCam = new THREE.Vector3(), deathLook = new THREE.Vector3();
  let deathT = 0, ragAcc = 0, settleT = 0;
  const rag = RAG_POINTS.map(([k, m, r]) => ({ k, w: 1 / m, r, p: new THREE.Vector3(), o: new THREE.Vector3() }));
  const ragOf = Object.fromEntries(rag.map(q => [q.k, q]));
  const ragLinks = RAG_LINKS.map(([a, b, st]) => ({ a: ragOf[a], b: ragOf[b], st, len: 0 }));
  const ragMins = RAG_MIN_DIST.map(([a, b, d]) => ({ a: ragOf[a], b: ragOf[b], d }));
  const prevJ = Object.fromEntries(RAG_POINTS.map(([k]) => [k, new THREE.Vector3()]));
  let prevJdt = 1 / 60;
  function rememberJ(dt){ RAG_POINTS.forEach(([k]) => prevJ[k].copy(J[k])); prevJdt = dt; }
  const rv = new THREE.Vector3(), r1 = new THREE.Vector3(), r2 = new THREE.Vector3(), r3 = new THREE.Vector3();

  function startRagdoll(b){
    const dir = r1.copy(b.vel).normalize();
    rag.forEach(q => {
      q.p.copy(J[q.k]);
      rv.subVectors(J[q.k], prevJ[q.k]).divideScalar(Math.max(prevJdt, 1e-3)).multiplyScalar(RAG_INHERIT);
      if (rv.length() > RAG_MAX_V) rv.setLength(RAG_MAX_V);
      const d2 = q.p.distanceToSquared(hitMark.position);
      rv.addScaledVector(dir, HIT_TOPPLE * Math.max(0, q.p.y) / 1.6 + HIT_IMPULSE * Math.exp(-d2 / (HIT_IMPULSE_R * HIT_IMPULSE_R)));
      if (q.k === 'knL' || q.k === 'knR'){
        r2.subVectors(J.hipL, J.hipR).cross(r3.subVectors(J.sp2, J.hip)).normalize();
        rv.addScaledVector(r2, KNEE_BUCKLE);
      }
      q.o.copy(q.p).addScaledVector(rv, -RAG_DT);
    });
    ragLinks.forEach(L => { L.len = L.a.p.distanceTo(L.b.p); });
    ragAcc = 0;
  }

  function kneeLimit(s){
    const hp = ragOf['hip' + s].p, kp = ragOf['kn' + s].p, ap = ragOf['an' + s].p;
    r2.subVectors(ragOf.hipL.p, ragOf.hipR.p);
    r3.subVectors(ragOf.sp2.p, ragOf.hip.p);
    const fwd = r2.cross(r3).normalize();
    r3.subVectors(ap, hp);
    const t = clamp(rv.subVectors(kp, hp).dot(r3) / (r3.lengthSq() || 1e-6), 0, 1);
    rv.copy(hp).addScaledVector(r3, t);
    const f = r3.subVectors(kp, rv).dot(fwd);
    if (f >= KNEE_FWD) return;
    const c = KNEE_FWD - f, q = ragOf['kn' + s], qh = ragOf['hip' + s], qa = ragOf['an' + s];
    const ws = q.w + (qh.w + qa.w) / 4;
    kp.addScaledVector(fwd, c * q.w / ws);
    hp.addScaledVector(fwd, -c * qh.w / ws / 2);
    ap.addScaledVector(fwd, -c * qa.w / ws / 2);
  }

  function ragStep(h){
    rag.forEach(q => {
      rv.subVectors(q.p, q.o).multiplyScalar(RAG_DAMP);
      if (rv.length() > RAG_STEP_MAX_V * h) rv.setLength(RAG_STEP_MAX_V * h);
      q.o.copy(q.p);
      q.p.add(rv);
      q.p.y -= GRAVITY * h * h;
      if (q.p.y < q.r){
        const vy = q.p.y - q.o.y;
        q.p.y = q.r;
        q.o.y = q.p.y + Math.min(0, vy) * RAG_BOUNCE;
        q.o.x += (q.p.x - q.o.x) * RAG_FRICTION;
        q.o.z += (q.p.z - q.o.z) * RAG_FRICTION;
      }
    });
    for (let it = 0; it < RAG_ITER; it++){
      ragLinks.forEach(L => {
        rv.subVectors(L.b.p, L.a.p);
        const d = rv.length() || 1e-6;
        const k = (d - L.len) / d / (L.a.w + L.b.w) * L.st;
        L.a.p.addScaledVector(rv, k * L.a.w);
        L.b.p.addScaledVector(rv, -k * L.b.w);
      });
      kneeLimit('L'); kneeLimit('R');
      ragMins.forEach(M => {
        rv.subVectors(M.b.p, M.a.p);
        const d = rv.length() || 1e-6;
        if (d >= M.d) return;
        const k = (d - M.d) / d / (M.a.w + M.b.w);
        M.a.p.addScaledVector(rv, k * M.a.w);
        M.b.p.addScaledVector(rv, -k * M.b.w);
      });
      rag.forEach(q => { if (q.p.y < q.r) q.p.y = q.r; });
    }
  }

  function ragToJ(){
    rag.forEach(q => J[q.k].copy(q.p));
    J.sp0.copy(J.hip);
    J.sp1.lerpVectors(J.sp0, J.sp2, 0.5);
    J.sp3.lerpVectors(J.sp2, J.sp4, 0.5);
    J.sp5.lerpVectors(J.sp4, J.neck, 0.5);
    J.sp6.copy(J.neck);
    for (let k = 0; k < SPINE_N; k++) dirs[k].subVectors(J[SPK[k + 1]], J[SPK[k]]).normalize();
    const hd = dirs[SPINE_N].subVectors(J.head, J.neck).normalize();
    J.neckTop.copy(J.neck).addScaledVector(hd, NECK_LEN);
    J.headTop.copy(J.neckTop).addScaledVector(hd, HEAD_H);
    J.waist.copy(J.sp2);
    J.chest.copy(J.sp4);
    rv.addVectors(J.shL, J.shR).multiplyScalar(0.5);
    J.clL.lerpVectors(rv, J.shL, CLAVICLE_X / SHOULDER_W);
    J.clR.lerpVectors(rv, J.shR, CLAVICLE_X / SHOULDER_W);
  }

  function onHit(b){
    state = 'dying';
    drag = null;
    stickHitMark(b);
    hitMark.visible = true;
    if (window.GameAudio) window.GameAudio.playHitSlowmo();
    fallDir.set(b.vel.x, 0, b.vel.z);
    if (fallDir.lengthSq() < 1e-6) fallDir.set(0, 0, -1);
    fallDir.normalize();
    deathT = 0;
    startRagdoll(b);
    deathSide.crossVectors(fallDir, UP).normalize();
    if (deathSide.dot(tA.set(camPos.x, 0, camPos.z)) < 0) deathSide.negate();
  }

  function stepRagdoll(dt){
    ragAcc += dt;
    while (ragAcc >= RAG_DT){ ragAcc -= RAG_DT; ragStep(RAG_DT); }
    ragToJ();
  }

  function updateDeathCam(){
    const k = Math.min(1, deathT / DEATH_TIME);
    const orbit = DEATH_CAM_ORBIT * (k * (2 - k));
    deathLook.set(J.sp2.x, Math.max(0.2, J.sp2.y * 0.7), J.sp2.z);
    deathCam.copy(deathSide).applyAxisAngle(UP, orbit).multiplyScalar(DEATH_CAM_DIST).add(deathLook);
    deathCam.y = DEATH_CAM_H;
    camera.position.copy(deathCam);
    camera.lookAt(deathLook);
  }

  function updateDeath(realDt){
    deathT += realDt;
    const ramp = Math.min(1, Math.max(0, (deathT - DEATH_SLOW_HOLD) / (DEATH_TIME - DEATH_SLOW_HOLD)));
    const dt = realDt * (DEATH_SLOW + (1 - DEATH_SLOW) * ramp * ramp * (3 - 2 * ramp));
    stepRagdoll(dt);
    updateDeathCam();
    for (let i = bullets.length - 1; i >= 0; i--){
      const b = bullets[i];
      b.pos.addScaledVector(b.vel, dt);
      if (b.pos.z < REMOVE_Z){ removeBullet(b); bullets.splice(i, 1); }
    }
    shooters.forEach(s => s.update(dt));
    updateSparks(dt);
    simDt = dt;
    if (deathT >= DEATH_TIME) startReplay();
  }

  function updateSettle(dt){
    if (settleT >= RAG_SETTLE_TIME) return;
    settleT += dt;
    stepRagdoll(dt);
    updateDeathCam();
    const k = Math.min(1, settleT / 0.4);
    const w = innerWidth, h = innerHeight;
    camera.setViewOffset(w, h, 0, h * OVER_VIEW_SHIFT * k * (2 - k), w, h);
  }

  function gameOver(){
    state = 'over';
    $('res-count').textContent = dodged + '发';
    $('res-note').textContent = grazes > 0
      ? `⚡ 极限擦弹 ${grazes} 次 · 最高连击 ${maxCombo}`
      : '稳健闪避，暂无擦弹';
    $('result').record?.(dodged, v => v + '发');
    $('result').showModal();
    $('hud-top').classList.add('hidden');
  }

  // ---- Input Mapping (Touch / Mouse / Keyboard) ----
  const camFwd = new THREE.Vector2(CAM_LOOK[0] - CAM_POS[0], CAM_LOOK[2] - CAM_POS[2]).normalize();
  const camRight = new THREE.Vector2(-camFwd.y, camFwd.x);
  function setTargetFromScreen(sx, sy){
    leanTarget.set(camRight.x * sx + camFwd.x * -sy, camRight.y * sx + camFwd.y * -sy);
    if (leanTarget.length() > 1) leanTarget.normalize();
  }

  const hintEl = $('hint');
  let hintHidden = false;
  function hideHint(){
    if (hintHidden) return;
    hintHidden = true;
    hintEl.classList.add('fade');
  }
  setTimeout(hideHint, 3200);

  let drag = null;
  cv.addEventListener('pointerdown', e => {
    if (window.GameAudio) window.GameAudio.unlock();
    hideHint();
    if (state !== 'playing' || drag) return;
    e.preventDefault();
    cv.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
  });
  cv.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    setTargetFromScreen((e.clientX - drag.x0) / DRAG_FULL, (e.clientY - drag.y0) / DRAG_FULL);
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    leanTarget.set(0, 0);
  };
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', e => { if (drag) e.preventDefault(); }, { passive: false });
  document.addEventListener('selectstart', e => e.preventDefault());
  cv.addEventListener('contextmenu', e => e.preventDefault());

  const keys = new Set();
  const KEYMAP = {
    ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd',
    KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd',
  };
  document.addEventListener('keydown', e => {
    if (KEYMAP[e.code]){
      if (window.GameAudio) window.GameAudio.unlock();
      hideHint();
      keys.add(KEYMAP[e.code]);
      e.preventDefault();
    }
  });
  document.addEventListener('keyup', e => { if (KEYMAP[e.code]) keys.delete(KEYMAP[e.code]); });
  addEventListener('blur', () => keys.clear());

  $('retry').addEventListener('click', () => { if (activeHero) reset(); });
  $('replay').addEventListener('click', () => { if (activeHero && state === 'over' && frames.length) startReplay(); });

  // Hero character switcher buttons
  let switchSeq = 0;
  const heroSwitchEl = $('hero-switch');
  async function switchHero(id){
    if (!HERO_CATALOG[id] || (activeHero && activeHero.id === id && state !== 'loading')) return;
    const seq = ++switchSeq;
    heroSwitchEl.classList.add('loading');
    try {
      await loadHeroScript(id);
      if (seq !== switchSeq) return;
      if (state === 'replay'){
        replayPool.forEach(o => { o.visible = false; });
        hideWakes();
        $('rec').classList.add('hidden');
        $('game').classList.remove('replay');
        resize();
      }
      activateHero(id);
      reset();
    } catch (err) {
      console.error(err);
      if (activeHero) syncHeroTabs(activeHero.id);
    } finally {
      if (seq === switchSeq) heroSwitchEl.classList.remove('loading');
    }
  }
  heroSwitchEl.querySelectorAll('.hero-tab').forEach(btn => {
    btn.addEventListener('click', () => switchHero(btn.dataset.hero));
  });

  // Theme toggle button
  const btnTheme = $('btn-theme');
  btnTheme.addEventListener('click', () => {
    const next = arena.getTheme() === 'dusk' ? 'night' : 'dusk';
    arena.setTheme(next);
    btnTheme.textContent = next === 'dusk' ? '🌇 夕照' : '🏮 夜灯';
  });

  // Mute toggle button
  const btnMute = $('btn-mute');
  const syncMuteIcon = () => {
    const m = window.GameAudio ? window.GameAudio.isMuted() : false;
    btnMute.textContent = m ? '🔇' : '🔊';
  };
  syncMuteIcon();
  btnMute.addEventListener('click', () => {
    if (window.GameAudio) window.GameAudio.toggleMute();
    syncMuteIcon();
  });

  // Share content
  function shareText(){
    return `我在《躲避子弹 3D · 猪笼城寨》中连续躲过了 ${dodged} 发子弹（极限擦弹 ${grazes} 次）！\n` + location.href.split(/[?#]/)[0] + '\n' + HASHTAG;
  }
  function resultCanvas(){
    renderer.render(scene, camera);
    const W = 600, H = 800;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#12151c'; g.fillRect(0, 0, W, H);
    const src = renderer.domElement;
    const s = Math.max(W / src.width, H / src.height);
    g.drawImage(src, (W - src.width * s) / 2, (H - src.height * s) / 2, src.width * s, src.height * s);
    g.fillStyle = 'rgba(14,18,28,.88)'; g.fillRect(0, H - 165, W, 165);
    g.fillStyle = '#ffffff';
    g.font = 'bold 68px ' + FONT;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(dodged + '发', W / 2, H - 102);
    g.fillStyle = '#ffb84a';
    g.font = 'bold 26px ' + FONT;
    g.fillText(`⚡ 极限擦弹 ${grazes} 次 · 最高连击 ${maxCombo}`, W / 2, H - 44);
    return c;
  }
  $('result').shareContent = () => ({ text: shareText(), canvas: resultCanvas() });

  // ---- Main Simulation Update ----
  function update(dt){
    simDt = dt;
    if (!drag){
      const kx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0);
      const ky = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0);
      if (kx || ky){
        const n = Math.hypot(kx, ky);
        setTargetFromScreen(kx / n, ky / n);
      } else if (keys.size === 0){
        leanTarget.set(0, 0);
      }
    }
    rememberJ(dt);
    physics(dt);

    elapsed += dt;
    const k = Math.min(1, elapsed / RAMP_TIME);
    const speed = BULLET_SPEED_START + (BULLET_SPEED_MAX - BULLET_SPEED_START) * k;
    const interval = FIRE_INTERVAL_START + (FIRE_INTERVAL_MIN - FIRE_INTERVAL_START) * k;
    nextShot -= dt;
    if (nextShot <= 0){
      nextShot = fire(speed) ? interval * (1 + (Math.random() * 2 - 1) * FIRE_JITTER) : RETRY_DELAY;
    }

    shooters.forEach(s => s.update(dt));
    updateSparks(dt);

    for (let i = bullets.length - 1; i >= 0; i--){
      const b = bullets[i];
      b.prev.copy(b.pos);
      b.pos.addScaledVector(b.vel, dt);
      if (bulletHits(b)){
        onHit(b);
        return;
      }
      if (!b.counted && b.pos.z < DODGE_Z){
        b.counted = true;
        dodged++;
        if (b.minClearance <= GRAZE_DIST){
          grazes++;
          combo++;
          if (combo > maxCombo) maxCombo = combo;
          spawnGrazeSparks(b.closestPt);
          showGrazePop(combo);
          if (window.GameAudio) window.GameAudio.playGraze(combo);
        } else {
          combo = 0;
          if (window.GameAudio) window.GameAudio.playDodge();
        }
        updateHud();
      }
      if (b.pos.z < REMOVE_Z){
        removeBullet(b);
        bullets.splice(i, 1);
      }
    }
  }

  function draw(){
    if (state === 'loading'){ renderer.render(scene, camera); return; }
    if (state === 'replay'){ renderer.render(scene, camera); return; }
    updateBodyMeshes();
    bullets.forEach(b => {
      b.mesh.position.copy(b.pos);
      tB.copy(b.vel).normalize();
      b.aim.visible = state === 'playing' && b.pos.z > DODGE_Z && tB.z < -1e-3;
      if (b.aim.visible){
        tC.copy(b.pos).addScaledVector(tB, BULLET_LEN / 2);
        tA.copy(b.pos).addScaledVector(tB, (DODGE_Z - b.pos.z) / tB.z);
        let first = 2;
        PARTS.forEach(p => { if (segDist(tC, tA, J[p[0]], J[p[1]]) < p[2] * HIT_SHRINK + BULLET_R) first = Math.min(first, segS); });
        b.aim.material = first < 2 ? aimHitMat : aimMat;
        if (first < 2) tA.lerpVectors(tC, tA, first);
        placeCyl(b.aim, tC, tA, AIM_LINE_R);
      }
    });
    if (state === 'playing' || state === 'dying') recordFrame();
    renderer.render(scene, camera);
  }

  // ---- 5-Camera Replay & Shockwave Wake System ----
  let simDt = 0, recT = 0, replayT = 0, replayedOnce = false;
  let frames = [];
  const replayPool = [];
  function objRec(o){ o.updateMatrix(); return { m: Float32Array.from(o.matrix.elements), v: o.visible }; }
  function recordFrame(){
    recT += simDt;
    const bones = new Float32Array(modelNodes.length * 7);
    modelNodes.forEach((n, i) => { n.position.toArray(bones, i * 7); n.quaternion.toArray(bones, i * 7 + 3); });
    const objs = [];
    bullets.forEach(b => objs.push({ ...objRec(b.mesh), s: b.start.toArray() }));
    frames.push({
      t: recT, bones, objs,
      flash: shooters.map(sh => sh.flash.visible),
      mark: hitMark.visible ? hitMark.position.toArray() : null,
      body: J.sp2.toArray(),
      dying: state === 'dying',
    });
    if (state === 'playing') while (frames.length > 2 && frames[1].t < recT - REPLAY_BEFORE) frames.shift();
  }

  function showFrame(f){
    modelNodes.forEach((n, i) => { n.position.fromArray(f.bones, i * 7); n.quaternion.fromArray(f.bones, i * 7 + 3); });
    replayCamera(f);
    shooters.forEach((sh, i) => { sh.flash.visible = f.flash[i]; });
    hitMark.visible = !!f.mark;
    if (f.mark) hitMark.position.fromArray(f.mark);
    while (replayPool.length < f.objs.length){
      const o = new THREE.Mesh(bulletGeo, bulletMat);
      o.castShadow = true;
      o.matrixAutoUpdate = false;
      scene.add(o);
      replayPool.push(o);
    }
    replayPool.forEach((o, i) => {
      const r = f.objs[i];
      o.visible = !!r && r.v;
      if (r) o.matrix.fromArray(r.m);
    });
    showWakes(f);
  }

  const wakeAlpha = (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 64;
    const g = c.getContext('2d'), img = g.createImageData(4, 64), d = img.data;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 4; x++){
      const v = Math.round(255 * Math.pow(1 - y / 63, 1.6)), k = (y * 4 + x) * 4;
      d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return new THREE.CanvasTexture(c);
  })();
  const wakeGeo = new THREE.CylinderGeometry(WAKE_R0, WAKE_R1, 1, 20, 1, true);
  const wakeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, alphaMap: wakeAlpha, transparent: true, opacity: WAKE_OPACITY, depthWrite: false, side: THREE.DoubleSide });
  const ringGeo = new THREE.TorusGeometry(1, 0.035, 6, 40);
  const wakePool = [], ringPool = [];
  const wP = new THREE.Vector3(), wS = new THREE.Vector3(), wD = new THREE.Vector3(), wT = new THREE.Vector3(), ZAXIS = new THREE.Vector3(0, 0, 1);

  function showWakes(f){
    let nRing = 0;
    f.objs.forEach((r, i) => {
      if (!wakePool[i]){ const m = new THREE.Mesh(wakeGeo, wakeMat); scene.add(m); wakePool[i] = m; }
      const w = wakePool[i];
      w.visible = r.v;
      if (!r.v) return;
      wP.set(r.m[12], r.m[13], r.m[14]);
      wD.set(r.m[4], r.m[5], r.m[6]).normalize();
      wS.fromArray(r.s);
      const dist = wP.distanceTo(wS);
      const len = Math.min(WAKE_LEN, dist);
      w.visible = len > 0.05;
      wT.copy(wP).addScaledVector(wD, -len);
      placeCyl(w, wT, wP);
      for (let k = 1; k * RING_GAP < dist - 0.1; k++){
        const behind = dist - k * RING_GAP;
        if (behind > RING_LIFE) continue;
        const q = behind / RING_LIFE;
        if (!ringPool[nRing]){
          const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
          scene.add(m); ringPool[nRing] = m;
        }
        const ring = ringPool[nRing++];
        ring.visible = true;
        ring.position.copy(wS).addScaledVector(wD, k * RING_GAP);
        ring.quaternion.setFromUnitVectors(ZAXIS, wD);
        ring.scale.setScalar(RING_R0 + (RING_R1 - RING_R0) * Math.sqrt(q));
        ring.material.opacity = RING_OPACITY * (1 - q) * (1 - q);
      }
    });
    for (let i = f.objs.length; i < wakePool.length; i++) wakePool[i].visible = false;
    for (let i = nRing; i < ringPool.length; i++) ringPool[i].visible = false;
  }
  function hideWakes(){ wakePool.forEach(m => { m.visible = false; }); ringPool.forEach(m => { m.visible = false; }); }

  const rcTarget = new THREE.Vector3(), rcGoal = new THREE.Vector3(), rcSide = new THREE.Vector3();
  let rcShot = -1, hitT = 0;
  function replayCamera(f){
    const rel = f.t - hitT;
    let k = 0;
    while (k < REPLAY_SHOTS.length - 1 && REPLAY_SHOTS[k + 1].at <= rel) k++;
    const shot = REPLAY_SHOTS[k], u = Math.max(0, rel - shot.at);
    rcGoal.fromArray(f.body);
    rcGoal.y = Math.max(0.35, rcGoal.y);
    if (k !== rcShot){
      if (rcShot !== -1 && window.GameAudio) window.GameAudio.playCamCut();
      rcTarget.copy(rcGoal); rcShot = k;
      camera.fov = shot.fov || (innerWidth < innerHeight ? CAM_FOV : CAM_FOV_WIDE);
      camera.updateProjectionMatrix();
    }
    rcTarget.lerp(rcGoal, 0.15);
    if (shot.kind === 'shooter'){
      const sp = shooters[shot.i].root.position;
      tA.subVectors(rcTarget, sp).setY(0).normalize();
      rcSide.set(tA.z, 0, -tA.x);
      camera.position.copy(sp).addScaledVector(tA, -0.95).addScaledVector(rcSide, 0.52).setY(1.78);
    } else {
      const a = shot.a0 + shot.spin * u;
      camera.position.set(rcTarget.x + Math.sin(a) * shot.dist, shot.h, rcTarget.z + Math.cos(a) * shot.dist);
    }
    camera.lookAt(rcTarget);
  }

  function startReplay(){
    state = 'replay';
    $('result').close();
    camera.clearViewOffset();
    replayT = 0;
    rcShot = -1;
    const fh = frames.find(fr => fr.dying);
    hitT = fh ? fh.t : frames[frames.length - 1].t;
    bullets.forEach(b => { b.mesh.visible = b.aim.visible = false; });
    $('hud-top').classList.add('hidden');
    $('rec').classList.remove('hidden');
    $('game').classList.add('replay');
  }
  function updateReplay(dt){
    replayT += dt;
    const t = frames[0].t + replayT;
    let i = 0;
    while (i < frames.length - 1 && frames[i + 1].t <= t) i++;
    showFrame(frames[i]);
    if (i >= frames.length - 1) endReplay();
  }
  function endReplay(){
    replayPool.forEach(o => { o.visible = false; });
    hideWakes();
    bullets.forEach(removeBullet);
    bullets = [];
    shooters.forEach(sh => { sh.flash.visible = false; });
    hitMark.visible = true;
    $('rec').classList.add('hidden');
    $('game').classList.remove('replay');
    resize();
    if (!replayedOnce){
      replayedOnce = true;
      settleT = 0;
      gameOver();
      updateDeathCam();
      return;
    }
    state = 'over';
    $('result').showModal();
    updateDeathCam();
    camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * OVER_VIEW_SHIFT, innerWidth, innerHeight);
  }

  // ---- Start Loop (render courtyard immediately, then activate protagonist & prefetch sibling) ----
  syncHeroTabs(initialHeroId);
  let last = performance.now();
  function loop(now){
    const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30));
    last = now;
    arena.update(dt);
    if (state === 'loading'){
      shooters.forEach(s => s.update(dt));
    }
    else if (state === 'playing'){ update(dt); updatePlayCam(dt); }
    else if (state === 'dying') updateDeath(dt);
    else if (state === 'replay') updateReplay(dt);
    else if (state === 'over') updateSettle(dt);
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  loadHeroScript(initialHeroId).then(() => {
    if (activeHero) return;
    activateHero(initialHeroId);
    resetBody();
    last = performance.now();
    state = 'playing';
    const queue = Object.keys(HERO_CATALOG).filter(id => id !== initialHeroId);
    const prefetchNext = () => {
      if (!queue.length) return;
      const nextId = queue.shift();
      loadHeroScript(nextId).catch(() => {}).finally(() => {
        if (queue.length) setTimeout(prefetchNext, 600);
      });
    };
    setTimeout(prefetchNext, 1500);
  }).catch(err => console.error(err));
})();
