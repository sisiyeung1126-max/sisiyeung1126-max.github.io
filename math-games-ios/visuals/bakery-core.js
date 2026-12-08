/**
 * bakery-core.js — 通分烘焙坊核心邏輯（5N2）。
 *
 * 提供異分母分數加減所需的最小公倍數、等值分數與約分工具。
 */
window.MathBakeryCore = (function () {
  'use strict';

  function int(v) {
    return Math.floor(Number(v) || 0);
  }

  function gcd(a, b) {
    a = Math.abs(int(a));
    b = Math.abs(int(b));
    if (a === 0 && b === 0) return 1;
    while (b) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    a = Math.abs(int(a));
    b = Math.abs(int(b));
    if (!a || !b) return 0;
    return Math.abs(a / gcd(a, b) * b);
  }

  function lcmMany(arr) {
    if (!arr || !arr.length) return 1;
    var out = Math.abs(int(arr[0]));
    for (var i = 1; i < arr.length; i++) out = lcm(out, arr[i]);
    return out;
  }

  function simplify(n, d) {
    n = int(n);
    d = int(d);
    if (d === 0) d = 1;
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  function toEquiv(n, d, commonDen) {
    n = int(n);
    d = int(d);
    commonDen = int(commonDen);
    if (d <= 0 || commonDen <= 0) return null;
    if (commonDen % d !== 0) return null;
    var k = commonDen / d;
    return { n: n * k, d: commonDen };
  }

  function isCommonMultiple(d1, d2, m) {
    d1 = int(d1);
    d2 = int(d2);
    m = int(m);
    return d1 > 0 && d2 > 0 && m > 0 && m % d1 === 0 && m % d2 === 0;
  }

  function multiplesUpTo(d, max) {
    d = int(d);
    max = int(max);
    var out = [];
    if (d <= 0 || max < d) return out;
    for (var v = d; v <= max; v += d) out.push(v);
    return out;
  }

  function suggestChoices(d1, d2) {
    d1 = Math.abs(int(d1));
    d2 = Math.abs(int(d2));
    if (!d1 || !d2) return [];
    var base = lcm(d1, d2);
    var limit = Math.max(24, Math.min(36, base * 2));
    if (base > limit) limit = base;
    var chosen = [];
    var seen = {};
    var maxOrig = Math.max(d1, d2);

    function add(v) {
      v = int(v);
      if (v <= 1 || v > limit || seen[v] || chosen.length >= 6) return;
      seen[v] = true;
      chosen.push(v);
    }

    // 1. Always include the LCM and one larger common multiple so kids see any common multiple works.
    add(base);
    add(base * 2);

    // 2. Include the classic naive-sum misconception (d1 + d2) when distinct.
    if (d1 + d2 > maxOrig) add(d1 + d2);

    // 3. Include single-side multiples so kids can test & see why only one bar divides evenly.
    var a = multiplesUpTo(d1, limit);
    var b = multiplesUpTo(d2, limit);
    var i;
    for (i = 1; i < a.length && chosen.length < 5; i++) {
      if (a[i] > maxOrig && a[i] !== base && a[i] !== base * 2) { add(a[i]); break; }
    }
    for (i = 1; i < b.length && chosen.length < 6; i++) {
      if (b[i] > maxOrig && b[i] !== base && b[i] !== base * 2) { add(b[i]); break; }
    }
    for (i = 1; i < a.length && chosen.length < 6; i++) {
      if (a[i] > maxOrig) add(a[i]);
    }
    for (i = 1; i < b.length && chosen.length < 6; i++) {
      if (b[i] > maxOrig) add(b[i]);
    }
    add(base - 1);
    add(base + 1);
    add(base * 3);
    for (i = 2; i <= limit && chosen.length < 6; i++) add(i);

    return chosen.sort(function (x, y) { return x - y; });
  }

  function compute(aN, aD, bN, bD, op) {
    aN = int(aN);
    aD = int(aD);
    bN = int(bN);
    bD = int(bD);
    if (aD <= 0 || bD <= 0 || (op !== '+' && op !== '-')) return null;
    var common = lcm(aD, bD);
    var aEq = toEquiv(aN, aD, common);
    var bEq = toEquiv(bN, bD, common);
    if (!aEq || !bEq) return null;
    var resultN = op === '+' ? aEq.n + bEq.n : aEq.n - bEq.n;
    if (op === '-' && resultN < 0) return null;
    var resultD = common;
    return {
      common: common,
      aEq: aEq,
      bEq: bEq,
      resultN: resultN,
      resultD: resultD,
      simplified: simplify(resultN, resultD)
    };
  }

  return {
    gcd: gcd,
    lcm: lcm,
    lcmMany: lcmMany,
    simplify: simplify,
    toEquiv: toEquiv,
    isCommonMultiple: isCommonMultiple,
    multiplesUpTo: multiplesUpTo,
    suggestChoices: suggestChoices,
    compute: compute
  };
})();
