(function(){
  window.PROC_CHARS = window.PROC_CHARS || {};
  window.PROC_CHARS.panda_meme = function(api){
    const { THREE, mkMat, addM, addCap, addCapBetween, makeUnitCap, S, addRag, FOOT_Z, HIP_Z, KNEE_Z, LEG_R, TORSO_R, TORSO_LEN, HEAD_DROP } = api;
    const mWht = mkMat(0xfafafa);
    const mBlk = mkMat(0x18181b);
    const pandaTex = new THREE.TextureLoader().load('models/panda_face_uv.webp?v=2');
    const mFace = new THREE.MeshLambertMaterial({ color:0xffffff, map:pandaTex });
    for (const z of [-FOOT_Z, FOOT_Z]){
      addM(new THREE.BoxGeometry(0.25, 0.075, 0.105), mBlk, S.foot, [0.005, -0.012, z]);
      const k = Math.sign(z);
      addCapBetween(LEG_R, mBlk, S.thigh, new THREE.Vector3(0, 0.215, k * HIP_Z), new THREE.Vector3(0, -0.215, k * KNEE_Z));
      addCapBetween(LEG_R, mBlk, S.shin, new THREE.Vector3(0, 0.21, k * KNEE_Z), new THREE.Vector3(0, -0.21, z));
    }
    for (const z of [-0.215, 0.215]){
      addCap(0.044, 0.27, mWht, S.uarm, 0, 0, z);
      addCap(0.040, 0.26, mWht, S.farm, 0, 0, z);
      addM(new THREE.SphereGeometry(0.048, 12, 10), mWht, S.farm, [0, -0.145, z]);
    }
    addCap(TORSO_R, TORSO_LEN, mWht, S.torso).scale.z = 1.28;
    addM(new THREE.CylinderGeometry(TORSO_R + 0.003, TORSO_R + 0.003, 0.15, 20), mBlk, S.torso, [0, -0.09, 0], null, [1.0, 1, 1.28]);
    addM(new THREE.SphereGeometry(TORSO_R + 0.003, 20, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mBlk, S.torso, [0, -0.16, 0], null, [1.0, 1.02, 1.28]);
    addM(new THREE.SphereGeometry(0.142, 28, 18), mFace, S.head, [0.004, 0.026 - HEAD_DROP, 0]);
    addCapBetween(0.044, mWht, S.head, new THREE.Vector3(-0.01, -0.07 - HEAD_DROP, 0), new THREE.Vector3(-0.015, -0.175, 0));
    for (const ez of [-0.112, 0.112]){
      addM(new THREE.SphereGeometry(0.050, 16, 12), mBlk, S.head, [-0.008, 0.136 - HEAD_DROP, ez], null, [0.65, 1.0, 1.0]);
    }
    for (const s of ['L', 'R']){
      addRag('rag_thigh' + s, makeUnitCap(LEG_R, mBlk));
      addRag('rag_shin' + s, makeUnitCap(LEG_R, mBlk));
      addRag('rag_uarm' + s, makeUnitCap(0.044, mWht));
      addRag('rag_farm' + s, makeUnitCap(0.040, mWht));
      const hd = new THREE.Group(); addM(new THREE.SphereGeometry(0.048, 12, 10), mWht, hd); addRag('rag_hand' + s, hd);
      const sh = new THREE.Group(); addM(new THREE.BoxGeometry(0.25, 0.075, 0.105), mBlk, sh); addRag('rag_shoe' + s, sh);
    }
  };
})();
