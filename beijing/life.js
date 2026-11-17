/* Leven in de stad: voorbijgangers op de lanen en in de hutongs, ambtenaren
   in donkerblauwe gewaden in de Verboden Stad, kamelenkaravanen die door de
   westelijke poorten binnenkomen met steenkool uit de heuvels, Pekingse
   karren met een blauwe huif, plezierboten op de meren en de gracht, en
   zwermen duiven die boven de daken rondcirkelen. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const P = BJ.PLAN;
  const BI = P.BI, BU = P.BU;
  const KLEDING = [0x2f4a7a, 0x3d5a8a, 0x5a6a7a, 0x2a2a2e, 0x6e5a44, 0x8a7a62, 0xe8e2d4, 0x4a5a4a, 0x7a3a2e, 0x1f3550, 0x9aa0a8];
  const HUID = [0xd9a77a, 0xc8956a, 0xe0b48a, 0xc08a60];
  const AMBTENAAR = 0x1f2f5a;

  function pad(punten, lus) {
    const p = punten.map((q) => new THREE.Vector3(q[0], q[1], q[2]));
    if (lus) p.push(p[0].clone());
    const lengtes = [0];
    for (let i = 1; i < p.length; i++) lengtes.push(lengtes[i - 1] + p[i].distanceTo(p[i - 1]));
    return { p, lengtes, lengte: lengtes[lengtes.length - 1], lus: !!lus };
  }

  const tmp = new THREE.Vector3();
  function opPad(pd, s, uit) {
    let lo = 1, hi = pd.lengtes.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (pd.lengtes[mid] < s) lo = mid + 1; else hi = mid; }
    const i = lo;
    const a = pd.p[i - 1], b = pd.p[i];
    const l = pd.lengtes[i] - pd.lengtes[i - 1] || 1;
    const t = BJ.clamp((s - pd.lengtes[i - 1]) / l, 0, 1);
    uit.copy(a).lerp(b, t);
    return tmp.copy(b).sub(a);
  }

  // Hoogte over een brug: waar een weg een gracht kruist, gaat hij omhoog.
  function brugY(x, z) {
    const binnen = function (r, af, br) {
      const dx = Math.max(r.x0 - x, x - r.x1, 0), dz = Math.max(r.z0 - z, z - r.z1, 0);
      const d = Math.max(dx, dz);
      if (d > af - 0.4 && d < af + br + 0.4) return 0.42 * Math.sin(Math.PI * (d - af + 0.4) / (br + 0.8));
      return 0;
    };
    let y = binnen(BI, 11.5, 5);
    if (z > BU.z0 + 5) y = Math.max(y, binnen(BU, 8.5, 4.5));
    return y;
  }

  // Een recht pad van a naar b, om de eenheid bemonsterd, met bruggen.
  function lijn(x0, z0, x1, z1, y) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n;
      pts.push([x, (y || 0) + brugY(x, z), z]);
    }
    return pad(pts, false);
  }

  function rechthoekPad(x0, z0, x1, z1, y) {
    return pad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
  }

  BJ.maakLeven = function () {
    const S = BJ.S;
    const r = BJ.rng(88);

    // ------------------------------------------------------------- wandelaars
    const wegen = [];
    for (const l of P.LANEN) {
      const [x0, z0, x1, z1, br] = l;
      const L = Math.hypot(x1 - x0, z1 - z0);
      const druk = x0 === 0 && x1 === 0 ? 1.0 : 0.3;
      wegen.push({ pd: lijn(x0, z0, x1, z1), gewicht: Math.round(L * druk), breed: br * 0.8 });
    }
    // de poorten uit, de voorsteden in
    for (const pt of BJ.POORTEN) {
      const ux = Math.sin(pt.ry), uz = Math.cos(pt.ry);
      wegen.push({ pd: lijn(pt.x - ux * 3, pt.z - uz * 3, pt.x + ux * 44, pt.z + uz * 44), gewicht: 14, breed: 1.2 });
    }
    // hutongs: korte oost-weststraatjes tussen de rijen huizen
    for (let k = 0; k < 70; k++) {
      const binnen = r() < 0.8;
      const band = binnen ? Math.floor(r() * 32) + 1 : Math.floor(r() * 6) + 1;
      const z = binnen ? BI.z0 + 3.2 + band * 7.3 - 0.65 : BU.z0 + 17.5 + band * 7.3 - 0.65;
      const x = (r() - 0.5) * (binnen ? 220 : 260), L = 14 + r() * 24;
      if (z > (binnen ? BI.z1 - 4 : BU.z1 - 4)) continue;
      if (binnen && BJ.inRect(P.KS, x, z, 4)) continue;
      wegen.push({ pd: lijn(x - L / 2, z, x + L / 2, z), gewicht: 4, breed: 0.5 });
    }
    // het T-plein en de Tiananmen
    wegen.push({ pd: lijn(0, 77.5, 0, 104), gewicht: 30, breed: 2.2 });
    wegen.push({ pd: lijn(-28, 81.5, 28, 81.5), gewicht: 24, breed: 2.4 });
    // de Qianmen-straat is het drukst
    wegen.push({ pd: lijn(0, 127, 0, BU.z1 - 4), gewicht: 70, breed: 3.2 });

    const mensen = [];
    function mens(w, s, kleur, v) {
      const i = S.lijf.add(0, -10, 0, 0, 1, kleur);
      S.hoofd.add(0, -10, 0, 0, 1, HUID[Math.floor(r() * HUID.length)]);
      mensen.push({ i, w, s, dir: r() < 0.5 ? 1 : -1, v: v || 0.3 + r() * 0.3, zij: (r() - 0.5) * w.breed, fase: r() * 9, rust: 0 });
    }
    for (const w of wegen) {
      for (let k = 0; k < w.gewicht; k++) mens(w, r() * w.pd.lengte, KLEDING[Math.floor(r() * KLEDING.length)]);
    }
    // ambtenaren in de Verboden Stad: van de Meridiaanpoort naar de hallen
    const as = { pd: lijn(0, 31, 0, 13.5, 0.04), breed: 1.6 };
    for (let k = 0; k < 26; k++) mens(as, r() * as.pd.lengte, AMBTENAAR, 0.18 + r() * 0.12);
    const binnenhof = { pd: lijn(0, -12.6, 0, -16.5, 0.04), breed: 1.2 };
    for (let k = 0; k < 6; k++) mens(binnenhof, r() * binnenhof.pd.lengte, AMBTENAAR, 0.15);
    const voorplein = { pd: lijn(0, 75, 0, 42.5, 0.04), breed: 1.6 };
    for (let k = 0; k < 14; k++) mens(voorplein, r() * voorplein.pd.lengte, AMBTENAAR, 0.2 + r() * 0.1);
    // wandelaars op de brug naar het Jade-eiland
    const E = BJ.EILAND;
    const eiland = { pd: lijn(E.x, E.z + E.r + 0.6, E.x, -20, 0.5), breed: 0.6 };
    for (let k = 0; k < 8; k++) mens(eiland, r() * eiland.pd.lengte, KLEDING[Math.floor(r() * KLEDING.length)]);

    // ------------------------------------------------------- kamelenkaravanen
    const karavanen = [];
    const karavaanPaden = [
      lijn(BI.x0 - 60, -10, -86, -10), lijn(BI.x0 - 60, -90, -60, -90),
      lijn(BU.x0 - 50, 136, -78, 136)
    ];
    for (const pd of karavaanPaden) {
      for (let c = 0; c < 2; c++) {
        const n = 4 + Math.floor(r() * 4);
        const leden = [];
        for (let k = 0; k < n; k++) leden.push(S.kameel.add(0, -10, 0, 0, 1, new THREE.Color(0xffffff).multiplyScalar(0.85 + r() * 0.2)));
        const drijver = S.lijf.add(0, -10, 0, 0, 1, 0x5a4a3a);
        S.hoofd.add(0, -10, 0, 0, 1, HUID[0]);
        karavanen.push({ pd, leden, drijver, s: r() * pd.lengte, dir: c ? -1 : 1, v: 0.35, zij: c ? 0.7 : -0.7, fase: r() * 6 });
      }
    }

    // ------------------------------------------------------------- karren
    const karren = [];
    for (const l of P.LANEN) {
      const [x0, z0, x1, z1] = l;
      const pd = lijn(x0, z0, x1, z1);
      const n = Math.round(pd.lengte / 30);
      for (let k = 0; k < n; k++) {
        karren.push({ pd, i: S.kar.add(0, -10, 0, 0, 1, 0xffffff), s: r() * pd.lengte, dir: r() < 0.5 ? 1 : -1, v: 0.5 + r() * 0.3, zij: 0, rust: 0 });
      }
    }
    for (const k of karren) k.zij = k.dir * 0.8;

    // ------------------------------------------------------------- boten
    const boten = [];
    for (const m of P.MEREN) {
      const n = m.naam === 'Beihai' ? 6 : 3;
      for (let k = 0; k < n; k++) {
        const f = 0.45 + r() * 0.3;
        const pts = BJ.meerOmtrek(Object.assign({}, m, { rx: m.rx * f, rz: m.rz * f }), 48).map(([x, z]) => [x, P.WY, z]);
        const pd = pad(pts, true);
        boten.push({ pd, i: S.boot.add(0, -10, 0, 0, 1, 0xffffff), s: r() * pd.lengte, dir: r() < 0.5 ? 1 : -1, v: 0.25 + r() * 0.2, zij: 0 });
      }
    }
    // boten op de stadsgracht en de slotgracht
    const af = 11.5 + 2.5;
    const grachtPad = rechthoekPad(BI.x0 - af, BI.z0 - af, BI.x1 + af, BI.z1 + af, P.WY);
    for (let k = 0; k < 14; k++) boten.push({ pd: grachtPad, i: S.boot.add(0, -10, 0, 0, 1, 0xffffff), s: r() * grachtPad.lengte, dir: r() < 0.5 ? 1 : -1, v: 0.3 + r() * 0.2, zij: (r() - 0.5) * 2 });
    const VS = P.VS;
    const slot = rechthoekPad(VS.x0 - 3.85, VS.z0 - 3.85, VS.x1 + 3.85, VS.z0 - 3.85 + 0.01, P.WY);
    void slot;

    // ------------------------------------------------------------- duiven
    const duiven = [];
    for (let z = 0; z < 9; z++) {
      const cx = (r() - 0.5) * 200, cz = -110 + r() * 220;
      if (BJ.inRect(P.VS, cx, cz, 6)) continue;
      const rr = 6 + r() * 8, h = 7 + r() * 6, w = (0.35 + r() * 0.2) * (r() < 0.5 ? 1 : -1);
      for (let k = 0; k < 12; k++) {
        duiven.push({ i: S.duif.add(0, -10, 0, 0, 1, 0xffffff), cx, cz, rr: rr + (r() - 0.5) * 2, h: h + (r() - 0.5), w, a: k * 0.09 + r() * 0.05 });
      }
    }

    // ------------------------------------------------------------- update
    const pos = new THREE.Vector3();

    function volgPad(o, pd, dt) {
      o.s += o.dir * o.v * dt;
      if (pd.lus) o.s = ((o.s % pd.lengte) + pd.lengte) % pd.lengte;
      else if (o.s > pd.lengte || o.s < 0) { o.dir *= -1; o.s = BJ.clamp(o.s, 0, pd.lengte); if (o.zij && o.keerZij) o.zij = -o.zij; }
      const rv = opPad(pd, o.s, pos);
      rv.y = 0;
      rv.normalize().multiplyScalar(o.dir);
      pos.x += -rv.z * o.zij;
      pos.z += rv.x * o.zij;
      return rv;
    }
    for (const k of karren) k.keerZij = true;
    for (const k of karavanen) k.keerZij = true;

    return {
      update: function (dt, tijd) {
        for (const m of mensen) {
          if (m.rust > 0) m.rust -= dt;
          else if (r() < dt * 0.02) m.rust = 1 + r() * 3;
          const rv = volgPad(m, m.w.pd, m.rust > 0 ? 0 : dt);
          const ry = Math.atan2(rv.x, rv.z);
          const hup = m.rust > 0 ? 0 : Math.abs(Math.sin(tijd * 9 + m.fase)) * 0.012;
          S.lijf.zet(m.i, pos.x, pos.y + hup, pos.z, ry, 1);
          S.hoofd.zet(m.i, pos.x, pos.y + hup, pos.z, ry, 1);
        }
        for (const k of karavanen) {
          const s0 = k.s;
          // de drijver loopt voorop, de kamelen erachter
          let rv = volgPad(k, k.pd, dt);
          S.lijf.zet(k.drijver, pos.x, pos.y, pos.z, Math.atan2(rv.x, rv.z), 1);
          S.hoofd.zet(k.drijver, pos.x, pos.y, pos.z, Math.atan2(rv.x, rv.z), 1);
          const s1 = k.s;
          k.leden.forEach(function (i, n) {
            const o = { s: BJ.clamp(s1 - k.dir * (0.6 + n * 0.75), 0, k.pd.lengte), dir: k.dir, v: 0, zij: k.zij };
            rv = volgPad(o, k.pd, 0);
            const wieg = Math.sin(tijd * 3 + n + k.fase) * 0.02;
            S.kameel.zet(i, pos.x, pos.y + Math.abs(wieg), pos.z, Math.atan2(-rv.z, rv.x), 1);
          });
          void s0;
        }
        for (const k of karren) {
          if (k.rust > 0) k.rust -= dt;
          else if (r() < dt * 0.01) k.rust = 2 + r() * 4;
          const rv = volgPad(k, k.pd, k.rust > 0 ? 0 : dt);
          S.kar.zet(k.i, pos.x, pos.y, pos.z, Math.atan2(-rv.z, rv.x), 1);
        }
        for (const b of boten) {
          const rv = volgPad(b, b.pd, dt);
          S.boot.zet(b.i, pos.x, pos.y + Math.sin(tijd * 1.3 + b.i) * 0.012, pos.z, Math.atan2(-rv.z, rv.x), 1);
        }
        for (const d of duiven) {
          d.a += d.w * dt;
          const x = d.cx + Math.cos(d.a) * d.rr, z = d.cz + Math.sin(d.a) * d.rr;
          const tx = -Math.sin(d.a) * Math.sign(d.w), tz = Math.cos(d.a) * Math.sign(d.w);
          S.duif.zet(d.i, x, d.h + Math.sin(tijd * 0.8 + d.a * 2) * 0.8, z, Math.atan2(-tz, tx), 1);
        }
        S.lijf.klaar(); S.hoofd.klaar(); S.kameel.klaar(); S.kar.klaar(); S.boot.klaar(); S.duif.klaar();
      }
    };
  };
})(window.BJ);
