(function(){
  window.PROC_CHARS = window.PROC_CHARS || {};
  window.PROC_CHARS.lego = function(api){
    const { THREE, mkMat, addM, addBoxBetween, makeUnitBox, S, addRag, FOOT_Z, HIP_Z, KNEE_Z, HEAD_DROP } = api;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#f6c915'; g.fillRect(0, 0, 256, 128);
    const cx = 64, cy = 62;
    g.fillStyle = '#141414';
    g.beginPath(); g.ellipse(cx - 13, cy - 8, 5, 6.5, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + 13, cy - 8, 5, 6.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(cx - 11.5, cy - 10, 1.8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + 14.5, cy - 10, 1.8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#141414'; g.lineWidth = 4.2; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy + 2, 16, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke();
    const faceTex = new THREE.CanvasTexture(c);
    faceTex.needsUpdate = true;

    const mYel = mkMat(0xf6c915);
    const mRed = mkMat(0xd62828);
    const mBlu = mkMat(0x1b5ec7);
    const mHair = mkMat(0x4a2912);
    const mFace = new THREE.MeshLambertMaterial({ map: faceTex });
    const makeLegoClaw = () => {
      const grp = new THREE.Group();
      addM(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 10), mYel, grp, [0, 0.022, 0]);
      addM(new THREE.TorusGeometry(0.032, 0.012, 8, 14, Math.PI * 1.45), mYel, grp, [0.008, -0.018, 0], [0, 0, Math.PI * 0.78]);
      return grp;
    };
    for (const z of [-FOOT_Z, FOOT_Z]){
      addM(new THREE.BoxGeometry(0.25, 0.08, 0.115), mYel, S.foot, [0.01, -0.01, z]);
      const k = Math.sign(z);
      addBoxBetween(0.115, 0.115, mBlu, S.thigh, new THREE.Vector3(0, 0.215, k * HIP_Z), new THREE.Vector3(0, -0.215, k * KNEE_Z));
      addM(new THREE.CylinderGeometry(0.058, 0.058, 0.114, 14), mBlu, S.thigh, [0, -0.215, k * KNEE_Z], [Math.PI / 2, 0, 0]);
      addBoxBetween(0.11, 0.11, mBlu, S.shin, new THREE.Vector3(0, 0.21, k * KNEE_Z), new THREE.Vector3(0, -0.21, z));
      addM(new THREE.CylinderGeometry(0.055, 0.055, 0.109, 14), mBlu, S.shin, [0, 0.21, k * KNEE_Z], [Math.PI / 2, 0, 0]);
    }
    for (const z of [-0.215, 0.215]){
      addM(new THREE.BoxGeometry(0.078, 0.27, 0.078), mRed, S.uarm, [0, 0, z]);
      addM(new THREE.CylinderGeometry(0.039, 0.039, 0.077, 12), mRed, S.uarm, [0, 0.135, z], [Math.PI / 2, 0, 0]);
      addM(new THREE.CylinderGeometry(0.039, 0.039, 0.077, 12), mRed, S.uarm, [0, -0.135, z], [Math.PI / 2, 0, 0]);
      addM(new THREE.BoxGeometry(0.072, 0.25, 0.072), mRed, S.farm, [0, 0.005, z]);
      addM(new THREE.CylinderGeometry(0.036, 0.036, 0.071, 12), mRed, S.farm, [0, 0.13, z], [Math.PI / 2, 0, 0]);
      const claw = makeLegoClaw(); claw.position.set(0, -0.145, z); S.farm.add(claw);
    }
    addM(new THREE.BoxGeometry(0.20, 0.44, 0.30), mRed, S.torso, [0, 0.03, 0]);
    addM(new THREE.BoxGeometry(0.21, 0.11, 0.305), mBlu, S.torso, [0, -0.21, 0]);
    addM(new THREE.CylinderGeometry(0.092, 0.092, 0.175, 22), mFace, S.head, [0, -HEAD_DROP + 0.01, 0]);
    addM(new THREE.CylinderGeometry(0.078, 0.092, 0.022, 22), mYel, S.head, [0, 0.098 - HEAD_DROP + 0.01, 0]);
    addM(new THREE.CylinderGeometry(0.052, 0.052, 0.11, 16), mYel, S.head, [0, -0.115 - HEAD_DROP, 0]);
    addM(new THREE.SphereGeometry(0.106, 22, 14), mHair, S.head, [-0.008, 0.082 - HEAD_DROP, 0], null, [1.06, 0.72, 1.08]);
    addM(new THREE.CylinderGeometry(0.103, 0.098, 0.135, 20), mHair, S.head, [-0.022, 0.012 - HEAD_DROP, 0]);
    addM(new THREE.SphereGeometry(0.098, 18, 10), mHair, S.head, [-0.022, -0.055 - HEAD_DROP, 0], null, [1.0, 0.35, 1.0]);
    addM(new THREE.SphereGeometry(0.065, 16, 12), mHair, S.head, [0.045, 0.096 - HEAD_DROP, 0.015], [0.12, 0.10, -0.18], [1.0, 0.62, 1.48]);
    addM(new THREE.SphereGeometry(0.044, 14, 10), mHair, S.head, [0.048, 0.090 - HEAD_DROP, -0.055], [-0.14, 0, -0.15], [1.0, 0.65, 1.15]);
    addM(new THREE.SphereGeometry(0.052, 14, 10), mHair, S.head, [0.005, 0.138 - HEAD_DROP, 0.025], [0.15, 0.25, -0.12], [1.35, 0.55, 0.85]);
    for (const s of ['L', 'R']){
      addRag('rag_thigh' + s, makeUnitBox(0.115, 0.115, mBlu));
      addRag('rag_shin' + s, makeUnitBox(0.11, 0.11, mBlu));
      addRag('rag_uarm' + s, makeUnitBox(0.078, 0.078, mRed));
      addRag('rag_farm' + s, makeUnitBox(0.072, 0.072, mRed));
      addRag('rag_hand' + s, makeLegoClaw());
      const sh = new THREE.Group(); addM(new THREE.BoxGeometry(0.25, 0.08, 0.115), mYel, sh); addRag('rag_shoe' + s, sh);
    }
  };
})();
