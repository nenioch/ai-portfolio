/* De stad buiten de Keizerlijke Stad. De Binnenstad (de Tataarse stad) met
   haar grijze muur, negen poorten met voorburchten en pijltorens, hoektorens
   en een gracht; de Buitenstad (de Chinese stad) in het zuiden met een
   lagere muur. Daartussen de lanen met winkels, erebogen en lantaarns, en
   het fijne raster van hutongs vol siheyuans, met hier en daar een tempel,
   een prinsenpaleis, de Trommel- en Klokkentoren, de Lamatempel, de Oude
   Sterrenwacht en de Witte Dagoba van de Miaoying-tempel. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const K = BJ.KLEUR;
  const P = BJ.PLAN;
  const BI = P.BI, BU = P.BU, KS = P.KS, VS = P.VS;

  // ---------------------------------------------------------- bezetting
  const bezet = [];
  BJ.bezet = bezet;
  const reserveer = (x0, z0, x1, z1) => bezet.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  BJ.reserveer = reserveer;
  const rondom = (cx, cz, hx, hz) => reserveer(cx - hx, cz - hz, cx + hx, cz + hz);

  function laanRect(l, m) {
    const [x0, z0, x1, z1, br] = l;
    const h = br / 2 + (m || 0);
    return [Math.min(x0, x1) - (x0 === x1 ? h : 0), Math.min(z0, z1) - (z0 === z1 ? h : 0), Math.max(x0, x1) + (x0 === x1 ? h : 0), Math.max(z0, z1) + (z0 === z1 ? h : 0)];
  }

  // Is de rechthoek rond (x, z) met halve maten hx, hz nog vrij?
  function vrij(x, z, hx, hz) {
    const a0 = x - hx, a1 = x + hx, c0 = z - hz, c1 = z + hz;
    const inBI = a0 > BI.x0 + 2.4 && a1 < BI.x1 - 2.4 && c0 > BI.z0 + 2.4 && c1 < BI.z1 - 2.4;
    const inBU = a0 > BU.x0 + 2.0 && a1 < BU.x1 - 2.0 && c0 > BU.z0 + 18 && c1 < BU.z1 - 2.0;
    if (!inBI && !inBU) return false;
    for (const [b0, d0, b1, d1] of bezet) if (a1 > b0 && a0 < b1 && c1 > d0 && c0 < d1) return false;
    for (const l of P.LANEN) {
      const [b0, d0, b1, d1] = laanRect(l, 0.15);
      if (a1 > b0 && a0 < b1 && c1 > d0 && c0 < d1) return false;
    }
    for (const [px, pz] of [[x, z], [a0, c0], [a1, c0], [a0, c1], [a1, c1]]) if (BJ.inMeer(px, pz, 1.4)) return false;
    return true;
  }
  BJ.vrij = vrij;

  // Dichtstbijzijnde laan die direct aan de rechthoek grenst: richting ernaartoe.
  function aanLaan(x, z, hx, hz) {
    for (const l of P.LANEN) {
      const [b0, d0, b1, d1] = laanRect(l, 0);
      if (l[0] === l[2]) {          // noord-zuid
        if (z < d0 || z > d1) continue;
        if (Math.abs(x - hx - b1) < 2.3) return [-1, 0];
        if (Math.abs(x + hx - b0) < 2.3) return [1, 0];
      } else {
        if (x < b0 || x > b1) continue;
        if (Math.abs(z - hz - d1) < 1.6) return [0, -1];
        if (Math.abs(z + hz - d0) < 1.6) return [0, 1];
      }
    }
    return null;
  }

  function reserveerVast() {
    // Keizerlijke Stad: wat er al staat
    reserveer(VS.x0 - 7, VS.z0 - 7, VS.x1 + 7, VS.z1 + 9.5);
    reserveer(-19.5, -65, 19.5, -40);                 // Jingshan
    reserveer(-31, 73, 31, 85);                        // T-plein
    reserveer(-6.5, 84, 6.5, 107);
    reserveer(-11.8, 33, 11.8, 78);                    // Duanmen en het voorplein
    reserveer(12.5, 42.5, 37.5, 75);                   // Voorouderstempel
    reserveer(-37.5, 42.5, -12.5, 75);                 // Altaar van Aarde en Graan
    reserveer(-40, -25, -31, -17);                     // Ronde Stad
    reserveer(-67, -12, -35, -8);                      // brug tussen de meren
    reserveer(-45, 8, -40, 28);                        // paleizen aan het meer
    reserveer(-64, -1, -59, 7);
    reserveer(-56, 52, -48, 57);
    reserveer(-49, -97, -43, -85);                     // Zilveren Baarbrug
    // muren van de Keizerlijke Stad
    reserveer(KS.x0 - 1.4, KS.z0 - 1.4, KS.x1 + 1.4, KS.z0 + 1.4);
    reserveer(KS.x0 - 1.4, KS.z1 - 1.4, KS.x1 + 1.4, KS.z1 + 2.6);
    reserveer(KS.x0 - 1.4, KS.z0, KS.x0 + 1.4, KS.z1);
    reserveer(KS.x1 - 1.4, KS.z0, KS.x1 + 1.4, KS.z1);
    // poorten met voorburchten aan de binnenkant van de muur
    reserveer(-6, -114, 6, -92);                       // Trommel- en Klokkentoren
    reserveer(-4, BI.z1 - 4, 4, BI.z1 + 20);           // Qianmen-brug
    // de gracht tussen Binnen- en Buitenstad
    reserveer(BI.x0 - 18, BI.z1, BI.x1 + 18, BI.z1 + 18);
  }

  // ---------------------------------------------------------- poorten
  function stadspoortMet(b, x, z, ry, o) {
    b.push(x, 0, z, ry);
    BJ.stadspoort(b, o);
    // brug over de gracht
    BJ.brug(b, 0, o.af - 0.4, o.af + o.br + 0.4, o.gw * 0.5, { mat: 'baksteen', kleur: 0xd8d4cc, boog: 0.4 });
    b.pop();
  }

  BJ.bouwStad = function (stad, wereld) {
    const S = BJ.S;
    const r = BJ.rng(1780);
    reserveerVast();

    // -------------------------------------------------------- de grond
    {
      const b = new BJ.Bouwer();
      b.doos('aarde', 0xffffff, (BI.x0 + BI.x1) / 2, -0.06, (BI.z0 + BI.z1) / 2, BI.x1 - BI.x0 + 30, 0.06, BI.z1 - BI.z0 + 30, { tegel: 8 });
      b.doos('aarde', 0xffffff, (BU.x0 + BU.x1) / 2, -0.06, (BU.z0 + BU.z1) / 2 + 7, BU.x1 - BU.x0 + 28, 0.06, BU.z1 - BU.z0 + 14, { tegel: 8 });
      for (const l of P.LANEN) {
        const [a0, c0, a1, c1] = laanRect(l, 0);
        b.doos('aarde', 0xe9dcc0, (a0 + a1) / 2, 0, (c0 + c1) / 2, a1 - a0, 0.012, c1 - c0, { tegel: 6 });
      }
      const g = b.mesh('Straat', { schaduw: false });
      stad.add(g);
    }

    // ----------------------------------------------- muren van de Binnenstad
    const POORT = {
      N: [P.XISI, P.DONGSI], S: [P.XISI, 0, P.DONGSI], W: [-10, -90], O: [-10, -90]
    };
    const NAMEN = {
      ['N' + P.XISI]: 'Deshengmen', ['N' + P.DONGSI]: 'Andingmen', ['S' + P.XISI]: 'Xuanwumen', S0: 'Qianmen (Zhengyangmen)', ['S' + P.DONGSI]: 'Chongwenmen',
      'W-10': 'Fuchengmen', 'W-90': 'Xizhimen', 'O-10': 'Chaoyangmen', 'O-90': 'Dongzhimen'
    };
    BJ.POORTEN = [];
    {
      const b = new BJ.Bouwer();
      const gw = 6.4;
      BJ.muurRing(b, BI, {
        h: P.MUUR_H, d: P.MUUR_D, mat: 'baksteen', kleur: K.steen, kantelen: true, bastion: 16,
        poorten: POORT, poortB: gw
      });
      stad.add(b.mesh('Stadsmuur van de Binnenstad'));
      const g = new BJ.Bouwer();
      BJ.gracht(g, BI, 11.5, 5);
      stad.add(g.mesh('Stadsgracht', { schaduw: false }));
      for (const k in POORT) {
        for (const v of POORT[k]) {
          const x = k === 'N' || k === 'S' ? v : k === 'W' ? BI.x0 : BI.x1;
          const z = k === 'W' || k === 'O' ? v : k === 'N' ? BI.z0 : BI.z1;
          const ry = { N: Math.PI, S: 0, W: -Math.PI / 2, O: Math.PI / 2 }[k];
          const groot = k === 'S' && v === 0;
          const pb = new BJ.Bouwer();
          stadspoortMet(pb, x, z, ry, {
            h: P.MUUR_H, d: P.MUUR_D, gw: groot ? 8 : gw, ow: groot ? 2 : 1.6, th: groot ? 1.25 : 1.0,
            voorburcht: true, vd: groot ? 8 : 7, vw: groot ? 15 : 12, af: 11.5, br: 5
          });
          const naam = NAMEN[k + v] || 'Stadspoort';
          stad.add(pb.mesh(naam));
          BJ.POORTEN.push({ x, z, ry, naam });
        }
      }
      // hoektorens
      const h = new BJ.Bouwer();
      for (const [x, z, ry] of [[BI.x0, BI.z0, -Math.PI * 0.75], [BI.x1, BI.z0, Math.PI * 0.75], [BI.x0, BI.z1, -Math.PI / 4], [BI.x1, BI.z1, Math.PI / 4]]) {
        h.push(x, 0, z, ry);
        h.doos('baksteen', K.steen, 0, 0, 0, 5, P.MUUR_H, 5, { tegel: 1.5 });
        BJ.pijltoren(h, 5.4, P.MUUR_H, 3.4);
        h.pop();
      }
      stad.add(h.mesh('Hoektoren van de stadsmuur'));
    }

    // ----------------------------------------------- muren van de Buitenstad
    {
      const b = new BJ.Bouwer();
      const pt = { S: [-90, 0, 90], W: [136], O: [136] };
      BJ.muurRing(b, BU, {
        h: P.BU_H, d: P.BU_D, mat: 'baksteen', kleur: 0xf0eee8, kantelen: true, bastion: 18,
        poorten: pt, poortB: 5.6, vrij: { N: [[BI.x0 - 2, BI.x1 + 2]] }
      });
      stad.add(b.mesh('Stadsmuur van de Buitenstad'));
      const g = new BJ.Bouwer();
      BJ.gracht(g, BU, 8.5, 4.5, { zonder: [0] });
      stad.add(g.mesh('Stadsgracht', { schaduw: false }));
      const NB = { S0: 'Yongdingmen', 'S-90': 'You\'anmen', S90: 'Zuo\'anmen', W136: 'Guang\'anmen', O136: 'Guangqumen' };
      for (const k in pt) {
        for (const v of pt[k]) {
          const x = k === 'S' ? v : k === 'W' ? BU.x0 : BU.x1;
          const z = k === 'S' ? BU.z1 : v;
          const ry = { S: 0, W: -Math.PI / 2, O: Math.PI / 2 }[k];
          const pb = new BJ.Bouwer();
          stadspoortMet(pb, x, z, ry, { h: P.BU_H, d: P.BU_D, gw: 5.6, ow: 1.4, th: 0.85, voorburcht: true, vd: 5.5, vw: 9.5, af: 8.5, br: 4.5 });
          stad.add(pb.mesh(NB[k + v] || 'Stadspoort'));
          BJ.POORTEN.push({ x, z, ry, naam: NB[k + v] });
        }
      }
      const h = new BJ.Bouwer();
      for (const [x, z, ry] of [[BU.x0, BU.z1, -Math.PI / 4], [BU.x1, BU.z1, Math.PI / 4], [BU.x0, BU.z0, -Math.PI * 0.75], [BU.x1, BU.z0, Math.PI * 0.75]]) {
        h.push(x, 0, z, ry);
        h.doos('baksteen', 0xf0eee8, 0, 0, 0, 4, P.BU_H, 4, { tegel: 1.5 });
        BJ.pijltoren(h, 4.2, P.BU_H, 2.6);
        h.pop();
      }
      stad.add(h.mesh('Hoektoren van de stadsmuur'));
    }

    // --------------------------------------- Trommeltoren en Klokkentoren
    {
      const b = new BJ.Bouwer();
      b.push(0, 0, -97.5, 0);
      b.doos('baksteen', K.steen, 0, 0, 0, 7.2, 2.4, 4.6, { tegel: 1.5 });
      b.doos('pleister', K.rood, 0, 0.3, 0, 7.24, 2.0, 4.64);
      for (const x of [-2.2, 0, 2.2]) for (const s of [-1, 1]) {
        b.doos('vlak', K.donker, x, 0.3, s * 2.33, 1.0, 1.1, 0.02);
        b.cil('vlak', K.donker, x, 0.3 + 1.1 - 0.5, s * 2.33, 0.5, 0.5, 0.02, 12, { rx: Math.PI / 2 });
      }
      BJ.relingRond(b, 7.0, 4.4, 2.4, 0, false);
      b.push(0, 2.4, 0, 0);
      BJ.hal(b, { w: 6.0, d: 3.2, h: 1.25, dubbel: true, h2: 0.55, dak: { soort: 'xieshan', kleur: K.grijs, nok: K.groen }, reling: false, achterTrap: false, bays: 5, porch: 0.4 });
      // de grote trommels achter de deuren
      for (const x of [-1.6, 0, 1.6]) b.cil('vlak', 0x9a2c22, x, 0.3, 0.9, 0.32, 0.32, 0.5, 12, { rx: Math.PI / 2 });
      b.pop();
      b.pop();
      stad.add(b.mesh('Trommeltoren'));

      const k = new BJ.Bouwer();
      k.push(0, 0, -108.5, 0);
      k.doos('baksteen', K.steen, 0, 0, 0, 4.8, 2.8, 4.8, { tegel: 1.5 });
      for (const s of [-1, 1]) {
        k.doos('vlak', K.donker, 0, 0, s * 2.41, 1.2, 1.2, 0.02);
        k.cil('vlak', K.donker, 0, 0.6, s * 2.41, 0.6, 0.6, 0.02, 12, { rx: Math.PI / 2 });
      }
      BJ.relingRond(k, 4.6, 4.6, 2.8, 0, false);
      k.doos('baksteen', K.steen, 0, 2.8, 0, 3.6, 1.6, 3.6, { tegel: 1.5 });
      for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        k.push(nx * 1.81, 2.8, nz * 1.81, BJ.draaiNaar(nx, nz));
        k.doos('vlak', K.donker, 0, 0.2, 0, 0.8, 0.8, 0.02);
        k.cil('vlak', K.donker, 0, 0.6, 0, 0.4, 0.4, 0.02, 12, { rx: Math.PI / 2 });
        k.pop();
      }
      k.doos('vlak', K.dougong, 0, 4.4, 0, 3.8, 0.12, 3.8);
      k.dak('pannen', K.grijs, 0, 4.52, 0, 5.0, 5.0, 2.0, { soort: 'xieshan', krul: 0.35, graten: true, chiwen: true, nokKleur: K.groen, gevelKleur: K.rood });
      k.pop();
      stad.add(k.mesh('Klokkentoren'));
      const lamp = new THREE.PointLight(0xffa050, 0, 20, 2);
      lamp.position.set(0, 3, -103);
      stad.add(lamp);
      wereld.lampen.push(lamp);
    }

    // ------------------------------------------------------ Oude Sterrenwacht
    {
      const b = new BJ.Bouwer();
      const x = BI.x1 - 3.2, z = BI.z1 - 7;
      b.doos('baksteen', K.steen, x, 0, z, 6, 3.4, 6, { tegel: 1.5 });
      BJ.relingRond(b, 6, 6, 3.4, 0, false);
      b.push(x, 3.4, z, 0);
      // bronzen instrumenten: armillairsferen, een hemelglobe en een kwadrant
      const brons = 0x4f6a5a;
      for (const [ix, iz] of [[-1.6, -1.6], [1.5, -1.4], [-1.4, 1.5]]) {
        b.doos('vlak', 0x5a5450, ix, 0, iz, 0.5, 0.4, 0.5);
        for (const [rx, ry] of [[0, 0], [Math.PI / 2, 0], [Math.PI / 2, Math.PI / 2], [0.4, 0.3]]) {
          b.voeg('goud', brons, new THREE.TorusGeometry(0.55, 0.03, 5, 22), BJ.matrixVan(ix, 1.0, iz, rx, ry, 0));
        }
      }
      b.bol('goud', brons, 1.4, 0.95, 1.4, 0.45, 0.45, 0.45, 12, 8);
      b.doos('vlak', 0x5a5450, 1.4, 0, 1.4, 0.4, 0.5, 0.4);
      b.voeg('goud', brons, new THREE.TorusGeometry(0.9, 0.035, 5, 16, Math.PI / 2), BJ.matrixVan(0.2, 0.2, 0.2, 0, Math.PI / 4, 0));
      b.pop();
      stad.add(b.mesh('Oude Sterrenwacht'));
      rondom(x - 2, z, 4.5, 4);
    }

    // -------------------------------------------- Miaoying-tempel en Witte Dagoba
    {
      const cx = -100, cz = -21;
      const b = new BJ.Bouwer();
      b.doos('plein', 0xd2ccbf, cx, 0, cz, 10, 0.03, 16, { tegel: 1.2 });
      BJ.muurRing(b, { x0: cx - 5, x1: cx + 5, z0: cz - 8, z1: cz + 8 }, { h: 0.7, d: 0.24, mat: 'pleister', kleur: K.rood, kap: K.grijs, poorten: { S: [cx] }, poortB: 1.4 });
      b.push(cx, 0, cz + 4, 0);
      BJ.hal(b, { w: 3.6, d: 1.6, h: 0.7, dak: { soort: 'xieshan', kleur: K.grijs, nok: K.groen }, terras: [[4.2, 2.2, 0.2]], n: 4 });
      b.pop();
      stad.add(b.mesh('Miaoying-tempel'));
      const d = new BJ.Bouwer();
      BJ.dagoba(d, cx, 0, cz - 2.5, 1.35);
      stad.add(d.mesh('Witte Dagoba van Miaoying'));
      rondom(cx, cz, 5.4, 8.4);
    }

    // ---------------------------------------------------- Zuidkerk (Nantang)
    {
      const cx = -76, cz = 100;
      const b = new BJ.Bouwer();
      b.push(cx, 0, cz, 0);
      b.doos('pleister', 0xd8d2c6, 0, 0, -1.6, 3.4, 2.0, 5.4, { tegel: 1.5 });
      b.dak('pannen', K.grijs, 0, 2.0, -1.6, 5.6, 3.8, 1.0, { soort: 'zadel', krul: 0, n: 2, ry: Math.PI / 2, gevelMat: 'pleister', gevelKleur: 0xd8d2c6 });
      // barokke voorgevel met zuilen en een fronton
      b.doos('pleister', 0xe6e0d4, 0, 0, 1.15, 4.0, 2.8, 0.3, { tegel: 1.5 });
      b.prisma('pleister', 0xe6e0d4, 0, 2.8, 1.15, 4.0, 0.8, 0.3);
      for (const x of [-1.6, -0.6, 0.6, 1.6]) b.cil('pleister', 0xf2eee6, x, 0, 1.35, 0.1, 0.1, 2.6, 8);
      b.doos('vlak', K.houtD, 0, 0, 1.31, 0.8, 1.2, 0.02);
      b.cil('vlak', K.houtD, 0, 1.2 - 0.4, 1.31, 0.4, 0.4, 0.02, 12, { rx: Math.PI / 2 });
      b.doos('vlak', 0x3a3a3a, 0, 3.6, 1.15, 0.05, 0.5, 0.05);
      b.doos('vlak', 0x3a3a3a, 0, 3.85, 1.15, 0.3, 0.05, 0.05);
      b.pop();
      stad.add(b.mesh('Zuidkerk (Nantang)'));
      rondom(cx, cz - 1, 2.6, 4);
    }

    // ------------------------------------------- tempels en prinsenpaleizen
    const plaats = function (serie, x, z, ry, naam, hx, hz) {
      if (!vrij(x, z, hx, hz)) return false;
      serie.add(x, 0, z, ry || 0, 1, 0xffffff, naam);
      rondom(x, z, hx + 0.3, hz + 0.3);
      return true;
    };
    plaats(S.tempelGeel, 98, -112, 0, 'Lamatempel (Yonghegong)', 5.5, 10);
    plaats(S.tempelGeel, 80, -112, 0, 'Confuciustempel', 5.5, 10);
    plaats(S.wangfu, -24, -110, 0, 'Prinsenpaleis', 6, 10);
    for (const [x, z] of [[95, 30], [-100, 40], [30, -110], [100, -50], [-104, 95], [88, 95], [-30, 96]]) plaats(S.wangfu, x, z, 0, 'Prinsenpaleis', 6, 10);
    for (const [x, z] of [[-60, 95], [30, 96], [90, 68], [-100, -62], [104, -78], [-104, -110], [45, -52], [-100, 66]]) plaats(S.tempel, x, z, 0, 'Tempel', 4.5, 7);
    for (const [x, z] of [[100, 8], [-104, -40], [-104, 14], [48, 20]]) plaats(S.tempelGroen, x, z, 0, 'Tempel', 5, 8);
    // pailous voor de grote tempels en op de kruispunten Dongsi en Xisi
    S.pailou.add(98, 0, -100.6, 0, 1.1, 0xffffff, 'Pailou');
    S.pailou.add(80, 0, -100.6, 0, 1.1, 0xffffff, 'Pailou');
    for (const cx of [P.XISI, P.DONGSI]) {
      for (const [dx, dz] of [[0, -3.4], [0, 3.4], [-3.4, 0], [3.4, 0]]) {
        S.pailouGroen.add(cx + dx, 0, -10 + dz, dx ? Math.PI / 2 : 0, 1, 0xffffff, cx < 0 ? 'Pailou van Xisi' : 'Pailou van Dongsi');
      }
      S.pailouGroen.add(cx, 0, 81 + 3.4, 0, 1, 0xffffff, cx < 0 ? 'Pailou van Xidan' : 'Pailou van Dongdan');
    }
    S.pailou.add(0, 0, 128, 0, 1.3, 0xffffff, 'Pailou van de Qianmen-straat');

    // ------------------------------------------- de hutongs met siheyuans
    const GEWAS = [0x6f9a46, 0x5f8a3e, 0x82a852, 0x9aa858];
    let huizen = 0;
    function huisOp(x, z, ry, hx, hz) {
      const kant = aanLaan(x, z, hx, hz);
      const binnenBU = z > BU.z0;
      if (kant && r() < 0.8) {
        S.winkel.add(x, 0, z, BJ.draaiNaar(kant[0], kant[1]), [1.08, 1, 1.15], new THREE.Color(0xffffff).multiplyScalar(0.92 + r() * 0.1));
        if (r() < 0.35) S.lantaarn.add(x + kant[0] * 1.6 + (r() - 0.5), 0, z + kant[1] * 1.6 + (r() - 0.5), BJ.draaiNaar(kant[0], kant[1]) + Math.PI / 2, 1);
        return;
      }
      const q = r();
      if (q < 0.035) {
        for (let k = 0; k < 14; k++) S.gewas.add(x + (r() - 0.5) * 2.4, 0, z + (r() - 0.5) * 2.4, 0, 0.8 + r() * 0.4, GEWAS[k % GEWAS.length]);
        S.huai.add(x + (r() - 0.5), 0, z + (r() - 0.5), r() * 6, 0.8 + r() * 0.3);
        return;
      }
      if (binnenBU && q < 0.12) {
        S.kraam.add(x, 0, z, ry, 1, [0xd8452c, 0x3d6f9a, 0xe0b040, 0xf2ede0][Math.floor(r() * 4)]);
        S.kraam.add(x + 1, 0, z + 0.4, ry, 1, [0xd8452c, 0x3d6f9a, 0xe0b040, 0xf2ede0][Math.floor(r() * 4)]);
        return;
      }
      S.siheyuan.add(x, 0, z, ry, [1.0, 0.95 + r() * 0.12, 1.0], new THREE.Color(0xffffff).multiplyScalar(0.9 + r() * 0.12));
      if (r() < 0.5) S.huai.add(x + (r() - 0.5) * 0.4, 0.03, z + (ry ? -0.05 : 0.05), r() * 6, 0.5 + r() * 0.25, new THREE.Color(0xffffff).multiplyScalar(0.85 + r() * 0.25));
      huizen++;
    }

    function vul(x0, z0, x1, z1, dicht) {
      const STAP = 3.2, BAND = 7.3;
      for (let zb = z0; zb + 6 <= z1; zb += BAND) {
        let kol = 0;
        for (let xc = x0 + STAP / 2; xc < x1 - STAP / 2; xc += STAP, kol++) {
          if (kol % 12 === 11) continue;                     // noord-zuid steegje
          const dz = dicht(xc, zb + 3);
          if (r() > dz) {
            // akker of tuin op een lege plek
            if (zb > BU.z0 && vrij(xc, zb + 3, 1.55, 2.95)) {
              S.veld.add(xc, 0, zb + 3, 0, [3.0, 0.05, 5.8], new THREE.Color(GEWAS[Math.floor(r() * GEWAS.length)]).multiplyScalar(0.8 + r() * 0.2), 'Akker');
              if (r() < 0.6) for (let k = 0; k < 10; k++) S.gewas.add(xc + (r() - 0.5) * 2.6, 0.05, zb + 0.4 + r() * 5.2, 0, 0.7 + r() * 0.4, GEWAS[k % GEWAS.length]);
            }
            continue;
          }
          // soms een siheyuan met twee hoven over de volle diepte
          if (r() < 0.14 && vrij(xc, zb + 3, 1.55, 2.95) && !aanLaan(xc, zb + 3, 1.5, 3)) {
            S.siheyuan2.add(xc, 0, zb + 3, 0, [1.0, 0.95 + r() * 0.12, 1.0], new THREE.Color(0xffffff).multiplyScalar(0.9 + r() * 0.12));
            S.huai.add(xc + (r() - 0.5) * 0.4, 0.03, zb + 3 + 1.6, r() * 6, 0.55 + r() * 0.2);
            huizen++;
            continue;
          }
          for (const k of [0, 1]) {
            const z = zb + 1.5 + k * 3;
            if (!vrij(xc, z, 1.55, 1.45)) continue;
            huisOp(xc, z, k === 0 ? Math.PI : 0, 1.5, 1.5);
          }
        }
      }
    }
    // Binnenstad: overal dicht bebouwd
    vul(BI.x0 + 3, BI.z0 + 3.2, BI.x1 - 3, BI.z1 - 3, () => 0.94);
    // Buitenstad: dicht bij de Qianmen-straat en in het noorden, akkers in het zuiden
    vul(BU.x0 + 2.6, BU.z0 + 17.5, BU.x1 - 2.6, BU.z1 - 2.6, function (x, z) {
      const dichtbij = Math.exp(-Math.abs(x) / 40);
      return BJ.clamp(0.95 - (z - 128) * 0.02 + dichtbij * 0.6, 0.12, 0.95);
    });
    BJ.HUIZEN = huizen;

    // lantaarns langs de Qianmen-straat
    for (let z = 128.5; z < BU.z1 - 6; z += 3) {
      for (const s of [-1, 1]) S.lantaarn.add(s * 2.25, 0, z, s > 0 ? Math.PI : 0, 1);
    }

    // ------------------------------------- bomen langs de lanen en grachten
    for (const l of P.LANEN) {
      const [x0, z0, x1, z1, br] = l;
      const L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = 3; t < L - 3; t += 6 + r() * 4) {
        const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L;
        for (const s of [-1, 1]) {
          const ox = x0 === x1 ? s * (br / 2 + 0.25) : 0, oz = z0 === z1 ? s * (br / 2 + 0.25) : 0;
          if (r() < 0.3 && !BJ.inRect(KS, x + ox, z + oz, 2) && (z + oz < BU.z0 - 1 || Math.abs(x) > 3)) S.huai.add(x + ox, 0, z + oz, r() * 6, 0.7 + r() * 0.3);
        }
      }
    }
    // wilgen langs de stadsgracht
    for (const [rect, af] of [[BI, 17.4], [BU, 14]]) {
      const per = 2 * (rect.x1 - rect.x0 + rect.z1 - rect.z0);
      for (let t = 0; t < per; t += 5 + r() * 5) {
        let x, z;
        const a = rect.x1 - rect.x0 + 2 * af, c = rect.z1 - rect.z0 + 2 * af;
        const u = t % (2 * (a + c));
        if (u < a) { x = rect.x0 - af + u; z = rect.z0 - af; }
        else if (u < a + c) { x = rect.x1 + af; z = rect.z0 - af + (u - a); }
        else if (u < 2 * a + c) { x = rect.x1 + af - (u - a - c); z = rect.z1 + af; }
        else { x = rect.x0 - af; z = rect.z1 + af - (u - 2 * a - c); }
        if (rect === BU && z < BU.z0 + 1) continue;
        if (rect === BI && z > BI.z1 && Math.abs(x) < BI.x1 - 6) continue;
        S.wilg.add(x, 0, z, r() * 6, 0.9 + r() * 0.3);
      }
    }

    // --------------------------------------- het land buiten de muren
    // voorsteden bij de poorten, boerderijen, bomen en grafheuvels
    for (const pt of BJ.POORTEN) {
      const ux = Math.sin(pt.ry), uz = Math.cos(pt.ry);        // naar buiten
      if (pt.z > BI.z1 && pt.z < BU.z0 + 1) continue;
      for (let k = 0; k < 28; k++) {
        const d = 22 + r() * 30, zij = (r() < 0.5 ? -1 : 1) * (3.2 + r() * 10);
        const x = pt.x + ux * d - uz * zij, z = pt.z + uz * d + ux * zij;
        if (BJ.inRect({ x0: BU.x0 - 16, x1: BU.x1 + 16, z0: BI.z0 - 18, z1: BU.z1 + 16 }, x, z, 0)) continue;
        if (BJ.inRect({ x0: BI.x0 - 18, x1: BI.x1 + 18, z0: BI.z0 - 18, z1: BI.z1 }, x, z, 0)) continue;
        S.siheyuan.add(x, 0, z, Math.round(r() * 2) * Math.PI / 2, [1, 0.9 + r() * 0.15, 1], new THREE.Color(0xffffff).multiplyScalar(0.88 + r() * 0.1), 'Boerderij');
      }
    }
    for (let k = 0; k < 900; k++) {
      const a = r() * Math.PI * 2, d = 175 + r() * 260;
      const x = Math.cos(a) * d * 1.1, z = Math.sin(a) * d + 15;
      if (BJ.inRect({ x0: BU.x0 - 16, x1: BU.x1 + 16, z0: BI.z0 - 18, z1: BU.z1 + 16 }, x, z, 0)) continue;
      const h = BJ.landHoogte(x, z);
      if (h > 6) continue;
      const q = r();
      (q < 0.5 ? S.huai : q < 0.75 ? S.wilg : S.cipres).add(x, h - 0.05, z, r() * 6, 0.9 + r() * 0.5);
    }

    // Altaar van de Aarde (Ditan) buiten de Andingmen
    {
      const cx = P.DONGSI + 2, cz = BI.z0 - 46;
      const b = new BJ.Bouwer();
      b.doos('plein', 0xcdc6b6, cx, 0, cz, 22, 0.03, 22, { tegel: 2.4 });
      BJ.muurRing(b, { x0: cx - 11, x1: cx + 11, z0: cz - 11, z1: cz + 11 }, { h: 1.0, d: 0.4, mat: 'pleister', kleur: K.rood, kap: K.geel, poorten: { N: [cx], S: [cx] }, poortB: 2 });
      b.doos('marmer', K.marmer, cx, 0, cz, 8, 0.3, 8, { tegel: 1 });
      b.doos('marmer', K.marmer, cx, 0.3, cz, 6, 0.3, 6, { tegel: 1 });
      b.doos('water', 0xffffff, cx, -0.2, cz, 9.4, 0.25, 9.4, { tegel: 1 });
      for (const s of [-1, 1]) BJ.trap(b, 'marmer', K.marmer, cx, 0, cz + s * 3, 1.2, 0.3, 0.4);
      stad.add(b.mesh('Altaar van de Aarde'));
      for (let k = 0; k < 70; k++) {
        const x = cx + (r() - 0.5) * 20, z = cz + (r() - 0.5) * 20;
        if (Math.abs(x - cx) < 6 && Math.abs(z - cz) < 6) continue;
        if (Math.abs(x - cx) < 1.4) continue;
        S.cipres.add(x, 0, z, r() * 6, 0.8 + r() * 0.4);
      }
    }
  };
})(window.BJ);
