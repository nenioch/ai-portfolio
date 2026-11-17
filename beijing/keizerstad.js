/* De Keizerlijke Stad rond de Verboden Stad: een rode muur met vier poorten,
   de Tiananmen in het zuiden. Daarvoor het T-vormige plein met de Galerij
   van Duizend Stappen naar de Poort van de Grote Qing. Tussen de Tiananmen
   en de Meridiaanpoort de Duanmen, met links het Altaar van Aarde en Graan
   en rechts de Keizerlijke Voorouderstempel. In het westen de drie meren
   (Beihai, Zhonghai, Nanhai) met het Jade-eiland en de Witte Dagoba, en
   buiten de muur in het noorden de Shichahai. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const K = BJ.KLEUR;
  const P = BJ.PLAN;
  const KS = P.KS;

  function hal(stad, naam, x, z, ry, o, y) {
    const b = new BJ.Bouwer();
    b.push(x, y || 0, z, ry || 0);
    const top = BJ.hal(b, o);
    b.pop();
    stad.add(b.mesh(naam));
    return top;
  }

  // Rood poortblok met doorgangen (lokaal, voorkant +z) en een hal erop.
  function poort(stad, naam, x, z, ry, o) {
    const b = new BJ.Bouwer();
    b.push(x, 0, z, ry);
    const h = o.h;
    b.doos('marmer', K.marmer, 0, 0, 0, o.w + 0.2, 0.3, o.d + 0.2, { tegel: 1.2 });
    b.doos('pleister', K.rood, 0, 0.3, 0, o.w, h - 0.3, o.d, { tegel: 1.5 });
    for (const gx of o.gaten) {
      const bw = gx === 0 ? 1.1 : 0.85;
      for (const s of [-1, 1]) {
        b.doos('vlak', K.donker, gx, 0.3, s * (o.d / 2 + 0.004), bw, h * 0.42, 0.02);
        b.cil('vlak', K.donker, gx, 0.3 + h * 0.42 - bw / 2, s * (o.d / 2 + 0.004), bw / 2, bw / 2, 0.02, 12, { rx: Math.PI / 2 });
      }
    }
    BJ.relingRond(b, o.w - 0.1, o.d - 0.1, h, 0, false);
    b.push(0, h, 0, 0);
    BJ.hal(b, Object.assign({ reling: false, achterTrap: false }, o.hal));
    b.pop();
    b.pop();
    stad.add(b.mesh(naam));
  }

  // Galerij langs een lijn; de voorkant kijkt naar links van de looprichting.
  function galerij(b, x0, z0, x1, z1, kleur, d) {
    const L = Math.hypot(x1 - x0, z1 - z0);
    b.push((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0));
    BJ.hal(b, { w: L, d: d || 1.2, h: 0.55, dak: { soort: 'zadel', kleur: kleur || K.geel, gevel: K.rood }, terras: [[L + 0.2, (d || 1.2) + 0.3, 0.15]], reling: false, achterTrap: false, graten: false, chiwen: false, n: 4, porch: 0.35 });
    b.pop();
  }

  // Omtrek van een meer als lijst punten [x, z].
  function meerOmtrek(m, n, extra) {
    const pts = [];
    const c = Math.cos(m.rot), s = Math.sin(m.rot);
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2;
      const f = BJ.meerRand(m, a);
      const lx = Math.cos(a) * (m.rx + (extra || 0)) * f, lz = Math.sin(a) * (m.rz + (extra || 0)) * f;
      pts.push([m.cx + lx * c + lz * s, m.cz - lx * s + lz * c]);
    }
    return pts;
  }
  BJ.meerOmtrek = meerOmtrek;

  function meerBevat(m, x, z) {
    const dx = x - m.cx, dz = z - m.cz;
    const c = Math.cos(m.rot), s = Math.sin(m.rot);
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    return Math.hypot(lx / m.rx, lz / m.rz) < BJ.meerRand(m, Math.atan2(lz / m.rz, lx / m.rx)) - 0.02;
  }

  // Hoogte van het Jade-eiland op afstand rho van zijn midden.
  const EI = { x: -50, z: -45, r: 6.2, h: 3.7 };
  BJ.EILAND = EI;
  const eiProfiel = [[6.2, 0], [5.8, 0.5], [5.0, 1.3], [4.0, 2.2], [2.9, 3.0], [1.8, 3.6], [0, 3.7]];
  BJ.eilandHoogte = function (rho) {
    for (let i = 0; i < eiProfiel.length - 1; i++) {
      const [r0, y0] = eiProfiel[i], [r1, y1] = eiProfiel[i + 1];
      if (rho <= r0 && rho >= r1) return BJ.lerp(y0, y1, (r0 - rho) / (r0 - r1 || 1));
    }
    return rho > 6.2 ? 0 : 3.7;
  };

  BJ.bouwKeizerstad = function (stad, wereld) {
    const S = BJ.S;
    const r = BJ.rng(1644);

    // ------------------------------------------------------------- muur
    {
      const b = new BJ.Bouwer();
      BJ.muurRing(b, KS, {
        h: 1.5, d: 0.8, mat: 'pleister', kleur: K.rood, kap: K.geel, voet: K.marmerD,
        vrij: { S: [[-8.4, 8.4]], N: [[-3.2, 3.2]], O: [[-12.6, -7.4]], W: [[-12.6, -7.4]] }
      });
      stad.add(b.mesh('Muur van de Keizerlijke Stad'));
    }

    // -------------------------------------------- Tiananmen en het T-plein
    poort(stad, 'Poort van de Hemelse Vrede', 0, KS.z1, 0, {
      w: 16.6, d: 4.0, h: 2.6, gaten: [0, -2.6, 2.6, -5, 5],
      hal: { w: 10.4, d: 3.0, h: 1.2, dubbel: true, h2: 0.5, dak: { soort: 'xieshan', kleur: K.geel }, bays: 9, porch: 0.4 }
    });
    {
      const b = new BJ.Bouwer();
      // het plein in de vorm van een T
      b.doos('plein', 0xd8d2c4, 0, 0, 80, 60, 0.04, 8, { tegel: 2.4 });
      b.doos('plein', 0xd8d2c4, 0, 0, 94.5, 11, 0.04, 21, { tegel: 2.4 });
      b.doos('marmer', K.marmer, 0, 0.04, 92, 1.6, 0.02, 26, { tegel: 1 });
      stad.add(b.mesh('Plein voor de Tiananmen'));

      // de buitenste Gouden Waterrivier met vijf bruggen
      const w = new BJ.Bouwer();
      const z = 79.0;
      w.doos('water', 0xffffff, 0, -0.4, z, 30, 0.45, 1.4, { tegel: 1 });
      for (const s of [-1, 1]) {
        w.doos('marmer', K.marmer, 0, -0.2, z + s * 0.8, 30.2, 0.32, 0.2, { tegel: 1 });
        BJ.reling(w, -15, z + s * 0.8, -4.6, z + s * 0.8, 0.12, { h: 0.18 });
        BJ.reling(w, 4.6, z + s * 0.8, 15, z + s * 0.8, 0.12, { h: 0.18 });
      }
      for (const x of [-3.6, -1.8, 0, 1.8, 3.6]) BJ.brug(w, x, z - 1.2, z + 1.2, x === 0 ? 1.3 : 1.0, { boog: 0.26 });
      stad.add(w.mesh('Buitenste Gouden Waterrivier', { schaduw: false }));

      // huabiao (gebeeldhouwde zuilen) en leeuwen
      const h = new BJ.Bouwer();
      for (const s of [-1, 1]) {
        h.doos('marmer', K.marmer, s * 5.4, 0, 81.4, 0.6, 0.25, 0.6);
        h.cil('marmer', K.marmer, s * 5.4, 0.25, 81.4, 0.13, 0.16, 2.6, 8);
        h.doos('marmer', K.marmer, s * 5.4, 2.2, 81.4, 0.9, 0.08, 0.2);
        h.cil('marmer', K.marmer, s * 5.4, 2.85, 81.4, 0.22, 0.2, 0.08, 10);
        h.bol('marmer', K.marmer, s * 5.4, 3.02, 81.4, 0.1, 0.12, 0.14, 6, 4);
        h.doos('marmer', K.marmer, s * 2.6, 0, 80.9, 0.5, 0.35, 0.7);
        h.bol('marmer', 0xe8e4da, s * 2.6, 0.62, 80.9, 0.18, 0.26, 0.24, 7, 6);
        h.bol('marmer', 0xe8e4da, s * 2.6, 0.92, 80.75, 0.14, 0.14, 0.14, 7, 6);
      }
      stad.add(h.mesh('Huabiao'));

      // muren rond het T-plein
      const m = new BJ.Bouwer();
      const muurStuk = function (x0, z0, x1, z1) {
        const L = Math.hypot(x1 - x0, z1 - z0);
        m.push((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0));
        m.doos('pleister', K.rood, 0, 0, 0, L, 1.2, 0.5, { tegel: 1.5 });
        m.dak('pannen', K.geel, 0, 1.2, 0, L, 0.8, 0.26, { soort: 'zadel', krul: 0, n: 2 });
        m.pop();
      };
      for (const s of [-1, 1]) {
        muurStuk(s * 5.8, 84, s * 30, 84);
        muurStuk(s * 30, 76, s * 30, 78.8);
        muurStuk(s * 30, 83.2, s * 30, 84);
        muurStuk(s * 5.8, 84, s * 5.8, 104.4);
      }
      stad.add(m.mesh('Muur van het T-plein'));

      // de Galerij van Duizend Stappen
      const g = new BJ.Bouwer();
      galerij(g, -4.7, 103.6, -4.7, 85, K.geel, 1.1);
      galerij(g, 4.7, 85, 4.7, 103.6, K.geel, 1.1);
      galerij(g, -7, 83.2, -28.5, 83.2, K.geel, 1.0);
      galerij(g, 28.5, 83.2, 7, 83.2, K.geel, 1.0);
      stad.add(g.mesh('Galerij van Duizend Stappen'));

      // de Chang'an-poorten aan de uiteinden en de Poort van de Grote Qing
      for (const s of [-1, 1]) {
        poort(stad, s < 0 ? 'Westelijke Chang\'an-poort' : 'Oostelijke Chang\'an-poort', s * 30, 81, s * Math.PI / 2, {
          w: 4.4, d: 1.4, h: 1.4, gaten: [-1.1, 0, 1.1],
          hal: { w: 3.6, d: 1.0, h: 0.0001, dak: { soort: 'schild', kleur: K.geel }, n: 4, graten: false, porch: 0 }
        });
      }
      poort(stad, 'Poort van de Grote Qing', 0, 105.2, 0, {
        w: 11.2, d: 1.8, h: 1.4, gaten: [-2.4, 0, 2.4],
        hal: { w: 9.8, d: 1.2, h: 0.0001, dak: { soort: 'schild', kleur: K.geel }, n: 4, porch: 0 }
      });
    }

    // ---------------------------------------------------------- Duanmen
    poort(stad, 'Poort van de Juistheid', 0, 56, 0, {
      w: 15.6, d: 3.6, h: 2.4, gaten: [0, -2.6, 2.6, -5, 5],
      hal: { w: 10, d: 2.8, h: 1.1, dubbel: true, h2: 0.45, dak: { soort: 'xieshan', kleur: K.geel }, bays: 9, porch: 0.4 }
    });
    {
      const b = new BJ.Bouwer();
      b.doos('plein', 0xd8d2c4, 0, 0, 59, 22, 0.04, 34, { tegel: 2.4 });
      b.doos('marmer', K.marmer, 0, 0.04, 59, 1.6, 0.02, 34, { tegel: 1 });
      stad.add(b.mesh('Voorplein'));
      const g = new BJ.Bouwer();
      for (const s of [-1, 1]) {
        galerij(g, s * 10.2, s > 0 ? 43 : 53.6, s * 10.2, s > 0 ? 53.6 : 43, K.geel);
        galerij(g, s * 10.2, s > 0 ? 58.4 : 75, s * 10.2, s > 0 ? 75 : 58.4, K.geel);
      }
      stad.add(g.mesh('Galerij'));
      // muren die de as afschermen van de tempels links en rechts
      const m = new BJ.Bouwer();
      for (const s of [-1, 1]) {
        m.push(s * 11.2, 0, 59, Math.PI / 2);
        m.doos('pleister', K.rood, 0, 0, 0, 33.6, 1.2, 0.4, { tegel: 1.5 });
        m.dak('pannen', K.geel, 0, 1.2, 0, 33.6, 0.7, 0.24, { soort: 'zadel', krul: 0, n: 2 });
        m.pop();
      }
      stad.add(m.mesh('Muur van de Keizerlijke Stad'));
    }

    // ---------------------------------------- Keizerlijke Voorouderstempel
    {
      const TM = { x0: 13, x1: 37, z0: 43, z1: 74.4 };
      const b = new BJ.Bouwer();
      b.doos('plein', 0xcdc6b6, (TM.x0 + TM.x1) / 2, 0, (TM.z0 + TM.z1) / 2, TM.x1 - TM.x0, 0.03, TM.z1 - TM.z0, { tegel: 2.4 });
      BJ.muurRing(b, TM, { h: 1.2, d: 0.45, mat: 'pleister', kleur: K.rood, kap: K.geel, poorten: { S: [25], W: [66] }, poortB: 2.4 });
      BJ.muurRing(b, { x0: 16.5, x1: 33.5, z0: 46, z1: 63.5 }, { h: 1.0, d: 0.35, mat: 'pleister', kleur: K.rood, kap: K.geel, poorten: { S: [25] }, poortB: 3.4 });
      stad.add(b.mesh('Keizerlijke Voorouderstempel'));
      hal(stad, 'Keizerlijke Voorouderstempel', 25, 63.6, 0, { w: 5.6, d: 1.6, h: 0.9, terras: [[6.2, 2.2, 0.3]], dak: { soort: 'schild', kleur: K.geel }, n: 5, achterTrap: false });
      hal(stad, 'Keizerlijke Voorouderstempel', 25, 57.2, 0, {
        w: 7.6, d: 3.2, h: 1.2, terras: [[10.4, 5.6, 0.32], [9.4, 4.6, 0.32]], dubbel: true, h2: 0.5,
        dak: { soort: 'schild', kleur: K.geel }, bays: 11, helling: true
      });
      hal(stad, 'Keizerlijke Voorouderstempel', 25, 51.0, 0, { w: 6.4, d: 2.6, h: 1.0, terras: [[7.6, 3.6, 0.35]], dak: { soort: 'schild', kleur: K.geel }, bays: 9 });
      hal(stad, 'Keizerlijke Voorouderstempel', 25, 47.6, 0, { w: 4.2, d: 1.2, h: 0.7, terras: [[4.8, 1.6, 0.2]], dak: { soort: 'schild', kleur: K.geel }, achterTrap: false, n: 4 });
      // het oude cipressenbos
      for (let k = 0; k < 240; k++) {
        const x = TM.x0 + 1 + r() * (TM.x1 - TM.x0 - 2), z = TM.z0 + 1 + r() * (TM.z1 - TM.z0 - 2);
        if (x > 15.5 && x < 34.5 && z > 45 && z < 66) continue;
        if (Math.abs(x - 25) < 2 && z > 64) continue;
        S.cipres.add(x, 0, z, r() * 6, 0.8 + r() * 0.5);
      }
    }

    // ------------------------------------------- Altaar van Aarde en Graan
    {
      const SJ = { x0: -37, x1: -13, z0: 43, z1: 74.4 };
      const cx = -25, cz = 56;
      const b = new BJ.Bouwer();
      b.doos('plein', 0xcdc6b6, (SJ.x0 + SJ.x1) / 2, 0, (SJ.z0 + SJ.z1) / 2, SJ.x1 - SJ.x0, 0.03, SJ.z1 - SJ.z0, { tegel: 2.4 });
      BJ.muurRing(b, SJ, { h: 1.2, d: 0.45, mat: 'pleister', kleur: K.rood, kap: K.geel, poorten: { N: [cx], O: [66] }, poortB: 2.4 });
      // vierkant altaar met de vijf kleuren aarde: geel in het midden
      b.doos('marmer', K.marmer, cx, 0, cz, 5.2, 0.28, 5.2, { tegel: 1 });
      b.doos('marmer', K.marmer, cx, 0.28, cz, 4.4, 0.28, 4.4, { tegel: 1 });
      for (const [x, z, w, d, kl] of [[0, -1.5, 4.2, 1.2, 0x2a2826], [0, 1.5, 4.2, 1.2, 0xb2402e], [-1.5, 0, 1.2, 1.8, 0xf0ece4], [1.5, 0, 1.2, 1.8, 0x3d7a5a], [0, 0, 1.8, 1.8, 0xd9a83a]]) {
        b.doos('aarde', kl, cx + x, 0.56, cz + z, w, 0.03, d, { tegel: 1 });
      }
      for (const s of [-1, 1]) {
        BJ.trap(b, 'marmer', K.marmer, cx, 0, cz + s * 2.6, 0.9, 0.28, 0.4);
      }
      // lage muurtjes rondom in de kleur van hun windrichting, met witte poorten
      const zijden = [[0, -1, 0x2a2826], [0, 1, 0xb2402e], [-1, 0, 0xf0ece4], [1, 0, 0x3d7a5a]];
      for (const [nx, nz, kl] of zijden) {
        b.push(cx + nx * 4.6, 0, cz + nz * 4.6, BJ.draaiNaar(nx, nz));
        for (const sx of [-1, 1]) {
          b.doos('pleister', 0xe8e0d0, sx * 2.85, 0, 0, 3.7, 0.5, 0.2);
          b.dak('pannen', kl, sx * 2.85, 0.5, 0, 3.7, 0.4, 0.15, { soort: 'zadel', krul: 0, n: 2 });
        }
        for (const sx of [-1, 1]) b.doos('marmer', K.marmer, sx * 0.7, 0, 0, 0.2, 1.0, 0.24);
        b.doos('marmer', K.marmer, 0, 0.9, 0, 1.6, 0.12, 0.26);
        b.pop();
      }
      stad.add(b.mesh('Altaar van Aarde en Graan'));
      hal(stad, 'Hal van de Verering', cx, 47.6, 0, { w: 5.2, d: 2.2, h: 0.9, terras: [[6.0, 3.0, 0.3]], dak: { soort: 'schild', kleur: K.geel }, bays: 5 });
      for (let k = 0; k < 200; k++) {
        const x = SJ.x0 + 1 + r() * (SJ.x1 - SJ.x0 - 2), z = SJ.z0 + 1 + r() * (SJ.z1 - SJ.z0 - 2);
        if (Math.abs(x - cx) < 6.5 && z > 45 && z < cz + 6.5) continue;
        if (Math.abs(x - cx) < 1.5) continue;
        S.cipres.add(x, 0, z, r() * 6, 0.8 + r() * 0.5);
      }
    }

    // ------------------------------------------------------------- meren
    for (const m of P.MEREN) {
      const pts = meerOmtrek(m, 96);
      const w = BJ.waterVlak(pts, P.WY);
      w.userData.naam = m.naam;
      stad.add(w);
      BJ.pickbaar.push(w);
      // een bakstenen kade langs de oever
      const b = new BJ.Bouwer();
      const ander = (x, z) => P.MEREN.some((m2) => m2 !== m && BJ.inMeer(x, z) && meerBevat(m2, x, z));
      for (let i = 0; i < pts.length; i++) {
        const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length];
        if (ander((x0 + x1) / 2, (z0 + z1) / 2)) continue;
        const L = Math.hypot(x1 - x0, z1 - z0) + 0.06;
        b.doos('baksteen', 0xd8d4cc, (x0 + x1) / 2, -0.2, (z0 + z1) / 2, L, 0.42, 0.28, { ry: Math.atan2(-(z1 - z0), x1 - x0), tegel: 1.5 });
      }
      // treurwilgen langs het water
      const wo = meerOmtrek(m, 40, 1.4);
      for (const [x, z] of wo) if (r() < 0.6 && !BJ.inRect(BJ.PLAN.VS, x, z, 8)) S.wilg.add(x, 0, z, r() * 6, 0.9 + r() * 0.3);
      stad.add(b.mesh(m.naam, { schaduw: false }));
    }

    // ---------------------------------------- Jade-eiland en Witte Dagoba
    {
      const pts = eiProfiel.slice().reverse().map(([rr, y]) => new THREE.Vector2(Math.max(0.001, rr), y));
      const geo = new THREE.LatheGeometry(pts, 40);
      const b = new BJ.Bouwer();
      b.voeg('vlak', 0x6f8a4c, geo, BJ.matrixVan(EI.x, 0, EI.z));
      // kade rond het eiland
      b.cil('baksteen', 0xd8d4cc, EI.x, -0.3, EI.z, EI.r + 0.1, EI.r + 0.15, 0.5, 40, { open: true });
      stad.add(b.mesh('Jade-eiland'));
      const d = new BJ.Bouwer();
      BJ.dagoba(d, EI.x, EI.h - 0.05, EI.z, 1.3);
      stad.add(d.mesh('Witte Dagoba'));
      // de Tempel van de Eeuwige Rust op de zuidhelling
      for (const [rho, w] of [[4.6, 2.6], [3.0, 2.0]]) {
        hal(stad, 'Tempel van de Eeuwige Rust', EI.x, EI.z + rho, 0, { w, d: 1.0, h: 0.5, terras: [[w + 0.4, 1.3, 0.15]], dak: { soort: 'xieshan', kleur: K.geel }, n: 4, graten: false, achterTrap: false }, BJ.eilandHoogte(rho + 0.6) - 0.1);
      }
      for (let k = 0; k < 130; k++) {
        const a = r() * Math.PI * 2, rho = 1.8 + r() * 4;
        if (Math.abs(Math.cos(a)) < 0.35 && Math.sin(a) > 0) continue;   // vrij pad aan de zuidkant
        const x = EI.x + Math.cos(a) * rho, z = EI.z + Math.sin(a) * rho;
        (r() < 0.55 ? S.den : S.cipres).add(x, BJ.eilandHoogte(rho) - 0.1, z, r() * 6, 0.6 + r() * 0.3);
      }
      // brug van het eiland naar de zuidoever
      let zs = EI.z + EI.r;
      while (BJ.inMeer(EI.x, zs) && zs < 0) zs += 0.25;
      const br = new BJ.Bouwer();
      BJ.brug(br, EI.x, EI.z + EI.r - 0.4, zs + 0.8, 1.6, { boog: 0.5 });
      // brug van de Gouden Schildpad en de Jade-regenboog tussen Beihai en Zhonghai
      let xa = -66, xb = -36;
      while (!BJ.inMeer(xa, -10) && xa < -36) xa += 0.25;
      while (!BJ.inMeer(xb, -10) && xb > -66) xb -= 0.25;
      if (xb > xa) {
        br.push((xa + xb) / 2, 0, -10, Math.PI / 2);
        BJ.brug(br, 0, -(xb - xa) / 2 - 1, (xb - xa) / 2 + 1, 2.2, { boog: 0.4 });
        br.pop();
      }
      stad.add(br.mesh('Marmeren brug'));
    }

    // ------------------------------------------- Ronde Stad en de oevers
    {
      const b = new BJ.Bouwer();
      const cx = -35.5, cz = -21;
      b.cil('baksteen', 0xffffff, cx, 0, cz, 3.4, 3.5, 1.4, 28);
      for (let k = 0; k < 28; k++) {
        const a = k / 28 * Math.PI * 2;
        b.doos('baksteen', 0xffffff, cx + Math.cos(a) * 3.35, 1.4, cz + Math.sin(a) * 3.35, 0.4, 0.22, 0.14, { ry: -a + Math.PI / 2 });
      }
      stad.add(b.mesh('Ronde Stad'));
      hal(stad, 'Ronde Stad', cx, cz, 0, { w: 2.6, d: 2.6, h: 0.75, dak: { soort: 'xieshan', kleur: K.geel }, n: 5, porch: 0.3 }, 1.4);
      S.den.add(cx + 1.8, 1.4, cz - 1.6, 0, 0.7);
      S.den.add(cx - 1.9, 1.4, cz + 1.4, 1, 0.65);
      // de Vijf Drakenpaviljoens op palen in het water
      const p = new BJ.Bouwer();
      const pav = [[-58.5, -57.5], [-57.4, -60.3], [-55.2, -61.6], [-52.6, -61.9], [-50, -61.6]];
      let vorige = null;
      for (const [x, z] of pav) {
        p.doos('marmer', K.marmer, x, -0.3, z, 1.5, 0.6, 1.5, { tegel: 1 });
        BJ.paviljoen(p, x, 0.3, z, 0.9, 0.5, K.groen, x === -55.2 ? 2 : 1);
        if (vorige) p.doos('marmer', K.marmer, (x + vorige[0]) / 2, 0.15, (z + vorige[1]) / 2, Math.hypot(x - vorige[0], z - vorige[1]), 0.12, 0.4, { ry: Math.atan2(-(z - vorige[1]), x - vorige[0]) });
        vorige = [x, z];
      }
      stad.add(p.mesh('Vijf Drakenpaviljoens'));
      // paviljoen op het eilandje Yingtai in de Nanhai
      const y = new BJ.Bouwer();
      y.cil('baksteen', 0xd8d4cc, -52, -0.3, 41, 3.0, 3.1, 0.55, 24);
      y.cil('vlak', 0x7d8f55, -52, 0.25, 41, 2.9, 2.9, 0.04, 24);
      stad.add(y.mesh('Yingtai'));
      hal(stad, 'Yingtai', -52, 41, 0, { w: 3.2, d: 1.8, h: 0.7, dak: { soort: 'xieshan', kleur: K.geel }, n: 4, terras: [[3.8, 2.4, 0.2]] }, 0.25);
      for (const [x, z] of [[-53.8, 39.6], [-50.2, 42.6], [-50.4, 39.4]]) S.den.add(x, 0.25, z, r() * 6, 0.6);
      // paleizen langs de oevers van de Zhonghai en Nanhai
      hal(stad, 'Paleis aan het Meer', -42.5, 12, -Math.PI / 2, { w: 6, d: 2.0, h: 0.8, terras: [[6.6, 2.6, 0.3]], dak: { soort: 'xieshan', kleur: K.geel }, n: 5 });
      hal(stad, 'Paleis aan het Meer', -42.5, 24, -Math.PI / 2, { w: 4.6, d: 1.8, h: 0.7, terras: [[5.2, 2.4, 0.3]], dak: { soort: 'xieshan', kleur: K.groen }, n: 5 });
      hal(stad, 'Paleis aan het Meer', -61.5, 3, Math.PI / 2, { w: 5, d: 1.8, h: 0.7, terras: [[5.6, 2.4, 0.3]], dak: { soort: 'xieshan', kleur: K.groen }, n: 5 });
      hal(stad, 'Paleis aan het Meer', -52, 54.4, Math.PI, { w: 6.4, d: 2.0, h: 0.8, terras: [[7, 2.6, 0.3]], dak: { soort: 'xieshan', kleur: K.geel }, n: 5 });
    }

    // ------------------------------------------------- de vier poorten
    poort(stad, 'Poort van de Aardse Vrede', 0, KS.z0, Math.PI, {
      w: 6.6, d: 1.8, h: 1.6, gaten: [-1.4, 0, 1.4],
      hal: { w: 5.6, d: 1.4, h: 0.75, dak: { soort: 'xieshan', kleur: K.geel }, n: 4, porch: 0.25 }
    });
    poort(stad, 'Oostelijke Vredespoort', KS.x1, -10, Math.PI / 2, {
      w: 5.6, d: 1.6, h: 1.6, gaten: [-1.3, 0, 1.3],
      hal: { w: 4.8, d: 1.3, h: 0.7, dak: { soort: 'xieshan', kleur: K.geel }, n: 4, porch: 0.25 }
    });
    poort(stad, 'Westelijke Vredespoort', KS.x0, -10, -Math.PI / 2, {
      w: 5.6, d: 1.6, h: 1.6, gaten: [-1.3, 0, 1.3],
      hal: { w: 4.8, d: 1.3, h: 0.7, dak: { soort: 'xieshan', kleur: K.geel }, n: 4, porch: 0.25 }
    });

    // ------------------------------------------- Zilveren Baarbrug
    {
      const b = new BJ.Bouwer();
      b.doos('water', 0xffffff, -46, P.WY - 0.5, -91.6, 2.4, 0.5, 11, { tegel: 1 });
      for (const s of [-1, 1]) b.doos('baksteen', 0xd8d4cc, -46 + s * 1.3, -0.2, -91.6, 0.28, 0.42, 11, { tegel: 1.5 });
      b.push(-46, 0, -90, Math.PI / 2);
      BJ.brug(b, 0, -2.2, 2.2, 2.6, { boog: 0.4 });
      b.pop();
      stad.add(b.mesh('Zilveren Baarbrug'));
    }

    const lamp = new THREE.PointLight(0xffa050, 0, 26, 2);
    lamp.position.set(0, 3.5, 81);
    stad.add(lamp);
    wereld.lampen.push(lamp);
  };
})(window.BJ);
