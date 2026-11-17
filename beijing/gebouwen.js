/* Bouwhulpjes en prefabs. Hulpjes voor trappen, marmeren terrassen met
   balustrades, de standaardhal (terras, zuilengang, roosterdeuren,
   beschilderde balken, dak), muren met kantelen, grachten, stadspoorten,
   erebogen (pailou) en dagoba's. Daarna de prefabs die honderden keren
   terugkomen: siheyuans, winkels, tempels, prinsenpaleizen, bomen, mensen,
   kamelen, karren, boten en duiven. Elk prefab wordt in lokale coördinaten
   gebouwd (voorkant naar +z, onderkant op y = 0). */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const K = BJ.KLEUR = {
    geel: 0xf0b43c, geelD: 0xc9902a, groen: 0x4c9a6a, blauw: 0x3561b0, grijs: 0x8f9193, grijsD: 0x737578,
    rood: 0xb8473a, roodD: 0x8a2e26, zuil: 0xa8322a, marmer: 0xffffff, marmerD: 0xe2ded4,
    goud: 0xe2b448, hout: 0x6e4a2c, houtD: 0x4a3220, dougong: 0x3d6f66, donker: 0x1d1a18,
    steen: 0xffffff, blad: 0x54803c, bladD: 0x3f6a34, cipres: 0x34563a
  };

  // ------------------------------------------------------------ bouwhulpjes

  // Trap die vanaf z0 (bovenrand, op y0 + hoog) naar +z afdaalt.
  BJ.trap = function (b, mat, kleur, x, y0, z0, breed, hoog, run, o) {
    o = o || {};
    const n = Math.max(3, Math.round(hoog / 0.12)), sh = hoog / n, sd = run / n;
    for (let k = 0; k < n; k++) {
      const len = (n - k) * sd;
      b.doos(mat, k % 2 && o.kleur2 ? o.kleur2 : kleur, x, y0, z0 + len / 2, breed, (k + 1) * sh, len, { tegel: o.tegel });
    }
    // de keizerlijke helling: een gebeeldhouwde plaat midden in de trap
    if (o.helling) {
      const hoek = Math.atan2(hoog, run), lang = Math.hypot(hoog, run);
      b.doos('marmer', K.marmerD, x, y0 + hoog / 2 + 0.02, z0 + run / 2, o.helling, 0.06, lang, { rx: hoek, midden: true });
    }
  };

  // Balustrade van punt (x0, z0) naar (x1, z1) op hoogte y.
  BJ.reling = function (b, x0, z0, x1, z1, y, o) {
    o = o || {};
    const h = o.h || 0.16, stap = o.stap || 0.32;
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
    if (L < 0.05) return;
    const ry = Math.atan2(-dz, dx);
    const mat = o.mat || 'marmer', kleur = o.kleur == null ? K.marmer : o.kleur;
    b.doos(mat, kleur, (x0 + x1) / 2, y + h - 0.035, (z0 + z1) / 2, L, 0.035, 0.045, { ry });
    b.doos(mat, kleur, (x0 + x1) / 2, y, (z0 + z1) / 2, L, 0.035, 0.05, { ry });
    const n = Math.max(1, Math.round(L / stap));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      b.doos(mat, kleur, x0 + dx * t, y, z0 + dz * t, 0.06, h + 0.03, 0.06, { ry });
    }
  };

  // Rondom een rechthoek w × d, met een opening van breedte gat voor (en achter).
  BJ.relingRond = function (b, w, d, y, gat, achter) {
    const a = w / 2, c = d / 2;
    BJ.reling(b, -a, -c, -a, c, y);
    BJ.reling(b, a, -c, a, c, y);
    if (gat) {
      BJ.reling(b, -a, c, -gat / 2, c, y); BJ.reling(b, gat / 2, c, a, c, y);
    } else BJ.reling(b, -a, c, a, c, y);
    if (gat && achter) {
      BJ.reling(b, -a, -c, -gat / 2, -c, y); BJ.reling(b, gat / 2, -c, a, -c, y);
    } else BJ.reling(b, -a, -c, a, -c, y);
  };

  /* De standaardhal. o: w, d, h (zuilen), terras [[w, d, h], …], trapB,
     dak {soort, kleur, H}, over (overstek), dubbel, h2 (bovenbouw), porch,
     muur (kleur), achterTrap, helling, reling. Geeft de hoogte van de nok terug. */
  BJ.hal = function (b, o) {
    let y = 0;
    const trapB = o.trapB || Math.min(o.w * 0.3, 1.4);
    if (o.terras) {
      for (const [tw, td, th] of o.terras) {
        b.doos('marmer', K.marmer, 0, y, 0, tw, th, td, { tegel: 1.2 });
        b.doos('marmer', K.marmerD, 0, y + th - 0.04, 0, tw + 0.06, 0.04, td + 0.06, { tegel: 1.2 });
        if (o.reling !== false) BJ.relingRond(b, tw - 0.06, td - 0.06, y + th, trapB + 0.1, true);
        const run = th * 1.8;
        BJ.trap(b, 'marmer', K.marmer, 0, y, td / 2, trapB, th, run, { kleur2: K.marmerD, helling: o.helling ? trapB * 0.34 : 0 });
        if (o.achterTrap !== false) {
          b.push(0, 0, 0, Math.PI);
          BJ.trap(b, 'marmer', K.marmer, 0, y, td / 2, trapB * 0.7, th, run, { kleur2: K.marmerD });
          b.pop();
        }
        y += th;
      }
    }
    const w = o.w, d = o.d, h = o.h;
    const porch = o.porch == null ? Math.min(0.5, 0.18 * d) : o.porch;
    const muur = o.muur || K.rood;
    const dak = o.dak || {};
    const dakKleur = dak.kleur || K.geel;
    const over = o.over || Math.max(0.25, 0.16 * d);

    // vloer, muren, zuilen, deuren
    b.doos('plein', 0xd8d2c6, 0, y, 0, w + 0.1, 0.06, d + 0.1, { tegel: 1 });
    y += 0.06;
    b.doos('pleister', muur, 0, y, -porch / 2, w - 0.1, h, d - porch, { tegel: 1.5 });
    const nb = o.bays || Math.max(3, (Math.round(w / 0.75) | 1));
    const bay = w / nb, rz = Math.max(0.035, Math.min(0.08, h * 0.06));
    for (let i = 0; i <= nb; i++) {
      b.cil('vlak', K.zuil, -w / 2 + 0.05 + i * (bay - 0.1 / nb), y, d / 2 - rz - 0.02, rz, rz, h, 8);
    }
    for (let i = 0; i < nb; i++) {
      b.doos('raam', 0xffffff, -w / 2 + (i + 0.5) * bay, y + h * 0.04, d / 2 - porch + 0.012, bay * 0.8, h * 0.74, 0.02);
    }
    // balken en klossen
    const band = Math.max(0.08, h * 0.16);
    b.doos('fries', 0xffffff, 0, y + h - band, 0, w + 0.04, band, d + 0.04, { tegel: band * 4 });
    const dg = band * 0.7;
    b.talud('vlak', K.dougong, 0, y + h, 0, w + 0.04, d + 0.04, w + over * 0.9, d + over * 0.9, dg);
    let yE = y + h + dg;

    const krul = dak.krul == null ? 0.07 : dak.krul;
    let W = w + 2 * over, D = d + 2 * over;
    if (o.dubbel) {
      const tot = 0.36;
      const H1 = 0.45 * D;
      const yR = b.dak('pannen', dakKleur, 0, yE, 0, W, D, H1, { soort: 'schild', tot, p: 1.25, krul: krul * D, n: 3, graten: true, m: 8 });
      const wi = W > D ? W - tot * D : W * (1 - tot), di = W > D ? D * (1 - tot) : D - tot * W;
      const w2 = wi - 0.12, d2 = di - 0.12, h2 = o.h2 || h * 0.42;
      b.doos('pleister', muur, 0, yR - 0.05, 0, w2, h2 + 0.05, d2, { tegel: 1.5 });
      const band2 = band * 0.85;
      b.doos('fries', 0xffffff, 0, yR + h2 - band2, 0, w2 + 0.03, band2, d2 + 0.03, { tegel: band2 * 4 });
      b.talud('vlak', K.dougong, 0, yR + h2, 0, w2 + 0.03, d2 + 0.03, w2 + over * 0.9, d2 + over * 0.9, dg);
      yE = yR + h2 + dg;
      W = w2 + 2 * over; D = d2 + 2 * over;
    }
    const H = dak.H || (dak.soort === 'zadel' ? 0.36 : 0.44) * Math.min(W, D);
    return b.dak('pannen', dakKleur, 0, yE, 0, W, D, H, {
      soort: dak.soort || 'xieshan', krul: krul * Math.min(W, D), graten: o.graten !== false, chiwen: o.chiwen !== false,
      gevelKleur: dak.gevel || K.rood, knop: dak.knop, nokKleur: dak.nok, n: o.n || 6
    });
  };

  // Vierkant paviljoen met een tentdak (eventueel twee of drie daken boven elkaar).
  BJ.paviljoen = function (b, x, y, z, w, h, kleur, lagen, rond) {
    b.push(x, y, z, 0);
    b.doos('marmer', K.marmer, 0, 0, 0, w + 0.3, 0.12, w + 0.3, { tegel: 1 });
    const r = Math.max(0.03, w * 0.045);
    const yy = 0.12;
    for (const [px, pz] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
      b.cil('vlak', K.zuil, px * (w / 2 - r), yy, pz * (w / 2 - r), r, r, h, 6);
    }
    b.doos('fries', 0xffffff, 0, yy + h - 0.1, 0, w, 0.1, w, { tegel: 0.4 });
    let yE = yy + h;
    lagen = lagen || 1;
    for (let k = 0; k < lagen; k++) {
      const ww = w * (1 - k * 0.22);
      const D = ww + w * 0.5;
      if (k < lagen - 1) {
        const yR = rond
          ? b.rondDak('pannen', kleur, 0, yE, 0, D * 0.62, D * 0.42, { tot: 0.4, p: 1.25, seg: rond, krul: 0.06 })
          : b.dak('pannen', kleur, 0, yE, 0, D, D, D * 0.45, { tot: 0.4, p: 1.25, krul: 0.07 * D, n: 3 });
        const w2 = ww * 0.78;
        b.doos('pleister', K.rood, 0, yR - 0.05, 0, w2, h * 0.32, w2);
        b.doos('fries', 0xffffff, 0, yR + h * 0.32 - 0.08, 0, w2 + 0.02, 0.08, w2 + 0.02, { tegel: 0.32 });
        yE = yR + h * 0.32;
      } else if (rond) {
        b.rondDak('pannen', kleur, 0, yE, 0, D * 0.62, D * 0.55, { seg: rond, knop: K.goud, krul: 0.06 });
      } else {
        b.dak('pannen', kleur, 0, yE, 0, D, D, D * 0.52, { krul: 0.08 * D, knop: K.goud, graten: true });
      }
    }
    b.pop();
  };

  /* Muur rond een rechthoek r, met de hartlijn op de rand. o: h, d, mat,
     kleur, kap (kleur van de pannen erop, of null), kantelen, bastion
     (afstand tussen bastions), poorten {N: [x…], S: [x…], W: [z…], O: [z…]},
     poortB (breedte van de opening), binnenRand. */
  BJ.muurRing = function (b, r, o) {
    const zijden = [
      { k: 'N', a: [r.x1, r.z0], b: [r.x0, r.z0], t: (v) => r.x1 - v },
      { k: 'W', a: [r.x0, r.z0], b: [r.x0, r.z1], t: (v) => v - r.z0 },
      { k: 'S', a: [r.x0, r.z1], b: [r.x1, r.z1], t: (v) => v - r.x0 },
      { k: 'O', a: [r.x1, r.z1], b: [r.x1, r.z0], t: (v) => r.z1 - v }
    ];
    const pB = o.poortB || 2;
    for (const z of zijden) {
      const dx = z.b[0] - z.a[0], dz = z.b[1] - z.a[1], L = Math.hypot(dx, dz);
      b.push(z.a[0], 0, z.a[1], Math.atan2(-dz, dx));
      const gaten = ((o.poorten && o.poorten[z.k]) || []).map(z.t).sort((p, q) => p - q);
      if (o.vrij && o.vrij[z.k]) for (const [v0, v1] of o.vrij[z.k]) { const t0 = z.t(v0), t1 = z.t(v1); gaten.push([Math.min(t0, t1), Math.max(t0, t1)]); }
      const stukken = [];
      let a = -o.d / 2;
      const grenzen = gaten.map((g) => (Array.isArray(g) ? g : [g - pB / 2, g + pB / 2])).sort((p, q) => p[0] - q[0]);
      for (const [g0, g1] of grenzen) { if (g0 > a) stukken.push([a, g0]); a = Math.max(a, g1); }
      if (L + o.d / 2 > a) stukken.push([a, L + o.d / 2]);
      for (const [s0, s1] of stukken) {
        const len = s1 - s0, xm = (s0 + s1) / 2;
        b.doos(o.mat, o.kleur, xm, 0, 0, len, o.h, o.d, { tegel: o.tegel || 1.5 });
        if (o.voet) b.doos(o.mat, o.voet, xm, 0, 0, len + 0.02, 0.18, o.d + 0.04, { tegel: 1.5 });
        if (o.kap != null) {
          b.dak('pannen', o.kap, xm, o.h, 0, len, o.d + 0.24, Math.min(0.32, o.d * 0.35), { soort: 'zadel', krul: 0, n: 2, nokDik: 0.05, gevelKleur: o.kleur, tegel: 0.8 });
        }
        if (o.kantelen) {
          const kz = o.d / 2 - 0.1;
          b.doos(o.mat, o.kleur, xm, o.h, kz, len, 0.18, 0.2, { tegel: 1.5 });
          for (let x = s0 + 0.35; x < s1 - 0.2; x += 0.6) b.doos(o.mat, o.kleur, x, o.h + 0.18, kz, 0.34, 0.2, 0.2, { tegel: 1.5 });
          b.doos(o.mat, o.kleur, xm, o.h, -o.d / 2 + 0.08, len, 0.14, 0.16, { tegel: 1.5 });
          b.doos('aarde', 0xb5a68a, xm, o.h - 0.02, 0, len, 0.03, o.d - 0.3, { tegel: 4 });
        }
        if (o.bastion) {
          for (let x = s0 + o.bastion / 2; x < s1 - 2; x += o.bastion) {
            b.doos(o.mat, o.kleur, x, 0, o.d / 2 + 0.7, 1.8, o.h, 1.4, { tegel: 1.5 });
            for (const bx of [-0.6, 0, 0.6]) b.doos(o.mat, o.kleur, x + bx, o.h, o.d / 2 + 1.32, 0.34, 0.38, 0.16, { tegel: 1.5 });
          }
        }
      }
      b.pop();
    }
  };

  // Gracht rond rechthoek r: van afstand af tot af + br buiten de rand.
  BJ.gracht = function (b, r, af, br, o) {
    o = o || {};
    const y = BJ.PLAN.WY, diep = 0.5;
    const x0 = r.x0 - af - br, x1 = r.x1 + af + br, z0 = r.z0 - af - br, z1 = r.z1 + af + br;
    const stukken = [
      [x0, z0, x1, z0 + br], [x0, z1 - br, x1, z1],
      [x0, z0 + br, x0 + br, z1 - br], [x1 - br, z0 + br, x1, z1 - br]
    ];
    const zonder = o.zonder || [];
    for (let i = 0; i < 4; i++) {
      if (zonder.indexOf(i) >= 0) continue;
      const [a0, c0, a1, c1] = stukken[i];
      b.doos('water', 0xffffff, (a0 + a1) / 2, y - diep, (c0 + c1) / 2, a1 - a0, diep, c1 - c0, { tegel: 1 });
    }
    // kades langs beide oevers
    const k = 0.3, kh = 0.2;
    for (const [rx0, rz0, rx1, rz1] of [[x0, z0, x1, z1], [x0 + br, z0 + br, x1 - br, z1 - br]]) {
      for (const [a0, c0, a1, c1, i] of [[rx0, rz0, rx1, rz0, 0], [rx0, rz1, rx1, rz1, 1], [rx0, rz0, rx0, rz1, 2], [rx1, rz0, rx1, rz1, 3]]) {
        if (zonder.indexOf(i) >= 0) continue;
        b.doos('baksteen', 0xd8d4cc, (a0 + a1) / 2, -0.2, (c0 + c1) / 2, Math.abs(a1 - a0) + k, kh + 0.2, Math.abs(c1 - c0) + k, { tegel: 1.5 });
      }
    }
  };

  // Stenen boogbrug over een gracht, langs z, van z0 tot z1.
  BJ.brug = function (b, x, z0, z1, breed, o) {
    o = o || {};
    const L = Math.abs(z1 - z0), zm = (z0 + z1) / 2, hb = o.boog || 0.35;
    const mat = o.mat || 'marmer', kleur = o.kleur == null ? K.marmer : o.kleur;
    // drie stukken: twee hellingen en een vlak midden
    const hoek = Math.atan2(hb, L * 0.35);
    for (const s of [-1, 1]) {
      b.doos(mat, kleur, x, hb / 2 + 0.05, zm + s * L * 0.3, breed, 0.16, Math.hypot(hb, L * 0.35) + 0.05, { rx: s * hoek, midden: true, tegel: 1 });
    }
    b.doos(mat, kleur, x, hb - 0.05 + 0.05, zm, breed, 0.16, L * 0.32, { midden: true, tegel: 1 });
    b.doos(mat, kleur, x, -0.4, zm, breed * 0.9, 0.5, L * 0.5, { tegel: 1 });
    if (o.reling !== false) {
      for (const sx of [-1, 1]) {
        const xr = x + sx * (breed / 2 - 0.04);
        BJ.reling(b, xr, zm - L / 2, xr, zm - L * 0.15, 0.2, { mat, kleur });
        BJ.reling(b, xr, zm - L * 0.16, xr, zm + L * 0.16, hb + 0.1, { mat, kleur });
        BJ.reling(b, xr, zm + L * 0.15, xr, zm + L / 2, 0.2, { mat, kleur });
      }
    }
  };

  /* Stadspoort in lokale coördinaten: de muur loopt langs x, buiten is +z.
     De poortdoorgang, een poorttoren (chenglou) op de muur en eventueel een
     voorburcht (wengcheng) met een pijltoren (jianlou). */
  BJ.stadspoort = function (b, o) {
    const h = o.h, d = o.d, gw = o.gw || 6, ow = o.ow || 1.4;
    const mat = 'baksteen', kl = K.steen;
    // pijlers en latei rond de doorgang
    for (const s of [-1, 1]) b.doos(mat, kl, s * (gw + ow) / 4, 0, 0, (gw - ow) / 2, h, d + 0.4, { tegel: 1.5 });
    b.doos(mat, kl, 0, h * 0.62, 0, ow + 0.02, h * 0.38, d + 0.4, { tegel: 1.5 });
    b.doos('vlak', K.donker, 0, h * 0.6, 0, ow, 0.04, d + 0.3);
    for (const s of [-1, 1]) b.doos('vlak', K.roodD, s * ow * 0.42, 0, d / 2 + 0.22, ow * 0.18, h * 0.6, 0.04);
    // kantelen op de poort
    for (let x = -gw / 2 + 0.3; x < gw / 2; x += 0.6) b.doos(mat, kl, x, h, d / 2 + 0.1, 0.34, 0.38, 0.2, { tegel: 1.5 });
    // poorttoren
    b.push(0, h, -0.1, 0);
    BJ.hal(b, {
      w: gw * 0.82, d: d * 0.62, h: o.th || 1.0, dubbel: true, h2: (o.th || 1.0) * 0.6, porch: 0.3,
      dak: { soort: 'xieshan', kleur: o.dakKleur || K.grijs, nok: K.groen, gevel: K.rood },
      reling: false, achterTrap: false
    });
    b.pop();
    if (!o.voorburcht) return;
    // voorburcht: muur in een U naar buiten met een pijltoren in de voorkant
    const vd = o.vd || 8, vw = o.vw || gw + 6;
    for (const s of [-1, 1]) {
      b.doos(mat, kl, s * (vw / 2), 0, d / 2 + vd / 2, d * 0.8, h * 0.92, vd, { tegel: 1.5 });
    }
    const fz = d / 2 + vd;
    for (const s of [-1, 1]) b.doos(mat, kl, s * (vw / 4 + gw * 0.2), 0, fz, vw / 2 - gw * 0.4 + d * 0.4, h * 0.92, d * 0.8, { tegel: 1.5 });
    b.push(0, 0, fz, 0);
    BJ.pijltoren(b, gw * 0.85, h, d * 0.9, ow);
    b.pop();
  };

  // Pijltoren: een bakstenen blok met rijen schietgaten en een grijs dak.
  BJ.pijltoren = function (b, w, h, d, ow) {
    const mat = 'baksteen', kl = K.steen;
    if (ow) {
      for (const s of [-1, 1]) b.doos(mat, kl, s * (w + ow) / 4, 0, 0, (w - ow) / 2, h, d, { tegel: 1.5 });
      b.doos(mat, kl, 0, h * 0.6, 0, ow + 0.02, h * 0.4, d, { tegel: 1.5 });
      b.doos('vlak', K.donker, 0, h * 0.58, 0, ow, 0.04, d - 0.1);
    } else b.doos(mat, kl, 0, 0, 0, w, h, d, { tegel: 1.5 });
    const th = h * 0.9;
    b.doos(mat, kl, 0, h, 0, w * 0.96, th, d * 0.8, { tegel: 1.5 });
    for (let rij = 0; rij < 3; rij++) {
      const n = Math.max(3, Math.round(w / 0.55));
      for (let i = 0; i < n; i++) {
        const x = -w * 0.48 + (i + 0.5) * w * 0.96 / n;
        b.doos('vlak', K.donker, x, h + 0.15 + rij * th * 0.3, d * 0.4 + 0.005, 0.14, 0.14, 0.02);
      }
    }
    b.doos('vlak', K.dougong, 0, h + th, 0, w + 0.06, 0.08, d * 0.8 + 0.06);
    b.dak('pannen', K.grijs, 0, h + th + 0.08, 0, w + 0.7, d * 0.8 + 0.7, (d * 0.8 + 0.7) * 0.45, { soort: 'xieshan', krul: 0.06 * d, graten: true, chiwen: true, nokKleur: K.groen, gevelKleur: K.rood });
  };

  // Erepoort (pailou): vier rode palen, drie doorgangen, drie daakjes.
  function pailou(kleur) {
    const b = new BJ.Bouwer();
    const W = 3.4, h = 1.6;
    const xs = [-1.6, -0.55, 0.55, 1.6];
    for (const x of xs) {
      b.doos('marmer', K.marmer, x, 0, 0, 0.2, 0.25, 0.3);
      b.cil('vlak', K.zuil, x, 0, 0, 0.055, 0.06, h, 8);
    }
    b.doos('fries', 0xffffff, 0, h - 0.26, 0, W + 0.1, 0.16, 0.12, { tegel: 0.64 });
    b.doos('vlak', K.dougong, 0, h - 0.1, 0, W + 0.1, 0.1, 0.2);
    b.doos('vlak', 0x1f3f6a, 0, h - 0.56, 0.065, 0.6, 0.22, 0.02);
    b.doos('vlak', K.goud, 0, h - 0.5, 0.072, 0.4, 0.1, 0.02);
    for (const [x, w, y] of [[0, 1.2, h + 0.12], [-1.07, 1.1, h], [1.07, 1.1, h]]) {
      if (y > h) b.doos('vlak', K.dougong, x, h, 0, w, 0.12, 0.24);
      b.dak('pannen', kleur, x, y, 0, w + 0.3, 0.55, 0.22, { soort: 'schild', krul: 0.05, n: 3, m: 6, chiwen: true });
    }
    return b.geometrie();
  }

  /* Dagoba (Tibetaanse stoepa): een vierkante sokkel, het witte klokvormige
     lichaam met een nis, de spits met dertien ringen en een gouden kroon. */
  BJ.dagoba = function (b, x, y, z, s) {
    b.push(x, y, z, 0, s);
    b.doos('marmer', K.marmer, 0, 0, 0, 2.4, 0.3, 2.4, { tegel: 1 });
    b.doos('pleister', 0xf6f4ee, 0, 0.3, 0, 2.0, 0.35, 2.0);
    b.doos('pleister', 0xf6f4ee, 0, 0.65, 0, 1.75, 0.12, 1.75);
    const pts = [[0.95, 0], [1.0, 0.12], [1.02, 0.45], [0.96, 0.8], [0.78, 1.05], [0.5, 1.2], [0.3, 1.24], [0.001, 1.25]]
      .map(([r, yy]) => new THREE.Vector2(r, yy));
    b.voeg('pleister', 0xfbfaf6, new THREE.LatheGeometry(pts, 24), BJ.matrixVan(0, 0.77, 0));
    // de nis (yanmen) met een rood teken
    b.doos('vlak', 0xb8473a, 0, 1.05, 0.95, 0.42, 0.5, 0.12);
    b.doos('vlak', 0xe2b448, 0, 1.15, 1.0, 0.24, 0.3, 0.06);
    b.doos('pleister', 0xf6f4ee, 0, 1.98, 0, 0.6, 0.18, 0.6);
    b.cil('pleister', 0xf6f4ee, 0, 2.16, 0, 0.18, 0.34, 1.1, 16);
    for (let k = 0; k < 13; k++) b.cil('vlak', 0xe8e4da, 0, 2.2 + k * 0.08, 0, 0.35 - k * 0.012, 0.36 - k * 0.012, 0.025, 16);
    b.cil('goud', K.goud, 0, 3.26, 0, 0.42, 0.36, 0.06, 18);
    b.kegel('goud', K.goud, 0, 3.32, 0, 0.32, 0.14, 18);
    b.bol('goud', K.goud, 0, 3.55, 0, 0.11, 0.13, 0.11, 10, 8);
    b.kegel('goud', K.goud, 0, 3.62, 0, 0.05, 0.3, 8);
    b.pop();
  };

  // --------------------------------------------------------------- woningen

  /* Siheyuan: vier huizen rond een binnenplaats. Het hoofdhuis in het
     noorden kijkt naar het zuiden; de poort zit in de zuidoosthoek. Buiten
     grijze baksteen, binnen rode zuilen en roosterramen. hoven = 1 of 2. */
  function siheyuan(hoven) {
    const b = new BJ.Bouwer();
    const W = 3.0, D = hoven === 2 ? 6.0 : 3.0;
    const z0 = -D / 2;
    const dakG = K.grijs;
    const roofO = { soort: 'zadel', krul: 0, n: 3, gevelMat: 'baksteen', gevelKleur: 0xd8d6d2, nokDik: 0.05, tegel: 0.9 };
    b.doos('plein', 0xd6d2ca, 0, 0, 0, W - 0.1, 0.03, D - 0.1, { tegel: 1.2 });
    // buitenmuren
    const mh = 0.42;
    for (const [x, z, w, d] of [[0, z0 + 0.05, W, 0.1], [0, D / 2 - 0.05, W, 0.1], [-W / 2 + 0.05, 0, 0.1, D], [W / 2 - 0.05, 0, 0.1, D]]) {
      b.doos('baksteen', 0xffffff, x, 0, z, w, mh, d, { tegel: 1.2 });
      b.doos('pannen', dakG, x, mh, z, w + 0.04, 0.05, d + 0.04);
    }
    function huis(cx, cz, w, d, h, rij, raamZ) {
      // rij: nok langs x (true) of langs z
      b.doos('baksteen', 0xffffff, cx, 0, cz, w, h, d, { tegel: 1.2 });
      const ov = 0.14;
      if (rij) b.dak('pannen', dakG, cx, h, cz, w + 0.08, d + 2 * ov, d * 0.42, roofO);
      else b.dak('pannen', dakG, cx, h, cz, d + 0.08, w + 2 * ov, w * 0.42, Object.assign({ ry: Math.PI / 2 }, roofO));
      // gevel naar de binnenplaats: rood houtwerk met roosterramen
      if (raamZ != null) {
        if (rij) {
          b.doos('vlak', K.zuil, cx, 0, cz + raamZ * (d / 2 + 0.006), w * 0.84, h * 0.86, 0.012);
          b.doos('raam', 0xffffff, cx, h * 0.12, cz + raamZ * (d / 2 + 0.014), w * 0.7, h * 0.6, 0.012);
        } else {
          b.doos('vlak', K.zuil, cx + raamZ * (w / 2 + 0.006), 0, cz, 0.012, h * 0.86, d * 0.84);
          b.doos('raam', 0xffffff, cx + raamZ * (w / 2 + 0.014), h * 0.12, cz, 0.012, h * 0.6, d * 0.7);
        }
      }
    }
    // achterste hof: hoofdhuis met twee oorkamers en zijvleugels
    const hz = z0 + 0.5;
    huis(0, hz, 2.0, 0.78, 0.5, true, 1);
    for (const s of [-1, 1]) b.doos('baksteen', 0xffffff, s * 1.22, 0, hz - 0.06, 0.44, 0.38, 0.62, { tegel: 1.2 });
    for (const s of [-1, 1]) b.dak('pannen', dakG, s * 1.22, 0.38, hz - 0.06, 0.5, 0.8, 0.22, roofO);
    const zij = hoven === 2 ? z0 + 1.65 : 0.05;
    for (const s of [-1, 1]) huis(s * 1.06, zij, 0.62, 1.05, 0.42, false, -s);
    // boom op de binnenplaats is een aparte serie; hier een paar potten
    b.cil('vlak', 0x7a5236, -0.45, 0.03, zij + 0.2, 0.08, 0.07, 0.14, 7);
    b.cil('vlak', 0x2f5a7a, 0.5, 0.03, zij - 0.3, 0.1, 0.08, 0.12, 8);
    if (hoven === 2) {
      // hangende-bloemenpoort (chuihuamen) tussen de hoven
      const pz = 0.0;
      b.doos('baksteen', 0xffffff, 0, 0, pz, W - 0.2, 0.36, 0.08, { tegel: 1.2 });
      b.doos('vlak', K.zuil, 0, 0, pz, 0.6, 0.48, 0.14);
      b.doos('fries', 0xffffff, 0, 0.4, pz, 0.66, 0.08, 0.2, { tegel: 0.32 });
      b.dak('pannen', dakG, 0, 0.48, pz, 0.85, 0.5, 0.2, roofO);
      for (const s of [-1, 1]) huis(s * 1.06, 1.45, 0.62, 1.0, 0.4, false, -s);
    }
    // zuidelijk huis met het gezicht naar binnen, en de poort in de zuidoosthoek
    huis(-0.3, D / 2 - 0.36, 2.1, 0.58, 0.4, true, -1);
    b.doos('baksteen', 0xffffff, 1.1, 0, D / 2 - 0.3, 0.6, 0.48, 0.6, { tegel: 1.2 });
    b.doos('vlak', K.roodD, 1.1, 0, D / 2 + 0.003, 0.3, 0.36, 0.02);
    b.doos('vlak', K.zuil, 1.1, 0.36, D / 2 + 0.006, 0.42, 0.06, 0.02);
    b.dak('pannen', dakG, 1.1, 0.48, D / 2 - 0.3, 0.7, 0.8, 0.26, roofO);
    // stoeptreden en twee stenen trommels voor de poort
    b.doos('baksteen', 0xc8c4bc, 1.1, 0, D / 2 + 0.08, 0.5, 0.05, 0.16);
    for (const s of [-1, 1]) b.cil('marmer', 0xd8d4cc, 1.1 + s * 0.2, 0, D / 2 + 0.1, 0.05, 0.05, 0.12, 6, { rz: Math.PI / 2 });
    return b.geometrie();
  }

  // Winkel aan een laan: twee verdiepingen, open pui, balkon, uithangbord, lantaarns.
  function winkel() {
    const b = new BJ.Bouwer();
    const W = 2.6, D = 2.0;
    b.doos('baksteen', 0xffffff, 0, 0, -0.2, W, 1.05, D - 0.4, { tegel: 1.2 });
    // pui
    for (const x of [-1.25, -0.42, 0.42, 1.25]) b.cil('vlak', K.zuil, x, 0, D / 2 - 0.1, 0.04, 0.04, 0.55, 6);
    b.doos('raam', 0xffffff, 0, 0.02, D / 2 - 0.39, W - 0.3, 0.46, 0.02);
    b.doos('fries', 0xffffff, 0, 0.5, 0.1, W + 0.04, 0.1, D - 0.2, { tegel: 0.4 });
    b.doos('vlak', K.houtD, 0, 0.6, 0.85, W, 0.04, 0.3);
    // bovenverdieping met balustrade
    b.doos('raam', 0xffffff, 0, 0.66, 0.61, W - 0.4, 0.34, 0.02);
    BJ.reling(b, -W / 2 + 0.05, 0.95, W / 2 - 0.05, 0.95, 0.64, { mat: 'vlak', kleur: K.zuil, h: 0.12, stap: 0.18 });
    b.doos('vlak', K.dougong, 0, 1.05, -0.05, W + 0.1, 0.06, D - 0.2);
    b.dak('pannen', K.grijs, 0, 1.11, -0.05, W + 0.2, D + 0.2, 0.5, { soort: 'zadel', krul: 0.05, n: 3, m: 4, gevelMat: 'baksteen', gevelKleur: 0xd8d6d2 });
    // uithangbord en lantaarns
    b.doos('vlak', K.houtD, 0.95, 0.55, 1.05, 0.03, 0.85, 0.03);
    b.doos('vlak', 0x1f2f4a, 0.95, 0.75, 1.07, 0.16, 0.55, 0.03);
    b.doos('vlak', K.goud, 0.95, 0.85, 1.09, 0.08, 0.36, 0.01);
    for (const x of [-0.7, 0.2]) {
      b.bol('vuur', 0xff4a2a, x, 0.56, 0.98, 0.08, 0.1, 0.08, 8, 6);
      b.doos('vlak', K.goud, x, 0.45, 0.98, 0.05, 0.02, 0.05);
    }
    return b.geometrie();
  }

  /* Ommuurd complex: tempel, prinsenpaleis of paleishof. Een poortgebouw, een
     of meer hallen achter elkaar, eventueel een klok- en trommeltoren en
     cipressen in de hoven. Voorkant (poort) naar +z. */
  function complex(o) {
    const b = new BJ.Bouwer();
    const W = o.W, D = o.D;
    b.doos('plein', 0xd2ccbf, 0, 0, 0, W - 0.2, 0.03, D - 0.2, { tegel: 1.2 });
    BJ.muurRing(b, { x0: -W / 2, x1: W / 2, z0: -D / 2, z1: D / 2 }, {
      h: 0.7, d: 0.24, mat: 'pleister', kleur: K.rood, kap: o.kap, poorten: { S: [0] }, poortB: 1.4
    });
    // poortgebouw
    b.push(0, 0, D / 2 - 0.4, 0);
    BJ.hal(b, { w: 2.2, d: 1.0, h: 0.6, dak: { soort: 'xieshan', kleur: o.dakKleur }, reling: false, terras: [[2.6, 1.3, 0.12]], achterTrap: false, graten: false, chiwen: false, n: 4 });
    b.pop();
    for (const [z, w, d, h, dubbel] of o.hallen) {
      b.push(0, 0, z, 0);
      BJ.hal(b, { w, d, h, dubbel, dak: { soort: dubbel ? 'schild' : 'xieshan', kleur: o.dakKleur }, terras: [[w + 0.8, d + 0.8, 0.25]], graten: false, n: 4 });
      b.pop();
    }
    // zijhallen
    if (o.zij) {
      for (const s of [-1, 1]) {
        b.push(s * (W / 2 - 0.9), 0, o.zij, -s * Math.PI / 2);
        BJ.hal(b, { w: 2.4, d: 0.9, h: 0.5, dak: { soort: 'zadel', kleur: o.dakKleur, gevel: 0xd8d6d2 }, reling: false, graten: false, chiwen: false, n: 3, terras: [[2.6, 1.1, 0.1]], achterTrap: false });
        b.pop();
      }
    }
    if (o.torens) {
      for (const s of [-1, 1]) {
        b.push(s * (W / 2 - 1.1), 0, D / 2 - 2.2, 0);
        b.doos('baksteen', 0xffffff, 0, 0, 0, 0.9, 0.7, 0.9, { tegel: 1.2 });
        BJ.paviljoen(b, 0, 0.7, 0, 0.7, 0.45, o.dakKleur, 1);
        b.pop();
      }
    }
    if (o.dagoba) BJ.dagoba(b, 0, 0, -D / 2 + 2.2, 0.8);
    // cipressen
    if (o.bomen) {
      for (const [x, z] of o.bomen) {
        b.cil('vlak', 0x5a4535, x, 0, z, 0.04, 0.06, 0.4, 5);
        b.kegel('blad', K.cipres, x, 0.3, z, 0.32, 1.3, 7);
      }
    }
    return b.geometrie();
  }

  // ------------------------------------------------------------- bomen

  // Huai (Chinese honingboom): de boom van de hutongs, met een brede kruin.
  function huai() {
    const b = new BJ.Bouwer();
    b.cil('vlak', 0x5a4632, 0, 0, 0, 0.06, 0.09, 0.8, 6);
    b.bol('blad', 0x5f8a3c, 0, 1.15, 0, 0.62, 0.45, 0.62, 9, 6);
    b.bol('blad', 0x6e9a46, 0.32, 1.0, 0.18, 0.4, 0.32, 0.4, 8, 5);
    b.bol('blad', 0x52803a, -0.3, 1.1, -0.2, 0.42, 0.34, 0.42, 8, 5);
    return b.geometrie();
  }

  // Treurwilg langs grachten en meren.
  function wilg() {
    const b = new BJ.Bouwer();
    b.cil('vlak', 0x5a4632, 0, 0, 0, 0.04, 0.07, 0.9, 6);
    // hangende takken: een paar langgerekte, doorhangende plukken rond een ronde kruin
    b.bol('blad', 0x93b05a, 0, 1.0, 0, 0.42, 0.34, 0.42, 9, 6);
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * Math.PI * 2 + 0.3;
      b.bol('blad', k % 2 ? 0x86a650 : 0x9cbc62, Math.cos(a) * 0.3, 0.72, Math.sin(a) * 0.3, 0.17, 0.42, 0.17, 6, 5);
    }
    return b.geometrie();
  }

  // Thuja-cipres: de donkere, oude bomen van de tempels en de Tempel van de Hemel.
  function cipres() {
    const b = new BJ.Bouwer();
    b.cil('vlak', 0x5a4535, 0, 0, 0, 0.05, 0.08, 0.5, 5);
    b.bol('blad', K.cipres, 0, 0.95, 0, 0.36, 0.7, 0.36, 7, 6);
    b.bol('blad', 0x3f6644, 0.1, 1.35, 0.05, 0.24, 0.4, 0.24, 6, 5);
    return b.geometrie();
  }

  // Den met een platte, gelaagde kruin (Jingshan, Beihai).
  function den() {
    const b = new BJ.Bouwer();
    b.cil('vlak', 0x6a4a36, 0, 0, 0, 0.05, 0.08, 1.1, 6, { rz: 0.1 });
    b.bol('blad', 0x2f5a3a, 0.1, 1.15, 0, 0.6, 0.18, 0.5, 8, 4);
    b.bol('blad', 0x386644, -0.15, 1.4, 0.1, 0.45, 0.16, 0.4, 8, 4);
    b.bol('blad', 0x2f5a3a, 0.05, 1.62, -0.05, 0.3, 0.12, 0.28, 7, 4);
    return b.geometrie();
  }

  const gewasGeo = () => BJ.eenVorm(function (b) {
    b.bol('blad', 0xffffff, 0, 0.05, 0, 0.16, 0.1, 0.16, 6, 4);
  });

  const doosGeo = (mat) => BJ.eenVorm(function (b) {
    b.doos(mat || 'vlak', 0xffffff, 0, 0, 0, 1, 1, 1);
  });

  // Marktkraam met een doek in de tint van de instantie.
  function kraam() {
    const b = new BJ.Bouwer();
    b.doos('vlak', 0x8a6a48, 0, 0, 0, 0.7, 0.28, 0.4);
    for (const [x, z] of [[-0.32, -0.18], [0.32, -0.18], [-0.32, 0.18], [0.32, 0.18]]) b.doos('vlak', 0x5a4030, x, 0, z, 0.03, 0.62, 0.03);
    b.doos('vlak', 0xffffff, 0, 0.62, 0, 0.82, 0.03, 0.58, { rx: 0.12 });
    const waren = [0xe0a92c, 0x7cb552, 0xc8452c, 0xe8c85a, 0x8a5a3a, 0x3d6f9a];
    for (let k = 0; k < 6; k++) b.bol('vlak', waren[k], -0.22 + (k % 3) * 0.22, 0.31, k < 3 ? -0.08 : 0.08, 0.08, 0.05, 0.07, 6, 4);
    return b.geometrie();
  }

  // Lantaarnpaal met een rode lantaarn die 's nachts brandt.
  function lantaarn() {
    const b = new BJ.Bouwer();
    b.cil('vlak', K.houtD, 0, 0, 0, 0.025, 0.03, 1.1, 5);
    b.doos('vlak', K.houtD, 0.12, 1.05, 0, 0.26, 0.03, 0.03);
    b.bol('vuur', 0xff4a2a, 0.22, 0.88, 0, 0.09, 0.11, 0.09, 8, 6);
    b.doos('vlak', K.goud, 0.22, 0.99, 0, 0.06, 0.03, 0.06);
    return b.geometrie();
  }

  // ------------------------------------------------------- mensen en dieren

  const lijfGeo = () => BJ.eenVorm(function (b) {
    b.cil('vlak', 0xffffff, 0, 0, 0, 0.045, 0.07, 0.17, 6);
    b.cil('vlak', 0xffffff, 0, 0.17, 0, 0.05, 0.045, 0.045, 6);
  });
  const hoofdGeo = () => BJ.eenVorm(function (b) {
    b.bol('vlak', 0xffffff, 0, 0.25, 0, 0.032, 0.036, 0.032, 6, 4);
    // ronde Qing-hoed
    b.cil('vlak', 0x2a2420, 0, 0.27, 0, 0.022, 0.05, 0.03, 8);
    b.bol('vlak', 0xb8473a, 0, 0.305, 0, 0.012, 0.012, 0.012, 4, 3);
  });

  // Tweebultige kameel met pakken; voorkant naar +x.
  const kameelGeo = () => BJ.eenVorm(function (b) {
    const c = 0xb08a5c, cd = 0x8e6c44;
    b.bol('vlak', c, 0, 0.36, 0, 0.26, 0.12, 0.1, 8, 6);
    for (const x of [-0.1, 0.1]) b.bol('vlak', cd, x, 0.48, 0, 0.07, 0.08, 0.07, 6, 4);
    b.doos('vlak', c, 0.26, 0.4, 0, 0.06, 0.24, 0.06, { rz: -0.5, midden: true });
    b.bol('vlak', c, 0.36, 0.53, 0, 0.07, 0.04, 0.04, 6, 4);
    for (const [x, z] of [[-0.17, -0.05], [-0.17, 0.05], [0.17, -0.05], [0.17, 0.05]]) b.doos('vlak', cd, x, 0, z, 0.035, 0.3, 0.035);
    for (const s of [-1, 1]) b.doos('vlak', 0x6e5a40, 0, 0.32, s * 0.13, 0.22, 0.12, 0.08);
  });

  // Pekingse kar met een blauwe huif en een muilezel; voorkant naar +x.
  const karGeo = () => BJ.eenVorm(function (b) {
    b.doos('vlak', K.hout, 0, 0.18, 0, 0.5, 0.05, 0.3);
    b.voeg('vlak', 0x2f4f7a, new THREE.CylinderGeometry(0.16, 0.16, 0.42, 8, 1, false, 0, Math.PI), BJ.matrixVan(-0.02, 0.23, 0, 0, 0, Math.PI / 2));
    for (const s of [-1, 1]) b.cil('vlak', K.houtD, 0, 0.18, s * 0.17, 0.17, 0.17, 0.03, 10, { rx: Math.PI / 2 });
    for (const s of [-1, 1]) b.doos('vlak', K.houtD, 0.45, 0.2, s * 0.08, 0.5, 0.025, 0.025);
    // muilezel
    b.bol('vlak', 0x5e4a3a, 0.62, 0.3, 0, 0.16, 0.08, 0.07, 7, 5);
    b.doos('vlak', 0x5e4a3a, 0.78, 0.36, 0, 0.12, 0.06, 0.05, { rz: 0.6, midden: true });
    for (const [x, z] of [[0.52, -0.04], [0.52, 0.04], [0.72, -0.04], [0.72, 0.04]]) b.doos('vlak', 0x4a3a2e, x, 0, z, 0.03, 0.24, 0.03);
  });

  // Plezierboot met een overdekte kajuit; voorkant naar +x.
  const bootGeo = () => BJ.eenVorm(function (b) {
    b.doos('vlak', 0x5a3a24, 0, -0.05, 0, 1.0, 0.12, 0.3);
    b.doos('vlak', 0x5a3a24, 0.52, -0.02, 0, 0.12, 0.1, 0.2, { ry: 0.78 });
    b.doos('vlak', K.zuil, -0.05, 0.07, 0, 0.5, 0.22, 0.26);
    b.doos('raam', 0xffffff, -0.05, 0.12, 0.131, 0.4, 0.12, 0.01);
    b.dak('pannen', K.grijs, -0.05, 0.29, 0, 0.62, 0.36, 0.12, { soort: 'xieshan', krul: 0.03, n: 2, m: 4 });
    b.cil('vlak', 0x1f1a16, -0.42, 0.07, 0, 0.03, 0.04, 0.12, 6);
  });

  // Duif; voorkant naar +x.
  const duifGeo = () => BJ.eenVorm(function (b) {
    b.bol('vlak', 0x9aa0a8, 0, 0, 0, 0.09, 0.035, 0.035, 6, 4);
    b.doos('vlak', 0xb6bcc4, -0.01, 0, 0, 0.07, 0.008, 0.34);
    b.bol('vlak', 0x6e7480, 0.08, 0.015, 0, 0.025, 0.025, 0.025, 5, 3);
  });

  // ------------------------------------------------------------------ series

  BJ.maakSeries = function () {
    BJ.S = {
      siheyuan: new BJ.Serie(siheyuan(1), 'Siheyuan'),
      siheyuan2: new BJ.Serie(siheyuan(2), 'Siheyuan met twee hoven'),
      winkel: new BJ.Serie(winkel(), 'Winkel'),
      tempel: new BJ.Serie(complex({ W: 9, D: 14, dakKleur: K.grijs, kap: K.grijs, hallen: [[-1.0, 3.4, 1.7, 0.75, false], [-4.6, 3.0, 1.4, 0.6, false]], torens: true, bomen: [[-2.5, 2.5], [2.5, 2.5], [-2.6, -2.8], [2.6, -2.8]] }), 'Tempel'),
      tempelGroen: new BJ.Serie(complex({ W: 10, D: 16, dakKleur: K.groen, kap: K.groen, hallen: [[-0.8, 4.0, 2.0, 0.85, true], [-5.4, 3.4, 1.5, 0.65, false]], zij: 2.6, torens: true, bomen: [[-3.2, 4.4], [3.2, 4.4], [-3.4, -3.2], [3.4, -3.2]] }), 'Tempel'),
      tempelGeel: new BJ.Serie(complex({ W: 11, D: 20, dakKleur: K.geel, kap: K.geel, hallen: [[1.0, 4.4, 2.2, 0.95, true], [-4.0, 4.0, 2.0, 0.85, false], [-7.8, 4.6, 1.6, 0.7, false]], zij: 4.4, torens: true, bomen: [[-3.6, 6.4], [3.6, 6.4], [-3.8, -2.0], [3.8, -2.0]] }), 'Tempel'),
      wangfu: new BJ.Serie(complex({ W: 12, D: 20, dakKleur: K.groen, kap: K.grijs, hallen: [[3.0, 4.6, 2.2, 0.9, false], [-2.2, 4.0, 1.8, 0.8, false], [-6.8, 5.6, 1.6, 0.7, false]], zij: 0.4, bomen: [[-4.2, 6.2], [4.2, 6.2], [-4.0, -4.4], [4.0, -4.4]] }), 'Prinsenpaleis'),
      paleishof: new BJ.Serie(complex({ W: 6.2, D: 6.2, dakKleur: K.geel, kap: K.geel, hallen: [[0.2, 3.0, 1.3, 0.62, false], [-2.2, 2.6, 1.0, 0.5, false]] }), 'Paleishof'),
      pailou: new BJ.Serie(pailou(K.geel), 'Pailou'),
      pailouGroen: new BJ.Serie(pailou(K.groen), 'Pailou'),
      huai: new BJ.Serie(huai(), 'Huai'),
      wilg: new BJ.Serie(wilg(), 'Treurwilg'),
      cipres: new BJ.Serie(cipres(), 'Cipres'),
      den: new BJ.Serie(den(), 'Den'),
      gewas: new BJ.Serie(gewasGeo(), 'Groentetuin', { pick: false }),
      veld: new BJ.Serie(doosGeo('vlak'), 'Akker', { schaduw: false }),
      kraam: new BJ.Serie(kraam(), 'Marktkraam'),
      lantaarn: new BJ.Serie(lantaarn(), 'Lantaarn', { pick: false }),
      // bewegend
      lijf: new BJ.Serie(lijfGeo(), 'Voorbijganger', { beweegt: true, pick: false }),
      hoofd: new BJ.Serie(hoofdGeo(), 'Voorbijganger', { beweegt: true, pick: false, schaduw: false }),
      kameel: new BJ.Serie(kameelGeo(), 'Kameel', { beweegt: true, pick: false }),
      kar: new BJ.Serie(karGeo(), 'Kar', { beweegt: true, pick: false }),
      boot: new BJ.Serie(bootGeo(), 'Boot', { beweegt: true, pick: false }),
      duif: new BJ.Serie(duifGeo(), 'Duif', { beweegt: true, pick: false, schaduw: false })
    };
  };

  BJ.bouwSeries = function (ouder) {
    for (const k in BJ.S) BJ.S[k].bouw(ouder);
  };
})(window.BJ);
