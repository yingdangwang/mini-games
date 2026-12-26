/* Procedural 1940s Republic-era Axe Gang shooter: Black Top Hat, Black Suit, White Shirt, Black Tie */
(() => {
  'use strict';

  let shared = null;

  function roundedBox(THREE, w, h, d, r, seg = 3){
    const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg);
    const pos = g.attributes.position;
    const v = new THREE.Vector3(), c = new THREE.Vector3();
    const hx = Math.max(0, w / 2 - r), hy = Math.max(0, h / 2 - r), hz = Math.max(0, d / 2 - r);
    for (let i = 0; i < pos.count; i++){
      v.fromBufferAttribute(pos, i);
      c.set(
        Math.max(-hx, Math.min(hx, v.x)),
        Math.max(-hy, Math.min(hy, v.y)),
        Math.max(-hz, Math.min(hz, v.z))
      );
      v.sub(c).normalize().multiplyScalar(r).add(c);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }

  function makeShirtVGeo(THREE){
    // Inverted triangle white dress-shirt front exposed by the black suit jacket opening
    const shape = new THREE.Shape();
    shape.moveTo(-0.088, 0.155);
    shape.lineTo(0.088, 0.155);
    shape.lineTo(0.0, -0.115);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: false });
    g.center();
    return g;
  }

  function makeTieBladeGeo(THREE){
    const shape = new THREE.Shape();
    shape.moveTo(-0.013, 0.105);
    shape.lineTo(0.013, 0.105);
    shape.lineTo(0.022, -0.072);
    shape.lineTo(0.0, -0.112);
    shape.lineTo(-0.022, -0.072);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false });
    g.center();
    return g;
  }

  function makeTieKnotGeo(THREE){
    const shape = new THREE.Shape();
    shape.moveTo(-0.020, 0.018);
    shape.lineTo(0.020, 0.018);
    shape.lineTo(0.013, -0.018);
    shape.lineTo(-0.013, -0.018);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: false });
    g.center();
    return g;
  }

  function initShared(THREE){
    if (shared) return shared;

    // 1940s double-breasted tailored suit jacket (broad shoulders, tapered waist, hip-length hem)
    const jacketProf = [
      [0.0, 0.0],
      [0.165, 0.01],
      [0.175, 0.08],
      [0.162, 0.24],
      [0.152, 0.36],
      [0.184, 0.50],
      [0.198, 0.60],
      [0.162, 0.645],
      [0.072, 0.655],
    ].map(([r, y]) => new THREE.Vector2(r, y));

    // Classic curled-brim black Top Hat
    const brimProf = [
      [0.095, -0.004],
      [0.145, -0.002],
      [0.176, 0.008],
      [0.192, 0.022],
      [0.186, 0.028],
      [0.168, 0.016],
      [0.135, 0.007],
      [0.095, 0.005],
    ].map(([r, y]) => new THREE.Vector2(r, y));

    const crownProf = [
      [0.106, 0.0],
      [0.104, 0.04],
      [0.109, 0.11],
      [0.120, 0.182],
      [0.116, 0.190],
      [0.0, 0.190],
    ].map(([r, y]) => new THREE.Vector2(r, y));

    shared = {
      jacketGeo: new THREE.LatheGeometry(jacketProf, 20),
      shoulderBridgeGeo: roundedBox(THREE, 0.43, 0.095, 0.20, 0.036, 3),
      hipGeo: roundedBox(THREE, 0.31, 0.14, 0.20, 0.032, 2),
      shirtVGeo: makeShirtVGeo(THREE),
      collarBandGeo: new THREE.CylinderGeometry(0.074, 0.082, 0.052, 16),
      collarFlapGeo: new THREE.BoxGeometry(0.056, 0.040, 0.014),
      tieKnotGeo: makeTieKnotGeo(THREE),
      tieBladeGeo: makeTieBladeGeo(THREE),
      lapelGeo: new THREE.BoxGeometry(0.052, 0.28, 0.016),
      buttonGeo: new THREE.CylinderGeometry(0.011, 0.011, 0.01, 10),
      pocketSqGeo: new THREE.BoxGeometry(0.042, 0.022, 0.010),

      headGeo: new THREE.SphereGeometry(0.104, 18, 14),
      noseGeo: new THREE.ConeGeometry(0.014, 0.036, 8),
      earGeo: new THREE.SphereGeometry(0.020, 8, 6),
      hairBackGeo: new THREE.CylinderGeometry(0.105, 0.092, 0.10, 14, 1, false, Math.PI * 0.55, Math.PI * 0.9),
      lensGeo: new THREE.CylinderGeometry(0.025, 0.025, 0.008, 16),
      frameGeo: new THREE.TorusGeometry(0.026, 0.0032, 6, 18),
      bridgeGeo: new THREE.BoxGeometry(0.024, 0.004, 0.004),
      templeGeo: new THREE.BoxGeometry(0.004, 0.004, 0.095),
      brimGeo: new THREE.LatheGeometry(brimProf, 28),
      crownGeo: new THREE.LatheGeometry(crownProf, 28),
      bandGeo: new THREE.CylinderGeometry(0.109, 0.108, 0.034, 28, 1, true),

      thighGeo: new THREE.CylinderGeometry(0.078, 0.064, 0.43, 12),
      shinGeo: new THREE.CylinderGeometry(0.062, 0.048, 0.42, 12),
      shoeGeo: roundedBox(THREE, 0.098, 0.078, 0.235, 0.022, 2),
      heelGeo: new THREE.BoxGeometry(0.088, 0.030, 0.072),

      upperArmGeo: new THREE.CylinderGeometry(0.056, 0.047, 0.29, 12),
      foreArmGeo: new THREE.CylinderGeometry(0.046, 0.038, 0.26, 12),
      cuffGeo: new THREE.CylinderGeometry(0.037, 0.035, 0.032, 12),
      jointGeo: new THREE.SphereGeometry(0.048, 10, 8),
      handGeo: roundedBox(THREE, 0.060, 0.064, 0.080, 0.02, 2),

      // 1940s vintage Mauser / black-steel semi-auto pistol
      gunBodyGeo: roundedBox(THREE, 0.036, 0.048, 0.145, 0.006, 2),
      gunMagGeo: new THREE.BoxGeometry(0.028, 0.052, 0.046),
      gunBarrelGeo: new THREE.CylinderGeometry(0.0095, 0.011, 0.155, 10),
      gunSightGeo: new THREE.BoxGeometry(0.006, 0.014, 0.014),
      gunGripGeo: roundedBox(THREE, 0.030, 0.112, 0.042, 0.009, 2),

      // Muzzle flash & brass shell casing
      flashCoreGeo: new THREE.SphereGeometry(0.055, 10, 8),
      flashFinGeo: new THREE.PlaneGeometry(0.25, 0.085),
      shellGeo: new THREE.CylinderGeometry(0.0075, 0.0075, 0.034, 8),

      // Materials — crisp high-contrast 1940s monochrome formality
      hatMat: new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.78, metalness: 0.06 }),
      bandMat: new THREE.MeshStandardMaterial({ color: 0x1e2028, roughness: 0.28, metalness: 0.22, side: THREE.DoubleSide }),
      suitMat: new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.68, metalness: 0.08 }),
      lapelMat: new THREE.MeshStandardMaterial({ color: 0x1c1f27, roughness: 0.44, metalness: 0.16 }),
      shirtMat: new THREE.MeshStandardMaterial({ color: 0xf6f7f9, roughness: 0.62, metalness: 0.02 }),
      tieMat: new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.30, metalness: 0.18 }),
      skinMat: new THREE.MeshStandardMaterial({ color: 0xd8a986, roughness: 0.62, metalness: 0.02 }),
      hairMat: new THREE.MeshStandardMaterial({ color: 0x151414, roughness: 0.72, metalness: 0.05 }),
      shoeMat: new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.18, metalness: 0.32 }),
      glassMat: new THREE.MeshStandardMaterial({ color: 0x0a0b0e, roughness: 0.10, metalness: 0.75 }),
      gunSteelMat: new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.34, metalness: 0.78 }),
      woodGripMat: new THREE.MeshStandardMaterial({ color: 0x5c341d, roughness: 0.58, metalness: 0.05 }),
      shellMat: new THREE.MeshStandardMaterial({ color: 0xe6be63, roughness: 0.25, metalness: 0.9 }),
      flashMat: new THREE.MeshBasicMaterial({ color: 0xffd06e, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }),
      flashCoreMat: new THREE.MeshBasicMaterial({ color: 0xfff8dc }),
    };
    return shared;
  }

  function createShooter(THREE, index = 0){
    const s = initShared(THREE);
    const root = new THREE.Group();

    // ---- Legs (tailored straight black suit trousers + polished leather shoes) ----
    [-1, 1].forEach(side => {
      const lx = side * 0.125;
      const legG = new THREE.Group();
      legG.position.set(lx, 0, side > 0 ? 0.045 : -0.045);
      legG.rotation.y = side * -0.10;

      const shoe = new THREE.Mesh(s.shoeGeo, s.shoeMat);
      shoe.position.set(0, 0.042, 0.052);
      legG.add(shoe);
      const heel = new THREE.Mesh(s.heelGeo, s.shoeMat);
      heel.position.set(0, 0.015, -0.03);
      legG.add(heel);

      const shin = new THREE.Mesh(s.shinGeo, s.suitMat);
      shin.position.set(0, 0.265, 0.0);
      shin.rotation.x = 0.025;
      legG.add(shin);

      const thigh = new THREE.Mesh(s.thighGeo, s.suitMat);
      thigh.position.set(0, 0.655, -0.01);
      thigh.rotation.x = -0.03;
      legG.add(thigh);

      root.add(legG);
    });

    // ---- Upper body (1940s double-breasted black suit + crisp white shirt + black tie) ----
    const torso = new THREE.Group();
    torso.position.set(0, 0.78, 0);
    root.add(torso);

    const hip = new THREE.Mesh(s.hipGeo, s.suitMat);
    hip.position.set(0, 0.05, 0);
    torso.add(hip);

    const jacket = new THREE.Mesh(s.jacketGeo, s.suitMat);
    jacket.scale.set(1.06, 1.0, 0.70);
    torso.add(jacket);

    // Structured broad 1940s suit shoulders
    const shoulders = new THREE.Mesh(s.shoulderBridgeGeo, s.suitMat);
    shoulders.position.set(0, 0.59, 0.0);
    torso.add(shoulders);

    // High-contrast White Dress Shirt V-front
    const shirtV = new THREE.Mesh(s.shirtVGeo, s.shirtMat);
    shirtV.position.set(0, 0.495, 0.129);
    torso.add(shirtV);

    // Crisp White Shirt Collar + Pointed Flaps
    const collarBand = new THREE.Mesh(s.collarBandGeo, s.shirtMat);
    collarBand.position.set(0, 0.655, 0.008);
    torso.add(collarBand);
    [-1, 1].forEach(side => {
      const flap = new THREE.Mesh(s.collarFlapGeo, s.shirtMat);
      flap.position.set(side * 0.044, 0.628, 0.118);
      flap.rotation.set(-0.22, side * 0.25, side * -0.45);
      torso.add(flap);
    });

    // Black Silk Necktie (knot + hanging blade)
    const tieKnot = new THREE.Mesh(s.tieKnotGeo, s.tieMat);
    tieKnot.position.set(0, 0.614, 0.146);
    torso.add(tieKnot);
    const tieBlade = new THREE.Mesh(s.tieBladeGeo, s.tieMat);
    tieBlade.position.set(0, 0.495, 0.143);
    torso.add(tieBlade);

    // Sculpted Black Peaked Lapels framing the white shirt V-front
    [-1, 1].forEach(side => {
      const lapel = new THREE.Mesh(s.lapelGeo, s.lapelMat);
      lapel.position.set(side * 0.072, 0.492, 0.132);
      lapel.rotation.set(-0.04, side * 0.12, side * -0.34);
      torso.add(lapel);
    });

    // Double-breasted suit buttons (2x2)
    [-0.056, 0.056].forEach(bx => {
      [0.31, 0.21].forEach(by => {
        const btn = new THREE.Mesh(s.buttonGeo, s.lapelMat);
        btn.rotation.x = Math.PI / 2;
        btn.position.set(bx, by, 0.126);
        torso.add(btn);
      });
    });

    // White pocket square in left breast pocket
    const pocketSq = new THREE.Mesh(s.pocketSqGeo, s.shirtMat);
    pocketSq.position.set(0.095, 0.455, 0.132);
    pocketSq.rotation.z = -0.14;
    torso.add(pocketSq);

    // ---- Head, Retro Round Shades & Black Top Hat ----
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.09, 12), s.skinMat);
    neck.position.set(0, 0.695, 0.005);
    torso.add(neck);

    const headG = new THREE.Group();
    headG.position.set(0, 0.805, 0.012);
    torso.add(headG);

    const skull = new THREE.Mesh(s.headGeo, s.skinMat);
    skull.scale.set(0.94, 1.06, 0.98);
    headG.add(skull);

    const nose = new THREE.Mesh(s.noseGeo, s.skinMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, -0.006, 0.104);
    headG.add(nose);

    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(s.earGeo, s.skinMat);
      ear.position.set(side * 0.098, 0.0, -0.008);
      headG.add(ear);
    });

    const hairBack = new THREE.Mesh(s.hairBackGeo, s.hairMat);
    hairBack.position.set(0, 0.012, -0.008);
    headG.add(hairBack);

    // Vintage round black gangster sunglasses
    [-1, 1].forEach(side => {
      const lens = new THREE.Mesh(s.lensGeo, s.glassMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(side * 0.036, 0.012, 0.097);
      headG.add(lens);
      const frame = new THREE.Mesh(s.frameGeo, s.tieMat);
      frame.position.set(side * 0.036, 0.012, 0.099);
      headG.add(frame);
      const temple = new THREE.Mesh(s.templeGeo, s.tieMat);
      temple.position.set(side * 0.068, 0.014, 0.052);
      headG.add(temple);
    });
    const bridge = new THREE.Mesh(s.bridgeGeo, s.tieMat);
    bridge.position.set(0, 0.014, 0.101);
    headG.add(bridge);

    // Iconic Tall Black Top Hat with curled brim & satin band
    const topHat = new THREE.Group();
    topHat.position.set(0, 0.068, 0.002);
    topHat.rotation.x = 0.05; // Slight cocked gangster tilt forward
    const brim = new THREE.Mesh(s.brimGeo, s.hatMat);
    const crown = new THREE.Mesh(s.crownGeo, s.hatMat);
    const band = new THREE.Mesh(s.bandGeo, s.bandMat);
    band.position.y = 0.022;
    topHat.add(brim, crown, band);
    headG.add(topHat);

    // ---- Left arm (suit sleeve + white cuff + hand) ----
    const lArmPivot = new THREE.Group();
    lArmPivot.position.set(0.22, 0.585, 0.0);
    lArmPivot.rotation.set(0.20, 0, -0.14);
    torso.add(lArmPivot);

    const lUpper = new THREE.Mesh(s.upperArmGeo, s.suitMat);
    lUpper.position.set(0, -0.145, 0);
    lArmPivot.add(lUpper);
    const lElbow = new THREE.Mesh(s.jointGeo, s.suitMat);
    lElbow.position.set(0, -0.29, 0);
    lArmPivot.add(lElbow);
    const lForeG = new THREE.Group();
    lForeG.position.set(0, -0.29, 0);
    lForeG.rotation.set(-0.52, 0, 0.12);
    lArmPivot.add(lForeG);
    const lFore = new THREE.Mesh(s.foreArmGeo, s.suitMat);
    lFore.position.set(0, -0.13, 0);
    lForeG.add(lFore);
    const lCuff = new THREE.Mesh(s.cuffGeo, s.shirtMat);
    lCuff.position.set(0, -0.268, 0);
    lForeG.add(lCuff);
    const lHand = new THREE.Mesh(s.handGeo, s.skinMat);
    lHand.position.set(0, -0.305, 0);
    lForeG.add(lHand);

    // ---- Right aiming arm + 1940s Vintage Pistol (recoil pivot) ----
    const armPivot = new THREE.Group();
    armPivot.position.set(-0.20, 0.59, 0.03);
    armPivot.rotation.set(-Math.PI / 2 + 0.04, 0, 0.07);
    torso.add(armPivot);

    const rUpper = new THREE.Mesh(s.upperArmGeo, s.suitMat);
    rUpper.position.set(0, -0.145, 0);
    armPivot.add(rUpper);
    const rElbow = new THREE.Mesh(s.jointGeo, s.suitMat);
    rElbow.position.set(0, -0.29, 0);
    armPivot.add(rElbow);
    const rFore = new THREE.Mesh(s.foreArmGeo, s.suitMat);
    rFore.position.set(0, -0.42, 0.01);
    armPivot.add(rFore);
    const rCuff = new THREE.Mesh(s.cuffGeo, s.shirtMat);
    rCuff.position.set(0, -0.555, 0.012);
    armPivot.add(rCuff);
    const rHand = new THREE.Mesh(s.handGeo, s.skinMat);
    rHand.position.set(0, -0.59, 0.018);
    armPivot.add(rHand);

    // Vintage Mauser C96 / 1940s black-steel pistol
    const gunG = new THREE.Group();
    gunG.position.set(0, -0.625, 0.055);
    gunG.rotation.x = Math.PI / 2;
    armPivot.add(gunG);

    const body = new THREE.Mesh(s.gunBodyGeo, s.gunSteelMat);
    body.position.set(0, 0.018, 0.028);
    gunG.add(body);
    const mag = new THREE.Mesh(s.gunMagGeo, s.gunSteelMat);
    mag.position.set(0, -0.022, 0.072);
    gunG.add(mag);
    const barrel = new THREE.Mesh(s.gunBarrelGeo, s.gunSteelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.024, 0.165);
    gunG.add(barrel);
    const sight = new THREE.Mesh(s.gunSightGeo, s.gunSteelMat);
    sight.position.set(0, 0.038, 0.232);
    gunG.add(sight);
    const grip = new THREE.Mesh(s.gunGripGeo, s.woodGripMat);
    grip.position.set(0, -0.052, -0.032);
    grip.rotation.x = -0.28;
    gunG.add(grip);

    // Ejection port anchor
    const ejectPort = new THREE.Object3D();
    ejectPort.position.set(-0.024, 0.042, 0.035);
    gunG.add(ejectPort);

    // Muzzle flash star at barrel tip
    const flash = new THREE.Group();
    flash.position.set(0, 0.024, 0.26);
    flash.visible = false;
    const fCore = new THREE.Mesh(s.flashCoreGeo, s.flashCoreMat);
    const finA = new THREE.Mesh(s.flashFinGeo, s.flashMat);
    const finB = new THREE.Mesh(s.flashFinGeo, s.flashMat);
    finB.rotation.z = Math.PI / 2;
    const finC = new THREE.Mesh(s.flashFinGeo, s.flashMat);
    finC.rotation.y = Math.PI / 2;
    flash.add(fCore, finA, finB, finC);
    gunG.add(flash);

    const muzzleRef = new THREE.Object3D();
    muzzleRef.position.set(0, 0.024, 0.26);
    gunG.add(muzzleRef);

    root.traverse(o => {
      if (o.isMesh && o !== fCore && o !== finA && o !== finB && o !== finC){
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });

    // Brass shell casing pool
    const casings = [];
    const baseArmX = armPivot.rotation.x;
    const phase = index * 1.57;
    let recoil = 0, flashT = 0, time = phase;
    const tmpPos = new THREE.Vector3();

    function triggerFire(){
      flashT = 0.065;
      recoil = 1.0;
      flash.visible = true;
      flash.rotation.z = Math.random() * Math.PI * 2;
      flash.scale.setScalar(0.85 + Math.random() * 0.4);
      if (root.parent){
        const m = new THREE.Mesh(s.shellGeo, s.shellMat);
        ejectPort.getWorldPosition(tmpPos);
        m.position.copy(tmpPos);
        m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        root.parent.add(m);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(root.quaternion);
        casings.push({
          mesh: m,
          vel: right.multiplyScalar(1.3 + Math.random() * 0.7).add(new THREE.Vector3(0, 1.9 + Math.random() * 0.7, (Math.random() - 0.5) * 0.5)),
          spin: new THREE.Vector3(14 + Math.random() * 10, 8 + Math.random() * 8, 12 + Math.random() * 10),
          life: 1.5,
        });
      }
    }

    function update(dt){
      time += dt;
      torso.position.y = 0.78 + Math.sin(time * 2.0) * 0.009;
      headG.rotation.y = Math.sin(time * 0.85 + phase) * 0.045;
      recoil = Math.max(0, recoil - dt * 5.0);
      const kick = recoil * recoil;
      armPivot.rotation.x = baseArmX - kick * 0.30;
      armPivot.position.z = 0.03 - kick * 0.042;
      torso.rotation.x = -kick * 0.055;
      if (flashT > 0){
        flashT -= dt;
        flash.visible = flashT > 0;
      }
      for (let i = casings.length - 1; i >= 0; i--){
        const c = casings[i];
        c.life -= dt;
        c.vel.y -= 9.8 * dt;
        c.mesh.position.addScaledVector(c.vel, dt);
        c.mesh.rotation.x += c.spin.x * dt;
        c.mesh.rotation.y += c.spin.y * dt;
        c.mesh.rotation.z += c.spin.z * dt;
        if (c.mesh.position.y < 0.01){
          c.mesh.position.y = 0.01;
          c.vel.y = Math.abs(c.vel.y) * 0.36;
          c.vel.x *= 0.62;
          c.vel.z *= 0.62;
          c.spin.multiplyScalar(0.6);
        }
        if (c.life <= 0){
          if (c.mesh.parent) c.mesh.parent.remove(c.mesh);
          casings.splice(i, 1);
        }
      }
    }

    function reset(){
      flashT = 0; recoil = 0; flash.visible = false;
      armPivot.rotation.x = baseArmX;
      armPivot.position.z = 0.03;
      torso.rotation.x = 0;
      casings.forEach(c => { if (c.mesh.parent) c.mesh.parent.remove(c.mesh); });
      casings.length = 0;
    }

    function getMuzzleWorld(out){
      root.updateMatrixWorld(true);
      return muzzleRef.getWorldPosition(out);
    }

    return { root, g: root, flash, triggerFire, update, reset, getMuzzleWorld };
  }

  window.createShooter = createShooter;
})();
