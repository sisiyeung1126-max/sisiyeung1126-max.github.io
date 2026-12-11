/**
 * frac-wall-lab.js — 分數燈籠坊：等值分數牆＋數線（4N6）.
 *
 * MathFracWallLab.mount({ root, eventKey })
 *
 * Polypad / PhET Equality Lab verbs on a FIXED whole:
 * shade → rename (×2 / ×3) → previous layer stays aligned → live 1/2 = 2/4 = 4/8 ribbon
 * + number-line bead stays at 1/2. Construct complete, not 4-option MC.
 */
window.MathFracWallLab = (function () {
  'use strict';

  var WHOLE_PX = 280;
  var MAX_DEN = 12;
  var TARGET_N = 1;
  var TARGET_D = 2;

  function resolveRoot(root) {
    if (!root) return null;
    if (typeof root === 'string') return document.getElementById(root);
    return root;
  }

  function core() {
    return window.MathFracWallCore || null;
  }

  function injectCSS() {
    if (document.getElementById('mathFracWallLabCSS')) return;
    var css = document.createElement('style');
    css.id = 'mathFracWallLabCSS';
    css.textContent =
      '.mfw-mount{display:block;width:100%;box-sizing:border-box;--brand:#e65100;--ok:#2e7d32;--wait:#ef6c00;--ink:#4a2800;--whole:' + WHOLE_PX + 'px;margin:12px 0;padding:13px;border-radius:16px;background:linear-gradient(160deg,rgba(255,179,0,.12),rgba(230,81,0,.07));border:1.5px solid rgba(230,81,0,.28)}' +
      '.mfw-mount.compact{padding:8px;margin:8px 0}' +
      '.mfw-title{font-weight:900;color:var(--ink);margin-bottom:5px;font-size:.96rem}' +
      '.mfw-mount.compact .mfw-title{font-size:.88rem;margin-bottom:4px}' +
      '.mfw-hint{font-size:.86rem;font-weight:800;color:#6b4423;line-height:1.45;margin-bottom:8px}' +
      '.mfw-mount.compact .mfw-hint{font-size:.8rem;margin-bottom:4px;line-height:1.35}' +
      '.mfw-stack{width:var(--whole);max-width:88vw;margin:10px auto 0;position:relative}' +
      '.mfw-half-mark{position:absolute;left:50%;top:0;bottom:0;width:0;border-left:2px dashed #bf360c;opacity:.72;z-index:2;pointer-events:none;transform:translateX(-1px)}' +
      '.mfw-row-wrap{margin:0 0 8px}' +
      '.mfw-row-cap{display:flex;justify-content:space-between;align-items:center;font-size:.76rem;font-weight:800;color:#6b4423;margin:0 0 3px}' +
      '.mfw-frac-tag{display:inline-block;padding:1px 8px;border-radius:999px;background:#fff;border:1.5px solid #ffb74d;color:#bf360c;font-weight:900;font-size:.8rem;font-variant-numeric:tabular-nums}' +
      '.mfw-wall{display:flex;height:38px;border:2.5px solid #ffcc80;border-radius:10px;overflow:hidden;background:#fff8e1;box-sizing:border-box}' +
      '.mfw-wall.live{height:46px;border-color:#e65100}' +
      '.mfw-cell{flex:1 1 0;min-width:14px;min-height:36px;border-right:2px solid #e65100;background:#fff3e0;touch-action:manipulation;padding:0}' +
      '.mfw-wall.live .mfw-cell{min-height:44px;cursor:pointer}' +
      '.mfw-wall.frozen .mfw-cell{cursor:default}' +
      '.mfw-cell:last-child{border-right:none}' +
      '.mfw-cell.on{background:linear-gradient(180deg,#ffb300,#ef6c00)}' +
      '.mfw-cell:focus{outline:2px solid #bf360c;outline-offset:-2px}' +
      '.mfw-eq-ribbon{margin:10px auto 6px;max-width:380px;padding:8px 12px;border-radius:12px;background:#fff;border:1.5px solid #ffd599;color:var(--ink);text-align:center;font-size:.88rem;font-weight:900;line-height:1.45}' +
      '.mfw-eq-ribbon.ok{background:#e8f5e9;border-color:#66bb6a;color:#1b5e20}' +
      '.mfw-eq-chain{font-size:1.12rem;color:#bf360c;letter-spacing:.02em;margin-bottom:2px;font-variant-numeric:tabular-nums}' +
      '.mfw-eq-ribbon.ok .mfw-eq-chain{color:#1b5e20}' +
      '.mfw-ctrls{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0 6px}' +
      '.mfw-btn{min-width:5.2em;min-height:44px;padding:10px 12px;border-radius:12px;border:2px solid #ffcc80;background:#fff;font-weight:900;color:var(--ink);cursor:pointer;touch-action:manipulation;font-family:inherit}' +
      '.mfw-btn:hover:not(:disabled){border-color:var(--brand);background:#fff8e1}' +
      '.mfw-btn.pulse{border-color:#e65100;background:#fff3e0;box-shadow:0 0 0 3px rgba(230,81,0,.16)}' +
      '.mfw-btn:disabled{opacity:.46;cursor:default}' +
      '.mfw-line-wrap{width:var(--whole);max-width:88vw;margin:14px auto 10px;position:relative;padding:18px 0 22px}' +
      '.mfw-line{height:4px;background:#bf360c;border-radius:2px;position:relative}' +
      '.mfw-tick{position:absolute;top:-6px;width:2px;height:16px;background:#bf360c;transform:translateX(-1px)}' +
      '.mfw-end{position:absolute;top:30px;font-size:.74rem;font-weight:900;color:#6b4423}' +
      '.mfw-end.zero{left:0}' +
      '.mfw-end.half{left:50%;transform:translateX(-50%);color:#bf360c}' +
      '.mfw-end.one{right:0}' +
      '.mfw-bead{position:absolute;top:-14px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#ffb300;border:3px solid #e65100;cursor:ew-resize;touch-action:none;box-shadow:0 1px 4px rgba(191,54,12,.25)}' +
      '.mfw-clues{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:10px auto 0}' +
      '.mfw-clue{padding:4px 10px;border-radius:999px;border:1.5px solid #ffd599;background:#fffdf7;font-weight:800;font-size:.76rem;color:#7a4f1b;text-align:center}' +
      '.mfw-mount.compact .mfw-clues{display:none}' +
      '.mfw-mount.compact .mfw-msg{min-height:0;margin-top:4px}' +
      '.mfw-clue.ok{background:#e8f5e9;border-color:#66bb6a;color:var(--ok)}' +
      '.mfw-clue.wait{background:#fff8e1;border-color:#ffd599;color:var(--wait)}' +
      '.mfw-msg{text-align:center;font-weight:800;color:var(--ink);font-size:.84rem;line-height:1.45;min-height:1.3em;margin-top:6px}' +
      '.mfw-msg.ok{color:var(--ok)}' +
      '.mfw-actions{display:flex;justify-content:center;margin-top:8px}' +
      '@media (prefers-reduced-motion:reduce){.mfw-bead,.mfw-cell{transition:none}}';
    document.head.appendChild(css);
  }

  function fire(root, eventKey, detail) {
    try {
      root.dispatchEvent(new CustomEvent(eventKey, { bubbles: true, detail: detail || {} }));
    } catch (e0) {}
    try {
      if (window.EventTracker) EventTracker.log(eventKey, detail || {});
    } catch (e1) {}
  }

  function mount(opts) {
    injectCSS();
    opts = opts || {};
    var root = resolveRoot(opts.root);
    if (!root) return null;

    function t(zh, sc2, en) {
      if (window.HKCi18n && HKCi18n.t) return HKCi18n.t(zh, sc2, en);
      if (window.UnitCommon && UnitCommon.t) return UnitCommon.t(zh, sc2, en);
      try { if (localStorage.getItem('lang') === 'en') return (en != null && en !== '') ? en : zh; } catch (e) {}
      try { if (localStorage.getItem('lang') === 'sc') return (sc2 != null && sc2 !== '') ? sc2 : zh; } catch (e2) {}
      return zh;
    }

    var C = core();
    var eventKey = opts.eventKey || 'frac-wall-lab';
    var n = 0;
    var d = 2;
    var expanded = false;
    var completed = false;
    var dragging = false;
    var layers = [];

    root.classList.add('mfw-mount');
    if (opts.compact) root.classList.add('compact');
    root.setAttribute('data-ad-interactive', 'frac-wall-lab');
    root.setAttribute('data-cpa-skill', '4N6');
    root.setAttribute('data-construct', '1');
    root.setAttribute('data-testid', opts.testId || 'frac-wall-lab');

    var HINT_ZH = '① 點「塗一格」塗出左邊一半 → ② 按「×2」或「×3」，看格子變密後長度有沒有變！';
    var HINT_SC = '① 点“涂一格”涂出左边一半 → ② 按“×2”或“×3”，看格子变密后长度有没有变！';
    var HINT_EN = '1. Tap "Shade one" to fill half → 2. Tap "×2" or "×3" and watch the length stay identical!';

    root.innerHTML =
      '<div class="mfw-title" data-zh="等值分數牆：切更密，一樣長！" data-sc="等值分数墙：切更密，一样长！" data-en="Equivalent fraction wall: more cuts, same length!">' +
        t('等值分數牆：切更密，一樣長！', '等值分数墙：切更密，一样长！', 'Equivalent fraction wall: more cuts, same length!') + '</div>' +
      '<div class="mfw-hint" data-zh="' + HINT_ZH + '" data-sc="' + HINT_SC + '" data-en="' + HINT_EN + '">' +
        t(HINT_ZH, HINT_SC, HINT_EN) +
      '</div>' +
      '<div class="mfw-stack" data-mfw="stack">' +
        '<div class="mfw-half-mark" aria-hidden="true"></div>' +
        '<div data-mfw="layers"></div>' +
      '</div>' +
      '<div class="mfw-eq-ribbon" data-mfw="ribbon"></div>' +
      '<div class="mfw-ctrls">' +
        '<button type="button" class="mfw-btn" data-mfw="plus">' + t('塗一格', '涂一格', 'Shade one') + '</button>' +
        '<button type="button" class="mfw-btn" data-mfw="minus">' + t('清一格', '清一格', 'Clear one') + '</button>' +
        '<button type="button" class="mfw-btn" data-mfw="x2">' + t('×2 切細', '×2 切细', '×2 cuts') + '</button>' +
        '<button type="button" class="mfw-btn" data-mfw="x3">' + t('×3 切細', '×3 切细', '×3 cuts') + '</button>' +
      '</div>' +
      '<div class="mfw-line-wrap" data-mfw="linewrap">' +
        '<div class="mfw-line" data-mfw="line"></div>' +
        '<button type="button" class="mfw-bead" data-mfw="bead" role="slider" aria-valuemin="0" aria-valuemax="2" aria-valuenow="0" aria-label="' + t('拖珠子對齊格子', '拖珠子对齐格子', 'Drag the bead to snap to a tick') + '"></button>' +
        '<span class="mfw-end zero">0</span>' +
        '<span class="mfw-end half">1/2</span>' +
        '<span class="mfw-end one">1</span>' +
      '</div>' +
      '<div class="mfw-clues">' +
        '<div class="mfw-clue wait" data-clue="half"></div>' +
        '<div class="mfw-clue wait" data-clue="rename"></div>' +
        '<div class="mfw-clue wait" data-clue="line"></div>' +
      '</div>' +
      '<div class="mfw-msg" data-mfw="msg"></div>' +
      '<div class="mfw-actions"><button type="button" class="btn-secondary" data-mfw="reset">' + t('重新開始', '重新开始', 'Start again') + '</button></div>';

    var layersEl = root.querySelector('[data-mfw="layers"]');
    var ribbonEl = root.querySelector('[data-mfw="ribbon"]');
    var lineEl = root.querySelector('[data-mfw="line"]');
    var wrapEl = root.querySelector('[data-mfw="linewrap"]');
    var beadEl = root.querySelector('[data-mfw="bead"]');
    var msgEl = root.querySelector('[data-mfw="msg"]');
    var plusBtn = root.querySelector('[data-mfw="plus"]');
    var minusBtn = root.querySelector('[data-mfw="minus"]');
    var x2Btn = root.querySelector('[data-mfw="x2"]');
    var x3Btn = root.querySelector('[data-mfw="x3"]');
    var resetBtn = root.querySelector('[data-mfw="reset"]');
    var clueHalf = root.querySelector('[data-clue="half"]');
    var clueRename = root.querySelector('[data-clue="rename"]');
    var clueLine = root.querySelector('[data-clue="line"]');

    function pos() {
      if (C && C.linePos) return C.linePos(n, d, 1);
      return d ? n / d : 0;
    }

    function isHalf() {
      if (C && C.equalValue) return C.equalValue(n, d, TARGET_N, TARGET_D);
      return n * TARGET_D === TARGET_N * d;
    }

    function clueState() {
      var halfOk = isHalf();
      var renameOk = expanded && d > 2;
      var lineOk = Math.abs(pos() - 0.5) < 0.001;
      return { halfOk: halfOk, renameOk: renameOk, lineOk: lineOk, all: halfOk && renameOk && lineOk };
    }

    function setClue(el, ok, okText, waitText) {
      el.className = 'mfw-clue ' + (ok ? 'ok' : 'wait');
      el.textContent = ok ? okText : waitText;
    }

    function renderClues(st) {
      setClue(clueHalf, st.halfOk,
        t('✓ ① 已塗一半', '✓ ① 已涂一半', '✓ 1. Half shaded'),
        t('① 塗出一半', '① 涂出一半', '1. Shade half'));
      setClue(clueRename, st.renameOk,
        t('✓ ② 格子變密', '✓ ② 格子变密', '✓ 2. More cuts'),
        t('② 按 ×2 / ×3 切細', '② 按 ×2 / ×3 切细', '2. Tap ×2 / ×3'));
      setClue(clueLine, st.lineOk,
        t('✓ ③ 數線停在 1/2', '✓ ③ 数线停在 1/2', '✓ 3. Bead at 1/2'),
        t('③ 數線對齊 1/2', '③ 数线对齐 1/2', '3. Align at 1/2'));
    }

    function renderWall() {
      var html = '';
      var i;
      var r;
      function cells(nn, dd, live) {
        var bits = '';
        var j;
        for (j = 0; j < dd; j++) {
          var on = j < nn ? ' on' : '';
          if (live) {
            bits +=
              '<button type="button" class="mfw-cell' + on + '"' +
              ' data-mfw-cell="' + j + '"' +
              ' aria-label="' + t('第 ', '第 ', 'Cell ') + (j + 1) + t(' 格', ' 格', '') + '"></button>';
          } else {
            bits += '<span class="mfw-cell' + on + '" aria-hidden="true"></span>';
          }
        }
        return bits;
      }
      for (i = 0; i < layers.length; i++) {
        r = layers[i];
        html +=
          '<div class="mfw-row-wrap">' +
            '<div class="mfw-row-cap"><span>' + t('切開前（對齊）', '切开前（对齐）', 'Before extra cuts') + '</span>' +
              '<span class="mfw-frac-tag">' + r.n + '/' + r.d + '</span></div>' +
            '<div class="mfw-wall frozen" role="img" aria-label="' + t('上一層分數牆', '上一层分数墙', 'Previous wall layer') + '">' +
              cells(r.n, r.d, false) +
            '</div>' +
          '</div>';
      }
      html +=
        '<div class="mfw-row-wrap">' +
          '<div class="mfw-row-cap"><span>' + (layers.length ?
            t('這一層（格子變密）', '这一层（格子变密）', 'This layer (more cuts)') :
            t('這一層（點方格或按「塗一格」）', '这一层（点方格或按“涂一格”）', 'This layer (tap cells or Shade one)')) + '</span>' +
            '<span class="mfw-frac-tag">' + n + '/' + d + '</span></div>' +
          '<div class="mfw-wall live" data-mfw="wall" role="group" aria-label="' + t('等值分數牆', '等值分数墙', 'Equivalent fraction wall') + '">' +
            cells(n, d, true) +
          '</div>' +
        '</div>';
      layersEl.innerHTML = html;
    }

    function renderRibbon(st) {
      if (!ribbonEl) return;
      if (st.all) {
        var eqParts = [];
        var i;
        for (i = 0; i < layers.length; i++) {
          if (layers[i].n * TARGET_D === TARGET_N * layers[i].d) eqParts.push(layers[i].n + '/' + layers[i].d);
        }
        var curStr = n + '/' + d;
        if (!eqParts.length || eqParts[eqParts.length - 1] !== curStr) eqParts.push(curStr);
        var moreHint = d * 2 <= MAX_DEN
          ? t('再按一次「×2 切細」看看還會變成幾分之幾！', '再按一次“×2 切细”看看还会变成几分之几！', 'Tap "×2 cuts" again to see another equivalent fraction!')
          : t('格子變密了，但塗色總長度完全一樣！', '格子变密了，但涂色总长度完全一样！', 'More cuts, exact same shaded length!');
        ribbonEl.className = 'mfw-eq-ribbon ok';
        ribbonEl.innerHTML =
          '<div class="mfw-eq-chain">✨ ' + eqParts.join(t(' ＝ ', ' ＝ ', ' = ')) + '</div>' +
          '<div>' + moreHint + '</div>';
      } else if (st.halfOk) {
        ribbonEl.className = 'mfw-eq-ribbon';
        ribbonEl.innerHTML =
          '<div class="mfw-eq-chain">' + n + '/' + d + '</div>' +
          '<div>' + t('已塗出一半！現在按「×2 切細」或「×3 切細」看看 →', '已涂出一半！现在按“×2 切细”或“×3 切细”看看 →', 'Half shaded! Now tap "×2 cuts" or "×3 cuts" →') + '</div>';
      } else if (n === 0) {
        ribbonEl.className = 'mfw-eq-ribbon';
        ribbonEl.innerHTML = t('先點「塗一格」，把左邊塗到中間紅虛線（1/2）', '先点“涂一格”，把左边涂到中间红虚线（1/2）', 'Tap "Shade one" to fill up to the red dashed half line (1/2)');
      } else {
        ribbonEl.className = 'mfw-eq-ribbon';
        ribbonEl.innerHTML =
          '<div class="mfw-eq-chain">' + n + '/' + d + '</div>' +
          '<div>' + t('還沒對齊中間紅虛線，再試按「塗一格」或「清一格」', '还没对齐中间红虚线，再试按“涂一格”或“清一格”', 'Not on the red half line yet — adjust with Shade / Clear') + '</div>';
      }
    }

    function renderLine() {
      var ticksList = (C && C.ticks) ? C.ticks(d, 1) : [0, 1];
      var tickHtml = '';
      var i;
      for (i = 0; i < ticksList.length; i++) {
        tickHtml += '<span class="mfw-tick" data-mfw-tick="' + ticksList[i] + '" style="left:' +
          (ticksList[i] * 100) + '%"></span>';
      }
      lineEl.innerHTML = tickHtml;
      beadEl.style.left = (pos() * 100) + '%';
      beadEl.setAttribute('aria-valuemin', '0');
      beadEl.setAttribute('aria-valuemax', String(d));
      beadEl.setAttribute('aria-valuenow', String(n));
    }

    function render() {
      var st = clueState();
      renderWall();
      renderRibbon(st);
      renderLine();
      renderClues(st);
      plusBtn.disabled = n >= d;
      minusBtn.disabled = n <= 0;
      x2Btn.disabled = d * 2 > MAX_DEN;
      x3Btn.disabled = d * 3 > MAX_DEN;
      plusBtn.className = 'mfw-btn' + (n === 0 ? ' pulse' : '');
      x2Btn.className = 'mfw-btn' + (st.halfOk && !st.renameOk && d * 2 <= MAX_DEN ? ' pulse' : '');
      if (completed) {
        msgEl.className = 'mfw-msg ok';
        msgEl.textContent = t(
          '發現了！分子與分母同時乘大，格子變密、長度完全不變，數線點也停在 1/2！',
          '发现了！分子与分母同时乘大，格子变密、长度完全不变，数线点也停在 1/2！',
          'You discovered it! Multiplying top and bottom makes finer cuts while the length and number-line point stay at 1/2!'
        );
      } else if (opts.compact) {
        msgEl.className = 'mfw-msg';
        msgEl.textContent = '';
      } else {
        msgEl.className = 'mfw-msg';
        msgEl.textContent = t(
          '也可以直接拖動下方橙色圓珠，看分數條和數線同步移動。',
          '也可以直接拖动下方橙色圆珠，看分数条和数线同步移动。',
          'You can also drag the orange bead below to see the bar and number line move together.'
        );
      }
    }

    function constructComplete() {
      var st = clueState();
      if (!st.all || completed) return;
      completed = true;
      render();
      fire(root, eventKey, { type: 'complete', action: 'complete', n: n, d: d, construct: true });
    }

    function setND(nn, dd, via) {
      if (dd < 1) dd = 1;
      if (dd > MAX_DEN) dd = MAX_DEN;
      if (nn < 0) nn = 0;
      if (nn > dd) nn = dd;
      n = nn;
      d = dd;
      fire(root, eventKey, { type: 'adjust', n: n, d: d, via: via || 'step' });
      render();
      constructComplete();
    }

    function rename(k) {
      if (d * k > MAX_DEN) return;
      var pack = (C && C.stackAfterExpand) ? C.stackAfterExpand(n, d, k) : null;
      var next = pack && pack.after ? pack.after : ((C && C.expand) ? C.expand(n, d, k) : { n: n * k, d: d * k });
      layers.push({ n: n, d: d });
      if (layers.length > 2) layers.shift();
      expanded = true;
      setND(next.n, next.d, 'rename-x' + k);
    }

    function clientX(ev) {
      if (ev.touches && ev.touches[0]) return ev.touches[0].clientX;
      if (ev.changedTouches && ev.changedTouches[0]) return ev.changedTouches[0].clientX;
      return ev.clientX;
    }

    function nFromClientX(x) {
      var rect = wrapEl.getBoundingClientRect();
      if (!rect.width) return n;
      var ratio = (x - rect.left) / rect.width;
      var tick = (C && C.snapTick) ? C.snapTick(ratio, d, 1) : Math.round(ratio * d);
      if (tick < 0) tick = 0;
      if (tick > d) tick = d;
      return tick;
    }

    function onMove(ev) {
      if (!dragging) return;
      if (ev.cancelable) ev.preventDefault();
      setND(nFromClientX(clientX(ev)), d, 'snap-drag');
    }

    function onUp() {
      dragging = false;
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onUp);
    }

    function startDrag(ev) {
      dragging = true;
      if (ev.cancelable) ev.preventDefault();
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onUp);
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      document.addEventListener('touchmove', onMove, { passive: false });
      document.addEventListener('touchend', onUp);
      setND(nFromClientX(clientX(ev)), d, 'snap');
    }

    layersEl.addEventListener('click', function (ev) {
      var cell = ev.target && ev.target.closest ? ev.target.closest('[data-mfw-cell]') : null;
      if (!cell) return;
      setND(Number(cell.getAttribute('data-mfw-cell')) + 1, d, 'tap-cell');
    });

    beadEl.addEventListener('pointerdown', startDrag);
    beadEl.addEventListener('mousedown', startDrag);
    beadEl.addEventListener('touchstart', startDrag, { passive: false });
    beadEl.addEventListener('keydown', function (ev) {
      var key = ev.key;
      if (key === 'ArrowRight' || key === 'ArrowUp') {
        ev.preventDefault();
        setND(n + 1, d, 'key');
      } else if (key === 'ArrowLeft' || key === 'ArrowDown') {
        ev.preventDefault();
        setND(n - 1, d, 'key');
      } else if (key === 'Home') {
        ev.preventDefault();
        setND(0, d, 'key');
      } else if (key === 'End') {
        ev.preventDefault();
        setND(d, d, 'key');
      }
    });

    plusBtn.addEventListener('click', function () { setND(n + 1, d, 'plus'); });
    minusBtn.addEventListener('click', function () { setND(n - 1, d, 'minus'); });
    x2Btn.addEventListener('click', function () { rename(2); });
    x3Btn.addEventListener('click', function () { rename(3); });
    resetBtn.addEventListener('click', function () {
      n = 0;
      d = 2;
      expanded = false;
      completed = false;
      layers = [];
      render();
      fire(root, eventKey, { type: 'reset' });
    });

    function relocalize() {
      var ti = root.querySelector('.mfw-title');
      var hi = root.querySelector('.mfw-hint');
      if (ti) ti.textContent = t('等值分數牆：切更密，一樣長！', '等值分数墙：切更密，一样长！', 'Equivalent fraction wall: more cuts, same length!');
      if (hi) hi.textContent = t(HINT_ZH, HINT_SC, HINT_EN);
      plusBtn.textContent = t('塗一格', '涂一格', 'Shade one');
      minusBtn.textContent = t('清一格', '清一格', 'Clear one');
      x2Btn.textContent = t('×2 切細', '×2 切细', '×2 cuts');
      x3Btn.textContent = t('×3 切細', '×3 切细', '×3 cuts');
      resetBtn.textContent = t('重新開始', '重新开始', 'Start again');
      beadEl.setAttribute('aria-label', t('拖珠子對齊格子', '拖珠子对齐格子', 'Drag the bead to snap to a tick'));
      render();
    }
    if (window.MathLanternPaneCore && MathLanternPaneCore.bindRelocalize) {
      MathLanternPaneCore.bindRelocalize(root, '_mfwLangFn', relocalize);
    }

    render();
    fire(root, eventKey, { type: 'mount' });

    return { reset: function () { resetBtn.click(); }, el: root, constructComplete: constructComplete, relocalize: relocalize };
  }

  return { mount: mount, injectCSS: injectCSS };
})();
