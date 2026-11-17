/* In de Buitenstad liggen de twee grote altaarparken. De Tempel van de
   Hemel: een muur met afgeronde noordhoeken (de hemel is rond, de aarde
   vierkant), daarin de ronde Hal van het Gebed voor Goede Oogsten met drie
   blauwe daken op drie marmeren ringen, de verhoogde Danbi-weg, het Keizerlijk
   Gewelf van de Hemel binnen de Echomuur en het open Ronde Heuvelaltaar,
   alles in een bos van cipressen. Daartegenover de Tempel van de Landbouw,
   waar de keizer elk voorjaar zelf de eerste voren ploegde. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const K = BJ.KLEUR;
  const BLAUW = 0x2f62b8;

  // Muur langs een lijst punten [x, z] (gesloten), met pannen in een kleur.
  function muurPad(b, pts, h, d, kap, kleur) {
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length];
      const L = Math.hypot(x1 - x0, z1 - z0);
      if (L < 0.01) continue;
      b.push((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0));
      b.doos('pleister', kleur || K.rood, 0, 0, 0, L + d * 0.6, h, d, { tegel: 1.5 });
      b.dak('pannen', kap, 0, h, 0, L + d * 0.6, d + 0.24, 0.24, { soort: 'zadel', krul: 0, n: 2, nokDik: 0.05, gevelKleur: kleur || K.rood });
      b.pop();
    }
  }

  // Rechthoek met afgeronde noordhoeken, met openingen [x0, x1] in de zuidkant.
  function hemelVorm(x0, x1, z0, z1, rr) {
    const pts = [];
    pts.push([x1, z1], [x1, z0 + rr]);
    for (let k = 1; k < 8; k++) { const a = k / 8 * Math.PI / 2; pts.push([x1 - rr + Math.cos(a) * rr, z0 + rr - Math.sin(a) * rr]); }
    pts.push([x1 - rr, z0], [x0 + rr, z0]);
    for (let k = 1; k < 8; k++) { const a = Math.PI / 2 + k / 8 * Math.PI / 2; pts.push([x0 + rr + Math.cos(a) * rr, z0 + rr - Math.sin(a) * rr]); }
    pts.push([x0, z0 + rr], [x0, z1]);
    return pts;
  }

  // Muur langs een pad met een poortopening bij elk punt in poorten (als [x, z]).
  function muurMetPoorten(b, pts, h, d, kap, poorten, pb) {
    const stukken = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length];
      let delen = [[a, c]];
      for (const p of poorten) {
        const nieuw = [];
        for (const [u, v] of delen) {
          const dx = v[0] - u[0], dz = v[1] - u[1], L = Math.hypot(dx, dz);
          const t = ((p[0] - u[0]) * dx + (p[1] - u[1]) * dz) / (L * L);
          const afst = Math.abs((p[0] - u[0]) * dz - (p[1] - u[1]) * dx) / L;
          if (afst < 0.5 && t > 0 && t < 1) {
            const t0 = t - pb / 2 / L, t1 = t + pb / 2 / L;
            nieuw.push([u, [u[0] + dx * t0, u[1] + dz * t0]], [[u[0] + dx * t1, u[1] + dz * t1], v]);
          } else nieuw.push([u, v]);
        }
        delen = nieuw;
      }
      stukken.push.apply(stukken, delen);
    }
    for (const [u, v] of stukken) {
      const L = Math.hypot(v[0] - u[0], v[1] - u[1]);
      if (L < 0.05) continue;
      b.push((u[0] + v[0]) / 2, 0, (u[1] + v[1]) / 2, Math.atan2(-(v[1] - u[1]), v[0] - u[0]));
      b.doos('pleister', K.rood, 0, 0, 0, L + d * 0.5, h, d, { tegel: 1.5 });
      b.dak('pannen', kap, 0, h, 0, L + d * 0.5, d + 0.24, 0.24, { soort: 'zadel', krul: 0, n: 2, nokDik: 0.05, gevelKleur: K.rood });
      b.pop();
    }
  }

  // Ronde marmeren treden met balustrades; geeft de hoogte van de top terug.
  function rondTerras(b, x, z, ringen, trappen) {
    let y = 0;
    for (const [rr, h] of ringen) {
      b.cil('marmer', K.marmer, x, y, z, rr, rr, h, 40);
      b.cil('marmer', K.marmerD, x, y + h - 0.04, z, rr + 0.04, rr + 0.04, 0.04, 40);
      const n = Math.max(16, Math.round(rr * 7));
      for (let k = 0; k < n; k++) {
        const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
        const am = (a0 + a1) / 2;
        // openingen voor de trappen in de vier windrichtingen
        if (trappen) {
          const kw = Math.PI / 2, m = ((am % kw) + kw) % kw;
          if (Math.min(m, kw - m) < 0.6 / rr) continue;
        }
        BJ.reling(b, x + Math.cos(a0) * (rr - 0.06), z + Math.sin(a0) * (rr - 0.06), x + Math.cos(a1) * (rr - 0.06), z + Math.sin(a1) * (rr - 0.06), y + h, { stap: 0.4 });
      }
      if (trappen) {
        for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          b.push(x + nx * (rr - 0.02), 0, z + nz * (rr - 0.02), BJ.draaiNaar(nx, nz));
          BJ.trap(b, 'marmer', K.marmer, 0, y, 0, 0.9, h, h * 1.8, { kleur2: K.marmerD });
          b.pop();
        }
      }
      y += h;
    }
    return y;
  }

  // Een ronde muur uit losse stukken (de Echomuur, de ringen rond het altaar).
  function rondeMuur(b, x, z, rr, h, d, kap, n, gaten) {
    for (let k = 0; k < n; k++) {
      const a = (k + 0.5) / n * Math.PI * 2;
      if (gaten && gaten.some((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < Math.PI / n * 1.2)) continue;
      const L = 2 * Math.PI * rr / n + 0.04;
      b.push(x + Math.cos(a) * rr, 0, z + Math.sin(a) * rr, -a + Math.PI / 2);
      b.doos('baksteen', 0xe8e4dc, 0, 0, 0, L, h, d, { tegel: 1.5 });
      b.doos('pannen', kap, 0, h, 0, L, 0.08, d + 0.12);
      b.pop();
    }
  }

  BJ.bouwTempels = function (stad) {
    const S = BJ.S;
    const r = BJ.rng(1420);

    // ======================================================= Tempel van de Hemel
    const TH = { x0: 22, x1: 76, z0: 128.5, z1: 177, cx: 48 };
    const QZ = 140, HZ = 159.5, YZ = 169.6, ZG = 158;    // hal, gewelf, altaar, paleis van onthouding
    BJ.TH = TH;
    BJ.reserveer(TH.x0 - 1, TH.z0 - 1, TH.x1 + 1, TH.z1 + 1);
    {
      const b = new BJ.Bouwer();
      b.doos('aarde', 0xc9c2a2, TH.cx, 0.001, (TH.z0 + TH.z1) / 2, TH.x1 - TH.x0, 0.01, TH.z1 - TH.z0, { tegel: 6 });
      muurMetPoorten(b, hemelVorm(TH.x0, TH.x1, TH.z0, TH.z1, 12), 1.2, 0.45, K.groen, [[TH.x0, ZG], [TH.cx, TH.z1]], 2.6);
      muurMetPoorten(b, hemelVorm(TH.x0 + 14, TH.x1 - 12, TH.z0 + 2.5, TH.z1 - 0.8, 8), 1.0, 0.4, K.groen, [[TH.x0 + 14, ZG], [TH.cx, TH.z0 + 2.5], [TH.x1 - 12, ZG]], 2.4);
      // de Danbi-weg: een verhoogde stenen weg van het altaar naar de hal
      b.doos('baksteen', 0xe0dcd2, TH.cx, 0, 151.6, 3.6, 0.45, 9.2, { tegel: 1.5 });
      b.doos('marmer', K.marmer, TH.cx, 0.45, 151.6, 1.2, 0.02, 9.2, { tegel: 1 });
      for (const s of [-1, 1]) BJ.reling(b, TH.cx + s * 1.75, 147.1, TH.cx + s * 1.75, 156.1, 0.45, { h: 0.12 });
      stad.add(b.mesh('Muur van de Tempel van de Hemel'));
    }

    // ---------------------------- Hal van het Gebed voor Goede Oogsten
    {
      const cz = QZ;
      const b = new BJ.Bouwer();
      b.doos('plein', 0xd8d2c4, TH.cx, 0, cz, 14, 0.04, 14, { tegel: 2.4 });
      muurMetPoorten(b, [[TH.cx + 7, cz + 7], [TH.cx + 7, cz - 7], [TH.cx - 7, cz - 7], [TH.cx - 7, cz + 7]], 1.0, 0.35, BLAUW, [[TH.cx, cz + 7]], 3);
      const y = rondTerras(b, TH.cx, cz, [[5.0, 0.34], [4.3, 0.34], [3.6, 0.34]], true);
      // de hal: zuilen, een rode cilinder met roosterdeuren en drie blauwe daken
      b.push(TH.cx, y, cz, 0);
      b.cil('plein', 0xd8d2c4, 0, 0, 0, 2.9, 2.9, 0.06, 32);
      for (let k = 0; k < 24; k++) {
        const a = k / 24 * Math.PI * 2;
        b.cil('vlak', K.zuil, Math.cos(a) * 2.55, 0.06, Math.sin(a) * 2.55, 0.07, 0.07, 1.2, 8);
      }
      b.cil('pleister', K.rood, 0, 0.06, 0, 2.2, 2.2, 1.2, 32);
      for (let k = 0; k < 12; k++) {
        const a = (k + 0.5) / 12 * Math.PI * 2;
        b.doos('raam', 0xffffff, Math.cos(a) * 2.21, 0.12, Math.sin(a) * 2.21, 0.72, 0.9, 0.03, { ry: -a + Math.PI / 2 });
      }
      b.cil('fries', 0xffffff, 0, 1.08, 0, 2.62, 2.62, 0.18, 32);
      const y1 = b.rondDak('pannen', BLAUW, 0, 1.26, 0, 3.3, 2.2, { tot: 0.42, p: 1.2, seg: 32, krul: 0.05 });
      b.cil('pleister', K.rood, 0, y1 - 0.05, 0, 1.95, 1.95, 0.6, 32);
      b.cil('fries', 0xffffff, 0, y1 + 0.4, 0, 1.98, 1.98, 0.15, 32);
      const y2 = b.rondDak('pannen', BLAUW, 0, y1 + 0.55, 0, 2.75, 2.0, { tot: 0.42, p: 1.2, seg: 32, krul: 0.05 });
      b.cil('pleister', K.rood, 0, y2 - 0.05, 0, 1.55, 1.55, 0.55, 32);
      b.cil('fries', 0xffffff, 0, y2 + 0.36, 0, 1.58, 1.58, 0.14, 32);
      b.rondDak('pannen', BLAUW, 0, y2 + 0.5, 0, 2.2, 1.9, { seg: 32, knop: K.goud, krul: 0.05 });
      b.pop();
      stad.add(b.mesh('Hal van het Gebed voor Goede Oogsten'));
      const g = new BJ.Bouwer();
      for (const s of [-1, 1]) {
        g.push(TH.cx + s * 6.2, 0, cz + 0.6, -s * Math.PI / 2);
        BJ.hal(g, { w: 5.6, d: 1.2, h: 0.6, dak: { soort: 'xieshan', kleur: BLAUW }, terras: [[6.0, 1.5, 0.3]], n: 4, achterTrap: false, graten: false });
        g.pop();
      }
      g.push(TH.cx, 0, cz + 7, 0);
      BJ.hal(g, { w: 4.6, d: 1.6, h: 0.8, dak: { soort: 'schild', kleur: BLAUW }, terras: [[5.4, 2.4, 0.35]], n: 5 });
      g.pop();
      g.push(TH.cx, 0, cz - 6.1, 0);
      BJ.hal(g, { w: 5.6, d: 1.3, h: 0.75, dak: { soort: 'schild', kleur: BLAUW }, terras: [[6.2, 1.6, 0.3]], n: 5, achterTrap: false });
      g.pop();
      stad.add(g.mesh('Hal van het Gebed voor Goede Oogsten'));
    }

    // ------------------------------- Keizerlijk Gewelf en de Echomuur
    {
      const cz = HZ;
      const b = new BJ.Bouwer();
      b.doos('plein', 0xd8d2c4, TH.cx, 0, cz, 7, 0.04, 7, { tegel: 2.4 });
      rondeMuur(b, TH.cx, cz, 3.5, 0.9, 0.24, BLAUW, 44, [Math.PI / 2]);
      const y = rondTerras(b, TH.cx, cz, [[1.9, 0.3]], false);
      BJ.trap(b, 'marmer', K.marmer, TH.cx, 0, cz + 1.85, 0.7, 0.3, 0.5);
      b.push(TH.cx, y, cz, 0);
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2;
        b.cil('vlak', K.zuil, Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35, 0.05, 0.05, 0.85, 6);
      }
      b.cil('pleister', K.rood, 0, 0, 0, 1.15, 1.15, 0.85, 24);
      b.doos('raam', 0xffffff, 0, 0.05, 1.16, 0.6, 0.65, 0.03);
      b.cil('fries', 0xffffff, 0, 0.72, 0, 1.42, 1.42, 0.14, 24);
      b.rondDak('pannen', BLAUW, 0, 0.86, 0, 1.95, 1.4, { seg: 24, knop: K.goud, krul: 0.04 });
      b.pop();
      for (const s of [-1, 1]) {
        b.push(TH.cx + s * 2.0, 0, cz - 0.6, -s * Math.PI / 2);
        BJ.hal(b, { w: 1.8, d: 0.8, h: 0.45, dak: { soort: 'xieshan', kleur: BLAUW }, terras: [[2.0, 1.0, 0.15]], n: 3, achterTrap: false, graten: false, chiwen: false });
        b.pop();
      }
      stad.add(b.mesh('Keizerlijk Gewelf van de Hemel'));
    }

    // ------------------------------------------- Ronde Heuvelaltaar
    {
      const cz = YZ;
      const b = new BJ.Bouwer();
      // binnen een ronde en een vierkante lage muur, met witte poorten
      const Q = 6.2;
      rondeMuur(b, TH.cx, cz, 4.8, 0.55, 0.2, BLAUW, 48, [0, Math.PI / 2, Math.PI, -Math.PI / 2]);
      muurMetPoorten(b, [[TH.cx + Q, cz + Q], [TH.cx + Q, cz - Q], [TH.cx - Q, cz - Q], [TH.cx - Q, cz + Q]], 0.6, 0.22, BLAUW,
        [[TH.cx, cz + Q], [TH.cx, cz - Q], [TH.cx + Q, cz], [TH.cx - Q, cz]], 1.8);
      for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        for (const rr of [4.8, Q]) {
          b.push(TH.cx + nx * rr, 0, cz + nz * rr, BJ.draaiNaar(nx, nz));
          for (const s of [-1, 1]) b.doos('marmer', K.marmer, s * 0.7, 0, 0, 0.16, 1.1, 0.2);
          b.doos('marmer', K.marmer, 0, 1.0, 0, 1.7, 0.1, 0.24);
          b.doos('vlak', K.zuil, 0, 0.95, 0.13, 1.0, 0.05, 0.02);
          b.pop();
        }
      }
      b.doos('plein', 0xcfc8b8, TH.cx, 0, cz, 2 * Q, 0.03, 2 * Q, { tegel: 2.4 });
      rondTerras(b, TH.cx, cz, [[3.7, 0.3], [3.0, 0.3], [2.3, 0.3]], true);
      // de hemelsteen in het midden
      b.cil('marmer', 0xf8f6f0, TH.cx, 0.9, cz, 0.3, 0.3, 0.02, 16);
      stad.add(b.mesh('Ronde Heuvelaltaar'));
    }

    // ------------------------------------------- Paleis van Onthouding
    S.tempelGroen.add(TH.x0 + 7, 0, ZG, Math.PI / 2, [0.75, 1, 0.72], 0xffffff, 'Paleis van Onthouding');

    // het cipressenbos
    for (let k = 0; k < 1200; k++) {
      const x = TH.x0 + 1 + r() * (TH.x1 - TH.x0 - 2), z = TH.z0 + 1 + r() * (TH.z1 - TH.z0 - 2);
      if (Math.abs(x - TH.cx) < 7.6 && Math.abs(z - QZ) < 8.6) continue;
      if (Math.abs(x - TH.cx) < 2.6) continue;
      if (Math.hypot(x - TH.cx, z - HZ) < 4.2) continue;
      if (Math.abs(x - TH.cx) < 7.2 && Math.abs(z - YZ) < 7.2) continue;
      if (x < TH.x0 + 13 && Math.abs(z - ZG) < 6.5) continue;
      if (Math.abs(z - ZG) < 1.6) continue;
      if (Math.abs(x - (TH.x0 + 14)) < 0.6 || Math.abs(x - (TH.x1 - 12)) < 0.6) continue;
      // binnen de afgeronde hoeken blijven
      const rr = 12;
      if (z < TH.z0 + rr && (x < TH.x0 + rr || x > TH.x1 - rr)) {
        const hx = x < TH.x0 + rr ? TH.x0 + rr : TH.x1 - rr;
        if (Math.hypot(x - hx, z - (TH.z0 + rr)) > rr - 1) continue;
      }
      if (r() < 0.12) continue;
      S.cipres.add(x, 0, z, r() * 6, 0.75 + r() * 0.45);
    }

    // ================================================ Tempel van de Landbouw
    const TL = { x0: -74, x1: -26, z0: 129, z1: 176, cx: -50 };
    const O = 10;      // alles ligt O verder naar het zuiden dan de basismaten hieronder
    BJ.TL = TL;
    BJ.reserveer(TL.x0 - 1, TL.z0 - 1, TL.x1 + 1, TL.z1 + 1);
    {
      const b = new BJ.Bouwer();
      b.doos('aarde', 0xc9c2a2, TL.cx, 0.001, (TL.z0 + TL.z1) / 2, TL.x1 - TL.x0, 0.01, TL.z1 - TL.z0, { tegel: 6 });
      muurMetPoorten(b, hemelVorm(TL.x0, TL.x1, TL.z0, TL.z1, 10), 1.1, 0.42, K.groen, [[TL.x1, 140 + O]], 2.6);
      // het hof van de Taisui-hal
      muurMetPoorten(b, [[TL.cx + 7, 136 + O], [TL.cx + 7, 124 + O], [TL.cx - 7, 124 + O], [TL.cx - 7, 136 + O]], 0.8, 0.3, K.grijs, [[TL.cx, 136 + O]], 2);
      b.doos('plein', 0xd8d2c4, TL.cx, 0, 130 + O, 14, 0.04, 12, { tegel: 2.4 });
      // ploegterras en de akker van de keizer
      b.doos('marmer', K.marmer, TL.cx, 0, 144 + O, 4, 0.45, 4, { tegel: 1 });
      b.push(TL.cx, 0, 144 + O, 0);
      BJ.relingRond(b, 3.9, 3.9, 0.45, 1.0, true);
      b.pop();
      BJ.trap(b, 'marmer', K.marmer, TL.cx, 0, 146 + O, 0.9, 0.45, 0.6);
      b.doos('vlak', 0x6f8a46, TL.cx, 0, 150.5 + O, 7, 0.04, 6);
      for (let k = 0; k < 14; k++) b.doos('vlak', 0x5a4632, TL.cx - 3.25 + k * 0.5, 0.04, 150.5 + O, 0.12, 0.03, 5.8);
      // altaar van de Eerste Boer
      b.doos('marmer', K.marmer, TL.cx - 11, 0, 150 + O, 3.4, 0.35, 3.4, { tegel: 1 });
      b.push(TL.cx - 11, 0, 150 + O, 0);
      BJ.relingRond(b, 3.3, 3.3, 0.35, 0.9, true);
      b.pop();
      stad.add(b.mesh('Tempel van de Landbouw'));
      const h = new BJ.Bouwer();
      h.push(TL.cx, 0, 127.5 + O, 0);
      BJ.hal(h, { w: 6, d: 2.0, h: 0.85, dak: { soort: 'xieshan', kleur: 0x4a4e52 }, terras: [[6.8, 2.8, 0.35]], n: 5 });
      h.pop();
      for (const s of [-1, 1]) {
        h.push(TL.cx + s * 5.2, 0, 130.5 + O, -s * Math.PI / 2);
        BJ.hal(h, { w: 6, d: 1.3, h: 0.6, dak: { soort: 'xieshan', kleur: 0x4a4e52 }, n: 4, terras: [[6.2, 1.6, 0.2]], achterTrap: false, graten: false });
        h.pop();
      }
      h.push(TL.cx, 0, 140.5 + O, 0);
      BJ.hal(h, { w: 4.4, d: 2.0, h: 0.75, dubbel: true, h2: 0.4, dak: { soort: 'xieshan', kleur: K.geel }, terras: [[5.0, 2.6, 0.35]], n: 5 });
      h.pop();
      stad.add(h.mesh('Hal van het Jaargetijde'));
      for (let k = 0; k < 420; k++) {
        const x = TL.x0 + 1 + r() * (TL.x1 - TL.x0 - 2), z = TL.z0 + 1 + r() * (TL.z1 - TL.z0 - 2);
        if (Math.abs(x - TL.cx) < 8.5 && z > 122 + O && z < 155 + O) continue;
        if (Math.abs(x - (TL.cx - 11)) < 2.6 && Math.abs(z - 150 - O) < 2.6) continue;
        if (Math.abs(z - 140 - O) < 1.6 && x > TL.cx) continue;
        const rr = 10;
        if (z < TL.z0 + rr && (x < TL.x0 + rr || x > TL.x1 - rr)) {
          const hx = x < TL.x0 + rr ? TL.x0 + rr : TL.x1 - rr;
          if (Math.hypot(x - hx, z - (TL.z0 + rr)) > rr - 1) continue;
        }
        if (r() < 0.25) continue;
        (r() < 0.6 ? S.huai : S.cipres).add(x, 0, z, r() * 6, 0.75 + r() * 0.4);
      }
    }
  };
})(window.BJ);
