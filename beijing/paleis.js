/* De Verboden Stad (Zijincheng): een rode muur met hoektorens en een
   slotgracht eromheen. Door de Meridiaanpoort in het zuiden over de Gouden
   Waterrivier naar de Poort van de Opperste Harmonie; dan het drievoudige
   marmeren terras met de drie grote hallen van het Buitenhof. Achter de
   Poort van de Hemelse Zuiverheid het Binnenhof met de keizerlijke
   vertrekken, de zes oostelijke en zes westelijke paleizen en de
   keizerlijke tuin. Ten noorden ligt de Jingshan, de heuvel met vijf
   paviljoens. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const K = BJ.KLEUR;
  const P = BJ.PLAN;
  const VS = P.VS;
  const MH = 1.5, MD = 1.2;          // hoogte en dikte van de paleismuur

  function hal(stad, naam, x, z, ry, o) {
    const b = new BJ.Bouwer();
    b.push(x, 0, z, ry || 0);
    const top = BJ.hal(b, o);
    b.pop();
    stad.add(b.mesh(naam));
    return top;
  }

  // Rood poortblok met drie doorgangen en een gebouw erop (lokaal, voorkant +z).
  function poortblok(b, w, d, h, gaten) {
    b.doos('marmer', K.marmer, 0, 0, 0, w + 0.1, 0.22, d + 0.1, { tegel: 1.2 });
    b.doos('pleister', K.rood, 0, 0.22, 0, w, h - 0.22, d, { tegel: 1.5 });
    for (const x of gaten) {
      for (const z of [-1, 1]) {
        b.doos('vlak', K.donker, x, 0.22, z * (d / 2 + 0.004), 0.9, h * 0.5, 0.02);
        b.cil('vlak', K.donker, x, 0.22 + h * 0.5 - 0.02, z * (d / 2 + 0.004), 0.45, 0.45, 0.02, 12, { rx: Math.PI / 2 });
      }
    }
    BJ.relingRond(b, w - 0.1, d - 0.1, h, 0, false);
  }

  // Hoektoren op de paleismuur: drie dakniveaus en kruisende schild-zadeldaken.
  function hoektoren(b) {
    b.doos('pleister', K.rood, 0, 0, 0, 2.2, 0.9, 2.2, { tegel: 1.5 });
    b.doos('raam', 0xffffff, 0, 0.1, 1.105, 1.2, 0.6, 0.01);
    b.doos('raam', 0xffffff, 1.105, 0.1, 0, 0.01, 0.6, 1.2);
    b.doos('raam', 0xffffff, 0, 0.1, -1.105, 1.2, 0.6, 0.01);
    b.doos('raam', 0xffffff, -1.105, 0.1, 0, 0.01, 0.6, 1.2);
    b.doos('fries', 0xffffff, 0, 0.75, 0, 2.24, 0.15, 2.24, { tegel: 0.6 });
    const y1 = b.dak('pannen', K.geel, 0, 0.9, 0, 3.4, 3.4, 1.5, { tot: 0.38, p: 1.25, krul: 0.25, n: 3 });
    b.doos('pleister', K.rood, 0, y1 - 0.05, 0, 1.5, 0.5, 1.5);
    for (const ry of [0, Math.PI / 2]) {
      b.dak('pannen', K.geel, 0, y1 + 0.4, 0, 3.0, 1.5, 0.75, { soort: 'xieshan', ry, krul: 0.16, graten: true, chiwen: true });
    }
    b.dak('pannen', K.geel, 0, y1 + 0.75, 0, 1.3, 1.3, 0.75, { krul: 0.1, knop: K.goud, graten: true });
  }

  // Een boog van water met marmeren oevers, door punten [x, z].
  function rivier(b, pts, br) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) + 0.08;
      const ry = Math.atan2(-dz, dx);
      const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
      b.doos('water', 0xffffff, xm, -0.4, zm, L, 0.45, br, { ry, tegel: 1 });
      const nx = -dz / L, nz = dx / L;
      for (const s of [-1, 1]) {
        b.doos('marmer', K.marmer, xm + s * nx * (br / 2 + 0.1), -0.2, zm + s * nz * (br / 2 + 0.1), L, 0.32, 0.2, { ry, tegel: 1 });
        BJ.reling(b, x0 + s * nx * (br / 2 + 0.1), z0 + s * nz * (br / 2 + 0.1), x1 + s * nx * (br / 2 + 0.1), z1 + s * nz * (br / 2 + 0.1), 0.12, { h: 0.18, stap: 0.4 });
      }
    }
  }

  BJ.bouwPaleis = function (stad, wereld) {
    const S = BJ.S;
    const r = BJ.rng(1420);

    // --------------------------------------------------------- de grond
    {
      const b = new BJ.Bouwer();
      b.doos('plein', 0xe6e0d4, 0, -0.1, 0, VS.x1 - VS.x0 - 0.4, 0.14, VS.z1 - VS.z0 - 0.4, { tegel: 2.4 });
      // de keizerlijke weg over de as
      b.doos('marmer', K.marmer, 0, 0.04, 27, 1.8, 0.03, 10, { tegel: 1 });
      b.doos('marmer', K.marmer, 0, 0.04, 17.5, 1.8, 0.03, 8.5, { tegel: 1 });
      b.doos('marmer', K.marmer, 0, 0.04, -14.5, 1.6, 0.03, 4, { tegel: 1 });
      stad.add(b.mesh('Verboden Stad'));
    }

    // ------------------------------------------- muur, gracht en hoektorens
    {
      const b = new BJ.Bouwer();
      BJ.muurRing(b, VS, {
        h: MH, d: MD, mat: 'pleister', kleur: K.rood, voet: K.marmerD, kantelen: true,
        vrij: { S: [[-9.2, 9.2]], N: [[-3.6, 3.6]], O: [[18, 22]], W: [[18, 22]] }
      });
      stad.add(b.mesh('Paleismuur'));
      // de gracht loopt niet voor de Meridiaanpoort langs: daar ligt het voorplein
      const g = new BJ.Bouwer();
      BJ.gracht(g, VS, 1.6, 4.5, { zonder: [1] });
      const gz = VS.z1 + 1.6, gx = VS.x1 + 1.6 + 4.5;
      for (const s of [-1, 1]) {
        const xa = s * 9.6, xb = s * gx, xm = (xa + xb) / 2, L = Math.abs(xb - xa);
        g.doos('water', 0xffffff, xm, P.WY - 0.5, gz + 2.25, L, 0.5, 4.5, { tegel: 1 });
        for (const z of [gz, gz + 4.5]) g.doos('baksteen', 0xd8d4cc, xm, -0.2, z, L + 0.3, 0.4, 0.3, { tegel: 1.5 });
        g.doos('baksteen', 0xd8d4cc, xa, -0.2, gz + 2.25, 0.3, 0.4, 4.8, { tegel: 1.5 });
      }
      stad.add(g.mesh('Slotgracht', { schaduw: false }));
      const h = new BJ.Bouwer();
      for (const [x, z] of [[VS.x0, VS.z0], [VS.x1, VS.z0], [VS.x0, VS.z1], [VS.x1, VS.z1]]) {
        h.push(x, MH, z, 0);
        hoektoren(h);
        h.pop();
      }
      stad.add(h.mesh('Hoektoren'));
      // bruggen over de gracht
      const br = new BJ.Bouwer();
      const gz0 = VS.z0 - 1.6 - 4.5, gz1 = VS.z1 + 1.6 + 4.5;
      BJ.brug(br, 0, gz0 - 0.3, VS.z0 - 1.3, 3.2, { boog: 0.3 });
      for (const sx of [-1, 1]) {
        br.push(sx * (VS.x1 + 3.85), 0, 20, Math.PI / 2);
        BJ.brug(br, 0, -3.1, 3.1, 2.4, { boog: 0.3 });
        br.pop();
      }
      stad.add(br.mesh('Brug'));
      // wilgen langs de buitenkant van de gracht
      for (let x = VS.x0 - 6; x <= VS.x1 + 6; x += 4.5) {
        if (Math.abs(x) < 4) continue;
        S.wilg.add(x + r() - 0.5, 0, gz0 - 0.8, r() * 6, 0.9 + r() * 0.3);
      }
      for (let z = VS.z0 - 4; z <= VS.z1 + 2; z += 4.5) {
        if (Math.abs(z - 20) < 3) continue;
        for (const sx of [-1, 1]) S.wilg.add(sx * (VS.x1 + 6.9), 0, z + r() - 0.5, r() * 6, 0.9 + r() * 0.3);
      }
      void gz1;
    }

    // ---------------------------------------------------- Meridiaanpoort
    {
      const b = new BJ.Bouwer();
      const h = 2.2;
      b.push(0, 0, 33.2, 0);
      poortblok(b, 18.4, 4.2, h, [0, -2.6, 2.6]);
      // vleugels naar het zuiden
      for (const s of [-1, 1]) {
        b.doos('marmer', K.marmer, s * 7.05, 0, 5.4, 4.0, 0.22, 7.0, { tegel: 1.2 });
        b.doos('pleister', K.rood, s * 7.05, 0.22, 5.4, 3.9, h - 0.22, 6.9, { tegel: 1.5 });
        BJ.reling(b, s * 5.15, 2.1, s * 5.15, 8.8, h);
        BJ.reling(b, s * 8.95, 2.1, s * 8.95, 8.8, h);
        BJ.reling(b, s * 5.15, 8.8, s * 8.95, 8.8, h);
      }
      b.push(0, h, -0.1, 0);
      BJ.hal(b, { w: 8.2, d: 2.6, h: 1.1, dubbel: true, h2: 0.5, dak: { soort: 'schild', kleur: K.geel }, reling: false, achterTrap: false, bays: 9 });
      b.pop();
      for (const s of [-1, 1]) {
        b.push(s * 7.05, h, 5.4, s * Math.PI / 2);
        BJ.hal(b, { w: 4.2, d: 1.5, h: 0.6, dak: { soort: 'xieshan', kleur: K.geel }, reling: false, achterTrap: false, n: 4 });
        b.pop();
        for (const z of [1.2, 8.4]) BJ.paviljoen(b, s * 7.05, h, z, 1.7, 0.6, K.geel, 2);
      }
      b.pop();
      stad.add(b.mesh('Meridiaanpoort'));
      const lamp = new THREE.PointLight(0xffa050, 0, 22, 2);
      lamp.position.set(0, 3, 39);
      stad.add(lamp);
      wereld.lampen.push(lamp);
    }

    // ---------------------------------------------- Gouden Waterrivier
    {
      const b = new BJ.Bouwer();
      const pts = [];
      for (let k = 0; k <= 20; k++) {
        const x = -14.6 + 29.2 * k / 20;
        pts.push([x, 27.0 + 2.2 * (1 - Math.pow(x / 17, 2))]);
      }
      rivier(b, pts, 1.3);
      // vijf marmeren bruggen
      for (const x of [-3.2, -1.6, 0, 1.6, 3.2]) {
        const z = 27.0 + 2.2 * (1 - Math.pow(x / 17, 2));
        BJ.brug(b, x, z - 1.3, z + 1.3, x === 0 ? 1.3 : 1.0, { boog: 0.28 });
      }
      stad.add(b.mesh('Gouden Waterrivier', { schaduw: false }));
    }

    // ---------------------------------------- Poort van de Opperste Harmonie
    hal(stad, 'Poort van de Opperste Harmonie', 0, 21.8, 0, {
      w: 5.4, d: 2.3, h: 1.0, terras: [[7.2, 3.8, 0.5]], dubbel: true, h2: 0.4,
      dak: { soort: 'xieshan', kleur: K.geel }, helling: true, bays: 9
    });
    {
      const b = new BJ.Bouwer();
      for (const s of [-1, 1]) {
        // bronzen leeuwen
        b.doos('marmer', K.marmer, s * 2.6, 0, 25.3, 0.5, 0.35, 0.7);
        b.bol('goud', 0x5a4a32, s * 2.6, 0.62, 25.3, 0.18, 0.26, 0.24, 7, 6);
        b.bol('goud', 0x5a4a32, s * 2.6, 0.92, 25.45, 0.14, 0.14, 0.14, 7, 6);
      }
      stad.add(b.mesh('Bronzen leeuw'));
    }
    for (const s of [-1, 1]) {
      hal(stad, 'Zijpoort', s * 8.5, 21.8, 0, { w: 3.0, d: 1.4, h: 0.7, terras: [[3.8, 2.2, 0.3]], dak: { soort: 'xieshan', kleur: K.geel }, n: 4 });
    }

    // --------------------------------------------------------- galerijen
    {
      const b = new BJ.Bouwer();
      const gal = function (x0, z0, x1, z1) {
        const L = Math.hypot(x1 - x0, z1 - z0);
        b.push((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0));
        BJ.hal(b, { w: L, d: 1.3, h: 0.6, dak: { soort: 'zadel', kleur: K.geel, gevel: K.rood }, terras: [[L + 0.2, 1.6, 0.2]], reling: false, achterTrap: false, graten: false, chiwen: false, n: 4, porch: 0.35 });
        b.pop();
      };
      // rond het hof voor de Hal van de Opperste Harmonie (de voorkant kijkt naar binnen)
      gal(-15.5, 19.5, -15.5, 11);
      gal(-15.5, 5, -15.5, -12);
      gal(15.5, 11, 15.5, 19.5);
      gal(15.5, -12, 15.5, 5);
      gal(-10.5, 22, -14, 22); gal(14, 22, 10.5, 22);
      // voor de Meridiaanpoort
      gal(-15.5, 31.2, -15.5, 24.5); gal(15.5, 24.5, 15.5, 31.2);
      stad.add(b.mesh('Galerij'));
    }
    for (const s of [-1, 1]) {
      hal(stad, 'Torenpaviljoen', s * 15.4, 8, -s * Math.PI / 2, {
        w: 4.4, d: 2.2, h: 0.9, terras: [[5.0, 2.8, 0.4]], dubbel: true, h2: 0.6,
        dak: { soort: 'xieshan', kleur: K.geel }, achterTrap: false
      });
    }

    // ---------------------------------------------- het drievoudige terras
    {
      const b = new BJ.Bouwer();
      const zc = 0.3;
      let y = 0;
      const tiers = [[15.2, 26.2], [14.2, 25.2], [13.2, 24.2]];
      for (const [w, d] of tiers) {
        const th = 0.32;
        b.doos('marmer', K.marmer, 0, y, zc, w, th, d, { tegel: 1.2 });
        b.doos('marmer', K.marmerD, 0, y + th - 0.04, zc, w + 0.06, 0.04, d + 0.06, { tegel: 1.2 });
        b.push(0, 0, zc, 0);
        BJ.relingRond(b, w - 0.06, d - 0.06, y + th, 3.0, true);
        BJ.trap(b, 'marmer', K.marmer, 0, y, d / 2, 2.8, th, 0.55, { kleur2: K.marmerD, helling: 1.0 });
        b.push(0, 0, 0, Math.PI);
        BJ.trap(b, 'marmer', K.marmer, 0, y, d / 2, 2.8, th, 0.55, { kleur2: K.marmerD });
        b.pop();
        b.pop();
        // spuwers: drakenkoppen onder elke balustradepaal
        for (let x = -w / 2; x <= w / 2 + 0.01; x += 1.4) {
          for (const z of [zc - d / 2 - 0.08, zc + d / 2 + 0.08]) b.doos('marmer', K.marmerD, x, y + th - 0.1, z, 0.08, 0.06, 0.16);
        }
        y += th;
      }
      // bronzen wierookvaten en de kranen en schildpadden voor de grote hal
      for (const s of [-1, 1]) {
        for (const z of [10.6, 11.6]) {
          b.cil('goud', 0x5c4a30, s * 3.6, y, z, 0.12, 0.16, 0.25, 8);
          b.kegel('goud', 0x5c4a30, s * 3.6, y + 0.25, z, 0.1, 0.16, 8);
        }
        b.bol('goud', 0x4e5a4a, s * 2.4, y + 0.12, 10.9, 0.18, 0.1, 0.24, 7, 5);
        b.cil('goud', 0x4e5a4a, s * 2.4, y + 0.12, 11.2, 0.02, 0.02, 0.35, 5);
        // zonnewijzer en graanmaat
        b.cil('marmer', K.marmer, s * 3.4, y, 9.0, 0.16, 0.18, 0.4, 10);
        b.cil('marmer', 0xd8d4cc, s * 3.4, y + 0.45, 9.0, 0.22, 0.22, 0.03, 16, { rx: -0.7 });
      }
      stad.add(b.mesh('Drievoudig terras'));
      BJ.TERRAS_Y = y;
    }
    const TY = BJ.TERRAS_Y;
    const op = function (naam, z, o) {
      const b = new BJ.Bouwer();
      b.push(0, TY, z, 0);
      const top = BJ.hal(b, o);
      b.pop();
      stad.add(b.mesh(naam));
      return top;
    };
    op('Hal van de Opperste Harmonie', 6.6, {
      w: 6.6, d: 3.2, h: 1.35, terras: [[7.6, 4.2, 0.22]], dubbel: true, h2: 0.55,
      dak: { soort: 'schild', kleur: K.geel }, bays: 11, porch: 0.45
    });
    op('Hal van de Centrale Harmonie', 0.4, {
      w: 2.4, d: 2.4, h: 0.95, terras: [[3.0, 3.0, 0.12]], porch: 0.3,
      dak: { soort: 'schild', kleur: K.geel, knop: K.goud }, bays: 5
    });
    op('Hal van de Bewaarde Harmonie', -5.2, {
      w: 5.4, d: 2.6, h: 1.1, terras: [[6.2, 3.4, 0.15]], dubbel: true, h2: 0.45,
      dak: { soort: 'xieshan', kleur: K.geel }, bays: 9
    });

    // ----------------------------------------------------------- Binnenhof
    hal(stad, 'Poort van de Hemelse Zuiverheid', 0, -14.6, 0, {
      w: 4.4, d: 1.8, h: 0.9, terras: [[5.2, 2.6, 0.45]], dak: { soort: 'xieshan', kleur: K.geel }, bays: 5
    });
    {
      const b = new BJ.Bouwer();
      BJ.muurRing(b, { x0: -9, x1: 9, z0: -28, z1: -14.6 }, { h: 1.0, d: 0.4, mat: 'pleister', kleur: K.rood, kap: K.geel, vrij: { S: [[-2.8, 2.8]], N: [[-1.2, 1.2]] } });
      // de muur die het Buitenhof van het Binnenhof scheidt
      for (const s of [-1, 1]) {
        b.push(s * 12.5, 0, -13.8, 0);
        b.doos('pleister', K.rood, 0, 0, 0, 7, 1.0, 0.4, { tegel: 1.5 });
        b.dak('pannen', K.geel, 0, 1.0, 0, 7, 0.64, 0.25, { soort: 'zadel', krul: 0, n: 2 });
        b.pop();
        b.push(s * 20.7, 0, -11.5, 0);
        b.doos('pleister', K.rood, 0, 0, 0, 9.6, 1.0, 0.4, { tegel: 1.5 });
        b.dak('pannen', K.geel, 0, 1.0, 0, 9.6, 0.64, 0.25, { soort: 'zadel', krul: 0, n: 2 });
        b.pop();
      }
      stad.add(b.mesh('Paleismuur'));
      // verhoogd pad en terras van het Binnenhof
      const t = new BJ.Bouwer();
      t.doos('marmer', K.marmer, 0, 0, -18.0, 1.4, 0.45, 4.0, { tegel: 1 });
      BJ.reling(t, -0.7, -16, -0.7, -20, 0.45);
      BJ.reling(t, 0.7, -16, 0.7, -20, 0.45);
      stad.add(t.mesh('Binnenhof'));
    }
    hal(stad, 'Paleis van de Hemelse Zuiverheid', 0, -20.4, 0, {
      w: 5.6, d: 2.5, h: 1.15, terras: [[6.8, 3.6, 0.45]], dubbel: true, h2: 0.45,
      dak: { soort: 'schild', kleur: K.geel }, bays: 9, achterTrap: false
    });
    hal(stad, 'Hal van de Vereniging', 0, -23.5, 0, {
      w: 1.6, d: 1.6, h: 0.75, terras: [[2.2, 2.0, 0.45]], porch: 0.2,
      dak: { soort: 'schild', kleur: K.geel, knop: K.goud }, bays: 3, reling: false
    });
    hal(stad, 'Paleis van de Aardse Rust', 0, -26.2, 0, {
      w: 5.2, d: 2.2, h: 1.0, terras: [[6.2, 2.6, 0.45]], dubbel: true, h2: 0.4,
      dak: { soort: 'schild', kleur: K.geel }, bays: 9, achterTrap: false
    });
    for (const s of [-1, 1]) {
      hal(stad, 'Zijhal', s * 7.6, -21.5, -s * Math.PI / 2, { w: 8, d: 1.4, h: 0.6, dak: { soort: 'xieshan', kleur: K.geel }, n: 4, graten: false, chiwen: false, terras: [[8.4, 1.8, 0.2]], reling: false, achterTrap: false });
    }

    // ------------------------------------------------------ keizerlijke tuin
    {
      const b = new BJ.Bouwer();
      b.doos('plein', 0xc9c4b6, 0, 0, -30.6, 17.6, 0.05, 4.2, { tegel: 1.2 });
      // rotstuinen van grillige stenen
      for (const [x, z, s] of [[-5.8, -31.6, 1], [5.6, -31.4, 0.9], [-2.6, -29.3, 0.6], [3.0, -29.2, 0.55]]) {
        b.bol('vlak', 0x9a968c, x, 0.2 * s, z, 0.7 * s, 0.55 * s, 0.5 * s, 7, 5);
        b.bol('vlak', 0x8c887e, x + 0.3 * s, 0.6 * s, z - 0.1, 0.4 * s, 0.5 * s, 0.35 * s, 6, 4);
      }
      stad.add(b.mesh('Keizerlijke tuin'));
      const p = new BJ.Bouwer();
      BJ.paviljoen(p, -4.0, 0.05, -30.4, 1.2, 0.55, K.groen, 2, 12);
      BJ.paviljoen(p, 4.0, 0.05, -30.4, 1.2, 0.55, K.groen, 2, 12);
      BJ.paviljoen(p, -7.0, 0.05, -29.6, 0.9, 0.5, K.geel, 1);
      BJ.paviljoen(p, 7.0, 0.05, -29.6, 0.9, 0.5, K.geel, 1);
      stad.add(p.mesh('Tuinpaviljoen'));
      hal(stad, 'Hal van de Keizerlijke Rust', 0, -30.9, 0, { w: 3.2, d: 1.5, h: 0.75, terras: [[3.8, 2.0, 0.3]], dak: { soort: 'schild', kleur: K.geel }, achterTrap: false });
      for (const [x, z] of [[-1.6, -29.0], [1.6, -29.0], [-6.3, -31.8], [6.3, -31.8], [-8.2, -31.0], [8.2, -31.0], [-2.4, -32.0], [2.4, -32.0]]) {
        (r() < 0.5 ? S.cipres : S.den).add(x, 0.05, z, r() * 6, 0.7 + r() * 0.3);
      }
    }

    // ------------------------------------------- Poort van de Goddelijke Kracht
    {
      const b = new BJ.Bouwer();
      b.push(0, 0, VS.z0, Math.PI);
      poortblok(b, 7.4, 2.0, MH + 0.3, [0, -2, 2]);
      b.push(0, MH + 0.3, 0, 0);
      BJ.hal(b, { w: 5.6, d: 1.6, h: 0.9, dubbel: true, h2: 0.4, dak: { soort: 'schild', kleur: K.geel }, reling: false, achterTrap: false, porch: 0.3 });
      b.pop();
      b.pop();
      stad.add(b.mesh('Poort van de Goddelijke Kracht'));
    }
    // Bloemenpoorten in oost en west
    for (const s of [-1, 1]) {
      const b = new BJ.Bouwer();
      b.push(s * VS.x1, 0, 20, s * Math.PI / 2);
      poortblok(b, 5.0, 2.0, MH + 0.3, [-1.2, 0, 1.2]);
      b.push(0, MH + 0.3, 0, 0);
      BJ.hal(b, { w: 3.8, d: 1.4, h: 0.8, dubbel: true, h2: 0.35, dak: { soort: 'schild', kleur: K.geel }, reling: false, achterTrap: false, porch: 0.25 });
      b.pop();
      b.pop();
      stad.add(b.mesh(s > 0 ? 'Oostelijke Bloemenpoort' : 'Westelijke Bloemenpoort'));
    }

    // ------------------------------------------ zijpaleizen en hoven
    for (const s of [-1, 1]) {
      for (const x of [13.2, 19.8]) {
        for (const z of [-17.3, -23.25, -29.2]) {
          S.paleishof.add(s * x, 0, z, 0, [1.0, 1.0, 0.95], 0xffffff, s > 0 ? 'Een van de zes oostelijke paleizen' : 'Een van de zes westelijke paleizen');
        }
      }
    }
    S.tempelGeel.add(20.8, 0, -1.6, 0, [0.8, 1, 0.9], 0xffffff, 'Hal van de Voorouderverering');
    S.tempelGeel.add(-20.8, 0, -1.6, 0, [0.8, 1, 0.9], 0xffffff, 'Paleis van de Barmhartige Rust');
    hal(stad, 'Hal van de Geestelijke Vorming', -11.8, -9.6, 0, { w: 4.0, d: 1.8, h: 0.8, terras: [[4.6, 2.4, 0.3]], dak: { soort: 'xieshan', kleur: K.geel }, n: 5 });
    for (const [s, naam] of [[1, 'Hal van de Literaire Glorie'], [-1, 'Hal van de Militaire Moed']]) {
      const b = new BJ.Bouwer();
      BJ.muurRing(b, { x0: s > 0 ? 17 : -24.8, x1: s > 0 ? 24.8 : -17, z0: 8.2, z1: 16.8 }, { h: 0.8, d: 0.3, mat: 'pleister', kleur: K.rood, kap: K.geel, poorten: { S: [s * 20.9] }, poortB: 1.6 });
      stad.add(b.mesh('Paleismuur'));
      hal(stad, naam, s * 20.9, 13.4, 0, { w: 4.6, d: 2.0, h: 0.9, terras: [[5.4, 2.8, 0.4]], dak: { soort: 'xieshan', kleur: K.geel }, n: 5, achterTrap: false });
      hal(stad, naam, s * 20.9, 10.0, 0, { w: 3.2, d: 1.3, h: 0.7, terras: [[3.6, 1.6, 0.2]], dak: { soort: 'xieshan', kleur: K.geel }, n: 4, graten: false, achterTrap: false });
      for (const z of [9.2, 15.9]) for (const dx of [-3.0, 3.0]) S.cipres.add(s * 20.9 + dx, 0, z, r() * 6, 0.6);
    }

    // ------------------------------------------------------------ Jingshan
    const JS = { cx: 0, cz: -53, w: 32, d: 16 };
    BJ.JINGSHAN = JS;
    const pieken = [[0, 6.6, 3.6], [-6.2, 5.0, 3.0], [6.2, 5.0, 3.0], [-11.8, 3.6, 2.6], [11.8, 3.6, 2.6]];
    BJ.jingshanHoogte = function (x, z) {
      const lx = x - JS.cx, lz = z - JS.cz;
      let rug = 0;
      for (const [px, ph, pw] of pieken) rug = Math.max(rug, ph * Math.exp(-((lx - px) ** 2) / (2 * pw * pw)));
      rug = Math.max(rug, 2.4 * Math.exp(-Math.pow(lx / 13, 4)));
      return rug * Math.exp(-(lz * lz) / (2 * 3.2 * 3.2)) - 0.04;
    };
    {
      const n = 64, m = 32;
      const geo = new THREE.PlaneGeometry(JS.w, JS.d, n, m);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      const kl = new Float32Array(pos.count * 3);
      const c = new THREE.Color(), laag = new THREE.Color(0x7d8f55), hoog = new THREE.Color(0x4f6e3c);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) + JS.cx, z = pos.getZ(i) + JS.cz;
        const h = BJ.jingshanHoogte(x, z);
        pos.setY(i, h);
        c.copy(laag).lerp(hoog, BJ.smoothstep(0.2, 3, h)).multiplyScalar(0.9 + BJ.hash(i, 3) * 0.15);
        kl[i * 3] = c.r; kl[i * 3 + 1] = c.g; kl[i * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(kl, 3));
      geo.computeVertexNormals();
      const m1 = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
      m1.position.set(JS.cx, 0, JS.cz);
      m1.receiveShadow = true;
      m1.castShadow = true;
      m1.userData.naam = 'Jingshan';
      stad.add(m1);
      BJ.pickbaar.push(m1);

      const b = new BJ.Bouwer();
      b.doos('plein', 0xcfc8b6, 0, -0.08, -53, 37, 0.1, 22, { tegel: 2.4 });
      BJ.muurRing(b, { x0: -18.5, x1: 18.5, z0: -64, z1: -42 }, { h: 0.9, d: 0.35, mat: 'pleister', kleur: K.rood, kap: K.geel, poorten: { S: [0], N: [0] }, poortB: 2.2 });
      stad.add(b.mesh('Jingshan'));
      const p = new BJ.Bouwer();
      BJ.paviljoen(p, 0, BJ.jingshanHoogte(0, -53) - 0.05, -53, 1.6, 0.7, K.geel, 3);
      for (const s of [-1, 1]) {
        BJ.paviljoen(p, s * 6.2, BJ.jingshanHoogte(s * 6.2, -53) - 0.05, -53, 1.1, 0.6, K.groen, 2, 8);
        BJ.paviljoen(p, s * 11.8, BJ.jingshanHoogte(s * 11.8, -53) - 0.05, -53, 0.9, 0.55, K.blauw, 2, 20);
      }
      stad.add(p.mesh('Paviljoen van de Eeuwige Lente'));
      hal(stad, 'Hal van de Keizerlijke Portretten', 0, -61.2, 0, { w: 4.6, d: 1.8, h: 0.8, terras: [[5.4, 2.4, 0.3]], dak: { soort: 'schild', kleur: K.geel }, n: 5 });
      // dennen en cipressen op de hellingen
      for (let k = 0; k < 520; k++) {
        const x = (r() - 0.5) * 34, z = -53 + (r() - 0.5) * 18;
        if (Math.abs(x) < 1.5 && z > -53) continue;
        const h = BJ.jingshanHoogte(x, z);
        if (h < 0.15) continue;
        let dichtbij = false;
        for (const [px] of pieken) if (Math.abs(x - px) < 1.2 && Math.abs(z + 53) < 1.2) dichtbij = true;
        if (dichtbij) continue;
        (r() < 0.6 ? S.den : S.cipres).add(x, h - 0.1, z, r() * 6, 0.65 + r() * 0.35);
      }
    }
  };
})(window.BJ);
