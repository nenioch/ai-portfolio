/* Bouwstenen voor de geometrie.

   - Bouwer: verzamelt dozen, cilinders, daken en andere vormen (elk met een
     eigen kleur, als vertexkleur ingebakken) en voegt ze per materiaal samen
     tot één mesh. Zo wordt een hele hal met terras en dak één tekenopdracht.
   - Dak: het gebogen Chinese dak. Vlak bij de goot bijna vlak, naar de nok
     steeds steiler, met opgekrulde hoeken. Als schilddak (wudian), zadeldak
     (yingshan), schild-zadeldak (xieshan), tentdak of als losse rok onder een
     tweede dak (dubbel dak).
   - Serie: een samengesteld "prefab" (siheyuan, boom, kameel…) dat honderden
     keren terugkomt, als InstancedMesh, met per instantie een tint en een naam.
   - Materialen: gedeelde materialen, allemaal met vertexkleuren. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const V = new THREE.Vector3(), S = new THREE.Vector3();
  const Q = new THREE.Quaternion(), E = new THREE.Euler();
  const KL = new THREE.Color();
  const OP = new THREE.Vector3(0, 1, 0);

  BJ.pickbaar = [];

  function doosUV(geo, w, h, d, tegel) {
    const uv = geo.attributes.uv;
    const maten = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) {
      for (let k = 0; k < 4; k++) {
        const i = f * 4 + k;
        uv.setXY(i, uv.getX(i) * maten[f][0] / tegel, uv.getY(i) * maten[f][1] / tegel);
      }
    }
  }

  function klaarmaken(geo, kleur, matrix) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (matrix) g.applyMatrix4(matrix);
    const n = g.attributes.position.count;
    if (!g.attributes.normal) g.computeVertexNormals();
    const uit = new THREE.BufferGeometry();
    uit.setAttribute('position', g.attributes.position);
    uit.setAttribute('normal', g.attributes.normal);
    uit.setAttribute('uv', g.attributes.uv || new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    KL.set(kleur);
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      c[i * 3] = KL.r;
      c[i * 3 + 1] = KL.g;
      c[i * 3 + 2] = KL.b;
    }
    uit.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return uit;
  }

  function samenvoegen(lijst) {
    let n = 0;
    for (const g of lijst) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
    let o = 0;
    for (const g of lijst) {
      const c = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      uv.set(g.attributes.uv.array, o * 2);
      col.set(g.attributes.color.array, o * 3);
      o += c;
    }
    const uit = new THREE.BufferGeometry();
    uit.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    uit.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    uit.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    uit.setAttribute('color', new THREE.BufferAttribute(col, 3));
    uit.computeBoundingSphere();
    uit.computeBoundingBox();
    return uit;
  }

  // Afgeknotte piramide met platte normalen; UV's in wereldmaat.
  function taludGeo(w0, d0, w1, d1, h, tegel) {
    const a = w0 / 2, b = d0 / 2, c = w1 / 2, e = d1 / 2;
    const P = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-c, h, -e], [c, h, -e], [c, h, e], [-c, h, e]];
    const vlakken = [[3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4], [4, 7, 6, 5], [0, 1, 2, 3]];
    const pos = [], uv = [];
    vlakken.forEach(function (q, f) {
      const p = q.map((i) => P[i]);
      const zij = f < 4;
      const rx = p[1][0] - p[0][0], rz = p[1][2] - p[0][2];
      const l = Math.hypot(rx, rz) || 1;
      const uvVan = (v) => (zij ? [(v[0] * rx + v[2] * rz) / l / tegel, v[1] / tegel] : [v[0] / tegel, v[2] / tegel]);
      for (const k of [0, 1, 2, 0, 2, 3]) {
        pos.push(p[k][0], p[k][1], p[k][2]);
        uv.push.apply(uv, uvVan(p[k]));
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  }

  function matrixVan(x, y, z, rx, ry, rz, sx, sy, sz) {
    return new THREE.Matrix4().compose(
      V.set(x, y, z),
      Q.setFromEuler(E.set(rx || 0, ry || 0, rz || 0, 'YXZ')),
      S.set(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz)
    );
  }
  BJ.matrixVan = matrixVan;

  // Raster van (n+1) × (m+1) punten, f(i, j) geeft [x, y, z, u, v].
  function rasterGeo(n, m, f) {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= m; j++) {
        const p = f(i, j);
        pos.push(p[0], p[1], p[2]);
        uv.push(p[3], p[4]);
      }
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const a = i * (m + 1) + j, b = a + 1, c = a + m + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // ------------------------------------------------------------------ Bouwer

  function Bouwer() {
    this.delen = {};
    this.stapel = [new THREE.Matrix4()];
  }
  BJ.Bouwer = Bouwer;
  const B = Bouwer.prototype;

  B.top = function () { return this.stapel[this.stapel.length - 1]; };

  B.push = function (x, y, z, ry, s) {
    this.stapel.push(this.top().clone().multiply(matrixVan(x, y, z, 0, ry || 0, 0, s || 1)));
    return this;
  };
  B.pop = function () { this.stapel.pop(); return this; };

  B.voeg = function (mat, kleur, geo, lokaal) {
    const m = lokaal ? this.top().clone().multiply(lokaal) : this.top();
    (this.delen[mat] = this.delen[mat] || []).push(klaarmaken(geo, kleur, m));
    return this;
  };

  // Doos met de onderkant op y (tenzij o.midden). o: rx, ry, rz, tegel.
  B.doos = function (mat, kleur, x, y, z, w, h, d, o) {
    o = o || {};
    const g = new THREE.BoxGeometry(w, h, d);
    if (o.tegel) doosUV(g, w, h, d, o.tegel);
    return this.voeg(mat, kleur, g, matrixVan(x, o.midden ? y : y + h / 2, z, o.rx, o.ry, o.rz));
  };

  B.cil = function (mat, kleur, x, y, z, rBoven, rOnder, h, seg, o) {
    o = o || {};
    const g = new THREE.CylinderGeometry(rBoven, rOnder, h, seg || 8, 1, !!o.open);
    return this.voeg(mat, kleur, g, matrixVan(x, y + h / 2, z, o.rx, o.ry, o.rz));
  };

  B.kegel = function (mat, kleur, x, y, z, r, h, seg, o) {
    o = o || {};
    let g = new THREE.ConeGeometry(r, h, seg || 8);
    if (o.plat) { g = g.toNonIndexed(); g.computeVertexNormals(); }
    return this.voeg(mat, kleur, g, matrixVan(x, y + h / 2, z, o.rx, o.ry, o.rz, o.sx, o.sy, o.sz));
  };

  B.bol = function (mat, kleur, x, y, z, rx, ry, rz, ws, hs) {
    const g = new THREE.SphereGeometry(1, ws || 8, hs || 6);
    return this.voeg(mat, kleur, g, matrixVan(x, y, z, 0, 0, 0, rx, ry, rz));
  };

  // Staaf (cilinder) van punt a naar punt b, beide [x, y, z].
  B.staaf = function (mat, kleur, a, b, r, seg) {
    const va = new THREE.Vector3(a[0], a[1], a[2]), vb = new THREE.Vector3(b[0], b[1], b[2]);
    const len = va.distanceTo(vb);
    if (len < 1e-4) return this;
    const g = new THREE.CylinderGeometry(r, r, len, seg || 5, 1, true);
    const q = new THREE.Quaternion().setFromUnitVectors(OP, vb.clone().sub(va).normalize());
    const m = new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
    return this.voeg(mat, kleur, g, m);
  };

  // Afgeknotte piramide (talud): onderkant w0 × d0 op y, bovenkant w1 × d1 op y + h.
  B.talud = function (mat, kleur, x, y, z, w0, d0, w1, d1, h, o) {
    o = o || {};
    return this.voeg(mat, kleur, taludGeo(w0, d0, w1, d1, h, o.tegel || 1), matrixVan(x, y, z, 0, o.ry || 0, 0));
  };

  B.prisma = function (mat, kleur, x, y, z, w, h, d, o) {
    o = o || {};
    const vorm = new THREE.Shape();
    vorm.moveTo(-w / 2, 0);
    vorm.lineTo(w / 2, 0);
    vorm.lineTo(0, h);
    vorm.closePath();
    const g = new THREE.ExtrudeGeometry(vorm, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return this.voeg(mat, kleur, g, matrixVan(x, y, z, 0, o.ry, 0));
  };

  /* Het Chinese dak. Goot op hoogte y, W × D is de maat bij de goot (dus met
     overstek), H de hoogte tot de nok. De nok loopt langs x.
     o.soort: 'schild' (wudian), 'xieshan' (schild onder, puntgevel boven),
              'zadel' (alleen twee schuine vlakken met puntgevels).
     o.tot:   welk deel van de helling (0..1) gebouwd wordt; < 1 geeft een rok
              voor een dubbel dak.
     o.krul:  hoeveel de hoeken omhoog krullen; o.p: hoe hol het profiel is.
     o.nok, o.graten, o.chiwen, o.gevelKleur, o.n (rijen), o.ry, o.tegel. */
  B.dak = function (mat, kleur, x, y, z, W, D, H, o) {
    o = o || {};
    let ry = o.ry || 0;
    const soort = o.soort || 'schild';
    if (W < D && soort !== 'zadel') { const t = W; W = D; D = t; ry += Math.PI / 2; }
    const s0 = soort === 'schild' ? 1 : soort === 'zadel' ? 0 : (o.s0 || 0.55);
    const tot = o.tot || 1;
    const p = o.p || 1.7;
    const krul = o.krul == null ? 0.07 * D : o.krul;
    const tegel = o.tegel || 1.2;
    const n = o.n || 6, m = o.m || (krul ? 8 : 1);
    const hY = (s) => H * Math.pow(s, p);
    const lift = (s, t) => krul * (1 - s) * (1 - s) * Math.pow(Math.abs(2 * t - 1), 5);
    const xe = (s) => W / 2 - Math.min(s, s0) * D / 2;
    const helling = Math.hypot(D / 2, H);
    const mat0 = matrixVan(x, y, z, 0, ry, 0);

    // voor- en achterkant
    for (const zk of [1, -1]) {
      const g = rasterGeo(n, m, function (i, j) {
        const s = tot * i / n, t = j / m;
        const xx = (2 * t - 1) * xe(s) * zk;
        return [xx, hY(s) + lift(s, t), zk * D / 2 * (1 - s), xx / tegel, s * helling / tegel];
      });
      this.voeg(mat, kleur, g, mat0);
    }
    // schildkanten
    if (s0 > 0) {
      const sMax = Math.min(tot, s0);
      for (const xk of [1, -1]) {
        const g = rasterGeo(n, m, function (i, j) {
          const s = sMax * i / n, t = j / m;
          const zz = (2 * t - 1) * D / 2 * (1 - s) * xk;
          return [xk * (W / 2 - s * D / 2), hY(s) + lift(s, t), zz, zz / tegel, s * helling / tegel];
        });
        this.voeg(mat, kleur, g, mat0);
      }
    }
    // puntgevels
    if (s0 < 1 && tot > s0) {
      const xg = W / 2 - s0 * D / 2 - 0.004;
      for (const xk of [1, -1]) {
        const pts = [];
        const k = 6;
        for (let i = 0; i <= k; i++) { const s = s0 + (tot - s0) * i / k; pts.push([hY(s) + lift(s, 1), D / 2 * (1 - s)]); }
        for (let i = k; i >= 0; i--) { const s = s0 + (tot - s0) * i / k; pts.push([hY(s) + lift(s, 1), -D / 2 * (1 - s)]); }
        const pos = [];
        const cy = hY(s0) + lift(s0, 1);
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[xk > 0 ? i + 1 : i], b = pts[xk > 0 ? i : i + 1];
          pos.push(xk * xg, cy, 0, xk * xg, a[0], a[1], xk * xg, b[0], b[1]);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.computeVertexNormals();
        this.voeg(o.gevelMat || 'vlak', o.gevelKleur == null ? kleur : o.gevelKleur, g, mat0);
      }
    }
    const nokKleur = o.nokKleur == null ? kleur : o.nokKleur;
    const dik = o.nokDik || Math.max(0.03, 0.045 * D);
    this.push(x, y, z, ry);
    // nok
    if (tot >= 1 && o.nok !== false) {
      const xr = s0 >= 1 ? W / 2 - D / 2 : W / 2 - s0 * D / 2;
      if (xr > 0.01) {
        this.doos(mat, nokKleur, 0, H - dik * 0.3, 0, 2 * xr + dik, dik * 1.6, dik * 1.3);
        if (o.chiwen) for (const xk of [-1, 1]) {
          this.doos(mat, nokKleur, xk * (xr - dik * 0.2), H, 0, dik * 1.4, dik * 3.2, dik * 1.1);
          this.doos(mat, nokKleur, xk * (xr - dik * 0.9), H + dik * 2.2, 0, dik * 1.4, dik * 1.0, dik * 1.0);
        }
      } else if (o.knop) {
        this.bol('vlak', o.knop, 0, H + dik, 0, dik * 1.5, dik * 2, dik * 1.5, 8, 6);
        this.kegel('vlak', o.knop, 0, H + dik * 2.5, 0, dik * 0.7, dik * 3, 6);
      }
    }
    // graten langs de hoeken
    if (o.graten) {
      const r = dik * 0.45;
      const sG = Math.min(tot, s0);
      for (const xk of [-1, 1]) for (const zk of [-1, 1]) {
        let vorige = null;
        for (let i = 0; i <= 4; i++) {
          const s = sG * i / 4;
          const pnt = [xk * (W / 2 - s * D / 2), hY(s) + lift(s, 1) + r, zk * D / 2 * (1 - s)];
          if (vorige) this.staaf(mat, nokKleur, vorige, pnt, r, 5);
          vorige = pnt;
        }
        // verder omhoog langs de puntgevel (xieshan)
        if (s0 < 1 && tot > s0) {
          for (let i = 1; i <= 3; i++) {
            const s = s0 + (tot - s0) * i / 3;
            const pnt = [xk * (W / 2 - s0 * D / 2), hY(s) + lift(s, 1) + r, zk * D / 2 * (1 - s)];
            this.staaf(mat, nokKleur, vorige, pnt, r, 5);
            vorige = pnt;
          }
        }
      }
    }
    this.pop();
    return y + hY(tot);
  };

  // Rond (of veelhoekig) dak: R straal bij de goot, H hoogte. o.seg, o.p, o.top.
  B.rondDak = function (mat, kleur, x, y, z, R, H, o) {
    o = o || {};
    const p = o.p || 1.7, k = 7;
    const pts = [];
    for (let i = k; i >= 0; i--) {
      const s = (o.tot || 1) * i / k;
      pts.push(new THREE.Vector2(Math.max(0.001, R * (1 - s) + (o.top || 0) * s), H * Math.pow(s, p) + (o.krul || 0) * (1 - s) * (1 - s)));
    }
    const g = new THREE.LatheGeometry(pts, o.seg || 24);
    this.voeg(mat, kleur, g, matrixVan(x, y, z, 0, o.ry || 0, 0));
    if (o.knop && (o.tot || 1) >= 1) {
      this.bol('vlak', o.knop, x, y + H + R * 0.05, z, R * 0.08, R * 0.1, R * 0.08, 8, 6);
      this.kegel('vlak', o.knop, x, y + H + R * 0.12, z, R * 0.04, R * 0.2, 6);
    }
    return y + H;
  };

  B.geometrie = function () {
    const uit = {};
    for (const k in this.delen) uit[k] = samenvoegen(this.delen[k]);
    return uit;
  };

  B.mesh = function (naam, o) {
    o = o || {};
    const groep = new THREE.Group();
    const geos = this.geometrie();
    for (const k in geos) {
      const m = new THREE.Mesh(geos[k], BJ.MAT[k]);
      m.castShadow = o.schaduw !== false && k !== 'water';
      m.receiveShadow = true;
      m.userData.naam = naam;
      groep.add(m);
      if (naam && o.pick !== false) BJ.pickbaar.push(m);
    }
    return groep;
  };

  // ------------------------------------------------------------------- Serie

  function Serie(geos, naam, o) {
    this.geos = geos;
    this.naam = naam;
    this.o = o || {};
    this.items = [];
    this.meshes = [];
  }
  BJ.Serie = Serie;

  Serie.prototype.add = function (x, y, z, ry, s, kleur, naam) {
    const sc = Array.isArray(s) ? s : [s || 1, s || 1, s || 1];
    this.items.push({
      m: matrixVan(x, y, z, 0, ry || 0, 0, sc[0], sc[1], sc[2]),
      c: new THREE.Color(kleur == null ? 0xffffff : kleur),
      naam: naam || this.naam
    });
    return this.items.length - 1;
  };

  Serie.prototype.bouw = function (ouder) {
    const n = this.items.length;
    if (!n) return;
    const namen = this.items.map((it) => it.naam);
    for (const k in this.geos) {
      const im = new THREE.InstancedMesh(this.geos[k], BJ.MAT[k], n);
      for (let i = 0; i < n; i++) {
        im.setMatrixAt(i, this.items[i].m);
        im.setColorAt(i, this.items[i].c);
      }
      im.instanceMatrix.needsUpdate = true;
      if (this.o.beweegt) im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.castShadow = this.o.schaduw !== false;
      im.receiveShadow = true;
      im.frustumCulled = false;
      im.userData.namen = namen;
      im.userData.naam = this.naam;
      ouder.add(im);
      this.meshes.push(im);
      if (this.o.pick !== false) BJ.pickbaar.push(im);
    }
  };

  Serie.prototype.zet = function (i, x, y, z, ry, s) {
    const m = matrixVan(x, y, z, 0, ry, 0, s || 1);
    for (const im of this.meshes) im.setMatrixAt(i, m);
  };
  Serie.prototype.klaar = function () {
    for (const im of this.meshes) im.instanceMatrix.needsUpdate = true;
  };

  BJ.eenVorm = function (fn) {
    const b = new Bouwer();
    fn(b);
    return b.geometrie();
  };

  // ------------------------------------------------------------- materialen

  BJ.wind = { uTijd: { value: 0 }, uWind: { value: BJ.bewegingBeperkt ? 0 : 1 } };

  function wuivend(mat, sterkte) {
    mat.onBeforeCompile = function (shader) {
      shader.uniforms.uTijd = BJ.wind.uTijd;
      shader.uniforms.uWind = BJ.wind.uWind;
      shader.vertexShader = 'uniform float uTijd;\nuniform float uWind;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', [
          '#include <begin_vertex>',
          '#ifdef USE_INSTANCING',
          '  vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);',
          '#else',
          '  vec2 ip = vec2(0.0);',
          '#endif',
          '  float zw = sin(uTijd * 1.3 + ip.x * 0.45 + ip.y * 0.35) + 0.4 * sin(uTijd * 2.7 + ip.x * 1.3);',
          '  float hy = max(position.y, 0.0);',
          '  transformed.x += zw * ' + sterkte.toFixed(3) + ' * uWind * hy;',
          '  transformed.z += zw * ' + (sterkte * 0.6).toFixed(3) + ' * uWind * hy;'
        ].join('\n'));
    };
    return mat;
  }

  BJ.maakMaterialen = function () {
    const T = BJ.Tex;
    const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.85, metalness: 0 }, o));

    const golf = T.waterNormaal();
    golf.repeat.set(0.25, 0.25);
    const rooster = T.rooster();

    BJ.MAT = {
      vlak: std({}),
      pannen: std({ map: T.pannen(), roughness: 0.5, side: THREE.DoubleSide }),
      pleister: std({ map: T.pleister(), roughness: 0.92 }),
      baksteen: std({ map: T.baksteen(), roughness: 1 }),
      marmer: std({ map: T.marmer(), roughness: 0.7 }),
      plein: std({ map: T.plein(), roughness: 0.95 }),
      aarde: std({ map: T.aarde(), roughness: 1 }),
      fries: std({ map: T.fries(), roughness: 0.7 }),
      raam: std({ map: rooster, emissive: new THREE.Color(0xffb458), emissiveMap: rooster, emissiveIntensity: 0, roughness: 0.8 }),
      vuur: new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffffff }),
      goud: std({ roughness: 0.35, metalness: 0.6 }),
      blad: wuivend(std({ roughness: 0.9 }), 0.02),
      // water: UV's in wereldmaat, dus één golftegel per 4 eenheden
      water: new THREE.MeshStandardMaterial({
        color: 0x5f8f8a, roughness: 0.25, metalness: 0.05,
        normalMap: golf, normalScale: new THREE.Vector2(0.15, 0.15)
      })
    };
    BJ.golven = [golf];
  };

  // Vlakke veelhoek uit punten [[x, z], …] op hoogte y, naar boven gericht,
  // met UV's in wereldmaat. Voor meren, eilanden en oevers.
  BJ.vlakGeo = function (punten, y, gaten) {
    const vorm = new THREE.Shape(punten.map(([x, z]) => new THREE.Vector2(x, -z)));
    for (const gat of gaten || []) vorm.holes.push(new THREE.Path(gat.map(([x, z]) => new THREE.Vector2(x, -z))));
    const g = new THREE.ShapeGeometry(vorm);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, y);
      uv.setXY(i, pos.getX(i), pos.getZ(i));
    }
    g.computeVertexNormals();
    return g;
  };
  BJ.waterVlak = function (punten, y) {
    const m = new THREE.Mesh(BJ.vlakGeo(punten, y), BJ.MAT.water);
    m.receiveShadow = true;
    return m;
  };
})(window.BJ);
