/**
 * frac-wall-core.js — 分數牆誠實核心（Polypad / PhET Equality Lab）.
 *
 * Same whole. Expand (rename) does not change value or number-line position.
 * More cuts → thinner equal segments. Never scaleMax-fit the bar to the data.
 */
window.MathFracWallCore = (function () {
  'use strict';

  function num(v) {
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function gcd(a, b) {
    a = Math.abs(Math.floor(num(a)));
    b = Math.abs(Math.floor(num(b)));
    if (a === 0 && b === 0) return 1;
    while (b) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  /** n/d → kn/kd. Length of the shaded part must not change. */
  function expand(n, d, k) {
    k = Math.floor(num(k));
    if (k < 1) k = 1;
    n = Math.floor(num(n));
    d = Math.floor(num(d));
    if (d < 1) d = 1;
    if (n < 0) n = 0;
    return { n: n * k, d: d * k };
  }

  function valueOf(n, d) {
    d = num(d);
    if (d === 0) return 0;
    return num(n) / d;
  }

  function equalValue(n1, d1, n2, d2) {
    return Math.floor(num(n1)) * Math.floor(num(d2) || 1) ===
      Math.floor(num(n2)) * Math.floor(num(d1) || 1);
  }

  /**
   * Position on a 0…maxWholes number line (default max = 1).
   * Same value + more cuts → same position.
   */
  function linePos(n, d, maxWholes) {
    var max = maxWholes == null ? 1 : num(maxWholes);
    if (max <= 0) max = 1;
    var v = valueOf(n, d) / max;
    if (v < 0) return 0;
    if (v > 1) return 1;
    return v;
  }

  /** Segment width on a fixed whole. Smaller unit (larger d) → thinner cell. */
  function segWidthPx(d, wholePx) {
    d = Math.max(1, Math.floor(num(d)) || 1);
    var w = num(wholePx);
    if (!(w > 0)) w = 280;
    return w / d;
  }

  /** Tick values 0, 1/d, 2/d, … maxWholes. */
  function ticks(d, maxWholes) {
    d = Math.max(1, Math.floor(num(d)) || 1);
    var max = maxWholes == null ? 1 : num(maxWholes);
    if (max <= 0) max = 1;
    var total = Math.round(d * max);
    var out = [];
    var i;
    for (i = 0; i <= total; i++) out.push(i / d);
    return out;
  }

  function snapTick(pos, d, maxWholes) {
    var max = maxWholes == null ? 1 : num(maxWholes);
    if (max <= 0) max = 1;
    d = Math.max(1, Math.floor(num(d)) || 1);
    var t = num(pos);
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    var tick = Math.round(t * d * max);
    var cap = d * max;
    if (tick < 0) tick = 0;
    if (tick > cap) tick = cap;
    return tick;
  }

  /** Shaded length on a fixed whole. Equal values → same px. */
  function shadedWidthPx(n, d, wholePx) {
    return num(n) * segWidthPx(d, wholePx);
  }

  /** Polypad stack: keep the pre-expand row; value and shaded length stay. */
  function stackAfterExpand(n, d, k) {
    var before = { n: Math.floor(num(n)), d: Math.max(1, Math.floor(num(d))) };
    var after = expand(before.n, before.d, k);
    return {
      before: before,
      after: after,
      sameValue: equalValue(before.n, before.d, after.n, after.d),
      sameLength: shadedWidthPx(before.n, before.d, 280) === shadedWidthPx(after.n, after.d, 280)
    };
  }

  function assert(ok, msg) {
    if (!ok) throw new Error('MathFracWallCore assertion failed: ' + msg);
  }

  var e2 = expand(1, 2, 2);
  var e3 = expand(1, 2, 3);
  assert(e2.n === 2 && e2.d === 4, 'expand 1/2 ×2 → 2/4');
  assert(e3.n === 3 && e3.d === 6, 'expand 1/2 ×3 → 3/6');
  assert(equalValue(1, 2, 2, 4) === true, '1/2 = 2/4');
  assert(equalValue(1, 2, 1, 3) === false, '1/2 ≠ 1/3');
  assert(linePos(1, 2) === linePos(2, 4), 'same value, same line position');
  assert(linePos(1, 2) === 0.5, '1/2 is halfway');
  assert(segWidthPx(4, 280) < segWidthPx(2, 280), 'more cuts → thinner cells');
  assert(segWidthPx(2, 280) * 2 === 280, 'whole width is constant');
  assert(ticks(2, 1).join(',') === '0,0.5,1', 'ticks for halves');
  assert(snapTick(0.49, 4) === 2, 'snap 0.49 on fourths → 2/4');
  assert(shadedWidthPx(1, 2, 280) === shadedWidthPx(2, 4, 280), '1/2 and 2/4 same shaded px');
  var st = stackAfterExpand(1, 2, 2);
  assert(st.sameValue && st.sameLength && st.after.n === 2 && st.after.d === 4, 'stack expand keeps length');

  return {
    gcd: gcd,
    expand: expand,
    valueOf: valueOf,
    equalValue: equalValue,
    linePos: linePos,
    segWidthPx: segWidthPx,
    shadedWidthPx: shadedWidthPx,
    stackAfterExpand: stackAfterExpand,
    ticks: ticks,
    snapTick: snapTick
  };
})();
