(function(){
  window.PROC_CHARS = window.PROC_CHARS || {};
  window.PROC_CHARS.mario_uncle = function(api){
    const { THREE, mkMat, addM, addCap, addCapBetween, makeUnitCap, S, addRag, FOOT_Z, HIP_Z, KNEE_Z, LEG_R, TORSO_R, TORSO_LEN, HEAD_DROP } = api;
    function makeTex(kind){
      const c = document.createElement('canvas');
      c.width = 512; c.height = 256;
      const g = c.getContext('2d');
      if (kind === 'face'){
        g.fillStyle = '#f5c79e'; g.fillRect(0, 0, 512, 256);
        const cx = 256, cy = 128;
        for (const sx of [-1, 1]){
          const ex = cx + sx * 26, ey = cy - 12;
          g.fillStyle = '#ffffff';
          g.beginPath(); g.ellipse(ex, ey, 11, 16, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#1d6feb';
          g.beginPath(); g.ellipse(ex, ey + 1, 7.5, 11, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#0f172a';
          g.beginPath(); g.ellipse(ex, ey + 1, 4.2, 6.5, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#ffffff';
          g.beginPath(); g.arc(ex - 2.5, ey - 4, 2.5, 0, Math.PI * 2); g.fill();
          g.strokeStyle = '#4a2610'; g.lineWidth = 6; g.lineCap = 'round';
          g.beginPath(); g.moveTo(ex - 13, ey - 22); g.quadraticCurveTo(ex, ey - 28, ex + 13, ey - 20); g.stroke();
        }
        g.fillStyle = 'rgba(244, 114, 114, 0.35)';
        g.beginPath(); g.ellipse(cx - 42, cy + 16, 12, 8, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(cx + 42, cy + 16, 12, 8, 0, 0, Math.PI * 2); g.fill();
      } else {
        g.fillStyle = '#dc2626'; g.fillRect(0, 0, 512, 256);
        const cx = 256, cy = 148;
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(cx, cy, 42, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#dc2626'; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(cx - 22, cy + 18); g.lineTo(cx - 18, cy - 18); g.lineTo(cx, cy + 4); g.lineTo(cx + 18, cy - 18); g.lineTo(cx + 22, cy + 18);
        g.stroke();
      }
      const t = new THREE.CanvasTexture(c);
      t.needsUpdate = true;
      return t;
    }
    const mRed = mkMat(0xe02424);
    const mBlu = mkMat(0x1c54c6);
    const mBrn = mkMat(0x5c3014);
    const mShoe = mkMat(0x703e1d);
    const mWht = mkMat(0xfafafa);
    const mSkin = mkMat(0xf5c79e);
    const mFace = new THREE.MeshLambertMaterial({ map:makeTex('face') });
    const mCap = new THREE.MeshLambertMaterial({ map:makeTex('cap') });
    for (const z of [-FOOT_Z, FOOT_Z]){
      addM(new THREE.BoxGeometry(0.26, 0.078, 0.108), mShoe, S.foot, [0.005, -0.01, z]);
      const k = Math.sign(z);
      addCapBetween(LEG_R, mBlu, S.thigh, new THREE.Vector3(0, 0.215, k * HIP_Z), new THREE.Vector3(0, -0.215, k * KNEE_Z));
      addCapBetween(LEG_R, mBlu, S.shin, new THREE.Vector3(0, 0.21, k * KNEE_Z), new THREE.Vector3(0, -0.21, z));
    }
    for (const z of [-0.215, 0.215]){
      addCap(0.045, 0.27, mRed, S.uarm, 0, 0, z);
      addCap(0.041, 0.26, mRed, S.farm, 0, 0, z);
      addM(new THREE.SphereGeometry(0.050, 14, 10), mWht, S.farm, [0, -0.145, z]);
    }
    addCap(TORSO_R, TORSO_LEN, mRed, S.torso).scale.z = 1.28;
    addM(new THREE.CylinderGeometry(TORSO_R + 0.004, TORSO_R + 0.004, 0.16, 20), mBlu, S.torso, [0, -0.08, 0], null, [1.0, 1, 1.28]);
    addM(new THREE.SphereGeometry(TORSO_R + 0.004, 20, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mBlu, S.torso, [0, -0.15, 0], null, [1.0, 1.02, 1.28]);
    addM(new THREE.SphereGeometry(0.106, 24, 16), mFace, S.head, [0, -0.005 - HEAD_DROP, 0]);
    addCapBetween(0.045, mSkin, S.head, new THREE.Vector3(-0.01, -0.065 - HEAD_DROP, 0), new THREE.Vector3(-0.015, -0.175, 0));
    addM(new THREE.SphereGeometry(0.032, 14, 12), mSkin, S.head, [0.114, -0.016 - HEAD_DROP, 0], null, [1.15, 0.92, 1.1]);
    for (const [mz, my, mr] of [[-0.048, -0.048, 0.018], [-0.028, -0.043, 0.021], [-0.010, -0.040, 0.022], [0.010, -0.040, 0.022], [0.028, -0.043, 0.021], [0.048, -0.048, 0.018]]){
      addM(new THREE.SphereGeometry(mr, 10, 8), mBrn, S.head, [0.098 - Math.abs(mz) * 0.28, my - HEAD_DROP, mz]);
    }
    addM(new THREE.SphereGeometry(0.110, 18, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.42), mBrn, S.head, [-0.018, -0.012 - HEAD_DROP, 0]);
    for (const hz of [-0.072, -0.038, 0, 0.038, 0.072]){
      addM(new THREE.SphereGeometry(0.032, 10, 8), mBrn, S.head, [-0.095 + Math.abs(hz) * 0.35, -0.048 - HEAD_DROP, hz]);
    }
    for (const ez of [-0.095, 0.095]){
      addM(new THREE.BoxGeometry(0.035, 0.052, 0.022), mBrn, S.head, [0.018, -0.01 - HEAD_DROP, ez]);
    }
    addM(new THREE.SphereGeometry(0.126, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), mCap, S.head, [-0.008, 0.020 - HEAD_DROP, 0], null, [1.06, 0.96, 1.08]);
    addM(new THREE.CylinderGeometry(0.124, 0.132, 0.018, 22, 1, false, -0.9, 1.8), mRed, S.head, [0.055, 0.022 - HEAD_DROP, 0], [0, Math.PI / 2, 0]);
    for (const s of ['L', 'R']){
      addRag('rag_thigh' + s, makeUnitCap(LEG_R, mBlu));
      addRag('rag_shin' + s, makeUnitCap(LEG_R, mBlu));
      addRag('rag_uarm' + s, makeUnitCap(0.045, mRed));
      addRag('rag_farm' + s, makeUnitCap(0.041, mRed));
      const hd = new THREE.Group(); addM(new THREE.SphereGeometry(0.050, 12, 10), mWht, hd); addRag('rag_hand' + s, hd);
      const sh = new THREE.Group(); addM(new THREE.BoxGeometry(0.26, 0.078, 0.108), mShoe, sh); addRag('rag_shoe' + s, sh);
    }
  };
})();
