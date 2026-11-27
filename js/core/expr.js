/* ==========================================================================
   Strojařské výpočty – BEZPEČNÝ VYHODNOCOVAČ VÝRAZŮ (bez eval)
   Podporuje: + − * / % ^, porovnání, && || !, a ? b : c, pole [..],
   přístup k vlastnostem (mat.Re, prof.Wy), funkce z bílé listiny.
   ========================================================================== */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});
  const D2R = Math.PI / 180;

  const FN = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, atan2: Math.atan2,
    sind: (x) => Math.sin(x * D2R), cosd: (x) => Math.cos(x * D2R), tand: (x) => Math.tan(x * D2R),
    asind: (x) => Math.asin(x) / D2R, acosd: (x) => Math.acos(x) / D2R, atand: (x) => Math.atan(x) / D2R,
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    sqrt: Math.sqrt, cbrt: Math.cbrt, pow: Math.pow, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10, log10: Math.log10,
    min: (...a) => Math.min(...a.flat()), max: (...a) => Math.max(...a.flat()), sum: (...a) => a.flat().reduce((s, x) => s + x, 0),
    floor: Math.floor, ceil: Math.ceil, sign: Math.sign, hypot: Math.hypot, rad: (x) => x * D2R, deg: (x) => x / D2R,
    round: (x, d = 0) => { const f = 10 ** d; return Math.round(x * f) / f; },
    ceilTo: (x, s) => Math.ceil(x / s - 1e-9) * s, floorTo: (x, s) => Math.floor(x / s + 1e-9) * s,
    clamp: (x, a, b) => Math.min(Math.max(x, a), b),
    /** if(podm1, a, podm2, b, …, jinak) */
    if: null,
    /** nejbližší vyšší hodnota z normalizované řady: std(x, 'd'|'pin'|'flat'|'wire'|'key'|[pole]) */
    std: (x, s = 'd') => {
      const L = Array.isArray(s) ? s : { d: SK.data.stdD, pin: SK.data.stdPin, flat: SK.data.stdFlat, wire: SK.data.stdWire, key: SK.data.keyLengths, m: SK.data.modules.I }[s] || SK.data.stdD;
      const r = L.slice().sort((a, b) => a - b).find((v) => v >= x - 1e-9);
      return r === undefined ? NaN : r;
    },
    interp: (x, xs, ys) => SK.interp(x, xs, ys),
    isnum: (x) => typeof x === 'number' && isFinite(x),
  };
  const CONST = { pi: Math.PI, PI: Math.PI, e: Math.E, g: 9.80665, true: 1, false: 0 };

  /* ---------------- lexer ---------------- */
  function lex(src) {
    const t = [];
    let i = 0;
    const s = String(src);
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      const prev = t[t.length - 1];
      const afterOperand = prev && (prev.k === 'id' || prev.k === 'num' || (prev.k === 'op' && (prev.v === ')' || prev.v === ']')));
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || '') && !afterOperand)) {
        const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(i));
        if (!m) throw new Error('Neplatné číslo na pozici ' + i);
        t.push({ k: 'num', v: Number(m[0]) }); i += m[0].length; continue;
      }
      if (/[A-Za-z_À-ɏ]/.test(c)) {
        const m = /^[A-Za-z_À-ɏ][A-Za-z0-9_À-ɏ]*/.exec(s.slice(i));
        t.push({ k: 'id', v: m[0] }); i += m[0].length; continue;
      }
      if (c === '"' || c === "'") {
        const j = s.indexOf(c, i + 1);
        if (j < 0) throw new Error('Neukončený řetězec');
        t.push({ k: 'str', v: s.slice(i + 1, j) }); i = j + 1; continue;
      }
      const two = s.slice(i, i + 2);
      if (['<=', '>=', '==', '!=', '&&', '||', '**'].includes(two)) { t.push({ k: 'op', v: two === '**' ? '^' : two }); i += 2; continue; }
      if ('+-*/%^<>!?:(),[].'.includes(c)) { t.push({ k: 'op', v: c }); i++; continue; }
      if (c === '·' || c === '×') { t.push({ k: 'op', v: '*' }); i++; continue; }
      throw new Error('Neočekávaný znak „' + c + '“');
    }
    t.push({ k: 'end' });
    return t;
  }

  /* ---------------- parser (rekurzivní sestup) ---------------- */
  function parse(src) {
    const T = lex(src);
    let p = 0;
    const peek = () => T[p];
    const isOp = (v) => T[p].k === 'op' && T[p].v === v;
    const eat = (v) => { if (!isOp(v)) throw new Error('Očekáváno „' + v + '“'); p++; };
    function expr() { return ternary(); }
    function ternary() {
      const c = or();
      if (isOp('?')) { p++; const a = expr(); eat(':'); const b = expr(); return { t: '?', c, a, b }; }
      return c;
    }
    const bin = (next, ops) => () => {
      let l = next();
      while (T[p].k === 'op' && ops.includes(T[p].v)) { const o = T[p++].v; l = { t: 'b', o, l, r: next() }; }
      return l;
    };
    function unary() {
      if (T[p].k === 'op' && ['-', '+', '!'].includes(T[p].v)) { const o = T[p++].v; return { t: 'u', o, a: unary() }; }
      return power();
    }
    function power() {
      const b = postfix();
      if (isOp('^')) { p++; return { t: 'b', o: '^', l: b, r: unary() }; }
      return b;
    }
    const mul = bin(unary, ['*', '/', '%']);
    const add = bin(mul, ['+', '-']);
    const cmp = bin(add, ['<', '<=', '>', '>=', '==', '!=']);
    const and = bin(cmp, ['&&']);
    const or = bin(and, ['||']);
    function postfix() {
      let n = primary();
      for (;;) {
        if (isOp('.')) { p++; const id = T[p++]; if (id.k !== 'id') throw new Error('Očekáván název vlastnosti'); n = { t: 'm', o: n, k: id.v }; }
        else if (isOp('[')) { p++; const k = expr(); eat(']'); n = { t: 'i', o: n, k }; }
        else if (isOp('(')) {
          if (n.t !== 'v') throw new Error('Volat lze jen funkce');
          p++;
          const args = [];
          if (!isOp(')')) { args.push(expr()); while (isOp(',')) { p++; args.push(expr()); } }
          eat(')');
          n = { t: 'f', n: n.n, args };
        } else return n;
      }
    }
    function primary() {
      const k = peek();
      if (k.k === 'num') { p++; return { t: 'n', v: k.v }; }
      if (k.k === 'str') { p++; return { t: 's', v: k.v }; }
      if (k.k === 'id') { p++; return { t: 'v', n: k.v }; }
      if (isOp('(')) { p++; const e = expr(); eat(')'); return e; }
      if (isOp('[')) {
        p++;
        const items = [];
        if (!isOp(']')) { items.push(expr()); while (isOp(',')) { p++; items.push(expr()); } }
        eat(']');
        return { t: 'a', items };
      }
      throw new Error(k.k === 'end' ? 'Neočekávaný konec výrazu' : 'Neočekávaný symbol „' + (k.v || '') + '“');
    }
    const ast = expr();
    if (T[p].k !== 'end') throw new Error('Nadbytečný text za výrazem');
    return ast;
  }

  const BAD = { __proto__: 1, constructor: 1, prototype: 1 };
  const own = (o, k) => {
    if (o === null || o === undefined) throw new Error('Nelze číst „' + k + '“ z prázdné hodnoty');
    if (BAD[k]) throw new Error('Nepovolená vlastnost');
    return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
  };

  function ev(n, sc) {
    switch (n.t) {
      case 'n': case 's': return n.v;
      case 'a': return n.items.map((x) => ev(x, sc));
      case 'v':
        if (Object.prototype.hasOwnProperty.call(sc, n.n)) return sc[n.n];
        if (Object.prototype.hasOwnProperty.call(CONST, n.n)) return CONST[n.n];
        throw new Error('Neznámá proměnná „' + n.n + '“');
      case 'm': return own(ev(n.o, sc), n.k);
      case 'i': { const o = ev(n.o, sc); const k = ev(n.k, sc); return Array.isArray(o) ? o[k] : own(o, String(k)); }
      case 'u': { const a = ev(n.a, sc); return n.o === '-' ? -a : n.o === '+' ? +a : !a ? 1 : 0; }
      case '?': return ev(n.c, sc) ? ev(n.a, sc) : ev(n.b, sc);
      case 'f': {
        if (n.n === 'if') {
          const a = n.args;
          for (let i = 0; i + 1 < a.length; i += 2) if (ev(a[i], sc)) return ev(a[i + 1], sc);
          return a.length % 2 ? ev(a[a.length - 1], sc) : NaN;
        }
        const f = FN[n.n];
        if (!f) throw new Error('Neznámá funkce „' + n.n + '“');
        return f(...n.args.map((x) => ev(x, sc)));
      }
      case 'b': {
        if (n.o === '&&') return ev(n.l, sc) && ev(n.r, sc) ? 1 : 0;
        if (n.o === '||') return ev(n.l, sc) || ev(n.r, sc) ? 1 : 0;
        const l = ev(n.l, sc), r = ev(n.r, sc);
        switch (n.o) {
          case '+': return typeof l === 'string' || typeof r === 'string' ? String(l) + String(r) : l + r;
          case '-': return l - r; case '*': return l * r; case '/': return l / r; case '%': return l % r; case '^': return Math.pow(l, r);
          case '<': return l < r ? 1 : 0; case '<=': return l <= r ? 1 : 0; case '>': return l > r ? 1 : 0; case '>=': return l >= r ? 1 : 0;
          case '==': return l == r ? 1 : 0; // eslint-disable-line eqeqeq
          case '!=': return l != r ? 1 : 0; // eslint-disable-line eqeqeq
        }
      }
    }
    throw new Error('Chyba výrazu');
  }

  function idents(n, out = new Set()) {
    if (!n || typeof n !== 'object') return out;
    if (n.t === 'v') out.add(n.n);
    ['l', 'r', 'a', 'b', 'c', 'o', 'k'].forEach((k) => { if (n[k] && typeof n[k] === 'object') idents(n[k], out); });
    (n.args || n.items || []).forEach((x) => idents(x, out));
    return out;
  }

  const cache = new Map();
  SK.expr = {
    FN: Object.keys(FN),
    parse(src) {
      if (cache.has(src)) return cache.get(src);
      const a = parse(src);
      if (cache.size > 2000) cache.clear();
      cache.set(src, a);
      return a;
    },
    eval(src, scope) { return ev(this.parse(src), scope || {}); },
    idents(src) { return [...idents(this.parse(src))]; },
    check(src) { try { this.parse(src); return null; } catch (e) { return e.message; } },
  };
})();
