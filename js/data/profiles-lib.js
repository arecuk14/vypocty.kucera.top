/* ==========================================================================
   HUTNÍ PROFILY – charakteristiky vypočtené z normalizovaných rozměrů
   (obrys vč. zaoblení r1 → mnohoúhelník → Greenovy vzorce; zaoblení hran r2
   a úkosy přírub IPN/UPN jsou nahrazeny střední tloušťkou – odchylka do ~2 %).
   Výstup v katalogových jednotkách: cm, cm², cm³, cm⁴, kg/m (ρ = 7850 kg/m³).
   ========================================================================== */
(function () {
  'use strict';
  const SK = window.SK;
  const PI = Math.PI;
  const RHO = 7.85e-3; // kg/(m·mm²)

  /* ---------- geometrie mnohoúhelníků ---------- */
  function polyRaw(P) {
    let A = 0, Sx = 0, Sy = 0, Ixx = 0, Iyy = 0, Ixy = 0;
    for (let i = 0; i < P.length; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length];
      const c = x1 * y2 - x2 * y1;
      A += c / 2; Sx += (x1 + x2) * c / 6; Sy += (y1 + y2) * c / 6;
      Iyy += (x1 * x1 + x1 * x2 + x2 * x2) * c / 12;
      Ixx += (y1 * y1 + y1 * y2 + y2 * y2) * c / 12;
      Ixy += (x1 * y2 + 2 * x1 * y1 + 2 * x2 * y2 + x2 * y1) * c / 24;
    }
    return { A, Sx, Sy, Ixx, Iyy, Ixy };
  }
  /** vlastnosti oblasti = Σ(kladné obrysy) − Σ(díry) */
  function props(outers, holes = []) {
    const t = { A: 0, Sx: 0, Sy: 0, Ixx: 0, Iyy: 0, Ixy: 0 };
    const add = (P, s) => { const r = polyRaw(P); const k = Math.sign(r.A) * s; Object.keys(t).forEach((q) => { t[q] += k * r[q]; }); };
    outers.forEach((P) => add(P, 1)); holes.forEach((P) => add(P, -1));
    const zc = t.Sx / t.A, yc = t.Sy / t.A;
    const Iy = t.Ixx - t.A * yc * yc, Iz = t.Iyy - t.A * zc * zc, Iyz = t.Ixy - t.A * zc * yc;
    return { A: t.A, zc, yc, Iy, Iz, Iyz };
  }
  /** oblouk zaoblení: střed (cx,cy), poloměr r, úhly a1→a2 [°] */
  function arc(cx, cy, r, a1, a2, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = (a1 + ((a2 - a1) * i) / n) * PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  /* obrys I profilu (počátek vlevo dole, proti směru hodin) */
  const outlineI = (h, b, tw, tf, r) => {
    const xl = (b - tw) / 2, xr = (b + tw) / 2;
    return [[0, 0], [b, 0], [b, tf], ...arc(xr + r, tf + r, r, 270, 180), ...arc(xr + r, h - tf - r, r, 180, 90), [b, h - tf], [b, h], [0, h], [0, h - tf],
      ...arc(xl - r, h - tf - r, r, 90, 0), ...arc(xl - r, tf + r, r, 0, -90), [0, tf]];
  };
  /** I se šikmými přírubami: tf měřeno v (b − tw)/4 od kraje, sklon q (IPN 14 %) */
  const outlineIt = (h, b, tw, tf, r, q, r2) => {
    const xr = (b + tw) / 2, xl = (b - tw) / 2, w = (b - tw) / 2;
    const tt = tf - q * (w / 2), tw0 = tf + q * (w / 2); // tloušťka u kraje a u stojiny
    const toe = (x, y, sx, sy) => arc(x - sx * r2, y - sy * r2, r2, sx > 0 ? (sy > 0 ? 0 : -90) : (sy > 0 ? 90 : 180), sx > 0 ? (sy > 0 ? 90 : 0) : (sy > 0 ? 180 : 270), 5);
    return [[0, 0], [b, 0], ...toe(b, tt, 1, 1), ...arc(xr + r, tw0 + r, r, 270, 180), ...arc(xr + r, h - tw0 - r, r, 180, 90), ...toe(b, h - tt, 1, -1), [b, h], [0, h],
      ...toe(0, h - tt, -1, -1), ...arc(xl - r, h - tw0 - r, r, 90, 0), ...arc(xl - r, tw0 + r, r, 0, -90), ...toe(0, tt, -1, 1)];
  };
  /** U se šikmými přírubami: tf měřeno v polovině šířky příruby, sklon q (UPN 8 %) */
  const outlineUt = (h, b, tw, tf, r, q, r2) => {
    const w = b - tw, tt = tf - q * (w / 2), tw0 = tf + q * (w / 2);
    return [[0, 0], [b, 0], ...arc(b - r2, tt - r2, r2, 0, 90, 5), ...arc(tw + r, tw0 + r, r, 270, 180), ...arc(tw + r, h - tw0 - r, r, 180, 90), ...arc(b - r2, h - tt + r2, r2, -90, 0, 5), [b, h], [0, h]];
  };
  const outlineU = (h, b, tw, tf, r) => [[0, 0], [b, 0], [b, tf], ...arc(tw + r, tf + r, r, 270, 180), ...arc(tw + r, h - tf - r, r, 180, 90), [b, h - tf], [b, h], [0, h]];
  const outlineL = (h, b, t, r, r2 = r / 2) => [[0, 0], [b, 0], ...arc(b - r2, t - r2, r2, 0, 90, 5), ...arc(t + r, t + r, r, 270, 180), ...arc(t - r2, h - r2, r2, 0, 90, 5), [0, h]];
  const outlineT = (h, b, tw, tf, r) => {
    const xl = (b - tw) / 2, xr = (b + tw) / 2;
    const r2 = r / 2;
    return [...arc(xl + r2, r2, r2, 180, 270, 5), ...arc(xr - r2, r2, r2, 270, 360, 5), ...arc(xr + r, h - tf - r, r, 180, 90), ...arc(b - r2, h - tf + r2, r2, -90, 0, 5), [b, h], [0, h], ...arc(r2, h - tf + r2, r2, 180, 270, 5), ...arc(xl - r, h - tf - r, r, 90, 0)];
  };
  const roundRect = (b, h, r, x0 = 0, y0 = 0) => (r <= 0 ? [[x0, y0], [x0 + b, y0], [x0 + b, y0 + h], [x0, y0 + h]]
    : [...arc(x0 + b - r, y0 + r, r, -90, 0, 8), ...arc(x0 + b - r, y0 + h - r, r, 0, 90, 8), ...arc(x0 + r, y0 + h - r, r, 90, 180, 8), ...arc(x0 + r, y0 + r, r, 180, 270, 8)]);

  const cm = (x, p) => Math.round((x / 10 ** p) * 1000) / 1000; // mm^p → cm^p
  const r3 = (x) => Math.round(x * 1000) / 1000;

  function rowI(name, h, b, tw, tf, r) {
    const p = props([outlineI(h, b, tw, tf, r)]);
    return { name, h, b, tw, tf, r, A: cm(p.A, 2), Iy: cm(p.Iy, 4), Wy: cm(p.Iy / (h / 2), 3), Iz: cm(p.Iz, 4), Wz: cm(p.Iz / (b / 2), 3), iy: cm(Math.sqrt(p.Iy / p.A), 1), iz: cm(Math.sqrt(p.Iz / p.A), 1), m: r3(p.A * RHO) };
  }
  function rowIt(name, h, b, tw, tf, r) {
    const p = props([outlineIt(h, b, tw, tf, r, 0.14, 0.6 * r)]);
    return { name, h, b, tw, tf, r, A: cm(p.A, 2), Iy: cm(p.Iy, 4), Wy: cm(p.Iy / (h / 2), 3), Iz: cm(p.Iz, 4), Wz: cm(p.Iz / (b / 2), 3), iy: cm(Math.sqrt(p.Iy / p.A), 1), iz: cm(Math.sqrt(p.Iz / p.A), 1), m: r3(p.A * RHO) };
  }
  function rowUt(name, h, b, tw, tf, r) {
    const p = props([outlineUt(h, b, tw, tf, r, 0.08, r / 2)]);
    return { name, h, b, tw, tf, r, A: cm(p.A, 2), Iy: cm(p.Iy, 4), Wy: cm(p.Iy / (h / 2), 3), Iz: cm(p.Iz, 4), Wz: cm(p.Iz / (b - p.zc), 3), iy: cm(Math.sqrt(p.Iy / p.A), 1), iz: cm(Math.sqrt(p.Iz / p.A), 1), ys: cm(p.zc, 1), m: r3(p.A * RHO) };
  }
  function rowU(name, h, b, tw, tf, r) {
    const p = props([outlineU(h, b, tw, tf, r)]);
    return { name, h, b, tw, tf, r, A: cm(p.A, 2), Iy: cm(p.Iy, 4), Wy: cm(p.Iy / (h / 2), 3), Iz: cm(p.Iz, 4), Wz: cm(p.Iz / (b - p.zc), 3), iy: cm(Math.sqrt(p.Iy / p.A), 1), iz: cm(Math.sqrt(p.Iz / p.A), 1), ys: cm(p.zc, 1), m: r3(p.A * RHO) };
  }
  function rowL(name, h, b, t, r) {
    const p = props([outlineL(h, b, t, r)]);
    const avg = (p.Iy + p.Iz) / 2, R = Math.sqrt(((p.Iy - p.Iz) / 2) ** 2 + p.Iyz ** 2);
    const Iu = avg + R, Iv = avg - R;
    return { name, h, b, t, r, A: cm(p.A, 2), Iy: cm(p.Iy, 4), Wy: cm(p.Iy / (h - p.yc), 3), Iz: cm(p.Iz, 4), Wz: cm(p.Iz / (b - p.zc), 3), Iyz: cm(p.Iyz, 4),
      ys: cm(p.yc, 1), zs: cm(p.zc, 1), Iu: cm(Iu, 4), Iv: cm(Iv, 4), iv: cm(Math.sqrt(Iv / p.A), 1), m: r3(p.A * RHO) };
  }
  function rowT(name, h, b, tw, tf, r) {
    const p = props([outlineT(h, b, tw, tf, r)]);
    return { name, h, b, tw, tf, r, A: cm(p.A, 2), Iy: cm(p.Iy, 4), Wy: cm(p.Iy / p.yc, 3), Iz: cm(p.Iz, 4), Wz: cm(p.Iz / (b / 2), 3), ys: cm(h - p.yc, 1), m: r3(p.A * RHO) };
  }
  function rowCHS(D, t) {
    const d = D - 2 * t, A = (PI / 4) * (D * D - d * d), I = (PI / 64) * (D ** 4 - d ** 4);
    return { name: `${D} × ${t}`, D, t, A: cm(A, 2), Iy: cm(I, 4), Wy: cm(I / (D / 2), 3), It: cm(2 * I, 4), iy: cm(Math.sqrt(I / A), 1), m: r3(A * RHO) };
  }
  function rowRHS(h, b, t) {
    const ro = t <= 6 ? 2 * t : t <= 10 ? 2.5 * t : 3 * t, ri = Math.max(ro - t, 0);
    const p = props([roundRect(b, h, ro)], [roundRect(b - 2 * t, h - 2 * t, ri, t, t)]);
    const Am = (b - t) * (h - t) - (4 - PI) * ((ro + ri) / 2) ** 2, pm = 2 * (b + h - 2 * t) - 2 * (4 - PI) * ((ro + ri) / 2);
    return { name: h === b ? `${h} × ${t}` : `${h} × ${b} × ${t}`, h, b, t, A: cm(p.A, 2), Iy: cm(p.Iy, 4), Wy: cm(p.Iy / (h / 2), 3), Iz: cm(p.Iz, 4), Wz: cm(p.Iz / (b / 2), 3),
      It: cm((4 * Am * Am * t) / pm, 4), iy: cm(Math.sqrt(p.Iy / p.A), 1), iz: cm(Math.sqrt(p.Iz / p.A), 1), m: r3(p.A * RHO) };
  }
  const rowRound = (d) => { const A = (PI * d * d) / 4, I = (PI * d ** 4) / 64; return { name: '⌀' + d, D: d, A: cm(A, 2), Iy: cm(I, 4), Wy: cm(I / (d / 2), 3), It: cm(2 * I, 4), m: r3(A * RHO) }; };
  const rowSq = (a) => { const A = a * a, I = a ** 4 / 12; return { name: '□' + a, h: a, b: a, A: cm(A, 2), Iy: cm(I, 4), Wy: cm(I / (a / 2), 3), Iz: cm(I, 4), Wz: cm(I / (a / 2), 3), It: cm(0.1406 * a ** 4, 4), m: r3(A * RHO) }; };
  const rowHex = (s) => { const A = (Math.sqrt(3) / 2) * s * s, I = (5 * Math.sqrt(3) / 144) * s ** 4; return { name: '⬡' + s, s, A: cm(A, 2), Iy: cm(I, 4), Wy: cm(I / (s / 2), 3), Iz: cm(I, 4), Wz: cm(I / (s / Math.sqrt(3)), 3), m: r3(A * RHO) }; };
  const rowFlat = (b, t) => { const A = b * t; return { name: `${b} × ${t}`, h: b, b: t, A: cm(A, 2), Iy: cm((t * b ** 3) / 12, 4), Wy: cm((t * b * b) / 6, 3), Iz: cm((b * t ** 3) / 12, 4), Wz: cm((b * t * t) / 6, 3), m: r3(A * RHO) }; };

  const C = (k, t, u) => (u ? { k, t, u } : { k, t });
  const COLS = {
    I: [C('name', 'Označení'), C('h', 'h', 'mm'), C('b', 'b', 'mm'), C('tw', 't_w', 'mm'), C('tf', 't_f', 'mm'), C('r', 'r', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I_y', 'cm⁴'), C('Wy', 'W_oy', 'cm³'), C('Iz', 'I_z', 'cm⁴'), C('Wz', 'W_oz', 'cm³'), C('iy', 'i_y', 'cm'), C('iz', 'i_z', 'cm'), C('m', 'm', 'kg/m')],
    U: [C('name', 'Označení'), C('h', 'h', 'mm'), C('b', 'b', 'mm'), C('tw', 't_w', 'mm'), C('tf', 't_f', 'mm'), C('r', 'r', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I_y', 'cm⁴'), C('Wy', 'W_oy', 'cm³'), C('Iz', 'I_z', 'cm⁴'), C('Wz', 'W_oz', 'cm³'), C('iy', 'i_y', 'cm'), C('iz', 'i_z', 'cm'), C('ys', 'e_z', 'cm'), C('m', 'm', 'kg/m')],
    L: [C('name', 'Označení'), C('h', 'a', 'mm'), C('b', 'b', 'mm'), C('t', 't', 'mm'), C('r', 'r', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I_y', 'cm⁴'), C('Wy', 'W_oy', 'cm³'), C('Iz', 'I_z', 'cm⁴'), C('Wz', 'W_oz', 'cm³'), C('Iyz', 'D_yz', 'cm⁴'), C('ys', 'e_y', 'cm'), C('zs', 'e_z', 'cm'), C('Iu', 'I_u', 'cm⁴'), C('Iv', 'I_v', 'cm⁴'), C('iv', 'i_v', 'cm'), C('m', 'm', 'kg/m')],
    T: [C('name', 'Označení'), C('h', 'h', 'mm'), C('b', 'b', 'mm'), C('tw', 't_w', 'mm'), C('tf', 't_f', 'mm'), C('r', 'r', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I_y', 'cm⁴'), C('Wy', 'W_oy', 'cm³'), C('Iz', 'I_z', 'cm⁴'), C('Wz', 'W_oz', 'cm³'), C('ys', 'e', 'cm'), C('m', 'm', 'kg/m')],
    CHS: [C('name', 'D × t'), C('D', 'D', 'mm'), C('t', 't', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I', 'cm⁴'), C('Wy', 'W_o', 'cm³'), C('It', 'I_k', 'cm⁴'), C('iy', 'i', 'cm'), C('m', 'm', 'kg/m')],
    RHS: [C('name', 'h × b × t'), C('h', 'h', 'mm'), C('b', 'b', 'mm'), C('t', 't', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I_y', 'cm⁴'), C('Wy', 'W_oy', 'cm³'), C('Iz', 'I_z', 'cm⁴'), C('Wz', 'W_oz', 'cm³'), C('It', 'I_k', 'cm⁴'), C('iy', 'i_y', 'cm'), C('iz', 'i_z', 'cm'), C('m', 'm', 'kg/m')],
    ROUND: [C('name', 'Označení'), C('D', 'd', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I', 'cm⁴'), C('Wy', 'W_o', 'cm³'), C('It', 'I_p', 'cm⁴'), C('m', 'm', 'kg/m')],
    SQ: [C('name', 'Označení'), C('h', 'a', 'mm'), C('b', 'a', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I', 'cm⁴'), C('Wy', 'W_o', 'cm³'), C('Iz', 'I_z', 'cm⁴'), C('Wz', 'W_oz', 'cm³'), C('It', 'I_k', 'cm⁴'), C('m', 'm', 'kg/m')],
    HEX: [C('name', 'Označení'), C('s', 's', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I', 'cm⁴'), C('Wy', 'W_o', 'cm³'), C('Iz', 'I_z', 'cm⁴'), C('Wz', 'W_oz', 'cm³'), C('m', 'm', 'kg/m')],
    FLAT: [C('name', 'b × t'), C('h', 'b', 'mm'), C('b', 't', 'mm'), C('A', 'S', 'cm²'), C('Iy', 'I_y', 'cm⁴'), C('Wy', 'W_oy', 'cm³'), C('Iz', 'I_z', 'cm⁴'), C('Wz', 'W_oz', 'cm³'), C('m', 'm', 'kg/m')],
  };

  /* ---------- rozměrové řady ---------- */
  const IPE = [[80, 46, 3.8, 5.2, 5], [100, 55, 4.1, 5.7, 7], [120, 64, 4.4, 6.3, 7], [140, 73, 4.7, 6.9, 7], [160, 82, 5, 7.4, 9], [180, 91, 5.3, 8, 9],
    [200, 100, 5.6, 8.5, 12], [220, 110, 5.9, 9.2, 12], [240, 120, 6.2, 9.8, 15], [270, 135, 6.6, 10.2, 15], [300, 150, 7.1, 10.7, 15], [330, 160, 7.5, 11.5, 18],
    [360, 170, 8, 12.7, 18], [400, 180, 8.6, 13.5, 21], [450, 190, 9.4, 14.6, 21], [500, 200, 10.2, 16, 21], [550, 210, 11.1, 17.2, 24], [600, 220, 12, 19, 24]];
  const IPN = [[80, 42, 3.9, 5.9, 3.9], [100, 50, 4.5, 6.8, 4.5], [120, 58, 5.1, 7.7, 5.1], [140, 66, 5.7, 8.6, 5.7], [160, 74, 6.3, 9.5, 6.3], [180, 82, 6.9, 10.4, 6.9],
    [200, 90, 7.5, 11.3, 7.5], [220, 98, 8.1, 12.2, 8.1], [240, 106, 8.7, 13.1, 8.7], [260, 113, 9.4, 14.1, 9.4], [280, 119, 10.1, 15.2, 10.1], [300, 125, 10.8, 16.2, 10.8],
    [320, 131, 11.5, 17.3, 11.5], [340, 137, 12.2, 18.3, 12.2], [360, 143, 13, 19.5, 13], [400, 155, 14.4, 21.6, 14.4]];
  const HEA = [[100, 96, 100, 5, 8, 12], [120, 114, 120, 5, 8, 12], [140, 133, 140, 5.5, 8.5, 12], [160, 152, 160, 6, 9, 15], [180, 171, 180, 6, 9.5, 15], [200, 190, 200, 6.5, 10, 18],
    [220, 210, 220, 7, 11, 18], [240, 230, 240, 7.5, 12, 21], [260, 250, 260, 7.5, 12.5, 24], [280, 270, 280, 8, 13, 24], [300, 290, 300, 8.5, 14, 27], [320, 310, 300, 9, 15.5, 27],
    [340, 330, 300, 9.5, 16.5, 27], [360, 350, 300, 10, 17.5, 27], [400, 390, 300, 11, 19, 27], [450, 440, 300, 11.5, 21, 27], [500, 490, 300, 12, 23, 27]];
  const HEB = [[100, 100, 100, 6, 10, 12], [120, 120, 120, 6.5, 11, 12], [140, 140, 140, 7, 12, 12], [160, 160, 160, 8, 13, 15], [180, 180, 180, 8.5, 14, 15], [200, 200, 200, 9, 15, 18],
    [220, 220, 220, 9.5, 16, 18], [240, 240, 240, 10, 17, 21], [260, 260, 260, 10, 17.5, 24], [280, 280, 280, 10.5, 18, 24], [300, 300, 300, 11, 19, 27], [320, 320, 300, 11.5, 20.5, 27],
    [340, 340, 300, 12, 21.5, 27], [360, 360, 300, 12.5, 22.5, 27], [400, 400, 300, 13.5, 24, 27], [450, 450, 300, 14, 26, 27], [500, 500, 300, 14.5, 28, 27]];
  const HEM = [[100, 120, 106, 12, 20, 12], [120, 140, 126, 12.5, 21, 12], [140, 160, 146, 13, 22, 12], [160, 180, 166, 14, 23, 15], [180, 200, 186, 14.5, 24, 15], [200, 220, 206, 15, 25, 18],
    [220, 240, 226, 15.5, 26, 18], [240, 270, 248, 18, 32, 21], [260, 290, 268, 18, 32.5, 24], [280, 310, 288, 18.5, 33, 24], [300, 340, 310, 21, 39, 27], [320, 359, 309, 21, 40, 27],
    [340, 377, 309, 21, 40, 27], [360, 395, 308, 21, 40, 27], [400, 432, 307, 21, 40, 27]];
  const UPE = [[80, 50, 4, 7, 10], [100, 55, 4.5, 7.5, 10], [120, 60, 5, 8, 12], [140, 65, 5, 9, 12], [160, 70, 5.5, 9.5, 12], [180, 75, 5.5, 10.5, 12], [200, 80, 6, 11, 13],
    [220, 85, 6.5, 12, 13], [240, 90, 7, 12.5, 15], [270, 95, 7.5, 13.5, 15], [300, 100, 9.5, 15, 15], [330, 105, 11, 16, 18], [360, 110, 12, 17, 18], [400, 115, 13.5, 18, 18]];
  const UPN = [[50, 38, 5, 7, 7], [65, 42, 5.5, 7.5, 7.5], [80, 45, 6, 8, 8], [100, 50, 6, 8.5, 8.5], [120, 55, 7, 9, 9], [140, 60, 7, 10, 10], [160, 65, 7.5, 10.5, 10.5],
    [180, 70, 8, 11, 11], [200, 75, 8.5, 11.5, 11.5], [220, 80, 9, 12.5, 12.5], [240, 85, 9.5, 13, 13], [260, 90, 10, 14, 14], [280, 95, 10, 15, 15], [300, 100, 10, 16, 16],
    [320, 100, 14, 17.5, 17.5], [350, 100, 14, 16, 16], [380, 102, 13.5, 16, 16], [400, 110, 14, 18, 18]];
  const LEQ = [[20, 3, 3.5], [25, 3, 3.5], [25, 4, 3.5], [30, 3, 5], [30, 4, 5], [35, 4, 5], [40, 4, 6], [40, 5, 6], [45, 4.5, 7], [50, 5, 7], [50, 6, 7], [60, 6, 8],
    [60, 8, 8], [65, 7, 9], [70, 7, 9], [75, 8, 9], [80, 8, 10], [80, 10, 10], [90, 9, 11], [100, 10, 12], [100, 12, 12], [120, 10, 13], [120, 12, 13], [150, 12, 16],
    [150, 15, 16], [160, 15, 17], [180, 16, 18], [200, 16, 18], [200, 20, 18]];
  const LNEQ = [[30, 20, 3, 4], [40, 20, 4, 4], [45, 30, 4, 4.5], [50, 30, 5, 5], [60, 30, 5, 6], [60, 40, 6, 6], [65, 50, 5, 6], [75, 50, 6, 7], [80, 40, 6, 7], [80, 60, 7, 8],
    [100, 50, 6, 8], [100, 65, 7, 10], [100, 75, 8, 10], [120, 80, 8, 11], [125, 75, 8, 11], [150, 75, 9, 10.5], [150, 90, 10, 12], [150, 100, 10, 12], [200, 100, 10, 15]];
  const TEQ = [[30, 4, 4], [35, 4.5, 4.5], [40, 5, 5], [50, 6, 6], [60, 7, 7], [70, 8, 8], [80, 9, 9], [100, 11, 11], [120, 13, 13], [140, 15, 15]];
  const CHS = [[21.3, 2.6], [26.9, 2.6], [33.7, 3.2], [42.4, 3.2], [48.3, 3.2], [48.3, 4], [60.3, 3.2], [60.3, 4], [76.1, 3.2], [76.1, 4], [88.9, 3.2], [88.9, 4], [88.9, 5],
    [101.6, 4], [114.3, 4], [114.3, 5], [139.7, 4], [139.7, 5], [168.3, 5], [168.3, 6.3], [193.7, 6.3], [219.1, 6.3], [219.1, 8], [273, 8], [323.9, 8], [355.6, 8], [406.4, 10]];
  const SHS = [[20, 2], [25, 2], [30, 2], [30, 3], [40, 2], [40, 3], [40, 4], [50, 3], [50, 4], [60, 3], [60, 4], [70, 4], [80, 4], [80, 5], [90, 5], [100, 4], [100, 5], [100, 6],
    [120, 5], [120, 6], [140, 6], [150, 6], [160, 8], [180, 8], [200, 8], [250, 10], [300, 10]];
  const RHS = [[40, 20, 2], [50, 30, 3], [60, 40, 3], [80, 40, 3], [80, 40, 4], [100, 50, 4], [100, 60, 5], [120, 60, 5], [120, 80, 5], [140, 80, 5], [150, 100, 6], [160, 80, 6],
    [200, 100, 6], [200, 100, 8], [250, 150, 8], [300, 200, 10]];
  const ROUND = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 30, 32, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100, 110, 120, 130, 140, 150, 160, 180, 200, 220, 250];
  const SQR = [8, 10, 12, 14, 16, 18, 20, 22, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 120];
  const HEXA = [8, 10, 11, 13, 14, 17, 19, 22, 24, 27, 30, 32, 36, 41, 46, 50, 55, 60, 65, 70];
  const FLAT = [[10, 3], [12, 4], [15, 3], [15, 5], [20, 3], [20, 4], [20, 5], [20, 6], [25, 4], [25, 5], [25, 6], [30, 4], [30, 5], [30, 6], [30, 8], [35, 5], [40, 4], [40, 5], [40, 6],
    [40, 8], [40, 10], [50, 5], [50, 6], [50, 8], [50, 10], [50, 12], [60, 6], [60, 8], [60, 10], [60, 12], [70, 8], [70, 10], [80, 8], [80, 10], [80, 12], [80, 15], [100, 8],
    [100, 10], [100, 12], [100, 15], [100, 20], [120, 10], [120, 12], [120, 15], [120, 20], [150, 10], [150, 12], [150, 15], [150, 20], [200, 10], [200, 15], [200, 20]];

  const S = (o, rows) => Object.assign({ group: 'Hutní profily', units: 'cm' }, o, { cols: COLS[o.shape], rows });
  const series = [
    S({ id: 'IPE', name: 'IPE – tyče průřezu I s rovnoběžnými přírubami', sub: 'I a H profily', norm: 'EN 10365', csn: '42 5553', shape: 'I', keywords: 'ipe nosnik i profil', use: 'Nosníky namáhané ohybem v jedné rovině (stropnice, vaznice, rámy strojů).' }, IPE.map((d) => rowI('IPE ' + d[0], ...d))),
    S({ id: 'IPN', name: 'IPN (I) – tyče průřezu I se šikmými přírubami', sub: 'I a H profily', norm: 'DIN 1025-1, EN 10365', csn: '42 5550', shape: 'I', keywords: 'ipn i normalni', use: 'Starší řada I nosníků; úkos přírub 14 %, t_f měřeno ve čtvrtině šířky příruby.' }, IPN.map((d) => rowIt('IPN ' + d[0], ...d))),
    S({ id: 'HEA', name: 'HEA – široké tyče průřezu H, lehká řada', sub: 'I a H profily', norm: 'EN 10365 (DIN 1025-3)', csn: '', shape: 'I', keywords: 'hea ipbl h profil sloup', use: 'Sloupy a nosníky s vyšší únosností při omezené výšce.' }, HEA.map((d) => rowI('HEA ' + d[0], ...d.slice(1)))),
    S({ id: 'HEB', name: 'HEB – široké tyče průřezu H, normální řada', sub: 'I a H profily', norm: 'EN 10365 (DIN 1025-2)', csn: '', shape: 'I', keywords: 'heb ipb h profil sloup', use: 'Sloupy, jeřábové dráhy, silně zatížené nosníky.' }, HEB.map((d) => rowI('HEB ' + d[0], ...d.slice(1)))),
    S({ id: 'HEM', name: 'HEM – široké tyče průřezu H, zesílená řada', sub: 'I a H profily', norm: 'EN 10365 (DIN 1025-4)', csn: '', shape: 'I', keywords: 'hem ipbv h profil', use: 'Velmi silně zatížené sloupy a nosníky.' }, HEM.map((d) => rowI('HEM ' + d[0], ...d.slice(1)))),
    S({ id: 'UPE', name: 'UPE – tyče průřezu U s rovnoběžnými přírubami', sub: 'U profily', norm: 'EN 10365', csn: '', shape: 'U', keywords: 'upe u profil', use: 'Rámy, pojezdy, konzoly; snadné spojování rovnými přírubami.' }, UPE.map((d) => rowU('UPE ' + d[0], ...d))),
    S({ id: 'UPN', name: 'UPN (U) – tyče průřezu U se šikmými přírubami', sub: 'U profily', norm: 'DIN 1026-1, EN 10365', csn: '42 5570', shape: 'U', keywords: 'upn u normalni', use: 'Klasické U profily; úkos přírub 8 %, t_f měřeno v polovině šířky příruby.' }, UPN.map((d) => rowUt('UPN ' + d[0], ...d))),
    S({ id: 'LR', name: 'L – úhelníky rovnoramenné', sub: 'Úhelníky L', norm: 'EN 10056-1', csn: '42 5541', shape: 'L', keywords: 'l uhelnik rovnoramenny', use: 'Výztuhy, rámy, příhradové konstrukce.' }, LEQ.map((d) => rowL(`L ${d[0]} × ${d[0]} × ${d[1]}`, d[0], d[0], d[1], d[2]))),
    S({ id: 'LN', name: 'L – úhelníky nerovnoramenné', sub: 'Úhelníky L', norm: 'EN 10056-1', csn: '42 5545', shape: 'L', keywords: 'l uhelnik nerovnoramenny', use: 'Výztuhy a konzoly s rozdílnými rameny.' }, LNEQ.map((d) => rowL(`L ${d[0]} × ${d[1]} × ${d[2]}`, d[0], d[1], d[2], d[3]))),
    S({ id: 'T', name: 'T – tyče průřezu T rovnoramenné', sub: 'T profily', norm: 'EN 10055', csn: '42 5548', shape: 'T', keywords: 't profil tyc', use: 'Výztuhy, vodicí lišty, rámy oken.' }, TEQ.map((d) => rowT(`T ${d[0]}`, d[0], d[0], d[1], d[1], d[2]))),
    S({ id: 'CHS', name: 'Trubky kruhové ocelové (konstrukční)', sub: 'Trubky', norm: 'EN 10210-2, EN 10219-2', csn: '', shape: 'CHS', keywords: 'trubka kruhova chs bezesva svarovana', use: 'Sloupy, zábradlí, rámy, hřídele (dutá hřídel).' }, CHS.map((d) => rowCHS(...d))),
    S({ id: 'SHS', name: 'Jekly čtvercové (uzavřené profily)', sub: 'Trubky', norm: 'EN 10219-2', csn: '', shape: 'RHS', keywords: 'jekl jakl ctvercovy shs uzavreny profil', use: 'Rámy strojů a konstrukcí; vysoká torzní tuhost.' }, SHS.map((d) => rowRHS(d[0], d[0], d[1]))),
    S({ id: 'RHS', name: 'Jekly obdélníkové (uzavřené profily)', sub: 'Trubky', norm: 'EN 10219-2', csn: '', shape: 'RHS', keywords: 'jekl jakl obdelnikovy rhs uzavreny profil', use: 'Rámy, nosníky, příčníky.' }, RHS.map((d) => rowRHS(...d))),
    S({ id: 'KR', name: 'Tyče kruhové válcované za tepla', sub: 'Tyče a pásovina', norm: 'EN 10060', csn: '42 5510', shape: 'ROUND', keywords: 'kulatina tyc kruhova', use: 'Polotovar pro hřídele, čepy a soustružené díly.' }, ROUND.map(rowRound)),
    S({ id: 'CTV', name: 'Tyče čtvercové válcované za tepla', sub: 'Tyče a pásovina', norm: 'EN 10059', csn: '42 5520', shape: 'SQ', keywords: 'ctyrhran tyc ctvercova', use: 'Polotovar pro frézované díly, klíny, vodítka.' }, SQR.map(rowSq)),
    S({ id: 'SH6', name: 'Tyče šestihranné', sub: 'Tyče a pásovina', norm: 'EN 10061', csn: '', shape: 'HEX', keywords: 'sestihran tyc', use: 'Polotovar pro matice, šrouby a soustružené díly.' }, HEXA.map(rowHex)),
    S({ id: 'PAS', name: 'Ocel plochá (pásovina) válcovaná za tepla', sub: 'Tyče a pásovina', norm: 'EN 10058', csn: '42 5522', shape: 'FLAT', keywords: 'pasovina plochac plocha ocel', use: 'Výztuhy, konzoly, příložky, svařence.' }, FLAT.map((d) => rowFlat(...d))),
  ];
  SK.fallback.profiles.series = series;
  const P = SK.normProfiles(SK.fallback.profiles);
  SK.data.profiles = P.profiles;
  SK.data.profileSeries = P.meta;
  SK.geom = { props, polyRaw, arc, outlineI, outlineU, outlineL, outlineT, roundRect };
})();
