/* Alle texturen worden bij het laden op een canvas getekend: geglazuurde
   dakpannen (grijs, zodat de vertexkleur ze keizerlijk geel, groen, blauw of
   gewoon grijs maakt), kalkpleister voor de rode muren, grijze baksteen van
   de stadsmuren, wit marmer, het plaveisel van de hoven, stoffige aarde voor
   de straten, beschilderde balken (hexi caihua), papieren roosterramen, het
   water en de akkers rond de stad. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const cache = {};

  function doek(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function af(c) {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  function bewaard(key, maak) {
    if (!cache[key]) cache[key] = maak();
    return cache[key];
  }

  // ------------------------------------------------------------------ korrel

  let ruisTegel = null;
  function korrelTegel() {
    if (ruisTegel) return ruisTegel;
    const size = 128;
    const c = doek(size, size);
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const v = Math.round(BJ.fbm(x / 16, y / 16, 3) * 255);
        const i = (y * size + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    ruisTegel = c;
    return c;
  }

  function korrel(ctx, w, h, schaal, sterkte, seed) {
    const tegel = korrelTegel();
    const stap = schaal * 8;
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = Math.min(1, sterkte / 42);
    const ox = (seed * 37) % stap, oy = (seed * 61) % stap;
    for (let y = -stap; y < h + stap; y += stap) {
      for (let x = -stap; x < w + stap; x += stap) ctx.drawImage(tegel, x + ox, y + oy, stap, stap);
    }
    ctx.restore();
  }

  // Wolkjes die over de randen doorlopen, zodat de tegel naadloos blijft.
  function vlekken(ctx, s, r, n, kleur, rmin, rmax) {
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = kleur(r);
      const x = r() * s, y = r() * s, rr = rmin + r() * (rmax - rmin);
      for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
        ctx.beginPath(); ctx.arc(x + ox, y + oy, rr, 0, 7); ctx.fill();
      }
    }
  }

  const Tex = BJ.Tex = {};

  // --------------------------------------------------------------- dakpannen

  /* Kolommen van holle pannen met bolle dekpannen ertussen, en elke rij pannen
     iets over de vorige heen. Bijna wit: de kleur komt van de vertexkleur. */
  Tex.pannen = () => bewaard('pannen', function () {
    const s = 256;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#b9b9b9';
    ctx.fillRect(0, 0, s, s);
    const kol = 16;
    for (let x = 0; x < s; x += kol) {
      // holle pan
      const g1 = ctx.createLinearGradient(x, 0, x + kol / 2, 0);
      g1.addColorStop(0, '#9a9a9a'); g1.addColorStop(0.5, '#c8c8c8'); g1.addColorStop(1, '#9a9a9a');
      ctx.fillStyle = g1;
      ctx.fillRect(x, 0, kol / 2, s);
      // bolle dekpan met glimlicht
      const g2 = ctx.createLinearGradient(x + kol / 2, 0, x + kol, 0);
      g2.addColorStop(0, '#7a7a7a'); g2.addColorStop(0.35, '#f4f4f4'); g2.addColorStop(0.6, '#e2e2e2'); g2.addColorStop(1, '#6e6e6e');
      ctx.fillStyle = g2;
      ctx.fillRect(x + kol / 2, 0, kol / 2, s);
    }
    // rijen: een donkere overlap om de 16 pixels, net verspringend per kolom
    for (let y = 0; y < s; y += 16) {
      for (let x = 0; x < s; x += kol) {
        ctx.fillStyle = 'rgba(40,40,40,0.28)';
        ctx.fillRect(x, y + (x / kol % 2) * 3, kol, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(x, y + 2 + (x / kol % 2) * 3, kol, 1);
      }
    }
    korrel(ctx, s, s, 14, 10, 3);
    return af(c);
  });

  // Kalkpleister: licht, met wolkjes; de vertexkleur maakt hem rood.
  Tex.pleister = () => bewaard('pleister', function () {
    const s = 256;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#efe9e2';
    ctx.fillRect(0, 0, s, s);
    const r = BJ.rng(31);
    vlekken(ctx, s, r, 80, (r) => `rgba(${120 + r() * 40},${90 + r() * 30},${80 + r() * 30},${0.03 + r() * 0.06})`, 6, 34);
    // regenstrepen naar beneden
    ctx.strokeStyle = 'rgba(80,60,50,0.07)';
    for (let i = 0; i < 40; i++) {
      const x = r() * s;
      ctx.lineWidth = 1 + r() * 3;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (r() - 0.5) * 4, s); ctx.stroke();
    }
    korrel(ctx, s, s, 22, 12, 5);
    return af(c);
  });

  // Grijze baksteen in halfsteens verband: stadsmuren, poorten, gevels.
  Tex.baksteen = () => bewaard('baksteen', function () {
    const s = 256;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8d8a83';
    ctx.fillRect(0, 0, s, s);
    const r = BJ.rng(44);
    const rh = 16, bw = 48;
    for (let ry = 0; ry < s / rh; ry++) {
      const ox = ry % 2 ? bw / 2 : 0;
      for (let x = -bw; x < s + bw; x += bw) {
        const t = 150 + r() * 34;
        ctx.fillStyle = `rgb(${t},${t - 2 + r() * 3},${t - 6})`;
        ctx.fillRect(x + ox + 1.5, ry * rh + 1.5, bw - 3, rh - 3);
      }
    }
    // verweerde plekken
    vlekken(ctx, s, r, 30, (r) => `rgba(${60 + r() * 30},${60 + r() * 30},${55 + r() * 20},${0.06 + r() * 0.08})`, 8, 30);
    korrel(ctx, s, s, 14, 22, 2);
    return af(c);
  });

  // Wit marmer (hanbaiyu) in grote blokken met fijne voegen.
  Tex.marmer = () => bewaard('marmer', function () {
    const s = 256;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f1eee7';
    ctx.fillRect(0, 0, s, s);
    const r = BJ.rng(77);
    vlekken(ctx, s, r, 40, (r) => `rgba(${150 + r() * 30},${150 + r() * 30},${150 + r() * 30},${0.04 + r() * 0.05})`, 8, 40);
    ctx.strokeStyle = 'rgba(120,115,105,0.45)';
    ctx.lineWidth = 1.2;
    for (let y = 0; y <= s; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
      const ox = (y / 64) % 2 ? 64 : 0;
      for (let x = ox; x < s; x += 128) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke(); }
    }
    korrel(ctx, s, s, 20, 10, 8);
    return af(c);
  });

  // Plaveisel van de hoven: grijze tegels van gebakken klei in rijen.
  Tex.plein = () => bewaard('plein', function () {
    const s = 256;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#9f9a90';
    ctx.fillRect(0, 0, s, s);
    const r = BJ.rng(12);
    const t = 32;
    for (let y = 0; y < s; y += t / 2) {
      const ox = (y / (t / 2)) % 2 ? t / 2 : 0;
      for (let x = -t; x < s + t; x += t) {
        const v = 178 + r() * 26;
        ctx.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
        ctx.fillRect(x + ox + 1, y + 1, t - 2, t / 2 - 2);
      }
    }
    vlekken(ctx, s, r, 26, (r) => `rgba(90,85,70,${0.04 + r() * 0.06})`, 10, 40);
    korrel(ctx, s, s, 18, 14, 9);
    return af(c);
  });

  // Aangestampte aarde van straten en hutongs: geel loess met sporen.
  Tex.aarde = () => bewaard('aarde', function () {
    const s = 512;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c4b28d';
    ctx.fillRect(0, 0, s, s);
    const r = BJ.rng(5);
    vlekken(ctx, s, r, 160, (r) => r() < 0.5 ? `rgba(150,128,90,${0.05 + r() * 0.08})` : `rgba(222,206,170,${0.05 + r() * 0.08})`, 6, 40);
    korrel(ctx, s, s, 20, 24, 4);
    return af(c);
  });

  /* Beschilderde balken: blauw en groen in vakken met gouden lijnen en
     rozetten. Vier rijen boven elkaar, zodat een band van 1/4 tegel één rij toont. */
  Tex.fries = () => bewaard('fries', function () {
    const s = 256, rh = 64;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    for (let ry = 0; ry < 4; ry++) {
      const y0 = ry * rh;
      ctx.fillStyle = '#245a8a';
      ctx.fillRect(0, y0, s, rh);
      for (let x0 = 0; x0 < s; x0 += 64) {
        ctx.fillStyle = '#2d7a5e';
        ctx.fillRect(x0 + 6, y0 + 10, 26, rh - 20);
        ctx.fillStyle = '#d9a83a';
        ctx.fillRect(x0 + 4, y0 + 8, 2, rh - 16);
        ctx.fillRect(x0 + 32, y0 + 8, 2, rh - 16);
        // rozet
        ctx.beginPath(); ctx.arc(x0 + 48, y0 + rh / 2, 11, 0, 7); ctx.fill();
        ctx.fillStyle = '#c0392b';
        ctx.beginPath(); ctx.arc(x0 + 48, y0 + rh / 2, 6, 0, 7); ctx.fill();
        ctx.fillStyle = '#f2ede0';
        ctx.beginPath(); ctx.arc(x0 + 19, y0 + rh / 2, 5, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#d9a83a';
      ctx.fillRect(0, y0, s, 4);
      ctx.fillRect(0, y0 + rh - 4, s, 4);
    }
    korrel(ctx, s, s, 14, 10, 7);
    return af(c);
  });

  // Roosterramen en -deuren: houten latwerk met rijstpapier erachter. Overdag
  // licht papier in een rood kader; 's nachts gloeit het papier.
  Tex.rooster = () => bewaard('rooster', function () {
    const s = 128;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e9dcc0';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#6e2a20';
    ctx.lineWidth = 3;
    for (let x = 0; x <= s; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s); ctx.stroke(); }
    for (let y = 0; y <= s; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke(); }
    ctx.lineWidth = 2;
    for (let k = -s; k < s; k += 16) {
      ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + s, s); ctx.stroke();
    }
    ctx.fillStyle = '#8a3324';
    ctx.fillRect(0, 0, s, 6); ctx.fillRect(0, s - 6, s, 6); ctx.fillRect(0, 0, 6, s); ctx.fillRect(s - 6, 0, 6, s);
    const t = af(c);
    return t;
  });

  // Golfjes als normaalkaart; sinussen met gehele frequenties tegelen naadloos.
  Tex.waterNormaal = function () {
    const s = 256;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(s, s);
    const d = img.data;
    const r = BJ.rng(99);
    const golven = [];
    for (let i = 0; i < 9; i++) {
      golven.push([Math.round((r() - 0.5) * 12), Math.round((r() - 0.5) * 12) || 1, r() * 6.283, 0.4 + r()]);
    }
    const hoogte = function (x, y) {
      let v = 0;
      for (const [kx, ky, f, a] of golven) v += a * Math.sin(6.283 * (kx * x + ky * y) / s + f);
      return v;
    };
    const n = new THREE.Vector3();
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const dx = hoogte(x + 1, y) - hoogte(x - 1, y);
        const dy = hoogte(x, y + 1) - hoogte(x, y - 1);
        n.set(-dx * 2.2, -dy * 2.2, 1).normalize();
        const i = (y * s + x) * 4;
        d[i] = (n.x * 0.5 + 0.5) * 255;
        d[i + 1] = (n.y * 0.5 + 0.5) * 255;
        d[i + 2] = (n.z * 0.5 + 0.5) * 255;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return af(c);
  };

  /* Het land rond de stad, als één grote kaart over het hele terrein: smalle
     akkers van gierst, tarwe en sorghum, groentetuinen, boomgaarden, dorpjes
     en zandwegen. In de stad zelf neutraal: daar ligt de aarde van de straten. */
  Tex.velden = (maat) => bewaard('velden', function () {
    const s = 2048;
    const c = doek(s, s);
    const ctx = c.getContext('2d');
    const px = s / maat;                       // pixels per eenheid
    const naarPx = (v) => (v + maat / 2) * px;
    ctx.fillStyle = '#9aa06a';
    ctx.fillRect(0, 0, s, s);
    const r = BJ.rng(2024);
    const kleuren = ['#a9a866', '#8f9a55', '#b7ad6e', '#7f9150', '#c6b779', '#9c8f5a', '#6f8a4a', '#b9a26a', '#8a9a5e', '#a39060'];
    const P = BJ.PLAN;
    // akkers in blokken van verschillende richting
    const blok = 48;
    for (let bz = -maat / 2; bz < maat / 2; bz += blok) {
      for (let bx = -maat / 2; bx < maat / 2; bx += blok) {
        const langsX = r() < 0.5;
        let t = 0;
        while (t < blok) {
          const w = 2 + r() * 5;
          ctx.fillStyle = kleuren[Math.floor(r() * kleuren.length)];
          if (langsX) ctx.fillRect(naarPx(bx), naarPx(bz + t), blok * px, w * px);
          else ctx.fillRect(naarPx(bx + t), naarPx(bz), w * px, blok * px);
          t += w;
        }
        // perceelranden en een zandpad
        ctx.fillStyle = 'rgba(120,100,60,0.5)';
        ctx.fillRect(naarPx(bx), naarPx(bz), blok * px, 0.8 * px);
        ctx.fillRect(naarPx(bx), naarPx(bz), 0.8 * px, blok * px);
      }
    }
    // dorpjes: plukjes erf rond een paar wegen
    for (let i = 0; i < 160; i++) {
      const x = (r() - 0.5) * maat * 0.8, z = (r() - 0.5) * maat * 0.8;
      ctx.fillStyle = 'rgba(176,160,120,0.85)';
      ctx.beginPath(); ctx.ellipse(naarPx(x), naarPx(z), (4 + r() * 6) * px, (3 + r() * 5) * px, r() * 3, 0, 7); ctx.fill();
    }
    // grote landwegen vanaf de poorten
    ctx.strokeStyle = 'rgba(190,172,130,0.95)';
    ctx.lineWidth = 3 * px;
    const wegen = [[0, P.BU.z1, 0, maat / 2], [P.BI.x0, -10, -maat / 2, -40], [P.BI.x0, -90, -maat / 2, -200], [P.BI.x1, -10, maat / 2, 20],
      [P.BI.x1, -90, maat / 2, -160], [P.XISI, P.BI.z0, -200, -maat / 2], [P.DONGSI, P.BI.z0, 160, -maat / 2], [P.BU.x0, 136, -maat / 2, 220], [P.BU.x1, 136, maat / 2, 200]];
    for (const [x0, z0, x1, z1] of wegen) {
      ctx.beginPath();
      ctx.moveTo(naarPx(x0), naarPx(z0));
      ctx.quadraticCurveTo(naarPx((x0 + x1) / 2 + (r() - 0.5) * 80), naarPx((z0 + z1) / 2 + (r() - 0.5) * 80), naarPx(x1), naarPx(z1));
      ctx.stroke();
    }
    // de stad zelf: aarde (de straten liggen er als eigen vlak overheen)
    ctx.fillStyle = '#bba987';
    ctx.fillRect(naarPx(P.BI.x0 - 14), naarPx(P.BI.z0 - 14), (P.BI.x1 - P.BI.x0 + 28) * px, (P.BI.z1 - P.BI.z0 + 14) * px);
    ctx.fillRect(naarPx(P.BU.x0 - 14), naarPx(P.BU.z0), (P.BU.x1 - P.BU.x0 + 28) * px, (P.BU.z1 - P.BU.z0 + 14) * px);
    korrel(ctx, s, s, 6, 18, 11);
    const t = af(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
})(window.BJ);
