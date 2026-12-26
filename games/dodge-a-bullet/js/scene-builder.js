/* Pig Sty Alley (猪笼城寨) 1940s courtyard arena for Dodge a Bullet 3D — Three.js r128 */
(() => {
  'use strict';

  const THEMES = {
    dusk: {
      skyTop: 0x3b5878,
      skyMid: 0xba8d6e,
      skyHorizon: 0xf4c488,
      sunCol: 0xffe2b0,
      sunInt: 1.55,
      hemiSky: 0xffe6cc,
      hemiGround: 0x4f443b,
      hemiInt: 0.85,
      rimCol: 0xffd7a3,
      rimInt: 0.45,
      fogCol: 0xd4a982,
      fogNear: 28,
      fogFar: 130,
      exposure: 1.08,
      winEmissiveInt: 0.25,
      lanternInt: 0.9,
      bulbInt: 0.6,
      bulbLightInt: 0.0,
    },
    night: {
      skyTop: 0x060b1c,
      skyMid: 0x132040,
      skyHorizon: 0x263254,
      sunCol: 0x8fb4f0,
      sunInt: 0.72,
      hemiSky: 0x2c426e,
      hemiGround: 0x2a1f18,
      hemiInt: 0.68,
      rimCol: 0xffa654,
      rimInt: 0.65,
      fogCol: 0x151d33,
      fogNear: 24,
      fogFar: 115,
      exposure: 1.22,
      winEmissiveInt: 1.65,
      lanternInt: 2.8,
      bulbInt: 3.2,
      bulbLightInt: 1.8,
    },
  };

  function makeRng(seed = 88){
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }

  function makeCanvasTex(THREE, w, h, drawFn, rx = 1, ry = 1, isSRGB = true){
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    if (isSRGB) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeSignTex(THREE, text, bg, fg, border){
    const c = document.createElement('canvas');
    c.width = 160; c.height = 440;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = border; g.lineWidth = 10;
    g.strokeRect(10, 10, c.width - 20, c.height - 20);
    // Subtle weathering grain
    for (let i = 0; i < 600; i++){
      g.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)';
      g.fillRect(Math.random() * c.width, Math.random() * c.height, 4, 2);
    }
    g.fillStyle = fg;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const chars = [...text];
    const fs = chars.length <= 2 ? 96 : (chars.length === 3 ? 86 : 74);
    g.font = `bold ${fs}px "KaiTi","STKaiti","SimSun","Microsoft YaHei",serif`;
    const step = (c.height - 76) / chars.length;
    chars.forEach((ch, i) => g.fillText(ch, c.width / 2, 42 + step * (i + 0.5)));
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makePlaqueTex(THREE, text){
    const c = document.createElement('canvas');
    c.width = 768; c.height = 240;
    const g = c.getContext('2d');
    g.fillStyle = '#18130e'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#c49642'; g.lineWidth = 14;
    g.strokeRect(12, 12, c.width - 24, c.height - 24);
    g.strokeStyle = '#6c4d1f'; g.lineWidth = 4;
    g.strokeRect(28, 28, c.width - 56, c.height - 56);
    for (let i = 0; i < 1200; i++){
      g.fillStyle = Math.random() > 0.5 ? 'rgba(255,235,200,0.03)' : 'rgba(0,0,0,0.1)';
      g.fillRect(Math.random() * c.width, Math.random() * c.height, 6, 2);
    }
    g.fillStyle = '#e5be6a';
    g.font = 'bold 124px "KaiTi","STKaiti","DFKai-SB","SimSun",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, c.width / 2, c.height / 2 + 4);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function buildArenaScene(scene, renderer){
    const THREE = window.THREE;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = THEMES.dusk.exposure;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const rnd = makeRng(1940);
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // ---- Lighting & Fog ----
    scene.fog = new THREE.Fog(THEMES.dusk.fogCol, THEMES.dusk.fogNear, THEMES.dusk.fogFar);

    const sunDir = new THREE.Vector3(-0.38, 0.72, 0.58).normalize();
    const hemi = new THREE.HemisphereLight(THEMES.dusk.hemiSky, THEMES.dusk.hemiGround, THEMES.dusk.hemiInt);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(THEMES.dusk.sunCol, THEMES.dusk.sunInt);
    sun.target.position.set(0, 0, 5.2);
    sun.position.copy(sunDir).multiplyScalar(32).add(sun.target.position);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.045;
    Object.assign(sun.shadow.camera, {
      left: -13, right: 13, top: 13, bottom: -13, near: 6, far: 68,
    });
    scene.add(sun, sun.target);

    const rim = new THREE.DirectionalLight(THEMES.dusk.rimCol, THEMES.dusk.rimInt);
    rim.position.set(7, 6.5, -8);
    scene.add(rim);

    // Warm overhead courtyard hanging bulb light (active in Night mode)
    const courtyardLampLight = new THREE.PointLight(0xffcb78, 0.0, 28, 1.3);
    courtyardLampLight.position.set(0, 7.6, 5.4);
    scene.add(courtyardLampLight);

    // ---- Sky Dome Shader ----
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        cTop: { value: new THREE.Color(THEMES.dusk.skyTop) },
        cMid: { value: new THREE.Color(THEMES.dusk.skyMid) },
        cHorizon: { value: new THREE.Color(THEMES.dusk.skyHorizon) },
        sunCol: { value: new THREE.Color(THEMES.dusk.sunCol) },
        sunDir: { value: new THREE.Vector3(-0.34, 0.22, 0.91).normalize() },
        sunPower: { value: 1.0 },
      },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'uniform vec3 cTop, cMid, cHorizon, sunCol, sunDir; uniform float sunPower; varying vec3 vD;' +
        'void main(){' +
        '  vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0);' +
        '  vec3 c = mix(cHorizon, cMid, smoothstep(0.0, 0.28, h));' +
        '  c = mix(c, cTop, smoothstep(0.22, 0.80, h));' +
        '  float s = max(dot(d, sunDir), 0.0);' +
        '  c += sunCol * (pow(s, 300.0) * 1.4 + pow(s, 14.0) * 0.25) * sunPower;' +
        '  gl_FragColor = vec4(c, 1.0);' +
        '}',
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 18), skyMat);
    sky.renderOrder = -1;
    scene.add(sky);

    // ---- Shared Materials ----
    const stuccoTex = makeCanvasTex(THREE, 512, 512, (g, w, h) => {
      g.fillStyle = '#c8b698';
      g.fillRect(0, 0, w, h);
      // Weathered plaster patches & damp streaks
      for (let i = 0; i < 65; i++){
        const x = rnd() * w, y = rnd() * h, rw = 26 + rnd() * 90, rh = 18 + rnd() * 65;
        g.fillStyle = rnd() > 0.45 ? 'rgba(130,114,88,0.16)' : 'rgba(222,208,180,0.14)';
        g.fillRect(x, y, rw, rh);
      }
      // Subtle water drip streaks from eaves
      for (let i = 0; i < 38; i++){
        const x = rnd() * w, len = 40 + rnd() * 140;
        const grad = g.createLinearGradient(x, 0, x, len);
        grad.addColorStop(0, 'rgba(65,55,40,0.28)');
        grad.addColorStop(1, 'rgba(65,55,40,0)');
        g.fillStyle = grad;
        g.fillRect(x, 0, 3 + rnd() * 8, len);
      }
      for (let i = 0; i < 5000; i++){
        const v = Math.floor(150 + rnd() * 55);
        g.fillStyle = `rgba(${v},${v - 14},${v - 32},0.16)`;
        g.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
    }, 3, 2, true);
    stuccoTex.anisotropy = maxAniso;

    const brickTex = makeCanvasTex(THREE, 512, 512, (g, w, h) => {
      g.fillStyle = '#474540'; g.fillRect(0, 0, w, h);
      const rows = 16, cols = 8, bh = h / rows, bw = w / cols;
      for (let r = 0; r < rows; r++){
        const off = (r % 2) * (bw / 2);
        for (let c = -1; c <= cols; c++){
          const tone = 82 + Math.floor(rnd() * 34);
          g.fillStyle = `rgb(${tone},${tone + 2},${tone + 4})`;
          g.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
        }
      }
    }, 2, 2, true);
    brickTex.anisotropy = maxAniso;

    const tileTex = makeCanvasTex(THREE, 256, 256, (g, w, h) => {
      g.fillStyle = '#262b30'; g.fillRect(0, 0, w, h);
      const cols = 12, cw = w / cols;
      for (let i = 0; i < cols; i++){
        const grad = g.createLinearGradient(i * cw, 0, (i + 1) * cw, 0);
        grad.addColorStop(0, '#1c2024');
        grad.addColorStop(0.5, '#3b4249');
        grad.addColorStop(1, '#1c2024');
        g.fillStyle = grad;
        g.fillRect(i * cw, 0, cw, h);
      }
      g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 3;
      for (let y = 0; y < h; y += 32){
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      }
    }, 6, 1.5, true);

    const stuccoMat = new THREE.MeshStandardMaterial({ map: stuccoTex, roughness: 0.94, metalness: 0.02 });
    const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9, metalness: 0.04 });
    const tileMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.72, metalness: 0.12 });
    const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.85, metalness: 0.05 });
    const woodMidMat = new THREE.MeshStandardMaterial({ color: 0x614027, roughness: 0.82, metalness: 0.04 });
    const doorRedMat = new THREE.MeshStandardMaterial({ color: 0x5c231b, roughness: 0.76, metalness: 0.06 });
    const shutterGreenMat = new THREE.MeshStandardMaterial({ color: 0x2f4d3b, roughness: 0.78, metalness: 0.05 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x76756f, roughness: 0.92, metalness: 0.04 });
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x8a7644, roughness: 0.72, metalness: 0.03 });
    const ceramicJarMat = new THREE.MeshStandardMaterial({ color: 0x5b331c, roughness: 0.34, metalness: 0.08 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x242628, roughness: 0.48, metalness: 0.75 });
    const winGlowMat = new THREE.MeshStandardMaterial({
      color: 0x2f2b22,
      emissive: 0xffc86b,
      emissiveIntensity: THEMES.dusk.winEmissiveInt,
      roughness: 0.3,
    });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xc91e1a,
      emissive: 0xff3b1f,
      emissiveIntensity: THEMES.dusk.lanternInt,
      roughness: 0.55,
    });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c2,
      emissive: 0xffc45e,
      emissiveIntensity: THEMES.dusk.bulbInt,
      roughness: 0.15,
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xc99c4a, roughness: 0.35, metalness: 0.75 });

    const addBox = (w, h, d, x, y, z, mat, cast = true, recv = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = recv;
      scene.add(m);
      return m;
    };

    // ---- Courtyard Bluestone Flagstone Ground (no Z-fighting) ----
    const flagTex = makeCanvasTex(THREE, 512, 512, (g, w, h) => {
      g.fillStyle = '#535450'; g.fillRect(0, 0, w, h);
      const rows = 8, cols = 4, bh = h / rows, bw = w / cols;
      for (let r = 0; r < rows; r++){
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++){
          const base = 98 + Math.floor(rnd() * 26);
          const warm = Math.floor(rnd() * 8) - 2;
          g.fillStyle = `rgb(${base + warm},${base + 2},${base - 2})`;
          g.fillRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
          // Occasional mossy edge hint
          if (rnd() > 0.78){
            g.fillStyle = 'rgba(62,78,52,0.22)';
            g.fillRect(c * bw + off + 3, r * bh + bh - 12, 22 + rnd() * 45, 9);
          }
        }
      }
      for (let i = 0; i < 4000; i++){
        const v = Math.floor(80 + rnd() * 55);
        g.fillStyle = `rgba(${v},${v},${v - 4},0.18)`;
        g.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
    }, 6.5, 8.5, true);
    flagTex.anisotropy = maxAniso;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 34),
      new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.9, metalness: 0.04 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.0, 5.0);
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle extended town ground below & beyond the compound walls
    const outerGround = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 360),
      new THREE.MeshStandardMaterial({ color: 0x3b3833, roughness: 1 })
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.18;
    scene.add(outerGround);

    // Courtyard central stone martial-arts circle (z = 5.2, flat decal at y = 0.012)
    const ringTex = makeCanvasTex(THREE, 1024, 1024, (g, w, h) => {
      const cx = w / 2, cy = h / 2;
      g.clearRect(0, 0, w, h);
      g.beginPath(); g.arc(cx, cy, 480, 0, Math.PI * 2);
      g.fillStyle = 'rgba(72,70,64,0.88)'; g.fill();
      g.lineWidth = 22; g.strokeStyle = '#9c8b68';
      g.beginPath(); g.arc(cx, cy, 464, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 10; g.strokeStyle = '#d4c39e';
      g.beginPath(); g.arc(cx, cy, 428, 0, Math.PI * 2); g.stroke();
      // Subtle radial brick lines
      g.strokeStyle = 'rgba(42,40,36,0.55)'; g.lineWidth = 6;
      for (let i = 0; i < 16; i++){
        const a = (i / 16) * Math.PI * 2;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * 180, cy + Math.sin(a) * 180);
        g.lineTo(cx + Math.cos(a) * 428, cy + Math.sin(a) * 428);
        g.stroke();
      }
      g.beginPath(); g.arc(cx, cy, 180, 0, Math.PI * 2);
      g.lineWidth = 12; g.strokeStyle = '#b4a178'; g.stroke();
      // Vintage concentric inner stone medallion
      g.beginPath(); g.arc(cx, cy, 88, 0, Math.PI * 2);
      g.fillStyle = 'rgba(138,118,80,0.28)'; g.fill();
    }, 1, 1, true);
    ringTex.anisotropy = maxAniso;
    const courtyardRing = new THREE.Mesh(
      new THREE.CircleGeometry(4.2, 48),
      new THREE.MeshStandardMaterial({ map: ringTex, transparent: true, roughness: 0.88 })
    );
    courtyardRing.rotation.x = -Math.PI / 2;
    courtyardRing.position.set(0, 0.012, 5.2);
    courtyardRing.receiveShadow = true;
    scene.add(courtyardRing);

    // Protagonist carved bluestone anchor disc at (0, 0.024, 0)
    const anchorTex = makeCanvasTex(THREE, 512, 512, (g, w, h) => {
      const cx = w / 2, cy = h / 2;
      g.clearRect(0, 0, w, h);
      g.beginPath(); g.arc(cx, cy, 232, 0, Math.PI * 2);
      g.fillStyle = '#474640'; g.fill();
      g.strokeStyle = '#c9a156'; g.lineWidth = 16;
      g.beginPath(); g.arc(cx, cy, 212, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#8b867a'; g.lineWidth = 6;
      g.setLineDash([28, 18]);
      g.beginPath(); g.arc(cx, cy, 168, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      // Subtle Yin-Yang inspired foot placement markers
      g.fillStyle = 'rgba(214,179,106,0.75)';
      g.fillRect(cx - 102, cy - 26, 48, 52);
      g.fillRect(cx + 54, cy - 26, 48, 52);
    }, 1, 1, true);
    const anchorPad = new THREE.Mesh(
      new THREE.CircleGeometry(0.72, 32),
      new THREE.MeshStandardMaterial({ map: anchorTex, transparent: true, roughness: 0.84 })
    );
    anchorPad.rotation.x = -Math.PI / 2;
    anchorPad.position.set(0, 0.024, 0);
    anchorPad.receiveShadow = true;
    scene.add(anchorPad);

    // ---- Swaying Props Lists ----
    const lanterns = [];
    const laundryItems = [];

    function addLantern(x, y, z, scale = 1){
      const pivot = new THREE.Group();
      pivot.position.set(x, y, z);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.35 * scale, 6), ironMat);
      cord.position.y = -0.175 * scale;
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 14, 12), lanternMat);
      body.scale.set(1, 1.25, 1);
      body.position.y = -0.58 * scale;
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.13 * scale, 0.06 * scale, 12), woodDarkMat);
      topCap.position.y = -0.32 * scale;
      const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * scale, 0.11 * scale, 0.06 * scale, 12), woodDarkMat);
      botCap.position.y = -0.84 * scale;
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * scale, 0.045 * scale, 0.28 * scale, 8), goldMat);
      tassel.position.y = -1.01 * scale;
      pivot.add(cord, body, topCap, botCap, tassel);
      scene.add(pivot);
      lanterns.push({ pivot, phase: rnd() * Math.PI * 2, speed: 1.4 + rnd() * 0.6 });
    }

    // ---- 4-Story Tenement Wing Builder (Pig Sty Alley Corridors) ----
    const FLOORS = 4;
    const FLOOR_H = 3.1;
    const TOTAL_H = FLOORS * FLOOR_H + 0.4;
    const BALCONY_D = 1.1;

    function buildTenementWing(cfg){
      // cfg: { length, x, z, rotY } — local +Z faces into the courtyard
      const g = new THREE.Group();
      g.position.set(cfg.x, 0, cfg.z);
      g.rotation.y = cfg.rotY;

      const L = cfg.length;
      const D = 2.6;
      const body = new THREE.Mesh(new THREE.BoxGeometry(L, TOTAL_H, D), stuccoMat);
      body.position.set(0, TOTAL_H / 2, -D / 2);
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const bays = Math.max(1, Math.round(L / 3.2));
      const bayW = L / bays;

      for (let fl = 0; fl < FLOORS; fl++){
        const fy = fl * FLOOR_H;

        // Balcony corridor slab projecting toward courtyard (+Z)
        if (fl > 0){
          const slab = new THREE.Mesh(new THREE.BoxGeometry(L + 0.1, 0.22, BALCONY_D), stoneMat);
          slab.position.set(0, fy, BALCONY_D / 2);
          slab.castShadow = true; slab.receiveShadow = true;
          g.add(slab);

          // Wooden handrail + bottom rail
          const topRail = new THREE.Mesh(new THREE.BoxGeometry(L, 0.08, 0.09), woodDarkMat);
          topRail.position.set(0, fy + 1.05, BALCONY_D - 0.06);
          g.add(topRail);
          const midRail = new THREE.Mesh(new THREE.BoxGeometry(L, 0.05, 0.06), woodDarkMat);
          midRail.position.set(0, fy + 0.24, BALCONY_D - 0.06);
          g.add(midRail);

          // Dense wooden balusters
          const balCount = Math.floor(L / 0.42);
          for (let i = 0; i <= balCount; i++){
            const bx = -L / 2 + (i / balCount) * L;
            const bal = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.86, 0.045), woodMidMat);
            bal.position.set(bx, fy + 0.64, BALCONY_D - 0.06);
            g.add(bal);
          }
        }

        // Bay pillars, wooden doors & shuttered windows
        for (let b = 0; b <= bays; b++){
          const px = -L / 2 + b * bayW;
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, FLOOR_H, 0.22), stuccoMat);
          pillar.position.set(px, fy + FLOOR_H / 2, BALCONY_D - 0.11);
          pillar.castShadow = true; pillar.receiveShadow = true;
          g.add(pillar);
        }

        for (let b = 0; b < bays; b++){
          const cx = -L / 2 + (b + 0.5) * bayW;
          // Wooden apartment door
          const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.05, 0.08), fl === 0 ? doorRedMat : woodDarkMat);
          door.position.set(cx - 0.58, fy + 1.06, 0.04);
          g.add(door);

          // Shuttered window + glowing pane
          const isLit = rnd() > 0.32;
          const pane = new THREE.Mesh(
            new THREE.PlaneGeometry(1.05, 1.25),
            isLit ? winGlowMat : new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.4 })
          );
          pane.position.set(cx + 0.62, fy + 1.55, 0.045);
          g.add(pane);

          // Window cross-bars
          const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.28, 0.04), woodDarkMat);
          vBar.position.set(cx + 0.62, fy + 1.55, 0.06);
          const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.05, 0.04), woodDarkMat);
          hBar.position.set(cx + 0.62, fy + 1.55, 0.06);
          g.add(vBar, hBar);

          // Flanking green louvered shutters
          [-0.64, 0.64].forEach(ox => {
            const sh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.32, 0.06), shutterGreenMat);
            sh.position.set(cx + 0.62 + ox, fy + 1.55, 0.055);
            g.add(sh);
          });
        }
      }

      // Traditional slanted clay-tile roof overhang
      const eave = new THREE.Mesh(new THREE.BoxGeometry(L + 0.6, 0.24, D + BALCONY_D + 0.9), tileMat);
      eave.position.set(0, TOTAL_H + 0.32, (BALCONY_D - D) / 2 + 0.15);
      eave.rotation.x = 0.20;
      eave.castShadow = true; eave.receiveShadow = true;
      g.add(eave);

      scene.add(g);
      return g;
    }

    // Build surrounding 4-story Pig Sty Alley wings (strictly outside camera/replay clearance!)
    buildTenementWing({ length: 24.4, x: -8.6, z: 3.1, rotY: Math.PI / 2 });   // Left wing (railing x=-7.5)
    buildTenementWing({ length: 24.4, x: 8.6, z: 3.1, rotY: -Math.PI / 2 });   // Right wing (railing x=+7.5)
    buildTenementWing({ length: 19.8, x: 0, z: -9.5, rotY: 0 });               // Back wing (railing z=-8.4)
    // Front flanking wings left & right of the grand archway
    buildTenementWing({ length: 6.4, x: -6.4, z: 15.8, rotY: Math.PI });
    buildTenementWing({ length: 6.4, x: 6.4, z: 15.8, rotY: Math.PI });

    // ---- Iconic Front Archway Gate («豬籠城寨») behind the 4 shooters ----
    const gateZ = 15.6;
    // Left & right thick brick gate piers (opening x = -2.6 .. +2.6, y = 0 .. 4.3)
    addBox(1.5, 5.2, 1.4, -3.35, 2.6, gateZ, brickMat);
    addBox(1.5, 5.2, 1.4, 3.35, 2.6, gateZ, brickMat);
    // Upper beam wall over arch
    addBox(8.2, 2.1, 1.25, 0, 5.55, gateZ, stuccoMat);
    // Arch corner brackets
    [-2.2, 2.2].forEach(ox => {
      const br = addBox(0.9, 0.9, 1.35, ox, 4.15, gateZ, brickMat);
      br.rotation.z = ox < 0 ? 0.45 : -0.45;
    });
    // Lower & Upper traditional clay-tile gatehouse eaves
    const gateEave1 = addBox(9.2, 0.28, 2.8, 0, 6.72, gateZ, tileMat);
    gateEave1.rotation.x = 0.14;
    addBox(6.8, 1.2, 1.2, 0, 7.35, gateZ, stuccoMat);
    const gateEave2 = addBox(7.8, 0.3, 2.5, 0, 8.05, gateZ, tileMat);
    gateEave2.rotation.x = 0.16;
    // Roof ridge beam
    addBox(6.6, 0.22, 0.32, 0, 8.38, gateZ, woodDarkMat);

    // Grand Plaque: 「豬籠城寨」
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.06, 0.14),
      [woodDarkMat, woodDarkMat, woodDarkMat, woodDarkMat, woodDarkMat, new THREE.MeshStandardMaterial({ map: makePlaqueTex(THREE, '豬籠城寨'), roughness: 0.55, metalness: 0.18 })]
    );
    plaque.position.set(0, 5.38, gateZ - 0.68);
    plaque.castShadow = true;
    scene.add(plaque);

    // Hanging red lanterns flanking the archway & down the corridors
    addLantern(-2.95, 4.35, gateZ - 0.85, 1.15);
    addLantern(2.95, 4.35, gateZ - 0.85, 1.15);
    addLantern(-7.25, 3.05, 9.4, 0.9);
    addLantern(7.25, 3.05, 9.4, 0.9);
    addLantern(-7.25, 3.05, 2.2, 0.9);
    addLantern(7.25, 3.05, 2.2, 0.9);

    // ---- Background Old Town Rooftops visible through & above the archway ----
    for (let i = -3; i <= 3; i++){
      const h = 8 + rnd() * 14;
      const bw = 6 + rnd() * 6;
      const bz = 26 + rnd() * 18;
      const bx = i * 9 + (rnd() - 0.5) * 4;
      addBox(bw, h, 8, bx, h / 2 - 0.2, bz, stuccoMat, false, false);
      const rRoof = addBox(bw + 0.8, 0.5, 9, bx, h + 0.1, bz, tileMat, false, false);
      rRoof.rotation.x = 0.18;
    }

    // ---- Bamboo Laundry Poles & Swaying Clothes on Upper Floors (y = 4.3..10.2) ----
    const clothColors = [0xe8e4d9, 0x3b638a, 0xc95b48, 0x627358, 0xd8be78, 0x8d97a4];
    function addLaundryPole(side, y, z){
      const len = 2.6;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, len, 8), bambooMat);
      pole.rotation.z = Math.PI / 2;
      pole.position.set(side * (7.5 - len / 2 + 0.15), y, z);
      scene.add(pole);

      const nItems = 2 + Math.floor(rnd() * 2);
      for (let i = 0; i < nItems; i++){
        const ix = side * (7.1 - 0.65 - i * 0.68);
        const w = 0.42 + rnd() * 0.22;
        const h = 0.65 + rnd() * 0.45;
        const col = clothColors[Math.floor(rnd() * clothColors.length)];
        const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.92, side: THREE.DoubleSide });
        const pivot = new THREE.Group();
        pivot.position.set(ix, y - 0.02, z);
        const cloth = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
        cloth.position.y = -h / 2;
        cloth.rotation.y = (rnd() - 0.5) * 0.35;
        pivot.add(cloth);
        scene.add(pivot);
        laundryItems.push({ pivot, phase: rnd() * Math.PI * 2, speed: 1.1 + rnd() * 0.7, amp: 0.08 + rnd() * 0.08 });
      }
    }
    [
      [-1, 4.5, 4.2], [-1, 7.6, 8.8], [-1, 10.6, 1.5], [-1, 7.6, 0.2],
      [1, 4.5, 6.2], [1, 7.6, 3.0], [1, 10.6, 7.8], [1, 4.5, 11.4],
    ].forEach(([s, y, z]) => addLaundryPole(s, y, z));

    // ---- Vintage Shop Signs Hanging from Corridors ----
    const signs = [
      { text: '裁縫鋪', x: -7.25, y: 2.8, z: 6.2, bg: '#211913', fg: '#e5be6a', border: '#9c7838' },
      { text: '粥麵棧', x: -7.25, y: 2.8, z: 12.2, bg: '#e8dec8', fg: '#8f2419', border: '#4a3520' },
      { text: '涼茶', x: 7.25, y: 2.75, z: 5.5, bg: '#1e3828', fg: '#f0df9e', border: '#756233' },
      { text: '鐵線拳', x: 7.25, y: 2.85, z: 11.8, bg: '#5a1e16', fg: '#f2d38a', border: '#c49642' },
    ];
    signs.forEach(sg => {
      const mat = new THREE.MeshStandardMaterial({ map: makeSignTex(THREE, sg.text, sg.bg, sg.fg, sg.border), roughness: 0.65 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.45, 0.56), [mat, mat, woodDarkMat, woodDarkMat, woodDarkMat, woodDarkMat]);
      m.position.set(sg.x, sg.y, sg.z);
      m.castShadow = true;
      scene.add(m);
      // Hanging bracket
      addBox(0.36, 0.06, 0.06, sg.x + (sg.x < 0 ? -0.18 : 0.18), sg.y + 0.78, sg.z, ironMat);
    });

    // ---- Courtyard Lived-in Props (strictly on left/right wings |x| = 5.6..7.2) ----
    // 1) Left Wing: Iconic Bluestone Old Well + Iron Pulley Frame + Wooden Bucket
    const wellX = -6.15, wellZ = 5.0;
    const wellWall = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.76, 16, 1, true), stoneMat);
    wellWall.position.set(wellX, 0.38, wellZ);
    wellWall.castShadow = true; wellWall.receiveShadow = true;
    const wellRim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.11, 8, 20), stoneMat);
    wellRim.rotation.x = Math.PI / 2;
    wellRim.position.set(wellX, 0.76, wellZ);
    const wellWater = new THREE.Mesh(new THREE.CircleGeometry(0.60, 16), new THREE.MeshStandardMaterial({ color: 0x162426, roughness: 0.15, metalness: 0.4 }));
    wellWater.rotation.x = -Math.PI / 2;
    wellWater.position.set(wellX, 0.32, wellZ);
    // Wooden bucket beside the well
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.32, 12), woodMidMat);
    bucket.position.set(wellX + 0.65, 0.16, wellZ + 0.52);
    bucket.castShadow = true;
    // Iron pulley uprights
    [-0.64, 0.64].forEach(oz => addBox(0.06, 1.5, 0.06, wellX, 1.4, wellZ + oz, woodDarkMat));
    addBox(0.08, 0.08, 1.44, wellX, 2.15, wellZ, woodDarkMat);
    scene.add(wellWall, wellRim, wellWater, bucket);

    // 2) Left Wing: Glazed Ceramic Water Jars & Leaning Bamboo Ladder
    [[ -6.65, 8.2, 0.38 ], [ -6.55, 9.1, 0.31 ]].forEach(([jx, jz, r]) => {
      const prof = [[0, 0], [r * 0.65, 0.02], [r, r * 0.75], [r * 0.96, r * 1.35], [r * 0.68, r * 1.72], [r * 0.76, r * 1.85]].map(([a, b]) => new THREE.Vector2(a, b));
      const jar = new THREE.Mesh(new THREE.LatheGeometry(prof, 16), ceramicJarMat);
      jar.position.set(jx, 0, jz);
      jar.castShadow = true; jar.receiveShadow = true;
      scene.add(jar);
    });
    const ladder = new THREE.Group();
    ladder.position.set(-7.15, 0, 2.2);
    ladder.rotation.z = 0.22;
    [-0.22, 0.22].forEach(oz => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 3.6, 8), bambooMat);
      rail.position.set(0, 1.8, oz);
      ladder.add(rail);
    });
    for (let r = 0; r < 9; r++){
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8), bambooMat);
      rung.rotation.x = Math.PI / 2;
      rung.position.set(0, 0.35 + r * 0.36, 0);
      ladder.add(rung);
    }
    scene.add(ladder);

    // 3) Right Wing: Woven Bamboo Pig Cage (大猪笼 — signature Pig Sty Alley prop!)
    const cage = new THREE.Group();
    cage.position.set(6.35, 0.48, 7.6);
    cage.rotation.y = 0.18;
    const cageBars = 12;
    for (let i = 0; i < cageBars; i++){
      const a = (i / cageBars) * Math.PI * 2;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 1.65), bambooMat);
      slat.position.set(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0);
      slat.rotation.z = a;
      slat.castShadow = true;
      cage.add(slat);
    }
    [-0.78, -0.26, 0.26, 0.78].forEach(hz => {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 6, 18), bambooMat);
      hoop.position.z = hz;
      cage.add(hoop);
    });
    scene.add(cage);

    // 4) Right Wing: Old Square Wooden Table & Bench
    const tblX = 6.25, tblZ = 3.2;
    addBox(1.15, 0.08, 1.15, tblX, 0.76, tblZ, woodMidMat);
    [[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]].forEach(([ox, oz]) => {
      addBox(0.08, 0.74, 0.08, tblX + ox, 0.37, tblZ + oz, woodDarkMat);
    });
    addBox(0.32, 0.06, 1.1, tblX - 0.85, 0.45, tblZ, woodMidMat);
    addBox(0.24, 0.43, 0.08, tblX - 0.85, 0.215, tblZ - 0.38, woodDarkMat);
    addBox(0.24, 0.43, 0.08, tblX - 0.85, 0.215, tblZ + 0.38, woodDarkMat);

    // ---- Overhead Drooping Electrical Wire + Hanging Green-Shade Courtyard Lamp ----
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.6, 8.9, 5.4),
      new THREE.Vector3(-3.8, 8.15, 5.4),
      new THREE.Vector3(0, 7.9, 5.4),
      new THREE.Vector3(3.8, 8.15, 5.4),
      new THREE.Vector3(7.6, 8.9, 5.4),
    ]);
    const wireMesh = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 24, 0.018, 6, false), ironMat);
    scene.add(wireMesh);

    const lampPivot = new THREE.Group();
    lampPivot.position.set(0, 7.9, 5.4);
    const lCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), ironMat);
    lCord.position.y = -0.225;
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.16, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x1d4d32, roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide })
    );
    shade.position.y = -0.48;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bulbMat);
    bulb.position.y = -0.53;
    lampPivot.add(lCord, shade, bulb);
    scene.add(lampPivot);

    // ---- Theme Switcher ----
    let currentTheme = 'dusk';
    function setTheme(name){
      const t = THEMES[name] || THEMES.dusk;
      currentTheme = THEMES[name] ? name : 'dusk';
      skyMat.uniforms.cTop.value.setHex(t.skyTop);
      skyMat.uniforms.cMid.value.setHex(t.skyMid);
      skyMat.uniforms.cHorizon.value.setHex(t.skyHorizon);
      skyMat.uniforms.sunCol.value.setHex(t.sunCol);
      skyMat.uniforms.sunPower.value = currentTheme === 'dusk' ? 1.0 : 0.18;
      scene.fog.color.setHex(t.fogCol);
      scene.fog.near = t.fogNear;
      scene.fog.far = t.fogFar;
      hemi.color.setHex(t.hemiSky);
      hemi.groundColor.setHex(t.hemiGround);
      hemi.intensity = t.hemiInt;
      sun.color.setHex(t.sunCol);
      sun.intensity = t.sunInt;
      rim.color.setHex(t.rimCol);
      rim.intensity = t.rimInt;
      renderer.toneMappingExposure = t.exposure;
      winGlowMat.emissiveIntensity = t.winEmissiveInt;
      lanternMat.emissiveIntensity = t.lanternInt;
      bulbMat.emissiveIntensity = t.bulbInt;
      courtyardLampLight.intensity = t.bulbLightInt;
    }

    let animT = 0;
    function update(dt){
      animT += dt;
      for (const l of lanterns){
        l.pivot.rotation.z = Math.sin(animT * l.speed + l.phase) * 0.065;
        l.pivot.rotation.x = Math.cos(animT * l.speed * 0.8 + l.phase) * 0.03;
      }
      for (const c of laundryItems){
        c.pivot.rotation.x = Math.sin(animT * c.speed + c.phase) * c.amp;
      }
      lampPivot.rotation.z = Math.sin(animT * 1.1) * 0.04;
    }

    return { setTheme, update, getTheme: () => currentTheme };
  }

  window.buildArenaScene = buildArenaScene;
})();
