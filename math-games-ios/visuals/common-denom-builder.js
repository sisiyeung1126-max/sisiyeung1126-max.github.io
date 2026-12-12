/**
 * common-denom-builder.js — 通分烘焙坊：對齊烤盤（5N2）。
 *
 * 三步直覺通分：① 保留原切線對齊格數（含倍數提示與逐條錯因診斷）
 * ② 雙色合併長條親手拼合／拿走 ③ 必要時約到最簡。
 */
window.MathCommonDenomBuilder = (function () {
  'use strict';
  function isSC() {
    try {
      if (window.HKCi18n && HKCi18n.isSC) return !!HKCi18n.isSC();
      if (window.UnitCommon && UnitCommon.isSC) return UnitCommon.isSC();
      var v = String(localStorage.getItem('lang') || '').toLowerCase();
      return v === 'sc' || v === 'cn' || v === 'zh-cn' || v === 'zh-hans';
    } catch (e) {
      return false;
    }
  }
  function isEN() {
    try {
      if (window.HKCi18n && HKCi18n.isEN) return !!HKCi18n.isEN();
      if (window.UnitCommon && UnitCommon.isEN) return !!UnitCommon.isEN();
      var v = String(localStorage.getItem('lang') || '').toLowerCase();
      return v === 'en' || v.indexOf('en-') === 0;
    } catch (e) {
      return false;
    }
  }

  function resolveRoot(root) {
    if (!root) return null;
    if (typeof root === 'string') return document.getElementById(root);
    return root;
  }
  function core() {
    return window.MathBakeryCore || null;
  }
  function injectCSS() {
    if (document.getElementById('mathCommonDenomBuilderCSS')) return;
    var css = document.createElement('style');
    css.id = 'mathCommonDenomBuilderCSS';
    css.textContent =
      '.cdb-mount{--brand:#1565c0;--a:#1976d2;--b:#00897b;--copper:#0d47a1;--ok:#2e7d32;--ink:#143a57;margin:12px 0;padding:13px;border-radius:16px;background:linear-gradient(155deg,#eef7fd,#f7fbff);border:1.5px solid #bbdefb;box-shadow:0 6px 18px rgba(21,101,192,.08)}' +
      '.cdb-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}' +
      '.cdb-title{font-weight:900;color:var(--ink);font-size:.98rem}' +
      '.cdb-ctx{font-size:.86rem;font-weight:900;color:#0d47a1;padding:3px 10px;border-radius:999px;background:#e3f2fd;border:1px solid #90caf9}' +
      '.cdb-steps{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:8px 0 10px}' +
      '.cdb-step{font-size:.76rem;font-weight:800;padding:4px 10px;border-radius:999px;background:#fff;color:#486581;border:1.5px solid #cfe3f5}' +
      '.cdb-step.now{background:#1565c0;color:#fff;border-color:#1565c0}' +
      '.cdb-step.past{background:#e8f5e9;color:#1b5e20;border-color:#81c784}' +
      '.cdb-bars{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0}' +
      '.cdb-card{background:#fff;border:1.5px solid #cfe3f5;border-radius:14px;padding:9px}' +
      '.cdb-label{font-weight:900;color:var(--ink);font-size:.86rem;margin-bottom:6px;display:flex;justify-content:space-between;gap:6px;align-items:center}' +
      '.cdb-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:middle}' +
      '.cdb-dot.a{background:var(--a)}.cdb-dot.b{background:var(--b)}' +
      '.cdb-bonus{font-size:.76rem;color:#fff;background:var(--copper);border-radius:999px;padding:2px 8px;white-space:nowrap}' +
      '.cdb-bar{display:grid;grid-template-columns:repeat(var(--den),1fr);gap:2px;height:34px;background:#e3f2fd;border:2px solid var(--brand);border-radius:11px;padding:3px;overflow:hidden}' +
      '.cdb-seg{border-radius:5px;background:#f8fbff;border:1px solid rgba(21,101,192,.18);transition:background .2s,opacity .2s}' +
      '.cdb-seg.fill-a{background:linear-gradient(180deg,#42a5f5,#1565c0);border-color:#0d47a1}' +
      '.cdb-seg.fill-b{background:linear-gradient(180deg,#26a69a,#00897b);border-color:#00695c}' +
      '.cdb-seg.taken{background:repeating-linear-gradient(45deg,rgba(25,118,210,.16),rgba(25,118,210,.16) 4px,rgba(255,255,255,.75) 4px,rgba(255,255,255,.75) 8px);border:1.5px dashed #d32f2f;opacity:.78}' +
      '.cdb-seg.orig-cut{border-left:2.5px solid #0d2137;border-top-left-radius:1px;border-bottom-left-radius:1px}' +
      '.cdb-eq{font-size:.82rem;font-weight:850;color:#2c4a6b;margin-top:6px;text-align:center}' +
      '.cdb-phase{font-weight:900;color:var(--ink);text-align:center;font-size:.9rem;line-height:1.45;margin:9px 0 6px}' +
      '.cdb-picks,.cdb-controls,.cdb-packs,.cdb-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0}' +
      '.cdb-btn{min-height:44px;min-width:56px;padding:10px 13px;border-radius:12px;border:2px solid #90caf9;background:#fff;font-weight:900;color:var(--ink);cursor:pointer;font-family:inherit;font-size:.88rem}' +
      '.cdb-btn:hover:not(:disabled){border-color:var(--brand);background:#e3f2fd}' +
      '.cdb-btn.sel{border-color:var(--brand);background:#bbdefb;box-shadow:0 0 0 3px rgba(21,101,192,.16)}' +
      '.cdb-btn.btn-a{border-color:#1976d2;background:#e3f2fd;color:#0d47a1}' +
      '.cdb-btn.btn-b{border-color:#00897b;background:#e0f2f1;color:#004d40}' +
      '.cdb-btn.ok{border-color:#2e7d32;background:linear-gradient(135deg,#43a047,#2e7d32);color:#fff}' +
      '.cdb-btn.bad{animation:cdb-shake .36s;border-color:#ef9a9a;background:#ffebee;color:#b71c1c}' +
      '.cdb-btn:disabled{opacity:.48;cursor:default}' +
      '.cdb-hint-row{text-align:center;margin:4px 0 6px}' +
      '.cdb-hint-btn{min-height:44px;padding:9px 16px;border-radius:999px;border:1.5px dashed #64b5f6;background:#f5faff;color:#0d47a1;font-weight:800;font-size:.82rem;cursor:pointer;font-family:inherit}' +
      '.cdb-hint-box{display:none;margin:6px auto 4px;max-width:440px;padding:9px 12px;border-radius:12px;background:#eef6ff;border:1.5px solid #90caf9;color:#143a57;font-size:.82rem;font-weight:800;line-height:1.6;text-align:left}' +
      '.cdb-hint-box.show{display:block}' +
      '.cdb-bowl{display:none;background:#fff;border:2px solid #90caf9;border-radius:14px;padding:12px 11px;margin:10px auto;max-width:460px;text-align:center}' +
      '.cdb-bowl.show{display:block}' +
      '.cdb-merge-wrap{display:flex;flex-direction:column;gap:6px;margin:8px 0}' +
      '.cdb-merge-bar{height:38px}' +
      '.cdb-live-eq{margin:8px 0 4px;padding:7px 10px;border-radius:10px;background:#eef6ff;border:1.5px solid #bbdefb;font-size:1rem;font-weight:900;color:var(--ink);font-variant-numeric:tabular-nums}' +
      '.cdb-live-eq .ca{color:#1565c0}.cdb-live-eq .cb{color:#00796b}.cdb-live-eq .cr{color:#0d47a1}' +
      '.cdb-mini{font-size:.84rem;font-weight:800;color:#2c4a6b;line-height:1.45}' +
      '.cdb-msg{text-align:center;font-weight:850;color:var(--ink);font-size:.86rem;line-height:1.5;min-height:1.4em;margin:8px 0 4px}' +
      '.cdb-msg.ok{color:var(--ok)}.cdb-msg.bad{color:#c62828;background:#fff5f5;border:1px solid #ffcdd2;border-radius:10px;padding:7px 10px}' +
      '.cdb-done{display:none;text-align:center;font-weight:900;color:#1b5e20;background:#e8f5e9;border:1.5px solid #66bb6a;border-radius:14px;padding:11px;margin:8px 0;line-height:1.55}' +
      '.cdb-done.show{display:block;animation:cdb-pop .36s ease}' +
      '@keyframes cdb-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}' +
      '@keyframes cdb-pop{0%{transform:scale(.94);opacity:0}100%{transform:scale(1);opacity:1}}' +
      '@media (max-width:520px){.cdb-bars{grid-template-columns:1fr}.cdb-bar{height:32px}.cdb-btn{min-height:44px;min-width:52px;padding:9px 11px}}' +
      '@media (prefers-reduced-motion:reduce){.cdb-btn.bad,.cdb-done.show{animation:none}}';
    document.head.appendChild(css);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function fire(root, eventKey, action, detail) {
    detail = detail || {};
    detail.action = action;
    try {
      root.dispatchEvent(new CustomEvent(eventKey, { bubbles: true, detail: detail }));
    } catch (e0) {}
    try {
      document.dispatchEvent(new CustomEvent(eventKey, { bubbles: true, detail: detail }));
    } catch (eDoc) {}
    try {
      if (window.EventTracker) EventTracker.log(eventKey, detail);
    } catch (e1) {}
  }
  function mount(opts) {
    injectCSS();
    opts = opts || {};
    var root = resolveRoot(opts.root);
    var C = core();
    if (!root || !C) return null;
    function t(zh, sc2, en) {
      if (window.HKCi18n && HKCi18n.t) return HKCi18n.t(zh, sc2, en);
      if (window.UnitCommon && UnitCommon.t) return UnitCommon.t(zh, sc2, en);
      if (isEN()) return (en != null && en !== '') ? en : zh;
      if (isSC()) return (sc2 != null && sc2 !== '') ? sc2 : zh;
      return zh;
    }
    function currentCtx() {
      if (isEN()) return opts.ctxEn || opts.ctxTc || opts.ctxSc;
      if (isSC()) return opts.ctxSc || opts.ctxTc;
      return opts.ctxTc || opts.ctxSc;
    }
    function num(v, def) {
      v = Math.floor(Number(v));
      return isFinite(v) ? v : def;
    }
    function frac(n, d) { return n + '/' + d; }
    function opSym() { return op === '-' ? '−' : '+'; }

    var aN = Math.max(0, num(opts.aNum, 1));
    var aD = Math.max(1, num(opts.aDen, 2));
    var bN = Math.max(0, num(opts.bNum, 1));
    var bD = Math.max(1, num(opts.bDen, 3));
    var op = opts.op === '-' ? '-' : '+';
    var base = C.compute(aN, aD, bN, bD, op);
    if (!base) return null;
    var eventKey = opts.eventKey || 'common-denom-builder';
    var ctx = currentCtx();
    if (!ctx) ctx = frac(aN, aD) + ' ' + opSym() + ' ' + frac(bN, bD);
    var choices = C.suggestChoices(aD, bD);
    var phase = 'pick';
    var chosen = null;
    var calc = null;
    var addA = 0;
    var addB = 0;
    var bowl = 0;
    var removed = 0;
    var showHint = false;
    var done = false;
    var msgState = { kind: '', den: 0 };

    root.classList.add('cdb-mount');
    root.setAttribute('data-ad-interactive', 'common-denom-builder');
    root.setAttribute('data-cpa-skill', '5N2');
    root.innerHTML =
      '<div class="cdb-head">' +
        '<div class="cdb-title">' + t('通分互動圖解：化為同分母', '通分互动图解：化为同分母', 'Common denominator: equal parts') + '</div>' +
        '<div class="cdb-ctx">' + esc(ctx) + '</div>' +
      '</div>' +
      '<div class="cdb-steps" data-cdb="steps"></div>' +
      '<div class="cdb-bars" data-cdb="bars"></div>' +
      '<div class="cdb-phase" data-cdb="phase"></div>' +
      '<div class="cdb-picks" data-cdb="picks" role="group"></div>' +
      '<div class="cdb-msg" data-cdb="msg"></div>' +
      '<div class="cdb-hint-row" data-cdb="hintRow">' +
        '<button type="button" class="cdb-hint-btn" data-cdb="hintBtn"></button>' +
        '<div class="cdb-hint-box" data-cdb="hintBox"></div>' +
      '</div>' +
      '<div class="cdb-bowl" data-cdb="bowl"></div>' +
      '<div class="cdb-done" data-cdb="done"></div>' +
      '<div class="cdb-actions"><button type="button" class="btn-secondary" data-cdb="reset">' +
        t('重新開始', '重新开始', 'Start again') + '</button></div>';

    var stepsEl = root.querySelector('[data-cdb="steps"]');
    var barsEl = root.querySelector('[data-cdb="bars"]');
    var phaseEl = root.querySelector('[data-cdb="phase"]');
    var picksEl = root.querySelector('[data-cdb="picks"]');
    var hintRowEl = root.querySelector('[data-cdb="hintRow"]');
    var hintBtnEl = root.querySelector('[data-cdb="hintBtn"]');
    var hintBoxEl = root.querySelector('[data-cdb="hintBox"]');
    var bowlEl = root.querySelector('[data-cdb="bowl"]');
    var doneEl = root.querySelector('[data-cdb="done"]');
    var msgEl = root.querySelector('[data-cdb="msg"]');
    var resetBtn = root.querySelector('[data-cdb="reset"]');

    function setMsg(text, cls) {
      msgEl.className = 'cdb-msg' + (cls ? ' ' + cls : '');
      msgEl.textContent = text || '';
    }
    function paintMsgState() {
      var k = msgState.kind, den = msgState.den;
      if (!k) { setMsg(''); return; }
      if (k === 'done') {
        setMsg(t('看懂了嗎？先把格切一樣大，再只把分子相加減！', '看懂了吗？先把格切一样大，再只把分子相加减！', 'See how it works? Make the pieces equal first, then add or subtract only the numerators!'), 'ok');
      } else if (k === 'simplify' && calc) {
        setMsg(t(frac(calc.resultN, calc.resultD) + ' 還可以約分！把每組小格合併，選出最簡分數。',
          frac(calc.resultN, calc.resultD) + ' 还可以约分！把每组小格合并，选出最简分数。',
          frac(calc.resultN, calc.resultD) + ' can be simplified! Pick its simplest form.'));
      } else if (k === 'simp_bad') {
        setMsg(t('這個還不是最簡分數，再看看分子分母能否再同除。', '这个还不是最简分数，再看看分子分母能否再同除。', 'Not simplest form yet — check if top and bottom share a common factor.'), 'bad');
      } else if (k === 'den_ok') {
        setMsg(den === base.common
          ? t('切齊了！' + den + ' 是最小公倍數（刀數最少），注意上面深色原切線沒變位！',
              '切齐了！' + den + ' 是最小公倍数（刀数最少），注意上面深色原切线没变位！',
              'Aligned! ' + den + ' is the L.C.M. (fewest cuts) — notice the dark original cut lines stayed in place!')
          : t('切齊了！' + den + ' 也是公倍數（雖然比 ' + base.common + ' 多切幾刀，一樣可以算！）。',
              '切齐了！' + den + ' 也是公倍数（虽然比 ' + base.common + ' 多切几刀，一样可以算！）。',
              'Aligned! ' + den + ' is also a common multiple (more cuts than ' + base.common + ', still works!).'), 'ok');
      } else if (k === 'den_wrong') {
        var okA = den % aD === 0, okB = den % bD === 0, diag;
        if (den === aD + bD && !okA && !okB) {
          diag = t(den + ' 格不行：A（' + aD + ' 格）和 B（' + bD + ' 格）都切不出 ' + den + ' 格 ❌！通分不是把分母相加，要找公倍數。',
            den + ' 格不行：A（' + aD + ' 格）和 B（' + bD + ' 格）都切不出 ' + den + ' 格 ❌！通分不是把分母相加，要找公倍数。',
            den + ' does not work: neither ' + aD + ' nor ' + bD + ' divides ' + den + ' evenly! Find a common multiple, not ' + aD + ' + ' + bD + '.');
        } else if (okA && !okB) {
          diag = t(den + ' 格切不齊：A（' + aD + ' 格）可切出 ' + den + ' 格 ✅，但 B（' + bD + ' 格）切不出 ' + den + ' 格 ❌（' + den + ' ÷ ' + bD + ' 除不盡）。',
            den + ' 格切不齐：A（' + aD + ' 格）可切出 ' + den + ' 格 ✅，但 B（' + bD + ' 格）切不出 ' + den + ' 格 ❌（' + den + ' ÷ ' + bD + ' 除不尽）。',
            den + ' fails on B: A (' + aD + ') splits into ' + den + ' ✅, but B (' + bD + ') cannot split evenly into ' + den + ' ❌.');
        } else if (!okA && okB) {
          diag = t(den + ' 格切不齊：B（' + bD + ' 格）可切出 ' + den + ' 格 ✅，但 A（' + aD + ' 格）切不出 ' + den + ' 格 ❌（' + den + ' ÷ ' + aD + ' 除不盡）。',
            den + ' 格切不齐：B（' + bD + ' 格）可切出 ' + den + ' 格 ✅，但 A（' + aD + ' 格）切不出 ' + den + ' 格 ❌（' + den + ' ÷ ' + aD + ' 除不尽）。',
            den + ' fails on A: B (' + bD + ') splits into ' + den + ' ✅, but A (' + aD + ') cannot split evenly into ' + den + ' ❌.');
        } else {
          diag = t(den + ' 格切不齊：A（' + aD + ' 格）和 B（' + bD + ' 格）都切不出 ' + den + ' 格 ❌。試按「看倍數提示」！',
            den + ' 格切不齐：A（' + aD + ' 格）和 B（' + bD + ' 格）都切不出 ' + den + ' 格 ❌。试按“看倍数提示”！',
            den + ' does not divide ' + aD + ' or ' + bD + ' evenly ❌. Try the multiples hint!');
        }
        setMsg(diag, 'bad');
      }
    }
    function makeCalc(common) {
      var aEq = C.toEquiv(aN, aD, common);
      var bEq = C.toEquiv(bN, bD, common);
      if (!aEq || !bEq) return null;
      var resultN = op === '+' ? aEq.n + bEq.n : aEq.n - bEq.n;
      if (op === '-' && resultN < 0) return null;
      return {
        common: common,
        aEq: aEq,
        bEq: bEq,
        resultN: resultN,
        resultD: common,
        simplified: C.simplify(resultN, common)
      };
    }
    function needsSimplify() {
      if (!calc) return false;
      return calc.simplified.n !== calc.resultN || calc.simplified.d !== calc.resultD;
    }
    function renderSteps() {
      var s1 = phase === 'pick' ? 'now' : 'past';
      var s2 = phase === 'pieces' ? 'now' : (phase === 'simplify' || phase === 'done' ? 'past' : '');
      var s3 = phase === 'simplify' ? 'now' : (phase === 'done' ? 'past' : '');
      var html =
        '<span class="cdb-step ' + s1 + '">' + t('① 切出同分母（通分）', '① 切出同分母（通分）', '1. Common denominator') + '</span>' +
        '<span class="cdb-step ' + s2 + '">' + (op === '+'
          ? t('② 分子相加', '② 分子相加', '2. Add numerators')
          : t('② 分子相減', '② 分子相减', '2. Subtract numerators')) + '</span>';
      if (needsSimplify() || phase === 'simplify') {
        html += '<span class="cdb-step ' + s3 + '">' + t('③ 約至最簡', '③ 约至最简', '3. Simplify') + '</span>';
      }
      stepsEl.innerHTML = html;
    }
    function barCard(name, colorKey, n, d, eq) {
      var den = eq ? eq.d : d;
      var fill = Math.max(0, Math.min(eq ? eq.n : n, den));
      var factor = eq ? Math.round(eq.d / d) : 1;
      var segs = '';
      for (var i = 0; i < den; i++) {
        var cls = 'cdb-seg';
        if (i < fill) cls += ' fill-' + colorKey;
        if (eq && factor > 1 && i > 0 && i % factor === 0) cls += ' orig-cut';
        segs += '<div class="' + cls + '"></div>';
      }
      var label = '<span class="cdb-dot ' + colorKey + '"></span>' + name + ' ' + frac(n, d);
      var eqText;
      if (eq) {
        var eqS0 = isEN() ? ' = ' : ' ＝ ';
        eqText = factor > 1
          ? frac(n, d) + eqS0 + frac(eq.n, eq.d) + t('（每格再切 ' + factor + ' 份）', '（每格再切 ' + factor + ' 份）', ' (each cut ×' + factor + ')')
          : frac(n, d) + eqS0 + frac(eq.n, eq.d) + t('（不用重切）', '（不用重切）', ' (already aligned)');
      } else {
        eqText = t('共 ' + d + ' 格 · 塗了 ' + n + ' 格', '共 ' + d + ' 格 · 涂了 ' + n + ' 格', d + ' parts · ' + n + ' shaded');
      }
      var bonus = chosen === base.common && eq ? '<span class="cdb-bonus">' + t('最少刀數', '最少刀数', 'Fewest cuts') + '</span>' : '';
      return '<div class="cdb-card"><div class="cdb-label"><span>' + label + '</span>' + bonus +
        '</div><div class="cdb-bar" style="--den:' + den + '">' + segs +
        '</div><div class="cdb-eq">' + eqText + '</div></div>';
    }
    function renderBars() {
      barsEl.innerHTML = barCard('A', 'a', aN, aD, calc && calc.aEq) + barCard('B', 'b', bN, bD, calc && calc.bEq);
    }
    function renderPicks() {
      var html = '';
      for (var i = 0; i < choices.length; i++) {
        var v = choices[i];
        var cls = 'cdb-btn' + (chosen === v ? ' sel' : '');
        html += '<button type="button" class="' + cls + '" data-cdb-den="' + v + '"' +
          (phase !== 'pick' ? ' disabled' : '') + '>' + v + t(' 格', ' 格', ' parts') + '</button>';
      }
      picksEl.innerHTML = html;
      if (hintRowEl) {
        hintRowEl.style.display = phase === 'pick' ? 'block' : 'none';
        if (hintBtnEl) {
          hintBtnEl.textContent = showHint
            ? t('▲ 收起倍數提示', '▲ 收起倍数提示', '▲ Hide multiples hint')
            : t('💡 不知道選哪個？看倍數提示', '💡 不知道选哪个？看倍数提示', '💡 Need a hint? See multiples');
        }
        if (hintBoxEl) {
          hintBoxEl.className = 'cdb-hint-box' + (showHint ? ' show' : '');
          if (showHint) {
            var lim = Math.max(base.common * 2, 12);
            var sep = isEN() ? ', ' : '、';
            var ma = C.multiplesUpTo(aD, lim).slice(0, 6).join(sep);
            var mb = C.multiplesUpTo(bD, lim).slice(0, 6).join(sep);
            hintBoxEl.innerHTML =
              '<div><span class="cdb-dot a"></span>' + t('A（' + aD + ' 格）可切出的格數：', 'A（' + aD + ' 格）可切出的格数：', 'A (' + aD + ' parts) can split into: ') + ma + '</div>' +
              '<div><span class="cdb-dot b"></span>' + t('B（' + bD + ' 格）可切出的格數：', 'B（' + bD + ' 格）可切出的格数：', 'B (' + bD + ' parts) can split into: ') + mb + '</div>' +
              '<div style="margin-top:4px;color:#0f766e">' + t('👉 找兩行都出現的數字，兩條就能切成一樣大的格！', '👉 找两行都出现的数字，两条就能切成一样大的格！', '👉 Pick a number that appears in BOTH rows!') + '</div>';
          }
        }
      }
    }
    function packChoices() {
      var simp = calc.simplified;
      var out = [];
      function add(n, d) {
        if (n < 0 || d < 1) return;
        var key = n + '/' + d;
        for (var i = 0; i < out.length; i++) if (out[i].key === key) return;
        out.push({ n: n, d: d, key: key });
      }
      add(simp.n, simp.d);
      add(calc.resultN, calc.resultD);
      var g = C.gcd(calc.resultN, calc.resultD);
      if (g > 2 && calc.resultN % 2 === 0 && calc.resultD % 2 === 0) add(calc.resultN / 2, calc.resultD / 2);
      add(simp.n, calc.resultD);
      return out.slice(0, 3);
    }
    function renderMergedVisual(aCount, bCount, takenCount) {
      var totalSlots = Math.max(chosen, op === '+' ? (aCount + bCount) : calc.aEq.n);
      var rows = Math.max(1, Math.ceil(totalSlots / chosen));
      var html = '<div class="cdb-merge-wrap">';
      var slotIdx = 0;
      for (var r = 0; r < rows; r++) {
        html += '<div class="cdb-bar cdb-merge-bar" style="--den:' + chosen + '">';
        for (var c = 0; c < chosen; c++) {
          var cls = 'cdb-seg';
          if (op === '+') {
            if (slotIdx < aCount) cls += ' fill-a';
            else if (slotIdx < aCount + bCount) cls += ' fill-b';
          } else {
            var remain = calc.aEq.n - takenCount;
            if (slotIdx < remain) cls += ' fill-a';
            else if (slotIdx < calc.aEq.n) cls += ' taken';
          }
          html += '<div class="' + cls + '"></div>';
          slotIdx++;
        }
        html += '</div>';
      }
      html += '</div>';
      return html;
    }
    function finishDone() {
      phase = 'done';
      done = true;
      var eqS = isEN() ? ' = ' : ' ＝ ';
      var chain = frac(aN, aD) + ' ' + opSym() + ' ' + frac(bN, bD) +
        eqS + frac(calc.aEq.n, calc.aEq.d) + ' ' + opSym() + ' ' + frac(calc.bEq.n, calc.bEq.d) +
        eqS + frac(calc.resultN, calc.resultD);
      if (needsSimplify()) chain += eqS + frac(calc.simplified.n, calc.simplified.d);
      doneEl.innerHTML =
        '<div>' + t('完成了！答案是 ', '完成了！答案是 ', 'Done! The answer is ') +
        frac(calc.simplified.n, calc.simplified.d) + (isEN() ? '.' : '。') + '</div>' +
        '<div style="font-size:1.05rem;margin-top:4px;color:#123b38">' + esc(chain) + '</div>';
      doneEl.classList.add('show');
      msgState = { kind: 'done', den: chosen };
      paintMsgState();
      fire(root, eventKey, 'done', {
        denominator: chosen,
        result: { n: calc.resultN, d: calc.resultD },
        simplified: calc.simplified
      });
      if (typeof opts.onDone === 'function') {
        try { opts.onDone({ denominator: chosen, simplified: calc.simplified }); } catch (eCb) {}
      }
      render();
    }
    function afterPieces() {
      if (!needsSimplify()) {
        finishDone();
      } else {
        phase = 'simplify';
        msgState = { kind: 'simplify', den: chosen };
        paintMsgState();
        render();
      }
    }
    function renderBowl() {
      if (!calc || phase === 'pick') {
        bowlEl.className = 'cdb-bowl';
        bowlEl.innerHTML = '';
        return;
      }
      bowlEl.className = 'cdb-bowl show';
      var html = '';
      if (phase === 'pieces') {
        if (op === '+') {
          bowl = addA + addB;
          var readyAdd = addA >= calc.aEq.n && addB >= calc.bEq.n;
          html += '<div class="cdb-mini">' + t('現在兩條每格都是 1/' + chosen + '！把 A 和 B 拼進同一條長條數數看：',
            '现在两条每格都是 1/' + chosen + '！把 A 和 B 拼进同一条长条数数看：',
            'Now every piece is 1/' + chosen + '! Put A and B into one bar and count:') + '</div>';
          html += renderMergedVisual(addA, addB, 0);
          if (readyAdd) {
            html += '<div class="cdb-live-eq"><span class="ca">' + frac(addA, chosen) + '</span> + <span class="cb">' +
              frac(addB, chosen) + '</span>' + (isEN() ? ' = ' : ' ＝ ') + '<span class="cr">' + frac(bowl, chosen) + '</span></div>';
          } else if (bowl > 0) {
            html += '<div class="cdb-live-eq">' + t('已放入：', '已放入：', 'Placed: ') + '<span class="cr">' + frac(bowl, chosen) + '</span>' +
              t('（再把另一條拼進來！）', '（再把另一条拼进来！）', ' (now add the other bar!)') + '</div>';
          } else {
            html += '<div class="cdb-mini">' + t('點下面兩個按鈕，看看一共佔了幾格？', '点下面两个按钮，看看一共占了几格？', 'Tap the two buttons below to combine them:') + '</div>';
          }
          html += '<div class="cdb-controls">' +
            '<button type="button" class="cdb-btn btn-a" data-cdb-piece="A"' + (addA >= calc.aEq.n ? ' disabled' : '') + '>' +
              (addA >= calc.aEq.n ? t('✓ 已放入 A', '✓ 已放入 A', '✓ Added A') : t('放入 A（' + calc.aEq.n + ' 格）', '放入 A（' + calc.aEq.n + ' 格）', 'Add A (' + calc.aEq.n + ')')) + '</button>' +
            '<button type="button" class="cdb-btn btn-b" data-cdb-piece="B"' + (addB >= calc.bEq.n ? ' disabled' : '') + '>' +
              (addB >= calc.bEq.n ? t('✓ 已放入 B', '✓ 已放入 B', '✓ Added B') : t('放入 B（' + calc.bEq.n + ' 格）', '放入 B（' + calc.bEq.n + ' 格）', 'Add B (' + calc.bEq.n + ')')) + '</button>' +
            '<button type="button" class="cdb-btn ok" data-cdb-confirm' + (readyAdd ? '' : ' disabled') + '>' +
              t('確認答案', '确认答案', 'Confirm') + '</button></div>';
        } else {
          bowl = calc.aEq.n - removed;
          var readySub = removed >= calc.bEq.n;
          html += '<div class="cdb-mini">' + t('現在每格都是 1/' + chosen + '！先放好 A（' + calc.aEq.n + ' 格），再從中拿走 B（' + calc.bEq.n + ' 格）：',
            '现在每格都是 1/' + chosen + '！先放好 A（' + calc.aEq.n + ' 格），再从中拿走 B（' + calc.bEq.n + ' 格）：',
            'Every piece is 1/' + chosen + '! Start with A (' + calc.aEq.n + '), then take away B (' + calc.bEq.n + '):') + '</div>';
          html += renderMergedVisual(calc.aEq.n, 0, removed);
          if (readySub) {
            html += '<div class="cdb-live-eq"><span class="ca">' + frac(calc.aEq.n, chosen) + '</span> − <span class="cb">' +
              frac(calc.bEq.n, chosen) + '</span>' + (isEN() ? ' = ' : ' ＝ ') + '<span class="cr">' + frac(bowl, chosen) + '</span></div>';
          } else {
            html += '<div class="cdb-live-eq">' + t('目前有 A：', '目前有 A：', 'Starting with A: ') + '<span class="ca">' + frac(calc.aEq.n, chosen) + '</span></div>';
          }
          html += '<div class="cdb-controls">' +
            '<button type="button" class="cdb-btn btn-b" data-cdb-piece="take"' + (readySub ? ' disabled' : '') + '>' +
              (readySub ? t('✓ 已拿走 B', '✓ 已拿走 B', '✓ Took away B') : t('從 A 拿走 B（' + calc.bEq.n + ' 格）', '从 A 拿走 B（' + calc.bEq.n + ' 格）', 'Take away B (' + calc.bEq.n + ')')) + '</button>' +
            '<button type="button" class="cdb-btn ok" data-cdb-confirm' + (readySub ? '' : ' disabled') + '>' +
              t('確認答案', '确认答案', 'Confirm') + '</button></div>';
        }
      } else if (phase === 'simplify') {
        var packs = packChoices();
        var g = C.gcd(calc.resultN, calc.resultD);
        html += '<div class="cdb-mini">' + t('約到最簡：' + frac(calc.resultN, calc.resultD) + ' 的分子分母都能同時 ÷ ' + g + '，選出最簡答案：',
          '约到最简：' + frac(calc.resultN, calc.resultD) + ' 的分子分母都能同时 ÷ ' + g + '，选出最简答案：',
          'Simplify: divide top and bottom of ' + frac(calc.resultN, calc.resultD) + ' by ' + g + ' — pick simplest form:') + '</div>';
        html += renderMergedVisual(op === '+' ? calc.aEq.n : calc.aEq.n, op === '+' ? calc.bEq.n : 0, op === '-' ? calc.bEq.n : 0);
        html += '<div class="cdb-packs">';
        for (var i = 0; i < packs.length; i++) {
          html += '<button type="button" class="cdb-btn" data-cdb-pack="' + packs[i].key + '">' + packs[i].key + '</button>';
        }
        html += '</div>';
      } else {
        html += renderMergedVisual(op === '+' ? calc.aEq.n : calc.aEq.n, op === '+' ? calc.bEq.n : 0, op === '-' ? calc.bEq.n : 0);
      }
      bowlEl.innerHTML = html;
    }
    function render() {
      renderSteps();
      renderBars();
      renderPicks();
      renderBowl();
      if (phase === 'pick') {
        phaseEl.textContent = aD === bD
          ? t('兩條格數已經相同，選擇 ' + aD + ' 格即可開始！', '两条格数已经相同，选择 ' + aD + ' 格即可开始！', 'Both bars already match — pick ' + aD + ' parts!')
          : t('看上面兩條：每格大小不同，不能直接算！選一個「兩條都能剛好平分」的新格數：',
              '看上面两条：每格大小不同，不能直接算！选一个“两条都能刚好平分”的新格数：',
              'Look above: the pieces are different sizes! Pick a new total that divides BOTH bars evenly:');
      } else if (phase === 'pieces') {
        phaseEl.textContent = op === '+'
          ? t('太棒了！現在每格一樣大，點下方按鈕把兩條拼在一起：', '太棒了！现在每格一样大，点下方按钮把两条拼在一起：', 'Awesome! Now all pieces are equal — combine both bars below:')
          : t('太棒了！現在每格一樣大，點下方按鈕從 A 拿走 B：', '太棒了！现在每格一样大，点下方按钮从 A 拿走 B：', 'Awesome! Now all pieces are equal — take B away from A below:');
      } else if (phase === 'simplify') {
        phaseEl.textContent = t('最後一步：把結果約到最簡分數！', '最后一步：把结果约到最简分数！', 'Last step: write the answer in simplest form!');
      } else {
        phaseEl.textContent = t('全部完成！', '全部完成！', 'All done!');
      }
    }
    function pickDen(btn, den) {
      if (phase !== 'pick') return;
      fire(root, eventKey, 'pick-den', { denominator: den });
      if (!C.isCommonMultiple(aD, bD, den)) {
        btn.classList.remove('bad');
        void btn.offsetWidth;
        btn.classList.add('bad');
        msgState = { kind: 'den_wrong', den: den };
        paintMsgState();
        fire(root, eventKey, 'den-wrong', { denominator: den });
        return;
      }
      chosen = den;
      calc = makeCalc(den);
      phase = 'pieces';
      addA = 0;
      addB = 0;
      removed = 0;
      bowl = op === '+' ? 0 : calc.aEq.n;
      msgState = { kind: 'den_ok', den: den };
      paintMsgState();
      fire(root, eventKey, 'den-ok', { denominator: den, lcm: base.common, aEq: calc.aEq, bEq: calc.bEq });
      render();
    }
    picksEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('[data-cdb-den]') : null;
      if (!btn) return;
      pickDen(btn, Number(btn.getAttribute('data-cdb-den')));
    });
    if (hintBtnEl) {
      hintBtnEl.addEventListener('click', function () {
        showHint = !showHint;
        renderPicks();
      });
    }
    bowlEl.addEventListener('click', function (ev) {
      var piece = ev.target.closest ? ev.target.closest('[data-cdb-piece]') : null;
      if (piece && phase === 'pieces') {
        var src = piece.getAttribute('data-cdb-piece');
        if (src === 'A' && addA < calc.aEq.n) addA = calc.aEq.n;
        if (src === 'B' && addB < calc.bEq.n) addB = calc.bEq.n;
        if (src === 'take' && removed < calc.bEq.n) removed = calc.bEq.n;
        bowl = op === '+' ? addA + addB : calc.aEq.n - removed;
        fire(root, eventKey, 'piece', { source: src, bowl: bowl, denominator: chosen });
        render();
        return;
      }
      if (ev.target.closest && ev.target.closest('[data-cdb-confirm]') && phase === 'pieces') {
        if (bowl === calc.resultN) afterPieces();
        return;
      }
      var pack = ev.target.closest ? ev.target.closest('[data-cdb-pack]') : null;
      if (pack && phase === 'simplify') {
        var key = pack.getAttribute('data-cdb-pack');
        var correct = frac(calc.simplified.n, calc.simplified.d);
        if (key === correct) finishDone();
        else {
          pack.classList.remove('bad');
          void pack.offsetWidth;
          pack.classList.add('bad');
          msgState = { kind: 'simp_bad', den: chosen };
          paintMsgState();
        }
      }
    });
    function reset(silent) {
      phase = 'pick';
      chosen = null;
      calc = null;
      addA = 0;
      addB = 0;
      bowl = 0;
      removed = 0;
      showHint = false;
      done = false;
      doneEl.classList.remove('show');
      doneEl.textContent = '';
      msgState = { kind: '', den: 0 };
      setMsg('');
      render();
      if (!silent) fire(root, eventKey, 'reset', {});
    }
    resetBtn.addEventListener('click', function () { reset(false); });
    function relocalizeChrome() {
      ctx = currentCtx() || (frac(aN, aD) + ' ' + opSym() + ' ' + frac(bN, bD));
      var title = root.querySelector('.cdb-title');
      if (title) title.textContent = t('通分互動圖解：化為同分母', '通分互动图解：化为同分母', 'Common denominator: equal parts');
      var ctxEl = root.querySelector('.cdb-ctx');
      if (ctxEl) ctxEl.textContent = ctx;
      if (resetBtn) resetBtn.textContent = t('重新開始', '重新开始', 'Start again');
      if (done && calc) {
        var eqS2 = isEN() ? ' = ' : ' ＝ ';
        var chain = frac(aN, aD) + ' ' + opSym() + ' ' + frac(bN, bD) +
          eqS2 + frac(calc.aEq.n, calc.aEq.d) + ' ' + opSym() + ' ' + frac(calc.bEq.n, calc.bEq.d) +
          eqS2 + frac(calc.resultN, calc.resultD);
        if (needsSimplify()) chain += eqS2 + frac(calc.simplified.n, calc.simplified.d);
        doneEl.innerHTML =
          '<div>' + t('完成了！答案是 ', '完成了！答案是 ', 'Done! The answer is ') +
          frac(calc.simplified.n, calc.simplified.d) + (isEN() ? '.' : '。') + '</div>' +
          '<div style="font-size:1.05rem;margin-top:4px;color:#143a57">' + esc(chain) + '</div>';
      }
      paintMsgState();
      render();
    }
    reset(true);
    fire(root, eventKey, 'mount', { a: { n: aN, d: aD }, b: { n: bN, d: bD }, op: op, lcm: base.common });
    if (window.HKCi18n && HKCi18n.bindWrittenLang) HKCi18n.bindWrittenLang(root, relocalizeChrome);
    else {
      try { document.addEventListener('writtenLangRelocalize', relocalizeChrome); } catch (eB) {}
    }
    return {
      reset: reset,
      el: root,
      relocalize: relocalizeChrome,
      getState: function () {
        return { phase: phase, denominator: chosen, done: done, result: calc ? calc.simplified : null };
      }
    };
  }
  return { mount: mount, injectCSS: injectCSS };
})();
