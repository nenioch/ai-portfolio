/* Renderer, camera, licht en de omgeving: hemel, zon, wolken, sterren, de
   Noord-Chinese vlakte met akkers en dorpen, en de bergen eromheen: de
   Westelijke Heuvels en verder naar het noorden de Yanshan. De tijd van de
   dag stuurt zon, hemelkleur, mist, verlichte ramen en lantaarns. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const LAND = 2600;

  function hemel() {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uBoven: { value: new THREE.Color(0x5b9bd5) },
        uHorizon: { value: new THREE.Color(0xe6e4dc) },
        uZon: { value: new THREE.Vector3(0, 1, 0) },
        uZonKleur: { value: new THREE.Color(0xfff1d6) }
      },
      vertexShader: [
        'varying vec3 vRichting;',
        'void main() {',
        '  vRichting = normalize(position);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uBoven; uniform vec3 uHorizon; uniform vec3 uZon; uniform vec3 uZonKleur;',
        'varying vec3 vRichting;',
        'void main() {',
        '  float h = clamp(vRichting.y, 0.0, 1.0);',
        '  vec3 c = mix(uHorizon, uBoven, pow(h, 0.5));',
        '  float z = max(dot(normalize(vRichting), normalize(uZon)), 0.0);',
        '  c += uZonKleur * (pow(z, 700.0) * 1.2 + pow(z, 16.0) * 0.2);',
        '  gl_FragColor = vec4(c, 1.0);',
        '}'
      ].join('\n')
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 16), mat);
    m.renderOrder = -10;
    return m;
  }

  function sterren() {
    const n = 1400;
    const pos = new Float32Array(n * 3);
    const r = BJ.rng(9931);
    for (let i = 0; i < n; i++) {
      const y = 0.05 + r() * 0.95;
      const phi = r() * Math.PI * 2;
      const s = Math.sqrt(1 - y * y);
      pos[i * 3] = s * Math.cos(phi) * 2300;
      pos[i * 3 + 1] = y * 2300;
      pos[i * 3 + 2] = s * Math.sin(phi) * 2300;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({
      size: 1.6, sizeAttenuation: false, color: 0xffffff, transparent: true, opacity: 0, fog: false, depthWrite: false
    }));
  }

  function wolken() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, transparent: true, opacity: 0.92 });
    const r = BJ.rng(404);
    const bol = new THREE.IcosahedronGeometry(1, 1);
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2, d = 450 + r() * 600;
      const w = new THREE.Group();
      const n = 4 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) {
        const m = new THREE.Mesh(bol, mat);
        const s = 8 + r() * 10;
        m.scale.set(s * 1.4, s * 0.55, s);
        m.position.set((k - n / 2) * 9 + r() * 5, r() * 4, r() * 8 - 4);
        w.add(m);
      }
      w.position.set(Math.cos(a) * d, 320 + r() * 80, Math.sin(a) * d);
      w.scale.setScalar(1.6);
      w.rotation.y = r() * Math.PI;
      g.add(w);
    }
    return g;
  }

  // ------------------------------------------------------------------ land

  /* Hoogte van het land: vlak rond de stad (iets onder nul, zodat de
     straten en hoven er netjes bovenop liggen), golvend daarbuiten, en in
     het westen en noorden de bergen. */
  BJ.landHoogte = function (x, z) {
    const P = BJ.PLAN;
    const binnen = x > P.BU.x0 - 30 && x < P.BU.x1 + 30 && z > P.BI.z0 - 30 && z < P.BU.z1 + 30;
    if (binnen) return -0.05;
    let h = -0.05 + (BJ.fbm(x * 0.01, z * 0.01, 3) - 0.45) * 1.6 * BJ.smoothstep(240, 360, Math.hypot(x, z));
    // Westelijke Heuvels en Yanshan: een boog van bergen van west naar noord
    const hoek = Math.atan2(z, x);                      // -pi/2 = noord, pi = west
    const boog = BJ.smoothstep(-0.2, 0.6, -Math.sin(hoek) * 0.6 - Math.cos(hoek) * 0.8);
    const rand = 520 - 140 * boog + 40 * Math.sin(hoek * 5);
    const berg = BJ.smoothstep(rand - 60, rand + 180, Math.hypot(x, z)) * (0.25 + 0.75 * boog);
    if (berg > 0) {
      const n = BJ.fbm(x * 0.008 + 40, z * 0.008 + 17, 5);
      const kam = 1 - Math.abs(BJ.fbm(x * 0.015 + 3, z * 0.015 - 9, 3) * 2 - 1);
      h += berg * (30 + 160 * n * n + 70 * kam * n);
    }
    return h;
  };

  function land() {
    const geo = new THREE.PlaneGeometry(LAND, LAND, 300, 300);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const kleuren = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const wit = new THREE.Color(0xffffff), groen = new THREE.Color(0x8ea070);
    const rots = new THREE.Color(0x8f8775), top = new THREE.Color(0xb0a898), sneeuw = new THREE.Color(0xeef0f2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const h = BJ.landHoogte(x, z);
      pos.setY(i, h);
      if (h < 4) c.copy(wit);
      else if (h < 30) c.copy(wit).lerp(groen, BJ.smoothstep(4, 30, h));
      else if (h < 120) c.copy(groen).lerp(rots, BJ.smoothstep(30, 120, h));
      else if (h < 200) c.copy(rots).lerp(top, BJ.smoothstep(120, 200, h));
      else c.copy(top).lerp(sneeuw, BJ.smoothstep(200, 240, h));
      kleuren[i * 3] = c.r; kleuren[i * 3 + 1] = c.g; kleuren[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(kleuren, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: BJ.Tex.velden(LAND), roughness: 1 }));
    m.receiveShadow = true;
    m.userData.naam = 'Vlakte en bergen';
    BJ.pickbaar.push(m);
    return m;
  }

  // ------------------------------------------------------------------- init

  BJ.World = {
    init: function (canvas) {
      const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0xe6e4dc, 260, 1500);

      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 6000);
      camera.position.set(-60, 60, 90);

      const zon = new THREE.DirectionalLight(0xfff1dc, 1.0);
      zon.castShadow = true;
      zon.shadow.mapSize.set(4096, 4096);
      const sc = zon.shadow.camera;
      sc.left = -90; sc.right = 90; sc.top = 90; sc.bottom = -90;
      sc.near = 10; sc.far = 500;
      zon.shadow.bias = -0.0004;
      zon.shadow.normalBias = 0.03;
      scene.add(zon);
      scene.add(zon.target);

      const maan = new THREE.DirectionalLight(0x8fb0ff, 0);
      maan.position.set(-80, 120, -60);
      scene.add(maan);

      const hemelLicht = new THREE.HemisphereLight(0xd6e4f2, 0x8a7a5a, 0.55);
      scene.add(hemelLicht);

      const lucht = hemel();
      const ster = sterren();
      const wolk = wolken();
      scene.add(lucht, ster, wolk, land());

      function resize() {
        const w = window.innerWidth, h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      window.addEventListener('resize', resize);
      resize();

      // --------------------------------------------------- tijd van de dag
      const DAG = { boven: new THREE.Color(0x5f97cf), horizon: new THREE.Color(0xe6e4dc) };
      const SCHEMER = { boven: new THREE.Color(0x3f5a8f), horizon: new THREE.Color(0xf0a878) };
      const NACHT = { boven: new THREE.Color(0x050914), horizon: new THREE.Color(0x182236) };
      const tmpB = new THREE.Color(), tmpH = new THREE.Color();
      const richting = new THREE.Vector3();
      const warm = new THREE.Color(0xffb070), wit = new THREE.Color(0xfff3e0);
      const lampen = [];
      const midden = new THREE.Vector3();

      const w = {
        renderer, scene, camera, zon,
        nacht: 0,
        lampen: lampen,

        zetTijd: function (uur) {
          const a = (uur - 6) / 12 * Math.PI;
          richting.set(-Math.cos(a) * 0.82, Math.sin(a), 0.55).normalize();
          const e = richting.y;
          const schemer = BJ.smoothstep(-0.22, 0.03, e);
          const dag = BJ.smoothstep(0.03, 0.4, e);
          tmpB.copy(NACHT.boven).lerp(SCHEMER.boven, schemer).lerp(DAG.boven, dag);
          tmpH.copy(NACHT.horizon).lerp(SCHEMER.horizon, schemer).lerp(DAG.horizon, dag);
          lucht.material.uniforms.uBoven.value.copy(tmpB);
          lucht.material.uniforms.uHorizon.value.copy(tmpH);
          lucht.material.uniforms.uZon.value.copy(richting);
          lucht.material.uniforms.uZonKleur.value.copy(wit).lerp(warm, 1 - dag).multiplyScalar(BJ.smoothstep(-0.08, 0.02, e));
          scene.fog.color.copy(tmpH);

          zon.intensity = 1.05 * BJ.smoothstep(-0.02, 0.18, e);
          zon.color.copy(warm).lerp(wit, dag);
          const nacht = 1 - schemer;
          w.nacht = BJ.smoothstep(0.15, -0.12, e);
          maan.intensity = 0.28 * nacht;
          hemelLicht.intensity = 0.16 + 0.44 * schemer;
          hemelLicht.color.set(0xd6e4f2).lerp(new THREE.Color(0x5a6f9a), nacht);
          ster.material.opacity = BJ.smoothstep(-0.02, -0.2, e);
          wolk.children.forEach(function (c) { c.children.forEach(function (m) { m.material.color.copy(tmpH).lerp(wit, 0.5 + 0.5 * dag); }); });

          BJ.MAT.raam.emissiveIntensity = 1.3 * w.nacht;
          BJ.MAT.vuur.color.setScalar(0.35 + 0.65 * Math.max(w.nacht, 0.3));
          for (const l of lampen) l.intensity = 1.6 * w.nacht;
        },

        // De schaduwcamera volgt het draaipunt, zodat er overal schaduw is.
        update: function (dt, anker) {
          lucht.position.copy(camera.position);
          ster.position.copy(camera.position);
          wolk.rotation.y += dt * 0.002;
          if (anker) {
            midden.set(Math.round(anker.x / 4) * 4, 0, Math.round(anker.z / 4) * 4);
            zon.target.position.copy(midden);
            zon.position.copy(richting).multiplyScalar(220).add(midden);
          }
          for (const t of BJ.golven) {
            t.offset.x += dt * 0.012;
            t.offset.y += dt * 0.007;
          }
        },

        render: function () { renderer.render(scene, camera); }
      };
      return w;
    }
  };
})(window.BJ);
