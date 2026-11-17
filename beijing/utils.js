/* Kleine hulpjes die de rest van het diorama deelt, en het stadsplan. */

window.BJ = window.BJ || {};

(function (BJ) {
  'use strict';

  BJ.clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  BJ.lerp = (a, b, t) => a + (b - a) * t;

  BJ.smoothstep = function (e0, e1, x) {
    const t = BJ.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Gezaaide random, zodat de stad er bij elke herlaad hetzelfde uitziet.
  BJ.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Deterministische ruis per roosterpunt: dezelfde (i, j, k) geeft altijd hetzelfde getal in 0..1.
  BJ.hash = function (i, j, k) {
    let h = (i * 374761393 + j * 668265263 + (k || 0) * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };

  BJ.ruis = function (x, z) {
    const i = Math.floor(x), j = Math.floor(z);
    const fx = x - i, fz = z - j;
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    const a = BJ.hash(i, j), b = BJ.hash(i + 1, j), c = BJ.hash(i, j + 1), d = BJ.hash(i + 1, j + 1);
    return BJ.lerp(BJ.lerp(a, b, u), BJ.lerp(c, d, u), v);
  };

  BJ.fbm = function (x, z, oct) {
    let s = 0, amp = 0.5, f = 1;
    for (let o = 0; o < (oct || 4); o++) {
      s += amp * BJ.ruis(x * f, z * f);
      f *= 2.03;
      amp *= 0.5;
    }
    return s;
  };

  BJ.$ = (sel) => document.querySelector(sel);

  BJ.inVeld = function (e) {
    const t = e.target;
    return !!t && (t.tagName === 'INPUT' && t.type !== 'range' || t.tagName === 'TEXTAREA' || t.isContentEditable);
  };

  BJ.bewegingBeperkt = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ------------------------------------------------------------ stadsplan
  /* Noord is -z, oost is +x. De keizerlijke as loopt over x = 0: van de
     Yongdingmen in het zuiden via de Qianmen, de Tiananmen en de Verboden
     Stad naar de Trommel- en Klokkentoren in het noorden. De stad is
     samengeperst (de wijken zijn kleiner dan in het echt), de gebouwen niet. */
  const P = BJ.PLAN = {
    VS: { x0: -26, x1: 26, z0: -33, z1: 33 },        // Verboden Stad, binnenkant van de muur
    KS: { x0: -70, x1: 40, z0: -76, z1: 76 },        // Keizerlijke Stad
    BI: { x0: -120, x1: 120, z0: -130, z1: 110 },    // Binnenstad (de Tataarse stad)
    BU: { x0: -150, x1: 150, z0: 110, z1: 180 },     // Buitenstad (de Chinese stad)
    MUUR_H: 2.6, MUUR_D: 3.2,                        // stadsmuur van de binnenstad
    BU_H: 2.0, BU_D: 2.6,                            // lagere muur van de buitenstad
    WY: 0.06                                         // waterspiegel
  };

  // Lanen: [x0, z0, x1, z1, breedte]
  P.XISI = -84;
  P.DONGSI = 62;
  P.LANEN = [
    [0, 105, 0, 110, 4],              // van de Daqingmen naar de Qianmen
    [0, 110, 0, 180, 4],              // Qianmen-straat naar de Yongdingmen
    [-120, 81, -30, 81, 3], [30, 81, 120, 81, 3],       // Chang'an-laan
    [P.XISI, -130, P.XISI, 110, 3],   // Xisi-laan, van Deshengmen naar Xuanwumen
    [P.DONGSI, -130, P.DONGSI, 110, 3],                 // Dongsi-laan, van Andingmen naar Chongwenmen
    [-120, -10, -70, -10, 3], [40, -10, 120, -10, 3],   // naar Fuchengmen en Chaoyangmen
    [-120, -90, 120, -90, 3],         // langs de Trommeltoren naar Xizhimen en Dongzhimen
    [0, -90, 0, -76, 2.4],            // Di'anmen-straat
    [-150, 136, -76, 136, 2.6], [76, 136, 150, 136, 2.6]  // buitenstad, oost-west
  ];

  // Meren als vervormde ellipsen: cx, cz, rx, rz, draaiing.
  P.MEREN = [
    { naam: 'Beihai', cx: -50, cz: -42, rx: 11, rz: 21, rot: 0.08, seed: 1 },
    { naam: 'Zhonghai', cx: -51, cz: 4, rx: 5.5, rz: 16, rot: -0.04, seed: 2 },
    { naam: 'Nanhai', cx: -52, cz: 40, rx: 10, rz: 11, rot: 0.2, seed: 3 },
    { naam: 'Shichahai', cx: -40, cz: -83, rx: 8, rz: 4, rot: -0.35, seed: 4 },
    { naam: 'Shichahai', cx: -56, cz: -103, rx: 12, rz: 5, rot: -0.35, seed: 5 },
    { naam: 'Shichahai', cx: -74, cz: -118, rx: 5, rz: 4, rot: 0, seed: 6 }
  ];

  BJ.meerRand = function (m, a) {
    return 1 + 0.1 * Math.sin(3 * a + m.seed * 1.7) + 0.06 * Math.sin(5 * a + m.seed * 2.9) + 0.04 * Math.sin(9 * a + m.seed);
  };

  // Ligt (x, z) in een meer (met een marge in eenheden)?
  BJ.inMeer = function (x, z, marge) {
    for (const m of P.MEREN) {
      const dx = x - m.cx, dz = z - m.cz;
      const c = Math.cos(m.rot), s = Math.sin(m.rot);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      const a = Math.atan2(lz / m.rz, lx / m.rx);
      const rr = Math.hypot(lx / (m.rx + (marge || 0)), lz / (m.rz + (marge || 0)));
      if (rr < BJ.meerRand(m, a)) return m;
    }
    return null;
  };

  BJ.inRect = (r, x, z, m) => x > r.x0 - (m || 0) && x < r.x1 + (m || 0) && z > r.z0 - (m || 0) && z < r.z1 + (m || 0);

  // Draaiing (om y) waarmee +z van een prefab langs richting (x, z) wijst.
  BJ.draaiNaar = (x, z) => Math.atan2(x, z);
  // Lokaal punt (x, z) in een stelsel op (cx, cz), gedraaid met ry, naar wereldcoördinaten.
  BJ.lokaal = function (cx, cz, ry, x, z) {
    const c = Math.cos(ry), s = Math.sin(ry);
    return [cx + x * c + z * s, cz - x * s + z * c];
  };
})(window.BJ);
