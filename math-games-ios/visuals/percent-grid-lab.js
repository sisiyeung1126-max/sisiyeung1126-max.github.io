/**
 * percent-grid-lab.js — MathPercentGridLab（Wave 3 · Ocean-Blue 6N3/6N4）
 * 10×10 百分數方格：塗格 ↔ 百分數／小數／分數，含 100% 增減對比條與即時多語切換。
 */
window.MathPercentGridLab = (function () {
  'use strict';

  function resolveRoot(root) {
    if (!root) return null;
    return typeof root === 'string' ? document.getElementById(root) : root;
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = b; b = a % b; a = t; }
    return a || 1;
  }

  function simplify(n, d) {
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  var DEFAULT_SHADE = [
    {
      kind: 'shade_pct', target: 75,
      promptZh: '塗出 75 格（試按 7 次「+10 格」再按「+5 格」），看下面 %、小數和分數怎樣同步變化！',
      promptSc: '涂出 75 格（试按 7 次「+10 格」再按「+5 格」），看下面 %、小数和分数怎样同步变化！',
      promptEn: 'Shade 75 cells (try "+10" seven times then "+5") and watch %, decimal, and fraction update together!',
      answerZh: '75 格 = 75% = 0.75 = 3/4',
      answerSc: '75 格 = 75% = 0.75 = 3/4',
      answerEn: '75 cells = 75% = 0.75 = 3/4'
    },
    {
      kind: 'shade_pct', target: 25,
      promptZh: '塗出 25%（每整行 10%），看看它等於哪一個最簡分數！',
      promptSc: '涂出 25%（每整行 10%），看看它等于哪一个最简分数！',
      promptEn: 'Shade 25% (each full row is 10%) and see which simplest fraction it matches!',
      answerZh: '25 格 = 25% = 0.25 = 1/4',
      answerSc: '25 格 = 25% = 0.25 = 1/4',
      answerEn: '25 cells = 25% = 0.25 = 1/4'
    },
    {
      kind: 'shade_pct', target: 50,
      promptZh: '小數 0.5 等於百分之幾？按「+10 格」塗出一半看看！',
      promptSc: '小数 0.5 等于百分之几？按「+10 格」涂出一半看看！',
      promptEn: 'What percent is decimal 0.5? Tap "+10" to shade half the grid!',
      answerZh: '0.5 = 50% = 50 格 = 1/2',
      answerSc: '0.5 = 50% = 50 格 = 1/2',
      answerEn: '0.5 = 50% = 50 cells = 1/2'
    },
    {
      kind: 'shade_pct', target: 40,
      promptZh: '塗出 2/5（10 整行平分成 5 份取 2 份＝4 整行），看等於百分之幾！',
      promptSc: '涂出 2/5（10 整行平分成 5 份取 2 份＝4 整行），看等于百分之几！',
      promptEn: 'Shade 2/5 (2 out of 5 equal pairs of rows = 4 full rows) and see the percent!',
      answerZh: '2/5 = 40/100 = 40%',
      answerSc: '2/5 = 40/100 = 40%',
      answerEn: '2/5 = 40/100 = 40%'
    }
  ];

  var DEFAULT_OF = [
    {
      kind: 'pct_of', base: 80, pct: 25, expectValue: 20,
      promptZh: '80 的 25% 是多少？先塗出 25 格，再填數量。',
      promptSc: '80 的 25% 是多少？先涂出 25 格，再填数量。',
      promptEn: 'What is 25% of 80? Shade 25 cells first, then enter the amount.',
      answerZh: '25% = 0.25；80 × 25 ÷ 100 = 20',
      answerSc: '25% = 0.25；80 × 25 ÷ 100 = 20',
      answerEn: '25% = 0.25; 80 × 25 ÷ 100 = 20'
    },
    {
      kind: 'pct_of', base: 60, pct: 50, expectValue: 30,
      promptZh: '60 的 50% 是多少？先塗出一半（50 格）。',
      promptSc: '60 的 50% 是多少？先涂出一半（50 格）。',
      promptEn: 'What is 50% of 60? Shade half (50 cells) first.',
      answerZh: '50% = 1/2；60 × 1/2 = 30',
      answerSc: '50% = 1/2；60 × 1/2 = 30',
      answerEn: '50% = 1/2; 60 × 1/2 = 30'
    },
    {
      kind: 'pct_of', base: 40, pct: 75, expectValue: 30,
      promptZh: '40 的 75% 是多少？先塗出 75 格。',
      promptSc: '40 的 75% 是多少？先涂出 75 格。',
      promptEn: 'What is 75% of 40? Shade 75 cells first.',
      answerZh: '75% = 3/4；40 × 3/4 = 30',
      answerSc: '75% = 3/4；40 × 3/4 = 30',
      answerEn: '75% = 3/4; 40 × 3/4 = 30'
    }
  ];

  var DEFAULT_WHAT = [
    {
      kind: 'pct_what', part: 30, whole: 50, expectPct: 60,
      promptZh: '30 是 50 的百分之幾？100 格＝整體，先塗出所佔格數。',
      promptSc: '30 是 50 的百分之几？100 格＝整体，先涂出所占格数。',
      promptEn: '30 is what % of 50? 100 cells = whole. Shade how many cells that share is.',
      answerZh: '30 ÷ 50 × 100% = 60%（塗 60 格）。',
      answerSc: '30 ÷ 50 × 100% = 60%（涂 60 格）。',
      answerEn: '30 ÷ 50 × 100% = 60% (shade 60 cells).'
    },
    {
      kind: 'pct_what', part: 20, whole: 80, expectPct: 25,
      promptZh: '20 是 80 的百分之幾？先塗格，再寫百分數。',
      promptSc: '20 是 80 的百分之几？先涂格，再写百分数。',
      promptEn: '20 is what % of 80? Shade first, then write the percent.',
      answerZh: '20 ÷ 80 × 100% = 25%。',
      answerSc: '20 ÷ 80 × 100% = 25%。',
      answerEn: '20 ÷ 80 × 100% = 25%.'
    },
    {
      kind: 'pct_what', part: 45, whole: 60, expectPct: 75,
      promptZh: '45 是 60 的百分之幾？記得用「部分 ÷ 整體」。',
      promptSc: '45 是 60 的百分之几？记得用「部分 ÷ 整体」。',
      promptEn: '45 is what % of 60? Remember: part ÷ whole.',
      answerZh: '45 ÷ 60 × 100% = 75%。',
      answerSc: '45 ÷ 60 × 100% = 75%。',
      answerEn: '45 ÷ 60 × 100% = 75%.'
    }
  ];

  var DEFAULT_CHANGE = [
    {
      kind: 'pct_change', base: 80, pct: 25, dir: 'up', expectValue: 100,
      promptZh: '80 增加 25%。先塗變化量，再填增加後的新數。',
      promptSc: '80 增加 25%。先涂变化量，再填增加后的新数。',
      promptEn: '80 increased by 25%. Shade the change, then enter the new amount.',
      answerZh: '變化量 = 80 × 25 ÷ 100 = 20；80 + 20 = 100。',
      answerSc: '变化量 = 80 × 25 ÷ 100 = 20；80 + 20 = 100。',
      answerEn: 'Change = 80 × 25 ÷ 100 = 20; 80 + 20 = 100.'
    },
    {
      kind: 'pct_change', base: 80, pct: 25, dir: 'down', expectValue: 60,
      promptZh: '80 減少 25%。先塗變化量，再填減少後的數——別只寫 20！',
      promptSc: '80 减少 25%。先涂变化量，再填减少后的数——别只写 20！',
      promptEn: '80 decreased by 25%. Shade the change, then enter the new amount — not just 20!',
      answerZh: '變化量 = 20；80 − 20 = 60。',
      answerSc: '变化量 = 20；80 − 20 = 60。',
      answerEn: 'Change = 20; 80 − 20 = 60.'
    },
    {
      kind: 'pct_change', base: 200, pct: 10, dir: 'up', expectValue: 220,
      promptZh: '原價 200 元，加價 10%。先塗變化量，再填新價。',
      promptSc: '原价 200 元，加价 10%。先涂变化量，再填新价。',
      promptEn: 'Original $200, marked up 10%. Shade the change, then enter the new price.',
      answerZh: '變化量 = 20；200 + 20 = 220。',
      answerSc: '变化量 = 20；200 + 20 = 220。',
      answerEn: 'Change = 20; 200 + 20 = 220.'
    }
  ];

  function injectCSS() {
    if (document.getElementById('mathPercentGridLabCSS')) return;
    var css = document.createElement('style');
    css.id = 'mathPercentGridLabCSS';
    css.textContent =
      '.pgl-mount{margin:12px 0;padding:13px;border-radius:16px;background:linear-gradient(155deg,#eef7fd,#f7fbff);border:1.5px solid #90caf9}' +
      '.pgl-title{font-weight:900;color:#0d2137;margin-bottom:4px;font-size:1.02rem}' +
      '.pgl-cap{font-size:.86rem;font-weight:750;color:#334e68;line-height:1.45;margin-bottom:8px}' +
      '.pgl-prompt{margin:8px 0 10px;padding:11px 13px;border-radius:14px;background:linear-gradient(135deg,#e3f2fd,#f5fbff);border:2px solid #90caf9;text-align:center;font-weight:900;font-size:.98rem;color:#0d2137;line-height:1.4}' +
      '.pgl-meta{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin:6px 0}' +
      '.pgl-qnum{font-weight:900;color:#1565c0;font-size:.88rem}' +
      '.pgl-scale{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#e3f2fd;border:1.5px solid #90caf9;font-weight:900;font-size:.8rem;color:#0d47a1}' +
      '.pgl-grid-wrap{position:relative;max-width:100%;margin:0 auto;padding:6px;border-radius:14px;box-shadow:0 0 0 3px rgba(25,118,210,.26);animation:pglPulse 1.8s ease-in-out infinite;overflow-x:auto}' +
      '.pgl-grid-wrap.has-drawn{box-shadow:0 0 0 2px rgba(21,101,192,.25);animation:none}' +
      '@keyframes pglPulse{0%,100%{box-shadow:0 0 0 3px rgba(25,118,210,.22)}50%{box-shadow:0 0 0 5px rgba(25,118,210,.48)}}' +
      '.pgl-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:2px;background:#b0bec5;padding:4px;border-radius:10px;width:100%;box-sizing:border-box}' +
      '.pgl-cell{aspect-ratio:1/1;min-width:0;min-height:24px;background:#fff;border-radius:2px;cursor:pointer;touch-action:none;user-select:none}' +
      '.pgl-cell.on{background:#1976d2}' +
      '.pgl-cell.on.chg-down{background:#ef5350}' +
      '.pgl-cell.on.chg-up{background:#00897b}' +
      '.pgl-cell.ghost{background:rgba(25,118,210,.28)}' +
      '.pgl-coach{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.95);border:2px solid #42a5f5;font-weight:900;font-size:.88rem;color:#1565c0;pointer-events:none}' +
      '.pgl-coach.hidden{display:none}' +
      '.pgl-chg-box{margin-top:9px;padding:9px 10px;border-radius:12px;background:#fff;border:1.5px solid #bbdefb}' +
      '.pgl-chg-lbl{font-size:.8rem;font-weight:850;color:#143a57;text-align:center;margin-bottom:6px;line-height:1.35}' +
      '.pgl-chg-track{display:flex;height:20px;border-radius:8px;overflow:hidden;background:#e3f2fd;border:1.5px solid #90caf9}' +
      '.pgl-chg-base{background:#1976d2;height:100%;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:900;color:#fff;overflow:hidden;white-space:nowrap}' +
      '.pgl-chg-add{background:#00897b;height:100%;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:900;color:#fff;overflow:hidden;white-space:nowrap}' +
      '.pgl-chg-cut{background:#ffcdd2;border-left:2px dashed #c62828;height:100%;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:900;color:#b71c1c;overflow:hidden;white-space:nowrap}' +
      '.pgl-result{margin-top:9px;font-size:.94rem;font-weight:800;text-align:center;color:#143a57;line-height:1.5;min-height:2.2em}' +
      '.pgl-delta{display:inline-block;margin-top:4px;padding:3px 10px;border-radius:999px;font-size:.8rem;font-weight:900}' +
      '.pgl-delta.need{background:#e3f2fd;color:#1565c0}' +
      '.pgl-delta.over{background:#ffebee;color:#c62828}' +
      '.pgl-delta.ok{background:#e0f2f1;color:#00695c}' +
      '.pgl-feedback{margin-top:6px;text-align:center;font-weight:850;font-size:.92rem;min-height:1.35em}' +
      '.pgl-answer{display:none;margin-top:8px;padding:10px;border-radius:12px;background:#e3f2fd;border:1.5px solid #64b5f6;color:#0d47a1;font-weight:850;font-size:.88rem;line-height:1.45;text-align:center}' +
      '.pgl-answer.show{display:block}' +
      '.pgl-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px}' +
      '.pgl-actions .btn-primary,.pgl-actions .btn-secondary{min-height:44px;padding:10px 14px;touch-action:manipulation}' +
      '.pgl-of{margin-top:9px;text-align:center}' +
      '.pgl-of label{display:inline-flex;align-items:center;gap:6px;font-weight:850;color:#143a57}' +
      '.pgl-of input{width:96px;min-height:44px;font-size:1.08rem;font-weight:900;text-align:center;padding:8px;border:2px solid #64b5f6;border-radius:10px;box-sizing:border-box;background:#fff;color:#0d2137}' +
      '.pgl-of-pct{font-weight:900;font-size:1.05rem;color:#1565c0}' +
      '.pgl-story{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:4px 0 6px}' +
      '.pgl-chip{padding:5px 12px;border-radius:999px;background:#e3f2fd;border:1.5px solid #90caf9;font-weight:900;font-size:.86rem;color:#0d47a1}' +
      '.pgl-bridge{margin:4px auto 8px;padding:7px 11px;border-radius:11px;background:#f0f7ff;border:1.5px dashed #64b5f6;color:#143a57;font-size:.82rem;font-weight:800;text-align:center;line-height:1.45}' +
      '.pgl-quick{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0 8px}' +
      '.pgl-qbtn{min-height:44px;padding:8px 12px;border-radius:10px;border:1.5px solid #64b5f6;background:#fff;color:#0d47a1;font-weight:900;font-size:.82rem;cursor:pointer;font-family:inherit;touch-action:manipulation}' +
      '.pgl-qbtn:hover{background:#e3f2fd;border-color:#1565c0}' +
      '.pgl-qbtn.sub{border-color:#cfd8dc;color:#455a64}' +
      '@media (prefers-reduced-motion:reduce){.pgl-grid-wrap{animation:none!important}}';
    document.head.appendChild(css);
  }

  function fire(root, eventKey, detail) {
    try { root.dispatchEvent(new CustomEvent(eventKey, { bubbles: true, detail: detail || {} })); } catch (e0) {}
    try { if (window.EventTracker) EventTracker.log(eventKey, detail || {}); } catch (e1) {}
  }

  function mount(opts) {
    injectCSS();
    opts = opts || {};
    var root = resolveRoot(opts.root);
    if (!root) return null;

    function t(zh, sc2, en) {
      if (window.UnitCommon && typeof UnitCommon.t === 'function') return UnitCommon.t(zh, sc2, en);
      if (window.HKCi18n && HKCi18n.t) return HKCi18n.t(zh, sc2, en);
      try {
        var lg = localStorage.getItem('lang');
        if (lg === 'en') return (en != null && en !== '') ? en : zh;
        if (lg === 'sc') return (sc2 != null && sc2 !== '') ? sc2 : zh;
      } catch (e) {}
      return zh;
    }

    var packMode = opts.mode || 'shade';
    var defaultPack = DEFAULT_SHADE;
    if (packMode === 'of') defaultPack = DEFAULT_OF;
    else if (packMode === 'what') defaultPack = DEFAULT_WHAT;
    else if (packMode === 'change') defaultPack = DEFAULT_CHANGE;
    var challenges = opts.challenges || defaultPack.slice();
    var idx = opts.startIndex != null ? opts.startIndex : 0;
    if (idx < 0 || idx >= challenges.length) idx = 0;
    var eventKey = opts.eventKey || 'percent-grid';
    var skillId = opts.skillId || ((packMode === 'of' || packMode === 'what' || packMode === 'change') ? '6N4' : '6N3');

    var cells = {};
    var solved = false;
    var showingAnswer = false;
    var painting = null;
    var fbState = null;

    root.classList.add('pgl-mount');
    root.setAttribute('data-ad-interactive', 'percent-grid');
    root.setAttribute('data-cpa-skill', skillId);
    root.setAttribute('data-pgl-mode', packMode);
    root.setAttribute('data-pgl-wave', '3');
    root.setAttribute('data-testid', opts.testId || 'percent-grid-lab');

    root.innerHTML =
      '<div class="pgl-title" data-pgl="title"></div>' +
      '<div class="pgl-cap" data-pgl="cap"></div>' +
      '<div class="pgl-meta">' +
        '<span class="pgl-qnum" data-pgl="qnum"></span>' +
        '<span class="pgl-scale" data-pgl="scale"></span>' +
      '</div>' +
      '<div class="pgl-prompt" data-pgl="prompt"></div>' +
      '<div class="pgl-story" data-pgl="story" hidden></div>' +
      '<div class="pgl-bridge" data-pgl="bridge" hidden></div>' +
      '<div class="pgl-quick" data-pgl="quick">' +
        '<button type="button" class="pgl-qbtn" data-pgl-step="10"></button>' +
        '<button type="button" class="pgl-qbtn" data-pgl-step="5"></button>' +
        '<button type="button" class="pgl-qbtn" data-pgl-step="1"></button>' +
        '<button type="button" class="pgl-qbtn sub" data-pgl-step="-10"></button>' +
      '</div>' +
      '<div class="pgl-grid-wrap" data-pgl="wrap">' +
        '<div class="pgl-grid" data-pgl="grid" role="grid"></div>' +
        '<div class="pgl-coach" data-pgl="coach"></div>' +
      '</div>' +
      '<div class="pgl-chg-box" data-pgl="chgBox" hidden></div>' +
      '<div class="pgl-of" data-pgl="ofWrap" hidden>' +
        '<label><span data-pgl="ofLabel"></span>' +
          '<input type="number" step="any" inputmode="decimal" data-pgl="ofInput">' +
          '<span class="pgl-of-pct" data-pgl="ofPct" hidden>%</span>' +
        '</label>' +
      '</div>' +
      '<div class="pgl-result" data-pgl="result"></div>' +
      '<div class="pgl-feedback" data-pgl="feedback" aria-live="polite"></div>' +
      '<div class="pgl-answer" data-pgl="answer"></div>' +
      '<div class="pgl-actions">' +
        '<button type="button" class="btn-secondary" data-pgl="clear"></button>' +
        '<button type="button" class="btn-primary" data-pgl="check"></button>' +
        '<button type="button" class="btn-secondary" data-pgl="reveal"></button>' +
        '<button type="button" class="btn-primary" data-pgl="next" hidden></button>' +
      '</div>';

    var titleEl = root.querySelector('[data-pgl="title"]');
    var capEl = root.querySelector('[data-pgl="cap"]');
    var scaleEl = root.querySelector('[data-pgl="scale"]');
    var grid = root.querySelector('[data-pgl="grid"]');
    var wrap = root.querySelector('[data-pgl="wrap"]');
    var coach = root.querySelector('[data-pgl="coach"]');
    var chgBox = root.querySelector('[data-pgl="chgBox"]');
    var promptEl = root.querySelector('[data-pgl="prompt"]');
    var qnumEl = root.querySelector('[data-pgl="qnum"]');
    var resultEl = root.querySelector('[data-pgl="result"]');
    var feedbackEl = root.querySelector('[data-pgl="feedback"]');
    var answerEl = root.querySelector('[data-pgl="answer"]');
    var ofWrap = root.querySelector('[data-pgl="ofWrap"]');
    var ofInput = root.querySelector('[data-pgl="ofInput"]');
    var ofLabel = root.querySelector('[data-pgl="ofLabel"]');
    var ofPct = root.querySelector('[data-pgl="ofPct"]');
    var storyEl = root.querySelector('[data-pgl="story"]');
    var bridgeEl = root.querySelector('[data-pgl="bridge"]');
    var quickEl = root.querySelector('[data-pgl="quick"]');
    var clearBtn = root.querySelector('[data-pgl="clear"]');
    var checkBtn = root.querySelector('[data-pgl="check"]');
    var revealBtn = root.querySelector('[data-pgl="reveal"]');
    var nextBtn = root.querySelector('[data-pgl="next"]');

    function shadeTarget(ch) {
      if (!ch) return 0;
      if (ch.kind === 'pct_of' || ch.kind === 'pct_change') return ch.pct;
      if (ch.kind === 'pct_what') return ch.expectPct != null ? ch.expectPct : ch.expectValue;
      return ch.target;
    }
    function usesAmountInput(ch) {
      return ch && (ch.kind === 'pct_of' || ch.kind === 'pct_what' || ch.kind === 'pct_change');
    }

    for (var i = 0; i < 100; i++) {
      var cell = document.createElement('div');
      cell.className = 'pgl-cell';
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('data-i', String(i));
      grid.appendChild(cell);
    }

    function current() { return challenges[idx] || challenges[0]; }
    function countOn() { return Object.keys(cells).length; }
    function keyOf(i) { return String(i); }

    function dismissCoach() {
      if (coach) coach.classList.add('hidden');
      if (wrap) wrap.classList.add('has-drawn');
    }

    function paintFeedback() {
      if (!fbState) { feedbackEl.textContent = ''; return; }
      feedbackEl.textContent = fbState.fn();
      feedbackEl.style.color = fbState.color || '#1565c0';
    }
    function setFeedback(fnOrText, color) {
      if (!fnOrText) { fbState = null; feedbackEl.textContent = ''; return; }
      fbState = { fn: typeof fnOrText === 'function' ? fnOrText : function () { return fnOrText; }, color: color };
      paintFeedback();
    }

    function paintCell(i, on) {
      if (solved || showingAnswer) return;
      var k = keyOf(i);
      if (on) cells[k] = 1; else delete cells[k];
      dismissCoach();
    }

    function renderCells() {
      var ch = current();
      var extraCls = ch.kind === 'pct_change' ? (ch.dir === 'down' ? ' chg-down' : ' chg-up') : '';
      var kids = grid.children;
      for (var i = 0; i < kids.length; i++) {
        var el = kids[i];
        var on = !!cells[keyOf(i)];
        var ghost = showingAnswer && i < shadeTarget(ch);
        el.className = 'pgl-cell' + ((on || ghost) ? (' on' + extraCls) : '') + (!on && ghost ? ' ghost' : '');
      }
    }

    function renderChangeBar() {
      var ch = current();
      if (!chgBox) return;
      if (!ch || ch.kind !== 'pct_change' || !ch.base) {
        chgBox.hidden = true;
        return;
      }
      var n = countOn();
      var showP = n > 0 ? n : ch.pct;
      var isDown = ch.dir === 'down';
      var newPct = isDown ? Math.max(0, 100 - showP) : (100 + showP);
      var lbl = isDown
        ? t('原數 100%（' + ch.base + '）− 減少 ' + showP + '% ＝ 餘下 ' + newPct + '%',
            '原数 100%（' + ch.base + '）− 减少 ' + showP + '% ＝ 余下 ' + newPct + '%',
            'Original 100% (' + ch.base + ') − ' + showP + '% = ' + newPct + '% left')
        : t('原數 100%（' + ch.base + '）+ 增加 ' + showP + '% ＝ 新數 ' + newPct + '%',
            '原数 100%（' + ch.base + '）+ 增加 ' + showP + '% ＝ 新数 ' + newPct + '%',
            'Original 100% (' + ch.base + ') + ' + showP + '% = ' + newPct + '%');
      var trackHtml;
      if (isDown) {
        var keepW = Math.max(0, 100 - showP);
        trackHtml =
          '<div class="pgl-chg-base" style="width:' + keepW + '%">' + (keepW >= 18 ? (keepW + '%') : '') + '</div>' +
          '<div class="pgl-chg-cut" style="width:' + showP + '%">' + (showP >= 12 ? ('−' + showP + '%') : '') + '</div>';
      } else {
        var total = 100 + showP;
        var baseW = Math.round((100 / total) * 1000) / 10;
        var addW = Math.round((showP / total) * 1000) / 10;
        trackHtml =
          '<div class="pgl-chg-base" style="width:' + baseW + '%">100%</div>' +
          '<div class="pgl-chg-add" style="width:' + addW + '%">' + (addW >= 10 ? ('+' + showP + '%') : '') + '</div>';
      }
      chgBox.innerHTML = '<div class="pgl-chg-lbl">' + lbl + '</div><div class="pgl-chg-track">' + trackHtml + '</div>';
      chgBox.hidden = false;
    }

    function updateResult() {
      var ch = current();
      var n = countOn();
      var target = shadeTarget(ch);
      var delta = target - n;
      var dHtml = '';
      if (ch.kind === 'pct_what') {
        if (n === 0) dHtml = '<div class="pgl-delta need">' + t('先塗出這份佔多少格', '先涂出这份占多少格', 'Shade how many cells this share is') + '</div>';
        else if (delta === 0) dHtml = '<div class="pgl-delta ok">' + t('格數剛好，再填百分數', '格数刚好，再填百分数', 'Cell count is right — now enter the percent') + '</div>';
        else dHtml = '<div class="pgl-delta need">' + t('再調整一下格數', '再调整一下格数', 'Adjust the cells') + '</div>';
      } else if (n === 0) dHtml = '<div class="pgl-delta need">' + t('目標 ', '目标 ', 'Target ') + target + t(' 格', ' 格', ' cells') + '</div>';
      else if (delta > 0) dHtml = '<div class="pgl-delta need">' + t('還差 ', '还差 ', 'Need ') + delta + t(' 格', ' 格', ' more') + '</div>';
      else if (delta < 0) dHtml = '<div class="pgl-delta over">' + t('多了 ' + (-delta) + ' 格', '多了 ' + (-delta) + ' 格', 'Too many by ' + (-delta)) + '</div>';
      else dHtml = '<div class="pgl-delta ok">' + t('格數剛好', '格数刚好', 'Just right') + '</div>';
      var frac = simplify(n, 100);
      var hundredths = opts.readout === 'hundredths';
      if (hundredths) {
        var live = t('已塗 ', '已涂 ', 'Shaded ') + n + t(' 格 = ', ' 格 = ', ' cells = ') + n + '/100' +
          (solved ? (' = ' + (n / 100)) : '');
        resultEl.innerHTML = live + (n === 0 ? '' : dHtml);
      } else if (ch.kind === 'pct_what') {
        resultEl.innerHTML = t('已塗 ', '已涂 ', 'Shaded ') + n + t(' 格', ' 格', ' cells') + dHtml;
      } else {
        resultEl.innerHTML =
          t('已塗 ', '已涂 ', 'Shaded ') + n + t(' 格 = ', ' 格 = ', ' cells = ') + n + '% = ' + (n / 100) +
          (n > 0 ? (' = ' + frac.n + '/' + frac.d) : '') + dHtml;
      }
      renderChangeBar();
    }

    function paintChallengeChrome() {
      var ch = current();
      titleEl.textContent = t(opts.titleZh || '百分數方格（10×10）', opts.titleSc || '百分数方格（10×10）', opts.titleEn || 'Percent grid (10×10)');
      capEl.textContent = t(opts.capZh || '整格＝100%。塗格數＝百分數；也可讀成小數或分數。', opts.capSc || '整格＝100%。涂格数＝百分数；也可读成小数或分数。', opts.capEn || 'The whole grid = 100%. Shaded cells = percent; also read as a decimal or fraction.');
      scaleEl.textContent = t(opts.scaleZh || '100 格 = 100% = 1', opts.scaleSc || '100 格 = 100% = 1', opts.scaleEn || '100 cells = 100% = 1');
      grid.setAttribute('aria-label', t(opts.gridAriaZh || '百分數方格', opts.gridAriaSc || '百分数方格', opts.gridAriaEn || 'Percent grid'));
      coach.textContent = t('試點一格', '试点一格', 'Try one cell');
      var qBtns = quickEl.querySelectorAll('[data-pgl-step]');
      if (qBtns[0]) qBtns[0].textContent = t('+10 格（一整行）', '+10 格（一整行）', '+10 (1 row)');
      if (qBtns[1]) qBtns[1].textContent = t('+5 格', '+5 格', '+5 cells');
      if (qBtns[2]) qBtns[2].textContent = t('+1 格', '+1 格', '+1 cell');
      if (qBtns[3]) qBtns[3].textContent = t('−10 格', '−10 格', '−10');
      ofInput.setAttribute('aria-label', t('百分數應用答案', '百分数应用答案', 'Percent application answer'));
      clearBtn.textContent = t('清除', '清除', 'Clear');
      checkBtn.textContent = t('檢查答案', '检查答案', 'Check answer');
      revealBtn.textContent = t('看示範答案', '看示范答案', 'Show model answer');
      nextBtn.textContent = t('下一題', '下一题', 'Next question');

      qnumEl.textContent = t('第 ' + (idx + 1) + ' / ' + challenges.length + ' 題', '第 ' + (idx + 1) + ' / ' + challenges.length + ' 题', 'Question ' + (idx + 1) + ' / ' + challenges.length);
      promptEl.textContent = t(ch.promptZh, ch.promptSc, ch.promptEn);
      ofWrap.hidden = !usesAmountInput(ch);
      if (ofPct) ofPct.hidden = ch.kind !== 'pct_what';
      if (ofLabel) {
        if (ch.kind === 'pct_what') ofLabel.textContent = t('佔百分之幾：', '占百分之几：', 'Percent: ');
        else if (ch.kind === 'pct_change') ofLabel.textContent = t('增減後新數：', '增减后新数：', 'New amount: ');
        else ofLabel.textContent = t('答案是多少：', '答案是多少：', 'Answer: ');
      }
      if (storyEl) {
        var chips = '';
        if (ch.kind === 'pct_what') {
          chips = '<span class="pgl-chip">' + t('部分 ', '部分 ', 'Part ') + ch.part + '</span>' +
            '<span class="pgl-chip">' + t('整體 ', '整体 ', 'Whole ') + ch.whole + '</span>';
        } else if (ch.kind === 'pct_change') {
          var dirTxt = ch.dir === 'down' ? t('減少 ', '减少 ', '− ') : t('增加 ', '增加 ', '+ ');
          chips = '<span class="pgl-chip">' + t('原數 ', '原数 ', 'Original ') + ch.base + '</span>' +
            '<span class="pgl-chip">' + dirTxt + ch.pct + '%</span>';
        } else if (ch.kind === 'pct_of') {
          chips = '<span class="pgl-chip">' + t('整體 ', '整体 ', 'Whole ') + ch.base + '</span>' +
            '<span class="pgl-chip">' + ch.pct + '%</span>';
        }
        storyEl.innerHTML = chips;
        storyEl.hidden = !chips;
      }
      if (bridgeEl) {
        var bText = '';
        if (ch.kind === 'pct_of' && ch.base) {
          var tenPart = Math.round((ch.base / 10) * 100) / 100;
          bText = t(
            '💡 100 格代表 ' + ch.base + ' → 每整行（10%）＝ ' + tenPart + ' → 先塗 ' + ch.pct + ' 格，再算數量！',
            '💡 100 格代表 ' + ch.base + ' → 每整行（10%）＝ ' + tenPart + ' → 先涂 ' + ch.pct + ' 格，再算数量！',
            '💡 100 cells = ' + ch.base + ' → 1 row (10%) = ' + tenPart + ' → shade ' + ch.pct + ' cells, then find the amount!'
          );
        } else if (ch.kind === 'pct_change' && ch.base) {
          var tenChg = Math.round((ch.base / 10) * 100) / 100;
          bText = t(
            '💡 100 格 ＝ ' + ch.base + '（每行 10% ＝ ' + tenChg + '）→ 先塗變化量 ' + ch.pct + ' 格，再' + (ch.dir === 'down' ? '從原數減去' : '加回原數') + '！',
            '💡 100 格 ＝ ' + ch.base + '（每行 10% ＝ ' + tenChg + '）→ 先涂变化量 ' + ch.pct + ' 格，再' + (ch.dir === 'down' ? '从原数减去' : '加回原数') + '！',
            '💡 100 cells = ' + ch.base + ' (10% row = ' + tenChg + ') → shade the ' + ch.pct + '% change, then ' + (ch.dir === 'down' ? 'subtract from ' : 'add to ') + ch.base + '!'
          );
        }
        bridgeEl.textContent = bText;
        bridgeEl.hidden = !bText;
      }
      if (showingAnswer) answerEl.textContent = t(ch.answerZh, ch.answerSc, ch.answerEn);
      updateResult();
      paintFeedback();
    }

    function gradeNow(announce) {
      var ch = current();
      var n = countOn();
      if (ch.kind === 'shade_pct') {
        if (n === ch.target) return true;
        if (announce) {
          setFeedback(function () {
            var cur = countOn();
            if (cur === 0) return t('先點／拖方格塗色。', '先点／拖方格涂色。', 'Tap or drag cells to shade first.');
            return cur > ch.target
              ? (t('多了 ', '多了 ', 'Too many by ') + (cur - ch.target) + t(' 格。', ' 格。', ' cells.'))
              : (t('還差 ', '还差 ', 'Need ') + (ch.target - cur) + t(' 格。', ' 格。', ' more cells.'));
          }, '#c62828');
        }
        return false;
      }
      if (ch.kind === 'pct_of' || ch.kind === 'pct_what' || ch.kind === 'pct_change') {
        var need = shadeTarget(ch);
        var shadeOk = n === need;
        var raw = String(ofInput.value || '').trim().replace(/[%％]+$/, '');
        var val = parseFloat(raw);
        var expect = ch.kind === 'pct_what'
          ? (ch.expectPct != null ? ch.expectPct : ch.expectValue)
          : ch.expectValue;
        var valOk = isFinite(val) && Math.abs(val - expect) < 1e-6;
        if (shadeOk && valOk) return true;
        if (announce) {
          if (!shadeOk) {
            setFeedback(function () {
              return ch.kind === 'pct_what'
                ? t('格數還不對：先算 部分 ÷ 整體，再對應 100 格。', '格数还不对：先算 部分 ÷ 整体，再对应 100 格。', 'Cell count is not right yet: part ÷ whole, then match on 100 cells.')
                : (t('先塗出 ', '先涂出 ', 'Shade ') + need + t(' 格。', ' 格。', ' cells.'));
            }, '#c62828');
          } else if (!valOk) {
            setFeedback(function () {
              if (ch.kind === 'pct_what') return t('格數對了！再填百分數（記得 ×100）。', '格数对了！再填百分数（记得 ×100）。', 'Cells are right! Now write the percent (remember ×100).');
              if (ch.kind === 'pct_change') return t('格數對了！先算變化量，再加回或從原數減去——別只寫變化量。', '格数对了！先算变化量，再加回或从原数减去——别只写变化量。', 'Cells are right! Find the change, then add or subtract from the original.');
              return t('格數對了！再算 ', '格数对了！再算 ', 'Cells are right! Now compute ') + ch.base + ' × ' + (ch.pct / 100) + t('。', '。', '.');
            }, '#c62828');
          }
        }
        return false;
      }
      return false;
    }

    function onSolved() {
      solved = true;
      showingAnswer = false;
      answerEl.classList.remove('show');
      setFeedback(function () { return t('✓ 過關！', '✓ 过关！', '✓ Well done!'); }, '#00695c');
      nextBtn.hidden = false;
      checkBtn.disabled = true;
      updateResult();
      try {
        if (window.UnitCommon && UnitCommon.completeInteractiveVisualQuest) {
          UnitCommon.completeInteractiveVisualQuest(eventKey, {
            skillId: skillId, cpaStage: 'pictorial', detail: { mode: packMode, index: idx }
          });
        }
      } catch (e0) {}
      try { if (window.SfxEngine && SfxEngine.play) SfxEngine.play('correct'); } catch (e1) {}
      fire(root, eventKey, { action: 'solved', mode: packMode, index: idx });
      fire(root, eventKey, { action: 'done', mode: packMode, index: idx });
    }

    function renderChallenge() {
      cells = {};
      solved = false;
      showingAnswer = false;
      answerEl.classList.remove('show');
      nextBtn.hidden = true;
      checkBtn.disabled = false;
      ofInput.value = '';
      setFeedback('');
      if (coach) coach.classList.remove('hidden');
      if (wrap) wrap.classList.remove('has-drawn');
      renderCells();
      paintChallengeChrome();
      fire(root, eventKey, { action: 'mount', mode: packMode, index: idx });
    }

    function stepCells(delta) {
      if (solved || showingAnswer || !delta) return;
      var i, rem;
      if (delta > 0) {
        rem = delta;
        for (i = 0; i < 100 && rem > 0; i++) {
          if (!cells[keyOf(i)]) { cells[keyOf(i)] = 1; rem--; }
        }
      } else {
        rem = -delta;
        for (i = 99; i >= 0 && rem > 0; i--) {
          if (cells[keyOf(i)]) { delete cells[keyOf(i)]; rem--; }
        }
      }
      dismissCoach();
      renderCells();
      updateResult();
    }
    if (quickEl && quickEl.addEventListener) {
      quickEl.addEventListener('click', function (ev) {
        var btn = ev && ev.target && ev.target.closest ? ev.target.closest('[data-pgl-step]') : null;
        if (!btn) return;
        stepCells(parseInt(btn.getAttribute('data-pgl-step'), 10));
      });
    }

    function indexFromEvent(ev) {
      var target = ev.target;
      if (!target || !target.getAttribute) return -1;
      var i = parseInt(target.getAttribute('data-i'), 10);
      return isFinite(i) ? i : -1;
    }
    grid.addEventListener('pointerdown', function (ev) {
      var i = indexFromEvent(ev);
      if (i < 0 || solved || showingAnswer) return;
      try { grid.setPointerCapture(ev.pointerId); } catch (e0) {}
      var on = !cells[keyOf(i)];
      painting = on;
      paintCell(i, on);
      renderCells();
      updateResult();
      ev.preventDefault();
    });
    grid.addEventListener('pointermove', function (ev) {
      if (painting === null) return;
      var i = indexFromEvent(ev);
      if (i < 0) return;
      paintCell(i, painting);
      renderCells();
      updateResult();
    });
    function endPaint() { painting = null; }
    grid.addEventListener('pointerup', endPaint);
    grid.addEventListener('pointercancel', endPaint);
    grid.addEventListener('lostpointercapture', endPaint);

    clearBtn.onclick = function () {
      cells = {};
      solved = false;
      showingAnswer = false;
      answerEl.classList.remove('show');
      nextBtn.hidden = true;
      checkBtn.disabled = false;
      ofInput.value = '';
      setFeedback('');
      renderCells();
      updateResult();
      fire(root, eventKey, { action: 'reset' });
    };
    checkBtn.onclick = function () {
      if (solved) return;
      if (showingAnswer) {
        setFeedback(function () { return t('先按清除，自己再塗一次。', '先按清除，自己再涂一次。', 'Clear first, then shade it yourself.'); }, '#c62828');
        fire(root, eventKey, { action: 'check-reveal-blocked', count: countOn() });
        return;
      }
      showingAnswer = false;
      answerEl.classList.remove('show');
      if (gradeNow(true)) onSolved();
      else fire(root, eventKey, { action: 'check-fail', count: countOn() });
    };
    ofInput.addEventListener('keydown', function (ev) {
      if (ev && (ev.key === 'Enter' || ev.keyCode === 13)) {
        try { ev.preventDefault(); } catch (eK) {}
        if (checkBtn && !checkBtn.disabled) checkBtn.click();
      }
    });
    revealBtn.onclick = function () {
      var ch = current();
      showingAnswer = true;
      solved = false;
      cells = {};
      var n = shadeTarget(ch);
      for (var i = 0; i < n; i++) cells[keyOf(i)] = 1;
      if (ch.kind === 'pct_of' || ch.kind === 'pct_change') ofInput.value = String(ch.expectValue);
      if (ch.kind === 'pct_what') ofInput.value = String(ch.expectPct != null ? ch.expectPct : ch.expectValue);
      answerEl.classList.add('show');
      answerEl.textContent = t(ch.answerZh, ch.answerSc, ch.answerEn);
      setFeedback(function () { return t('已顯示示範答案。', '已显示示范答案。', 'Model answer shown.'); }, '#1565c0');
      renderCells();
      updateResult();
      fire(root, eventKey, { action: 'reveal', index: idx });
    };
    nextBtn.onclick = function () {
      idx = (idx + 1) % challenges.length;
      renderChallenge();
      fire(root, eventKey, { action: 'next', index: idx });
    };

    function onLang() { paintChallengeChrome(); }
    if (window.HKCi18n && HKCi18n.bindWrittenLang) HKCi18n.bindWrittenLang(root, onLang);
    else { try { document.addEventListener('writtenLangRelocalize', onLang); } catch (eL) {} }

    renderChallenge();
    var api = {
      el: root,
      gradeNow: gradeNow,
      destroy: function () {
        try { document.removeEventListener('writtenLangRelocalize', onLang); } catch (eD) {}
      }
    };
    root._mathPercentGridLab = api;
    return api;
  }

  return {
    mount: mount,
    DEFAULT_SHADE: DEFAULT_SHADE,
    DEFAULT_OF: DEFAULT_OF,
    DEFAULT_WHAT: DEFAULT_WHAT,
    DEFAULT_CHANGE: DEFAULT_CHANGE
  };
})();
