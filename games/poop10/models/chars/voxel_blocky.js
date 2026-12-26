(function(){
  window.PROC_CHARS = window.PROC_CHARS || {};
  window.PROC_CHARS.voxel_blocky = function(api){
    const { THREE, mkMat, addM, addBoxBetween, makeUnitBox, makePixelTex, S, addRag, FOOT_Z, HIP_Z, KNEE_Z, HEAD_DROP } = api;
    const P = {
      H:'#3b2314', h:'#4c2e1b', S:'#c6936f', s:'#b58260',
      W:'#ffffff', E:'#4b46a8', N:'#9c6848', B:'#54321d',
      T:'#00a6a6', t:'#008f8f', J:'#363f9e', j:'#2b3282', G:'#64748b'
    };
    const steveFront = makePixelTex([
      'HHHHHHHH','HhHHHHhH','HSSSSSSH','SSSSSSSS',
      'SWESSEWS','SSSNNSsS','SSBBBBSS','SSBssBSS',
    ], P);
    const steveSideR = makePixelTex([
      'HHHHHHHH','HHhHHHHH','HHHHHSSH','HHHSSSSS',
      'HHSSSSSS','HSSSSsSS','SSSSSSSS','SSsSSSSS',
    ], P);
    const steveSideL = makePixelTex([
      'HHHHHHHH','HHHHHhHH','HSSHHHHH','SSSSSHHH',
      'SSSSSSHH','SSsSSSSH','SSSSSSSS','SSSSSsSS',
    ], P);
    const steveBack = makePixelTex([
      'HHHHHHHH','HhHHHHhH','HHHHHHHH','HHHhhHHH',
      'HHHHHHHH','HhHHHHhH','HSSSSSSH','SSSSSSSS',
    ], P);
    const steveTop = makePixelTex([
      'HHHHHHHH','HhHHHHhH','HHHhhHHH','HHHHHHHH',
      'HhHHHHhH','HHHHHHHH','HHHhhHHH','HHHHHHHH',
    ], P);
    const mSkin = mkMat(0xc6936f);
    const mShirt = mkMat(0x00a6a6);
    const mPants = mkMat(0x363f9e);
    const mShoe = mkMat(0x64748b);
    const headMats = [
      new THREE.MeshLambertMaterial({ map:steveFront }),
      new THREE.MeshLambertMaterial({ map:steveBack }),
      new THREE.MeshLambertMaterial({ map:steveTop }),
      mSkin,
      new THREE.MeshLambertMaterial({ map:steveSideR }),
      new THREE.MeshLambertMaterial({ map:steveSideL }),
    ];
    for (const z of [-FOOT_Z, FOOT_Z]){
      addM(new THREE.BoxGeometry(0.25, 0.082, 0.122), mShoe, S.foot, [0.005, -0.01, z]);
      const k = Math.sign(z);
      addBoxBetween(0.118, 0.118, mPants, S.thigh, new THREE.Vector3(0, 0.215, k * HIP_Z), new THREE.Vector3(0, -0.215, k * KNEE_Z));
      addM(new THREE.BoxGeometry(0.116, 0.116, 0.116), mPants, S.thigh, [0, -0.215, k * KNEE_Z]);
      addBoxBetween(0.114, 0.114, mPants, S.shin, new THREE.Vector3(0, 0.21, k * KNEE_Z), new THREE.Vector3(0, -0.21, z));
    }
    for (const z of [-0.218, 0.218]){
      addM(new THREE.BoxGeometry(0.086, 0.135, 0.086), mShirt, S.uarm, [0, 0.068, z]);
      addM(new THREE.BoxGeometry(0.084, 0.145, 0.084), mSkin, S.uarm, [0, -0.068, z]);
      addM(new THREE.BoxGeometry(0.082, 0.27, 0.082), mSkin, S.farm, [0, -0.005, z]);
    }
    addM(new THREE.BoxGeometry(0.20, 0.43, 0.295), mShirt, S.torso, [0, 0.03, 0]);
    addM(new THREE.BoxGeometry(0.204, 0.125, 0.30), mPants, S.torso, [0, -0.21, 0]);
    addM(new THREE.BoxGeometry(0.225, 0.225, 0.225), headMats, S.head, [0, 0.015 - HEAD_DROP, 0]);
    addM(new THREE.BoxGeometry(0.085, 0.09, 0.085), mSkin, S.head, [0, -0.115 - HEAD_DROP, 0]);
    for (const s of ['L', 'R']){
      addRag('rag_thigh' + s, makeUnitBox(0.118, 0.118, mPants));
      addRag('rag_shin' + s, makeUnitBox(0.114, 0.114, mPants));
      addRag('rag_uarm' + s, makeUnitBox(0.086, 0.086, mShirt));
      addRag('rag_farm' + s, makeUnitBox(0.082, 0.082, mSkin));
      const hd = new THREE.Group(); addM(new THREE.BoxGeometry(0.082, 0.082, 0.082), mSkin, hd); addRag('rag_hand' + s, hd);
      const sh = new THREE.Group(); addM(new THREE.BoxGeometry(0.25, 0.082, 0.122), mShoe, sh); addRag('rag_shoe' + s, sh);
    }
  };
})();
