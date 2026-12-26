(function(){
  window.PROC_CHARS = window.PROC_CHARS || {};
  window.PROC_CHARS.smile_emoji = function(api){
    const { THREE, mkMat, addM, addCap, addCapBetween, makeUnitCap, S, addRag, FOOT_Z, HIP_Z, KNEE_Z, LEG_R, TORSO_R, TORSO_LEN, HEAD_DROP } = api;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, '#ffe85c'); grd.addColorStop(0.55, '#ffd020'); grd.addColorStop(1, '#f2ab00');
    g.fillStyle = grd; g.fillRect(0, 0, 512, 256);
    const cx = 256, cy = 128;
    g.fillStyle = 'rgba(255, 115, 100, 0.52)';
    g.beginPath(); g.ellipse(cx - 50, cy + 14, 17, 10, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + 50, cy + 14, 17, 10, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#4a2600'; g.lineWidth = 6.5; g.lineCap = 'round';
    for (const sx of [-1, 1]){
      const ex = cx + sx * 30, ey = cy - 10;
      g.beginPath(); g.arc(ex, ey + 6, 17, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(ex - 16, ey - 20);
      g.quadraticCurveTo(ex, ey - 28, ex + 16, ey - 18);
      g.stroke();
      g.lineWidth = 6.5;
    }
    g.fillStyle = '#6b2008';
    g.beginPath();
    g.moveTo(cx - 38, cy + 12);
    g.lineTo(cx + 38, cy + 12);
    g.quadraticCurveTo(cx + 34, cy + 58, cx, cy + 58);
    g.quadraticCurveTo(cx - 34, cy + 58, cx - 38, cy + 12);
    g.closePath(); g.fill();
    g.fillStyle = '#ffffff';
    g.fillRect(cx - 32, cy + 13, 64, 12);
    g.fillStyle = '#ff6b81';
    g.beginPath(); g.ellipse(cx, cy + 48, 22, 11, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#4a2600'; g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(cx - 38, cy + 12);
    g.lineTo(cx + 38, cy + 12);
    g.quadraticCurveTo(cx + 34, cy + 58, cx, cy + 58);
    g.quadraticCurveTo(cx - 34, cy + 58, cx - 38, cy + 12);
    g.closePath(); g.stroke();
    const faceTex = new THREE.CanvasTexture(c);
    faceTex.needsUpdate = true;

    const mYel = mkMat(0xffd020);
    const mHand = mkMat(0xfafafa);
    const mShoe = mkMat(0xe63946);
    const mFace = new THREE.MeshLambertMaterial({ map: faceTex });
    for (const z of [-FOOT_Z, FOOT_Z]){
      addM(new THREE.BoxGeometry(0.25, 0.075, 0.105), mShoe, S.foot, [0.005, -0.012, z]);
      const k = Math.sign(z);
      addCapBetween(LEG_R, mYel, S.thigh, new THREE.Vector3(0, 0.215, k * HIP_Z), new THREE.Vector3(0, -0.215, k * KNEE_Z));
      addCapBetween(LEG_R, mYel, S.shin, new THREE.Vector3(0, 0.21, k * KNEE_Z), new THREE.Vector3(0, -0.21, z));
    }
    for (const z of [-0.215, 0.215]){
      addCap(0.044, 0.27, mYel, S.uarm, 0, 0, z);
      addCap(0.040, 0.26, mYel, S.farm, 0, 0, z);
      addM(new THREE.SphereGeometry(0.048, 12, 10), mHand, S.farm, [0, -0.145, z]);
    }
    addCap(TORSO_R, TORSO_LEN, mYel, S.torso).scale.z = 1.28;
    addM(new THREE.SphereGeometry(0.142, 26, 18), mFace, S.head, [0.004, 0.026 - HEAD_DROP, 0]);
    addCapBetween(0.042, mYel, S.head, new THREE.Vector3(-0.01, -0.07 - HEAD_DROP, 0), new THREE.Vector3(-0.015, -0.175, 0));
    for (const s of ['L', 'R']){
      addRag('rag_thigh' + s, makeUnitCap(LEG_R, mYel));
      addRag('rag_shin' + s, makeUnitCap(LEG_R, mYel));
      addRag('rag_uarm' + s, makeUnitCap(0.044, mYel));
      addRag('rag_farm' + s, makeUnitCap(0.040, mYel));
      const hd = new THREE.Group(); addM(new THREE.SphereGeometry(0.048, 12, 10), mHand, hd); addRag('rag_hand' + s, hd);
      const sh = new THREE.Group(); addM(new THREE.BoxGeometry(0.25, 0.075, 0.105), mShoe, sh); addRag('rag_shoe' + s, sh);
    }
  };
})();
