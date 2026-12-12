/**
 * balance-scale.js — 天平 model for equations (CRA: 「等式 = 兩邊一樣重」).
 */
var MathBalanceScale = (function(){
  'use strict';

  function t(zh, sc, en) {
    if (window.HKCi18n && HKCi18n.t) return HKCi18n.t(zh, sc, en);
    if (window.UnitCommon && UnitCommon.t) return UnitCommon.t(zh, sc, en);
    try { if (localStorage.getItem('lang') === 'en') return (en != null && en !== '') ? en : zh; } catch (e) {}
    try { if (localStorage.getItem('lang') === 'sc') return (sc != null && sc !== '') ? sc : zh; } catch (e2) {}
    return zh;
  }

  function n0(v) {
    if (v == null || v === '') return 0;
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function injectCSS(){
    if (document.getElementById('mathBalanceCSS')) return;
    var css = document.createElement('style');
    css.id = 'mathBalanceCSS';
    css.textContent =
      '.mbs-wrap{text-align:center;padding:8px 0}' +
      '.mbs-goal{display:inline-block;margin:0 auto 6px;padding:5px 12px;border-radius:999px;background:#e8f3fd;border:1.5px solid #90caf9;color:#0d3b66;font-size:.82rem;font-weight:900;line-height:1.4}' +
      '.mbs-svg{max-width:320px;width:100%;height:auto;display:block;margin:0 auto;transform-origin:50% 18%}' +
      '.mbs-svg.mbs-tilt{animation:mbs-tilt .45s ease}' +
      '@keyframes mbs-tilt{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}65%{transform:rotate(3.5deg)}}' +
      '.mbs-eq{font-size:1.12rem;font-weight:900;color:#143a57;margin-top:6px;font-variant-numeric:tabular-nums}' +
      '.mbs-hole-tip{display:none;margin:6px auto;max-width:340px;padding:6px 10px;border-radius:10px;background:#eef7fd;border:1.5px dashed #42a5f5;color:#0d47a1;font-size:.8rem;font-weight:800;line-height:1.4}' +
      '.mbs-hole-tip.show{display:block}' +
      '.mbs-tape{margin:8px auto 6px;max-width:340px;padding:8px 11px;border-radius:12px;background:#fff;border:1.5px solid #d2e4f4;text-align:left;font-size:.82rem;font-weight:800;color:#1b4365;line-height:1.6}' +
      '.mbs-tape-row{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #e3eff9;padding:2px 0}' +
      '.mbs-tape-row:last-child{border-bottom:none;color:#0d47a1;font-weight:900}' +
      '.mbs-tape-op{color:#546e7a}' +
      '.mbs-combine-hint,.mbs-cap{font-size:.84rem;color:#334e68;margin:4px 0;font-weight:700;line-height:1.45}' +
      '.mbs-log{font-size:.86rem;color:#1565C0;min-height:20px;margin:6px 0;font-weight:800;line-height:1.45}' +
      '.mbs-btns{display:flex;flex-direction:column;gap:8px;max-width:300px;margin:0 auto}' +
      '.mbs-btns .btn-primary,.mbs-btns .btn-secondary{min-height:44px}' +
      '.mbs-btns .btn-primary:disabled{opacity:.42;cursor:default}' +
      '.mbs-found{font-size:1.25rem;font-weight:900;color:#1565C0;text-align:center;padding:10px;background:#e3f2fd;border-radius:12px;border:1.5px solid #90caf9}' +
      '.mbs-check{margin-top:8px;font-size:.88rem;font-weight:800;color:#2e7d32}' +
      '.mbs-one.is-lift,.mbs-x.is-lift{opacity:.28}.mbs-one{cursor:pointer;pointer-events:all}.mbs-one circle,.mbs-one text{pointer-events:none}' +
      '.mbs-hint-bad{color:#c62828;font-weight:800;font-size:.84rem;margin:4px 0}' +
      '.mbs-expr-card{display:inline-flex;flex-direction:column;align-items:center;gap:6px;max-width:320px;width:100%;margin:0 auto;padding:10px 12px;border-radius:14px;background:linear-gradient(155deg,#eef3ff,#fffaf0);border:1.5px solid #9fa8da;box-sizing:border-box}' +
      '.mbs-expr-row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}' +
      '.mbs-box{min-width:34px;height:34px;padding:0 6px;border-radius:8px;background:linear-gradient(160deg,#42a5f5,#1976d2);border:2px solid #0d47a1;color:#fff;font-weight:900;font-size:1rem;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}' +
      '.mbs-box.open{background:#e8f5e9;border-color:#2e7d32;color:#1b5e20}' +
      '.mbs-box.take{background:#eef7fd;border-style:dashed;border-color:#1565c0;color:#1565c0}' +
      '.mbs-chip{min-width:32px;height:32px;padding:0 9px;border-radius:999px;background:#ffd54f;border:2px solid #ef6c00;color:#143a57;font-weight:900;font-size:.94rem;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}' +
      '.mbs-chip.sub{background:#eef7fd;border-style:dashed;border-color:#1565c0;color:#1565c0}' +
      '.mbs-chip.total{background:#fff3e0;border-color:#e65100;color:#bf360c}' +
      '.mbs-op{font-weight:900;font-size:1.05rem;color:#3949ab;padding:0 2px}' +
      '.mbs-split{display:inline-flex;align-items:center;gap:4px;padding:5px 8px;border-radius:10px;border:1.8px dashed #1565c0;background:#f7fbff}' +
      '.mbs-share{min-width:26px;height:26px;padding:0 5px;border-radius:6px;border:1.5px solid #5c6bc0;background:#e8eaf6;color:#1a237e;font-weight:900;font-size:.82rem;display:inline-flex;align-items:center;justify-content:center}' +
      '.mbs-eval-tag{display:inline-block;padding:3px 10px;border-radius:999px;background:#e8eaf6;border:1.5px solid #7986cb;color:#1a237e;font-weight:900;font-size:.88rem;font-variant-numeric:tabular-nums}' +
      '.mbs-expr-note{font-size:.8rem;font-weight:800;color:#334e68;line-height:1.35}' +
      '.mbs-div-bar{display:inline-flex;align-items:stretch;border:2px solid #0d47a1;border-radius:9px;overflow:hidden;background:#e3f2fd}' +
      '.mbs-div-cell{min-width:26px;height:30px;padding:0 5px;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:.82rem;color:#0d47a1;border-right:1.5px dashed #64b5f6}' +
      '.mbs-div-cell:last-child{border-right:none}' +
      '.mbs-div-cell.pick{background:#1976d2;color:#fff}' +
      '.mbs-div-brace{font-size:.76rem;font-weight:900;color:#0d47a1;margin-bottom:2px}' +
      '@media(prefers-reduced-motion:reduce){.mbs-one.is-lift,.mbs-x.is-lift{opacity:.4}.mbs-svg.mbs-tilt{animation:none}}';
    document.head.appendChild(css);
  }

  var BY = 30, LCX = 78, RCX = 222;

  function svT(x, y, s, fill, sz){
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (sz || 12) + '" fill="' + fill + '" font-weight="900">' + s + '</text>';
  }
  function svPanBase(cx, cy, rx){
    return '<line x1="' + cx + '" y1="' + BY + '" x2="' + cx + '" y2="' + (cy - 11) + '" stroke="#546e7a" stroke-width="2.6"/>' +
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx || 66) + '" ry="11" fill="#dbe7f0" stroke="#455a64" stroke-width="2"/>';
  }
  function calcRows(list, pr){ return (!list || !list.length) ? 1 : Math.max(1, Math.ceil(list.length / (pr || 5))); }

  function pan(cx, cy, list, view){
    view = view || {};
    var g = svPanBase(cx, cy, 66);
    var n = list.length, pr = view.perRow || 5, sx = pr >= 6 ? 20 : 23, i;
    for (i = 0; i < n; i++) {
      var row = Math.floor(i / pr), col = i % pr, rc = Math.min(pr, n - row * pr);
      var bx = cx - (rc * sx) / 2 + col * sx + 1, by = cy - 30 - row * 21;
      var it = list[i], cls = (it.t === 'x' ? 'mbs-x' : 'mbs-one') + (it.lift ? ' is-lift' : '');
      if (it.t === 'sep') {
        g += svT(bx + 9, by + 14, it.op || '+', '#c62828', 14);
      } else if (it.t === 'x') {
        g += '<g class="' + cls + '" data-kind="x" data-pan="' + (view.pan || '') + '">' +
          '<rect x="' + bx + '" y="' + by + '" width="18" height="18" rx="4" fill="' + (it.g === 1 ? '#5e35b1' : '#1976d2') + '" stroke="' + (it.g === 1 ? '#311b92' : '#0d47a1') + '" stroke-width="1.5"/>' +
          svT(bx + 9, by + 13, view.varName || 'x', '#fff') + '</g>';
      } else if (it.t === 'hole' || it.t === 'hole10') {
        g += '<g class="mbs-hole" data-kind="hole">';
        g += it.t === 'hole10'
          ? '<rect x="' + (bx - 1) + '" y="' + by + '" width="21" height="18" rx="4" fill="#eef7fd" stroke="#1565c0" stroke-width="1.6" stroke-dasharray="3 2"/>' + svT(bx + 9.5, by + 13, '−10', '#1565c0')
          : '<circle cx="' + (bx + 9) + '" cy="' + (by + 9) + '" r="9" fill="#eef7fd" stroke="#1565c0" stroke-width="1.6" stroke-dasharray="3 2"/>' + svT(bx + 9, by + 13, '−', '#1565c0');
        g += '</g>';
      } else if (it.t === '10') {
        g += '<g class="' + cls + '" data-kind="10" data-pan="' + (view.pan || '') + '">' +
          '<rect x="' + (bx - 1) + '" y="' + by + '" width="21" height="18" rx="4" fill="#ffb300" stroke="#e65100" stroke-width="1.5"/>' +
          svT(bx + 9.5, by + 13, '10', '#143a57') + '</g>';
      } else {
        g += '<g class="' + cls + '" data-kind="1" data-pan="' + (view.pan || '') + '" data-hit="1">' +
          '<circle cx="' + (bx + 9) + '" cy="' + (by + 9) + '" r="9.5" fill="#ffd54f" stroke="#ef6c00" stroke-width="1.5"/>' +
          svT(bx + 9, by + 13, '1', '#143a57') + '</g>';
      }
    }
    return g;
  }

  function items(xn, cn, liftOnes, compactTens){
    var a = [], i;
    liftOnes = liftOnes || 0;
    for (i = 0; i < xn; i++) a.push({ t: 'x', g: 0 });
    if (compactTens && cn > 20) {
      for (i = 0; i < Math.floor(cn / 10); i++) a.push({ t: '10' });
      for (i = 0; i < (cn % 10); i++) a.push({ t: '1' });
      return a;
    }
    for (i = 0; i < cn; i++) a.push({ t: '1', lift: i < liftOnes });
    return a;
  }

  function itemsWithHoles(xn, cn, liftOnes, compactTens){
    var holes = cn < 0 ? -cn : 0, a = items(xn, cn > 0 ? cn : 0, liftOnes, compactTens), i;
    if (compactTens && holes > 8) {
      for (i = 0; i < Math.floor(holes / 10); i++) a.push({ t: 'hole10' });
      for (i = 0; i < (holes % 10); i++) a.push({ t: 'hole' });
      return a;
    }
    for (i = 0; i < holes; i++) a.push({ t: 'hole' });
    return a;
  }

  function itemsGrouped(groups, op, cn){
    var a = [], gi, i;
    groups = groups || [];
    for (gi = 0; gi < groups.length; gi++) {
      if (gi > 0) a.push({ t: 'sep', op: op || '+' });
      for (i = 0; i < groups[gi]; i++) a.push({ t: 'x', g: gi });
    }
    for (i = 0; i < (cn || 0); i++) a.push({ t: '1' });
    return a;
  }

  function panParen(cx, cy, copies, innerC){
    copies = Math.max(2, copies | 0);
    innerC = innerC || 0;
    var neg = innerC < 0, absC = Math.abs(innerC), g = svPanBase(cx, cy, 68);
    var rowH = 26, top = cy - 13 - copies * rowH, maxD = Math.min(absC, 5), cmp = absC > 5, gi, k;
    for (gi = 0; gi < copies; gi++) {
      var w = Math.min(128, cmp ? 68 : (26 + maxD * 19 + 8)), gx = cx - w / 2, by = top + gi * rowH, bx = gx + 5;
      g += '<rect x="' + gx + '" y="' + by + '" width="' + w + '" height="23" rx="6" fill="#f7fbff" stroke="#1565C0" stroke-width="1.5" stroke-dasharray="4 2"/>';
      g += '<rect x="' + bx + '" y="' + (by + 2.5) + '" width="18" height="18" rx="4" fill="#1976d2" stroke="#0d47a1" stroke-width="1.3"/>' + svT(bx + 9, by + 15.5, 'x', '#fff');
      if (cmp) {
        g += svT(bx + 42, by + 15.5, (neg ? '− ' : '+ ') + absC, neg ? '#1565c0' : '#e65100');
      } else {
        for (k = 0; k < maxD; k++) {
          var dx = gx + 36 + k * 19;
          g += neg
            ? '<circle cx="' + dx + '" cy="' + (by + 11.5) + '" r="8" fill="#eef7fd" stroke="#1565c0" stroke-width="1.4" stroke-dasharray="3 2"/>' + svT(dx, by + 15.5, '−', '#1565c0')
            : '<circle cx="' + dx + '" cy="' + (by + 11.5) + '" r="8" fill="#ffd54f" stroke="#ef6c00" stroke-width="1.3"/>' + svT(dx, by + 15.5, '1', '#143a57');
        }
      }
    }
    return g;
  }

  function panSplit(cx, cy, xn, cn, parts){
    parts = Math.max(2, parts | 0);
    var xE = Math.round(xn / parts), cE = Math.round(cn / parts), g = svPanBase(cx, cy, 66);
    var cols = parts <= 3 ? parts : Math.ceil(parts / 2), rows = Math.ceil(parts / cols);
    var gx = 4, gy = 5, bw = Math.floor((124 - (cols - 1) * gx) / cols), bh = rows > 1 ? 36 : 44, p;
    for (p = 0; p < parts; p++) {
      var r = Math.floor(p / cols), c = p % cols, rN = Math.min(cols, parts - r * cols);
      var x0 = cx - (rN * bw + (rN - 1) * gx) / 2 + c * (bw + gx);
      var y0 = cy - 15 - (rows - r) * bh - (rows - 1 - r) * gy;
      g += '<rect x="' + x0 + '" y="' + y0 + '" width="' + bw + '" height="' + bh + '" rx="7" fill="#f7fbff" stroke="#1565C0" stroke-width="1.5" stroke-dasharray="4 2"/>';
      if (xE > 0) {
        var bx = x0 + (bw - 18) / 2, by = y0 + (bh - 18) / 2;
        g += '<rect x="' + bx + '" y="' + by + '" width="18" height="18" rx="4" fill="#1976d2" stroke="#0d47a1" stroke-width="1.4"/>' + svT(bx + 9, by + 13, 'x', '#fff');
      }
      if (cE > 0) {
        if (cE <= 6 && bw >= 36) {
          var dc = cE <= 2 ? cE : (cE <= 4 ? 2 : 3), dr = Math.ceil(cE / dc), rd = (cols >= 3 || dr > 1) ? 6 : 7.5, k;
          for (k = 0; k < cE; k++) {
            var kr = Math.floor(k / dc), kc = k % dc, krN = Math.min(dc, cE - kr * dc);
            g += '<circle cx="' + (x0 + bw / 2 - ((krN - 1) * (rd * 2 + 2.5)) / 2 + kc * (rd * 2 + 2.5)) + '" cy="' + (y0 + bh / 2 - ((dr - 1) * (rd * 2 + 2)) / 2 + kr * (rd * 2 + 2)) + '" r="' + rd + '" fill="#ffd54f" stroke="#ef6c00" stroke-width="1.3"/>';
          }
        } else {
          g += '<rect x="' + (x0 + bw / 2 - 13) + '" y="' + (y0 + bh / 2 - 10) + '" width="26" height="20" rx="5" fill="#ffd54f" stroke="#ef6c00" stroke-width="1.4"/>' + svT(x0 + bw / 2, y0 + bh / 2 + 4.5, cE, '#143a57');
        }
      }
    }
    return g;
  }

  function sideStr(x, c, v){
    var vn = v || 'x';
    var xp = x > 0 ? ((x === 1 ? '' : String(x)) + vn) : '';
    if (c > 0) return xp ? (xp + ' + ' + c) : String(c);
    if (c < 0) return xp ? (xp + ' − ' + (-c)) : String(c);
    return xp || '0';
  }

  function eqStr(lx, lc, rx, rc, groups, op, expandN, expandC, v){
    var vn = v || 'x';
    if ((expandN || 0) >= 2) {
      return expandN + '(' + vn + (expandC > 0 ? ' + ' + expandC : (expandC < 0 ? ' − ' + (-expandC) : '')) + ') = ' + sideStr(rx, rc, vn);
    }
    if (groups && groups.length >= 2) {
      return (groups[0] === 1 ? vn : groups[0] + vn) + ' ' + (op || '+') + ' ' + (groups[1] === 1 ? vn : groups[1] + vn) + ' = ' + sideStr(rx, rc, vn);
    }
    return sideStr(lx, lc, vn) + ' = ' + sideStr(rx, rc, vn);
  }

  function effectiveLeftX(cfg){
    if (cfg.leftXGroups && cfg.leftXGroups.length >= 2) {
      var d = Number(cfg.leftXGroups[0]) || 0, e = Number(cfg.leftXGroups[1]) || 0, op = cfg.combineOp || '+';
      return (op === '−' || op === '-') ? (d - e) : (d + e);
    }
    return cfg.leftX || 0;
  }

  function parseExpr(raw){
    if (raw == null || raw === '') return { x: 0, c: 0 };
    if (typeof raw === 'number' && isFinite(raw)) return { x: 0, c: Number(raw) };
    var s = String(raw).replace(/\s+/g, '').replace(/×/g, '').replace(/−/g, '-'), x = 0, c = 0;
    var xm = s.match(/(\d*)x/i);
    if (xm) { x = xm[1] === '' ? 1 : parseInt(xm[1], 10); s = s.replace(/(\d*)x/i, ''); }
    s = s.replace(/^\+/, '');
    if (s !== '' && /^[+-]?\d+$/.test(s)) c = parseInt(s, 10);
    return { x: x, c: c };
  }

  function normalizeSolverConfig(cfg){
    cfg = cfg || {};
    if ((cfg.expandN || 0) >= 2) {
      var en = Number(cfg.expandN), ec = n0(cfg.expandC);
      return { leftX: n0(cfg.leftX) || en, leftC: (cfg.leftC != null && cfg.leftC !== '') ? n0(cfg.leftC) : (en * ec), rightX: n0(cfg.rightX), rightC: n0(cfg.rightC), expandN: en, expandC: ec, preview: !!cfg.preview };
    }
    if (cfg.leftXGroups && cfg.leftXGroups.length >= 2) {
      return { leftX: effectiveLeftX(cfg) || 1, leftC: n0(cfg.leftC), rightX: n0(cfg.rightX), rightC: n0(cfg.rightC), leftXGroups: cfg.leftXGroups.slice(), combineOp: cfg.combineOp || '+', preview: !!cfg.preview };
    }
    if (cfg.leftX != null || cfg.leftC != null || cfg.rightC != null || cfg.rightX != null) {
      return { leftX: n0(cfg.leftX), leftC: n0(cfg.leftC), rightX: n0(cfg.rightX), rightC: n0(cfg.rightC), preview: !!cfg.preview };
    }
    if (typeof cfg.left === 'string' || typeof cfg.right === 'string') {
      var L = parseExpr(cfg.left), R = parseExpr(cfg.right);
      return { leftX: L.x, leftC: L.c, rightX: R.x, rightC: R.c, preview: !!cfg.preview };
    }
    return { leftX: 2, leftC: 3, rightX: 0, rightC: 11, preview: !!cfg.preview };
  }

  function buildSVG(lx, lc, rx, rc, groups, op, view){
    view = view || {};
    var exp = (view.expandN || 0) >= 2, spl = (view.splitN || 0) >= 2, cmp = !!view.compactTens;
    var rL = itemsWithHoles(rx, rc, view.liftOnes, cmp), lPr = (groups && groups.length >= 2) ? 6 : 5;
    var lL = (groups && groups.length >= 2) ? itemsGrouped(groups, op, lc > 0 ? lc : 0) : itemsWithHoles(lx, lc, view.liftOnes, cmp);
    var pY = 104;
    if (exp) pY = Math.max(118, BY + 16 + Math.max((view.expandN | 0) * 26 + 15, (calcRows(rL, 5) - 1) * 21 + 32));
    else if (spl) {
      var sC = view.splitN <= 3 ? view.splitN : Math.ceil(view.splitN / 2), sR = Math.ceil(view.splitN / sC);
      pY = Math.max(112, BY + 16 + sR * (sR > 1 ? 36 : 44) + (sR - 1) * 5 + 15);
    } else pY = Math.max(104, BY + 16 + 32 + (Math.max(calcRows(lL, lPr), calcRows(rL, 5)) - 1) * 21);
    var bY = pY + 46, h = bY + 14;
    var svg = '<svg class="mbs-svg" viewBox="0 0 300 ' + h + '" aria-hidden="true">' +
      '<line x1="34" y1="' + BY + '" x2="266" y2="' + BY + '" stroke="#143a57" stroke-width="5.5" stroke-linecap="round"/>' +
      '<circle cx="150" cy="' + BY + '" r="6" fill="#143a57"/>' +
      '<polygon points="150,' + BY + ' 133,' + bY + ' 167,' + bY + '" fill="#78909c" stroke="#143a57" stroke-width="2"/>' +
      '<rect x="112" y="' + bY + '" width="76" height="8" rx="3" fill="#143a57"/>';
    if (exp) svg += panParen(LCX, pY, view.expandN, view.expandC) + pan(RCX, pY, rL, { pan: 'R', varName: view.varName });
    else if (spl) svg += panSplit(LCX, pY, lx, lc, view.splitN) + panSplit(RCX, pY, rx, rc, view.splitN);
    else svg += pan(LCX, pY, lL, { pan: 'L', perRow: lPr, varName: view.varName }) + pan(RCX, pY, rL, { pan: 'R', varName: view.varName });
    return svg + '</svg>';
  }

  function escH(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function exprLabel(v, coef, c, divBy, revSub, revDiv){
    if (revDiv && c) return c + '/' + v;
    if (divBy && divBy >= 2) {
      var base = v + '/' + divBy;
      if (c > 0) return base + ' + ' + c;
      if (c < 0) return base + ' − ' + (-c);
      return base;
    }
    var term = coef > 0 ? ((coef === 1 ? '' : String(coef)) + v) : '';
    if (revSub) return c + (term ? (' − ' + term) : '');
    if (c > 0) return term ? (term + ' + ' + c) : String(c);
    if (c < 0) return term ? (term + ' − ' + (-c)) : String(c);
    return term || '0';
  }

  function renderExprModel(container, config){
    var mode = config.exprMode;
    var v = String(config.varName || 'x');
    var coef = config.coef != null ? n0(config.coef) : (config.leftX != null ? n0(config.leftX) : 1);
    var c = config.constVal != null ? n0(config.constVal) : n0(config.leftC);
    var divBy = n0(config.divBy);
    var revSub = !!config.reverseSub;
    var revDiv = !!config.reverseDiv;
    var hide = !!config.hideLabel;
    var hideExpr = !!config.hideExpr;
    var isEval = mode === 'eval';
    var evVal = config.evalVal != null ? config.evalVal : '';
    var evAns = config.evalAns != null ? config.evalAns : '';
    var exprTxt = config.exprText || exprLabel(v, coef, c, divBy, revSub, revDiv);
    var row = '', i;
    var showBoxes = Math.min(Math.max(0, coef), 6);

    function boxEl(opened, take){
      var cls = 'mbs-box' + (opened ? ' open' : '') + (take ? ' take' : '');
      var txt = opened ? escH(evVal) : escH(v);
      return '<span class="' + cls + '">' + txt + '</span>';
    }

    if (revDiv && c) {
      row += '<span class="mbs-chip total">' + escH(c) + '</span>' +
        '<span class="mbs-op">÷</span>' +
        '<span class="mbs-split">' + boxEl(isEval && !hide, false) +
        '<span class="mbs-expr-note">' + t('份', '份', 'parts') + '</span></span>';
    } else if (divBy >= 2) {
      var openedDiv = isEval && !hide;
      row += '<span class="mbs-split">' + boxEl(openedDiv, false) + '<span class="mbs-op">÷ ' + divBy + ' →</span>';
      var showShares = Math.min(divBy, 5);
      for (i = 0; i < showShares; i++) row += '<span class="mbs-share">' + (i === 0 ? '1' : '') + '</span>';
      if (divBy > 5) row += '<span class="mbs-expr-note">…' + divBy + '</span>';
      row += '</span>';
      if (c > 0) row += '<span class="mbs-op">+</span><span class="mbs-chip">+' + c + '</span>';
      else if (c < 0) row += '<span class="mbs-op">−</span><span class="mbs-chip sub">−' + (-c) + '</span>';
    } else if (revSub) {
      var openedRev = isEval && !hide;
      row += '<span class="mbs-chip total">' + escH(c) + '</span><span class="mbs-op">−</span>';
      if (coef <= 6) {
        for (i = 0; i < showBoxes; i++) row += boxEl(openedRev, !openedRev);
      } else {
        row += boxEl(openedRev, !openedRev) + '<span class="mbs-op">× ' + coef + '</span>';
      }
    } else {
      var opened = isEval && !hide;
      if (coef > 0) {
        if (coef <= 6) {
          for (i = 0; i < showBoxes; i++) row += boxEl(opened, false);
        } else {
          row += boxEl(opened, false) + '<span class="mbs-op">× ' + coef + '</span>';
        }
      }
      if (c > 0) row += (coef > 0 ? '<span class="mbs-op">+</span>' : '') + '<span class="mbs-chip">+' + c + '</span>';
      else if (c < 0) row += '<span class="mbs-op">−</span><span class="mbs-chip sub">−' + (-c) + '</span>';
    }

    var badge = '', eqHtml = '', noteHtml = '', ariaTxt = '';
    if (isEval) {
      if (hide) {
        badge = '<div class="mbs-eval-tag">' + escH(v) + ' = ' + escH(evVal) + ' → ?</div>';
        if (!hideExpr) eqHtml = '<div class="mbs-eq">' + escH(exprTxt) + '</div>';
        noteHtml = '<div class="mbs-expr-note">' + t('把每個 ' + v + ' 換成 ' + evVal + ' 再計算', '把每个 ' + v + ' 换成 ' + evVal + ' 再计算', 'Replace each ' + v + ' with ' + evVal + ' and calculate') + '</div>';
        ariaTxt = t('代數式代入圖示，未知數 ' + v + ' 等於 ' + evVal, '代数式代入图示，未知数 ' + v + ' 等于 ' + evVal, 'Substitution model with ' + v + ' equal to ' + evVal);
      } else {
        var revealStr = config.evalStep ? String(config.evalStep) : (exprTxt + ' = ' + evAns);
        badge = '<div class="mbs-eval-tag">' + escH(v) + ' = ' + escH(evVal) + ' ✓</div>';
        eqHtml = '<div class="mbs-eq">' + escH(revealStr) + '</div>';
        ariaTxt = t('代入求值結果 ', '代入求值结果 ', 'Evaluated result ') + revealStr;
      }
    } else {
      if (hide) {
        noteHtml = '<div class="mbs-expr-note">' + t('觀察謎盒與數量，寫出對應代數式', '观察谜盒与数量，写出对应代数式', 'Look at the boxes and numbers to write the expression') + '</div>';
        ariaTxt = t('代數謎盒圖示，請寫出對應代數式', '代数谜盒图示，请写出对应代数式', 'Algebraic mystery-box model');
      } else {
        eqHtml = '<div class="mbs-eq">' + escH(exprTxt) + '</div>';
        ariaTxt = t('代數式 ', '代数式 ', 'Algebraic expression ') + exprTxt;
      }
    }

    container.innerHTML = '<div class="mbs-wrap"><div class="mbs-expr-card"><div class="mbs-expr-row">' + row + '</div>' + badge + eqHtml + noteHtml + '</div></div>';
    var w = container.querySelector('.mbs-wrap');
    if (w) { w.setAttribute('role', 'img'); w.setAttribute('aria-label', ariaTxt); }
  }

  function renderEqDivModel(container, config){
    var v = String(config.varName || 'x');
    var d = Math.max(2, Math.min(12, n0(config.divBy) || 2));
    var c = n0(config.constVal);
    var rhs = n0(config.rhs);
    var showCells = Math.min(d, 6), cells = '', i;
    for (i = 0; i < showCells; i++) {
      var lbl = i === 0 ? (v + '÷' + d) : (i === showCells - 1 && d > 6 ? '…' + d : '');
      cells += '<span class="mbs-div-cell' + (i === 0 ? ' pick' : '') + '">' + escH(lbl) + '</span>';
    }
    var bar = '<div style="display:inline-flex;flex-direction:column;align-items:center">' +
      '<div class="mbs-div-brace">' + t('整條 ' + v + ' 平均分成 ' + d + ' 份', '整条 ' + v + ' 平均分成 ' + d + ' 份', 'Whole ' + v + ' split into ' + d + ' equal parts') + '</div>' +
      '<div class="mbs-div-bar">' + cells + '</div></div>';
    var termHtml = '<span class="mbs-box">' + escH(v) + ' ÷ ' + d + '</span>';
    if (c > 0) termHtml += '<span class="mbs-op">+</span><span class="mbs-chip">+' + c + '</span>';
    else if (c < 0) termHtml += '<span class="mbs-op">−</span><span class="mbs-chip sub">−' + (-c) + '</span>';
    var eqRow = config.rhsLeft
      ? ('<span class="mbs-chip total">' + rhs + '</span><span class="mbs-op">=</span>' + termHtml)
      : (termHtml + '<span class="mbs-op">=</span><span class="mbs-chip total">' + rhs + '</span>');
    var eqText = (v + ' ÷ ' + d) + (c > 0 ? ' + ' + c : (c < 0 ? ' − ' + (-c) : ''));
    eqText = config.rhsLeft ? (rhs + ' = ' + eqText) : (eqText + ' = ' + rhs);
    var note = c !== 0
      ? t('先處理 ' + (c > 0 ? '+ ' + c : '− ' + (-c)) + '，再乘以 ' + d + ' 求整條 ' + v, '先处理 ' + (c > 0 ? '+ ' + c : '− ' + (-c)) + '，再乘以 ' + d + ' 求整条 ' + v, 'Undo ' + (c > 0 ? '+ ' + c : '− ' + (-c)) + ' first, then × ' + d + ' to find whole ' + v)
      : t('1 份是 ' + rhs + '，整條 ' + v + ' 有 ' + d + ' 等份', '1 份是 ' + rhs + '，整条 ' + v + ' 有 ' + d + ' 等份', '1 share is ' + rhs + '; whole ' + v + ' has ' + d + ' equal parts');
    container.innerHTML = '<div class="mbs-wrap"><div class="mbs-expr-card" data-eq-div-model="1">' +
      bar + '<div class="mbs-expr-row" style="margin-top:4px">' + eqRow + '</div>' +
      (config.hideLabel ? '' : '<div class="mbs-eq">' + escH(eqText) + '</div>') +
      '<div class="mbs-expr-note">' + note + '</div></div></div>';
    var w = container.querySelector('.mbs-wrap');
    if (w) { w.setAttribute('role', 'img'); w.setAttribute('aria-label', t('等分條形方程圖示 ', '等分条形方程图示 ', 'Equal-share bar model for ') + eqText); }
  }

  function render(container, config){
    injectCSS();
    if (!container) return;
    config = config || {};
    if (config.eqDivMode) {
      renderEqDivModel(container, config);
      return;
    }
    if (config.exprMode === 'expr' || config.exprMode === 'eval') {
      renderExprModel(container, config);
      return;
    }
    var groups = config.leftXGroups, op = config.combineOp || '+';
    var eN = (config.expandN || 0) >= 2 ? (config.expandN | 0) : 0, eC = n0(config.expandC);
    var vn = String(config.varName || 'x');
    var lx = effectiveLeftX(config), lc = n0(config.leftC), rx = n0(config.rightX), rc = n0(config.rightC);
    if (!eN && !(groups && groups.length >= 2) && lx === 1 && lc === 0 && rx === 0 && rc === 0) {
      container.innerHTML = '';
      return;
    }
    var eq = eqStr(lx, lc, rx, rc, groups, op, eN, eC, vn);
    var hint = (groups && groups.length >= 2) ? '<div class="mbs-combine-hint">' + t('先合併同類項，再除係數', '先合并同类项，再除系数', 'Combine like terms first, then divide by the coefficient') + '</div>' : '';
    container.innerHTML = '<div class="mbs-wrap">' + buildSVG(lx, lc, rx, rc, groups, op, { expandN: eN, expandC: eC, compactTens: true, varName: vn }) + (config.hideLabel ? '' : '<div class="mbs-eq">' + eq + '</div>') + hint + '</div>';
    var w = container.querySelector('.mbs-wrap');
    if (w) { w.setAttribute('role', 'img'); w.setAttribute('aria-label', t('平衡天平表示等式 ', '平衡天平表示等式 ', 'Balanced scale showing equation ') + eq); }
  }

  function renderSolver(container, config){
    injectCSS();
    if (!container) return;
    var eventKey = config && config.eventKey;
    var u21 = !!(eventKey && String(eventKey).indexOf('u21') === 0);
    var eventUnitId = (config && config.unitId != null) ? config.unitId : (u21 ? 21 : 31);
    var eventLabel = (config && config.eventLabel) || '天平解方程';
    var cfg = normalizeSolverConfig(config);
    var g0 = cfg.leftXGroups && cfg.leftXGroups.length >= 2 ? cfg.leftXGroups.slice() : null;
    var op0 = cfg.combineOp || '+', eN0 = cfg.expandN || 0, eC0 = cfg.expandC || 0;

    function fresh(){ return { lx: cfg.leftX || 1, lc: n0(cfg.leftC), rc: n0(cfg.rightC), groups: g0 ? g0.slice() : null, op: op0, lifted: 0, splitN: 0, expandN: eN0, expandC: eC0 }; }
    var st = fresh(), hist = [], lastLog = null, found = false;

    function opText(r){
      if (r.k === 's') return t('題目', '题目', 'Start');
      if (r.k === 'e') return t('展開括號', '展开括号', 'Expand brackets');
      if (r.k === 'c') return t('合併同類項', '合并同类项', 'Combine like terms');
      if (r.k === '-') return t('兩邊同時 − ' + r.n, '两边同时 − ' + r.n, 'Both sides − ' + r.n);
      if (r.k === '+') return t('兩邊同時 + ' + r.n, '两边同时 + ' + r.n, 'Both sides + ' + r.n);
      if (r.k === '/') return t('兩邊同時 ÷ ' + r.n, '两边同时 ÷ ' + r.n, 'Both sides ÷ ' + r.n);
      return '';
    }
    function resetHist(){ hist = [{ k: 's', eq: eqStr(st.lx, st.lc, 0, st.rc, st.groups, st.op, st.expandN, st.expandC) }]; }
    function pushHist(k, n){ hist.push({ k: k, n: n, eq: eqStr(st.lx, st.lc, 0, st.rc, st.groups, st.op, st.expandN, st.expandC) }); }
    resetHist();

    function announce(){
      if (found || !eventKey) return;
      found = true;
      try {
        container.dispatchEvent(new CustomEvent('solved', { bubbles: true, detail: { key: eventKey, action: 'solved' } }));
        container.dispatchEvent(new CustomEvent('done', { bubbles: true, detail: { key: eventKey, action: 'done' } }));
        container.dispatchEvent(new CustomEvent(eventKey, { bubbles: true, detail: { action: 'solved' } }));
        container.dispatchEvent(new CustomEvent(eventKey, { bubbles: true, detail: { action: 'done' } }));
        document.dispatchEvent(new CustomEvent(eventKey, { bubbles: true, detail: { action: 'solved' } }));
        document.dispatchEvent(new CustomEvent(eventKey, { bubbles: true, detail: { action: 'done' } }));
      } catch (eEv) {}
      if (window.UnitCommon && typeof UnitCommon.completeInteractiveVisualQuest === 'function') {
        UnitCommon.completeInteractiveVisualQuest(eventKey, { label: eventLabel, unitId: eventUnitId });
      }
    }

    function chkStr(v){
      if (eN0 >= 2) return eN0 + ' × (' + v + (eC0 > 0 ? ' + ' + eC0 : (eC0 < 0 ? ' − ' + (-eC0) : '')) + ') = ' + cfg.rightC;
      if (g0) return g0[0] + '×' + v + ' ' + op0 + ' ' + g0[1] + '×' + v + ' = ' + cfg.rightC;
      var l = (cfg.leftX > 1 ? cfg.leftX + '×' : '') + v + (cfg.leftC > 0 ? ' + ' + cfg.leftC : (cfg.leftC < 0 ? ' − ' + (-cfg.leftC) : ''));
      return l + ' = ' + cfg.rightC;
    }

    var wrap = document.createElement('div');
    wrap.className = 'mbs-wrap';
    wrap.setAttribute('role', 'group');
    wrap.innerHTML = '<div class="mbs-goal" data-mbs-goal></div><p class="mbs-cap" data-mbs-cap></p><div data-mbs-scale></div><div class="mbs-hole-tip" data-mbs-hole-tip></div><div class="mbs-eq" data-mbs-eq></div><div class="mbs-tape" data-mbs-tape></div><div class="mbs-log" data-mbs-log aria-live="polite"></div><div class="mbs-btns" data-mbs-btns></div>';
    container.innerHTML = '';
    container.appendChild(wrap);
    function q(s){ return wrap.querySelector(s); }
    function setLog(m){ var e = q('[data-mbs-log]'); if (e) e.textContent = m || ''; }
    function tilt(){ var s = wrap.querySelector('.mbs-svg'); if (!s) return; s.classList.remove('mbs-tilt'); void s.offsetWidth; s.classList.add('mbs-tilt'); }
    function addBtn(p, lbl, fn, sec){ var b = document.createElement('button'); b.type = 'button'; b.className = sec ? 'btn-secondary' : 'btn-primary'; b.textContent = lbl; b.onclick = fn; p.appendChild(b); }
    function addReset(p){ addBtn(p, t('重新開始', '重新开始', 'Start again'), function(){ st = fresh(); resetHist(); lastLog = null; found = false; setLog(''); draw(); }, true); }

    function paintChrome(){
      wrap.setAttribute('aria-label', t('天平等式：兩邊同時做一樣的事', '天平等式：两边同时做一样的事', 'Balance equation: do the same to both sides'));
      var g = q('[data-mbs-goal]'), c = q('[data-mbs-cap]');
      if (g) g.textContent = t('目標：讓左邊只剩下 1 個 x（兩邊必須做一樣的事！）', '目标：让左边只剩下 1 个 x（两边必须做一样的事！）', 'Goal: leave just 1 blue x on the left (do the same to both sides!)');
      if (c) c.textContent = cfg.preview
        ? t('先看天平一眼（第21單元才解）：2x + 3 = 11 時兩邊同時拿走 3 個砝碼，再平分成 2 份。', '先看天平一眼（第21单元才解）：2x + 3 = 11 时两边同时拿走 3 个砝码，再平分成 2 份。', 'Peek at the balance (Unit 21 solves): for 2x + 3 = 11 take 3 weights off both pans together, then share into 2 equal parts.')
        : t('天平兩邊要一樣重。兩邊同時拿走或放上同樣多，或平分成同樣多份。', '天平两边要一样重。两边同时拿走或放上同样多，或平分成同样多份。', 'Both pans stay equal. Take or put the same amount on both sides, or share both sides into the same number of parts.');
    }

    function draw(){
      paintChrome();
      var scale = q('[data-mbs-scale]'), eq = q('[data-mbs-eq]'), btns = q('[data-mbs-btns]');
      if (!scale || !eq || !btns) return;
      scale.innerHTML = buildSVG(st.lx, st.lc, 0, st.rc, st.groups, st.op, { liftOnes: st.lifted, splitN: st.splitN, expandN: st.expandN, expandC: st.expandC });
      eq.textContent = eqStr(st.lx, st.lc, 0, st.rc, st.groups, st.op, st.expandN, st.expandC);
      var ht = q('[data-mbs-hole-tip]');
      if (ht) {
        if (st.lc < 0 && !st.expandN) {
          var ms = -st.lc;
          ht.textContent = t('左盤虛線空位＝少了 ' + ms + ' 個 1（− ' + ms + '），兩邊同時放上 ' + ms + ' 個 1 剛好補平！', '左盘虚线空位＝少了 ' + ms + ' 个 1（− ' + ms + '），两边同时放上 ' + ms + ' 个 1 刚好补平！', 'Dashed circles on the left mean ' + ms + ' missing ones (− ' + ms + '). Put ' + ms + ' ones on both pans to fill them!');
          ht.className = 'mbs-hole-tip show';
        } else { ht.textContent = ''; ht.className = 'mbs-hole-tip'; }
      }
      var tp = q('[data-mbs-tape]');
      if (tp) {
        var th = '', i;
        for (i = 0; i < hist.length; i++) th += '<div class="mbs-tape-row"><span class="mbs-tape-op">' + (i === 0 ? opText(hist[i]) : ('①②③④⑤'.charAt(Math.min(i - 1, 4)) + ' ' + opText(hist[i]))) + '</span><span>' + hist[i].eq + '</span></div>';
        tp.innerHTML = th;
      }
      if (lastLog) setLog(lastLog());
      btns.innerHTML = '';
      bindTaps();

      if (st.expandN >= 2) {
        addBtn(btns, t('展開括號', '展开括号', 'Expand brackets'), function(){
          var n = st.expandN, c = st.expandC; st.expandN = 0; st.lx = n; st.lc = n * c; pushHist('e');
          lastLog = function(){ return t('展開後：', '展开后：', 'After expanding: ') + sideStr(n, n * c) + ' = ' + st.rc; };
          draw();
        });
        addReset(btns); return;
      }
      if (st.groups && st.groups.length >= 2) {
        addBtn(btns, t('合併同類項', '合并同类项', 'Combine like terms'), function(){
          st.groups = null; pushHist('c');
          lastLog = function(){ return t('合併後：', '合并后：', 'After combining: ') + st.lx + 'x = ' + st.rc; };
          draw();
        });
        addReset(btns); return;
      }
      if (st.splitN >= 2) {
        var sX = Math.round(st.lx / st.splitN), sC = Math.round(st.rc / st.splitN), dB = st.splitN;
        lastLog = function(){ return t('每份一樣：' + (sX === 1 ? 'x' : sX + 'x') + ' 對 ' + sC + ' 個 1', '每份一样：' + (sX === 1 ? 'x' : sX + 'x') + ' 对 ' + sC + ' 个 1', 'Each share is the same: ' + (sX === 1 ? 'x' : sX + 'x') + ' to ' + sC + ' ones'); };
        setLog(lastLog());
        addBtn(btns, t('看見 x = ' + sC, '看见 x = ' + sC, 'See x = ' + sC), function(){
          st.rc = sC; st.lx = 1; st.splitN = 0; pushHist('/', dB);
          lastLog = function(){ return t('兩邊同時 ÷ ' + dB + '，左邊只剩 1 個 x！', '两边同时 ÷ ' + dB + '，左边只剩 1 个 x！', 'Both sides ÷ ' + dB + ' — just 1 x left!'); };
          draw();
        });
        addReset(btns); return;
      }
      if (st.lx === 1 && st.lc === 0) {
        var done = document.createElement('div'); done.className = 'mbs-found'; done.setAttribute('data-testid', 'mbs-found'); done.textContent = 'x = ' + st.rc; btns.appendChild(done);
        var chk = document.createElement('div'); chk.className = 'mbs-check'; var ce = chkStr(st.rc);
        chk.textContent = cfg.preview ? t('打開謎盒驗算：' + ce, '打开谜盒验算：' + ce, 'Open the box to check: ' + ce) : t('代回驗算：' + ce + ' ✓', '代回验算：' + ce + ' ✓', 'Check: ' + ce + ' ✓');
        btns.appendChild(chk);
        if (!found) { try { if (window.HKCSFX) HKCSFX.play('fanfare'); } catch (e) {} announce(); }
        addReset(btns); return;
      }
      if (st.lc > 0) {
        addBtn(btns, t('兩邊同時拿走 ' + st.lc + ' 個砝碼', '两边同时拿走 ' + st.lc + ' 个砝码', 'Take ' + st.lc + ' weights off both pans together'), commitRemove);
        addBtn(btns, t('兩邊平分成 ' + Math.max(2, st.lx) + ' 份', '两边平分成 ' + Math.max(2, st.lx) + ' 份', 'Share both sides into ' + Math.max(2, st.lx) + ' parts'), function(){
          tilt();
          lastLog = function(){ return t('還有黃色砝碼，不能先平分。先兩邊同時拿走。', '还有黄色砝码，不能先平分。先两边同时拿走。', 'Unit weights are still on the pans — do not share yet. Take the same weights off both sides first.'); };
          setLog(lastLog());
        }, true);
      } else if (st.lc < 0) {
        var nd = -st.lc;
        addBtn(btns, t('兩邊同時放上 ' + nd + ' 個砝碼', '两边同时放上 ' + nd + ' 个砝码', 'Put ' + nd + ' weights on both pans together'), commitAdd);
        addBtn(btns, t('兩邊平分成 ' + Math.max(2, st.lx) + ' 份', '两边平分成 ' + Math.max(2, st.lx) + ' 份', 'Share both sides into ' + Math.max(2, st.lx) + ' parts'), function(){
          tilt();
          lastLog = function(){ return t('左邊還欠砝碼，不能先平分。先兩邊同時放上。', '左边还欠砝码，不能先平分。先两边同时放上。', 'The left pan still owes unit weights — do not share yet. Put the same weights on both sides first.'); };
          setLog(lastLog());
        }, true);
      } else if (st.lx > 1) {
        addBtn(btns, t('兩邊平分成 ' + st.lx + ' 份', '两边平分成 ' + st.lx + ' 份', 'Share both sides into ' + st.lx + ' equal parts'), beginSplit);
      }
      addReset(btns);
    }

    function commitRemove(){ var n = st.lc; st.rc -= n; st.lc = 0; st.lifted = 0; pushHist('-', n); lastLog = function(){ return t('兩邊同時拿走 ' + n + ' 個 1，天平仍然平衡。', '两边同时拿走 ' + n + ' 个 1，天平仍然平衡。', 'Took ' + n + ' ones off both pans together — the scale stays balanced.'); }; draw(); }
    function commitAdd(){ var n = -st.lc; st.rc += n; st.lc = 0; st.lifted = 0; pushHist('+', n); lastLog = function(){ return t('兩邊同時放上 ' + n + ' 個 1，天平仍然平衡。', '两边同时放上 ' + n + ' 个 1，天平仍然平衡。', 'Put ' + n + ' ones on both pans together — the scale stays balanced.'); }; draw(); }
    function beginSplit(){
      var n = st.lx; if (n <= 1) return;
      if (st.rc % n !== 0) { st.rc = Math.round(st.rc / n); st.lx = 1; pushHist('/', n); lastLog = function(){ return t('兩邊 ÷ ' + n, '两边 ÷ ' + n, 'Both sides ÷ ' + n); }; draw(); return; }
      st.splitN = n; draw();
    }

    function bindTaps(){
      var ones = wrap.querySelectorAll('.mbs-one[data-hit="1"]'), i;
      if (!ones || !ones.length || st.lc <= 0 || st.splitN || st.expandN) return;
      for (i = 0; i < ones.length; i++) {
        ones[i].addEventListener('click', function(){
          if (st.lc <= 0) return;
          st.lifted = Math.min(st.lc, (st.lifted || 0) + 1);
          if (st.lifted >= st.lc) { commitRemove(); return; }
          var ln = st.lifted, tl = st.lc;
          lastLog = function(){ return t('兩邊各抬起 ' + ln + ' / ' + tl + ' 個砝碼（必須兩邊一起）。', '两边各抬起 ' + ln + ' / ' + tl + ' 个砝码（必须两边一起）。', 'Lifted ' + ln + ' / ' + tl + ' weights on each pan (both sides together).'); };
          draw();
        });
      }
      var xs = wrap.querySelectorAll('.mbs-x');
      for (i = 0; i < xs.length; i++) {
        xs[i].addEventListener('click', function(){
          if (st.lc > 0) {
            lastLog = function(){ return cfg.preview ? t('這是還沒打開的謎盒。先拿走兩邊的黃色砝碼（數字 1）。', '这是还没打开的谜盒。先拿走两边的黄色砝码（数字 1）。', 'That is a mystery box still closed. Take the yellow unit weights (the 1s) off both pans first.') : t('這是 x。先兩邊同時拿走黃色砝碼（數字 1）。', '这是 x。先两边同时拿走黄色砝码（数字 1）。', 'That is x. Take the yellow unit weights (the 1s) off both pans first.'); };
            setLog(lastLog());
          } else if (st.lc < 0) {
            lastLog = function(){ return t('這是 x。左邊還欠砝碼，先兩邊同時放上。', '这是 x。左边还欠砝码，先两边同时放上。', 'That is x. The left pan still owes weights — put the same on both sides first.'); };
            setLog(lastLog());
          }
        });
      }
    }

    draw();
    function relocalizeChrome() { draw(); }
    container._mbsRelocalize = relocalizeChrome;
    if (!container._mbsLangBound) {
      container._mbsLangBound = true;
      var runLatest = function() { if (typeof container._mbsRelocalize === 'function') container._mbsRelocalize(); };
      if (window.HKCi18n && HKCi18n.bindWrittenLang) HKCi18n.bindWrittenLang(container, runLatest);
      else { try { document.addEventListener('writtenLangRelocalize', runLatest); } catch (eB) {} }
    }
  }

  return { render: render, renderSolver: renderSolver, effectiveLeftX: effectiveLeftX, parseExpr: parseExpr, normalizeSolverConfig: normalizeSolverConfig };
})();
