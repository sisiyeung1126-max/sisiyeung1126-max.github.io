/* ws-diagrams.js — Print-grade pure-SVG math diagram renderer for Sobo Math A4 Worksheets
 * Zero external dependencies, ES5-compatible, laser-print safe (distinct hatches & strokes),
 * strict zero-answer-leak (respects hideLabel / hideAnswer / hideValue), and full TC / SC / EN labels.
 */
(function () {
  'use strict';

  var pidSeq = 0;

  var EN_DICT = {
    '男': 'Boys', '女': 'Girls',
    '公里': 'km', '米': 'm', '厘米': 'cm', '毫米': 'mm', '毫升': 'mL', '升': 'L',
    '一班': 'Class 1', '二班': 'Class 2', '三班': 'Class 3', '四班': 'Class 4',
    '甲班': 'Class A', '乙班': 'Class B', '紅班': 'Red', '藍班': 'Blue',
    '紅組': 'Red', '藍組': 'Blue', '己組': 'Group F', '庚組': 'Group G',
    '甲': 'A', '乙': 'B', '丙': 'C', '丁': 'D',
    '小一': 'P1', '小二': 'P2', '小三': 'P3', '小四': 'P4', '小五': 'P5', '小六': 'P6',
    '上午': 'AM', '下午': 'PM',
    '北站': 'North Stn', '南站': 'South Stn',
    '東區': 'East', '西區': 'West', '南區': 'South', '北區': 'North',
    '足球': 'Football', '籃球': 'Basketball', '乒乓球': 'Ping-Pong', '游泳': 'Swimming', '羽毛球': 'Badminton',
    '短跑': 'Sprint', '跳高': 'High Jump', '接力': 'Relay',
    '紅': 'Red', '藍': 'Blue', '綠': 'Green', '黃': 'Yellow',
    '蘋果': 'Apple', '香蕉': 'Banana', '橙': 'Orange', '葡萄': 'Grape',
    '故事': 'Story', '故事書': 'Storybooks', '漫畫': 'Comics', '科學': 'Science', '科普': 'Science', '字典': 'Dictionary',
    '狗': 'Dog', '貓': 'Cat', '魚': 'Fish', '鳥': 'Bird',
    '長條': 'Bar', '紙張': 'Paper', '塑膠': 'Plastic',
    '港鐵': 'MTR', '巴士': 'Bus', '步行': 'Walk', '私家車': 'Car',
    '北': 'N', '東': 'E', '南': 'S', '西': 'W',
    '東北': 'NE', '東南': 'SE', '西南': 'SW', '西北': 'NW',
    '學校': 'School', '公園': 'Park', '圖書館': 'Library', '車站': 'Station', '商場': 'Mall',
    '1月': 'Jan', '2月': 'Feb', '3月': 'Mar', '4月': 'Apr', '5月': 'May', '6月': 'Jun',
    '星期一': 'Mon', '星期二': 'Tue', '星期三': 'Wed', '星期四': 'Thu', '星期五': 'Fri', '星期六': 'Sat', '星期日': 'Sun',
    '週一': 'Mon', '週二': 'Tue', '週三': 'Wed', '週四': 'Thu', '週五': 'Fri',
    '一': '1', '二': '2', '三': '3', '四': '4', '五': '5',
    '平均': 'Mean', '原水位': 'Before', '放入後': 'After', '起點': 'Start', '目標': 'Goal'
  };

  var SC_DICT = {
    '籃球': '篮球', '蘋果': '苹果', '漫畫': '漫画', '科學': '科学', '鳥': '鸟', '魚': '鱼', '貓': '猫',
    '紅': '红', '藍': '蓝', '綠': '绿', '黃': '黄', '紅班': '红班', '藍班': '蓝班',
    '紅組': '红组', '藍組': '蓝组', '己組': '己组', '庚組': '庚组',
    '東區': '东区', '南區': '南区', '西區': '西区', '北區': '北区',
    '長條': '长条', '紙張': '纸张', '塑膠': '塑胶', '港鐵': '港铁', '私家車': '私家车',
    '故事書': '故事书', '圖書館': '图书馆', '學校': '学校', '公園': '公园', '車站': '车站', '商場': '商场',
    '東': '东', '東北': '东北', '東南': '东南', '起點': '起点', '目標': '目标', '放入後': '放入后',
    '週一': '周一', '週二': '周二', '週三': '周三', '週四': '周四', '週五': '周五'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loc(str, lang) {
    var s = String(str == null ? '' : str);
    if (lang === 'en') {
      if (EN_DICT[s]) return EN_DICT[s];
      return s
        .replace(/公里/g, 'km').replace(/厘米/g, 'cm').replace(/毫米/g, 'mm').replace(/米/g, 'm')
        .replace(/小時/g, 'h').replace(/分鐘/g, 'min').replace(/秒/g, 's')
        .replace(/(\d+)月/g, 'M$1');
    }
    if (lang === 'sc') {
      if (SC_DICT[s]) return SC_DICT[s];
      return s.replace(/組/g, '组').replace(/區/g, '区').replace(/東/g, '东').replace(/紅/g, '红')
        .replace(/藍/g, '蓝').replace(/綠/g, '绿').replace(/黃/g, '黄').replace(/條/g, '条')
        .replace(/書/g, '书').replace(/車/g, '车').replace(/鐵/g, '铁').replace(/張/g, '张')
        .replace(/膠/g, '胶').replace(/學/g, '学').replace(/館/g, '馆').replace(/點/g, '点');
    }
    return s;
  }

  function pickLabels(vp, lang) {
    if (lang === 'en' && vp.labelsEn && vp.labelsEn.length) return vp.labelsEn;
    if (lang === 'sc' && vp.labelsSc && vp.labelsSc.length) return vp.labelsSc;
    var base = vp.labels || [];
    var out = [], i;
    for (i = 0; i < base.length; i++) out.push(loc(base[i], lang));
    return out;
  }

  function pickTitle(vp, lang) {
    if (lang === 'en' && vp.titleEn) return vp.titleEn;
    if (lang === 'sc' && vp.titleSc) return vp.titleSc;
    return vp.title ? loc(vp.title, lang) : '';
  }

  function pickYUnit(vp, lang) {
    if (lang === 'en' && vp.yUnitEn) return vp.yUnitEn;
    if (lang === 'sc' && vp.yUnitSc) return vp.yUnitSc;
    var u = vp.yUnit || vp.unit || '';
    return u ? loc(u, lang) : '';
  }

  function patternDefs(pfx) {
    return '<defs>' +
      '<pattern id="' + pfx + 'p0" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#2f7fbf"/></pattern>' +
      '<pattern id="' + pfx + 'p1" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#dcecfb"/><line x1="0" y1="0" x2="0" y2="6" stroke="#1d567f" stroke-width="2.2"/></pattern>' +
      '<pattern id="' + pfx + 'p2" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#eef6fc"/><circle cx="3" cy="3" r="1.4" fill="#1d567f"/></pattern>' +
      '<pattern id="' + pfx + 'p3" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#fff3d6"/><line x1="0" y1="0" x2="0" y2="6" stroke="#b45309" stroke-width="2"/></pattern>' +
      '<pattern id="' + pfx + 'p4" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#e6f4ea"/><line x1="0" y1="3" x2="6" y2="3" stroke="#2e7d32" stroke-width="1.6"/></pattern>' +
      '<pattern id="' + pfx + 'p5" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#f3e8ff"/><path d="M0 0L7 7M7 0L0 7" stroke="#6a1b9a" stroke-width="1.1"/></pattern>' +
      '</defs>';
  }

  function niceStep(range, targetTicks) {
    if (range <= 0) return 10;
    var raw = range / (targetTicks || 5);
    var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var norm = raw / mag;
    var step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
    return step * mag;
  }

  function renderBarChart(vp, lang, pfx) {
    if (Array.isArray(vp.dual) && vp.dual.length >= 2) {
      var Wd = 380, Hd = 166, outD = [patternDefs(pfx)];
      for (var pi = 0; pi < 2; pi++) {
        var pnl = vp.dual[pi] || {};
        var pVals = pnl.values || [];
        if (!pVals.length) continue;
        var pLbls = pickLabels(pnl, lang);
        var pTitle = pickTitle(pnl, lang) || (lang === 'en' ? ('Chart ' + (pi === 0 ? 'A' : 'B')) : ((lang === 'sc' ? '图' : '圖') + (pi === 0 ? '甲' : '乙')));
        var pYMin = typeof pnl.yMin === 'number' ? pnl.yMin : 0;
        var pMax = pYMin, j;
        for (j = 0; j < pVals.length; j++) if (pVals[j] > pMax) pMax = pVals[j];
        var pStep = (typeof pnl.unitPerGrid === 'number' && pnl.unitPerGrid > 0) ? pnl.unitPerGrid : niceStep(pMax - pYMin, 4);
        var pYMax = Math.ceil((pMax - pYMin) / pStep) * pStep + pYMin;
        if (pYMax <= pMax) pYMax += pStep;
        if (pYMax <= pYMin) pYMax = pYMin + pStep;
        var pTicks = Math.round((pYMax - pYMin) / pStep);
        if (pTicks > 8) { pStep = niceStep(pYMax - pYMin, 4); pTicks = Math.round((pYMax - pYMin) / pStep); }
        var ox = pi === 0 ? 4 : 194, pw = 182;
        var pl = ox + 30, pr = ox + pw - 8, pt = 28, pb = Hd - 26;
        var plotWd = pr - pl, plotHd = pb - pt;
        outD.push('<rect x="' + ox + '" y="4" width="' + pw + '" height="' + (Hd - 8) + '" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>');
        outD.push('<text x="' + (ox + pw / 2) + '" y="19" text-anchor="middle" font-size="10.2" font-weight="800" fill="#143a57">' + esc(pTitle) + '</text>');
        for (j = 0; j <= pTicks; j++) {
          var tvd = pYMin + j * pStep;
          var yd = pb - ((tvd - pYMin) / (pYMax - pYMin)) * plotHd;
          outD.push('<line x1="' + pl + '" y1="' + yd.toFixed(1) + '" x2="' + pr + '" y2="' + yd.toFixed(1) + '" stroke="' + (j === 0 ? '#143a57' : '#cbd5e1') + '" stroke-width="' + (j === 0 ? '1.3' : '0.7') + '"/>');
          outD.push('<text x="' + (pl - 4) + '" y="' + (yd + 3).toFixed(1) + '" text-anchor="end" font-size="8.2" font-weight="700" fill="' + (j === 0 && pYMin > 0 ? '#b45309' : '#334155') + '">' + tvd + '</text>');
        }
        outD.push('<line x1="' + pl + '" y1="' + pt + '" x2="' + pl + '" y2="' + pb + '" stroke="#143a57" stroke-width="1.3"/>');
        if (pYMin > 0) {
          var zd = pb - 5;
          outD.push('<polyline points="' + (pl - 3.5) + ',' + (zd + 3.5) + ' ' + (pl + 3.5) + ',' + (zd + 1) + ' ' + (pl - 3.5) + ',' + (zd - 1.5) + ' ' + (pl + 3.5) + ',' + (zd - 4) + '" fill="none" stroke="#b45309" stroke-width="1.3"/>');
        }
        var swd = plotWd / pVals.length, bwd = Math.min(26, swd * 0.56);
        for (j = 0; j < pVals.length; j++) {
          var bxd = pl + j * swd + (swd - bwd) / 2, cxd = bxd + bwd / 2;
          var bhd = Math.max(0, ((pVals[j] - pYMin) / (pYMax - pYMin)) * plotHd);
          var byd = pb - bhd;
          outD.push('<rect x="' + bxd.toFixed(1) + '" y="' + byd.toFixed(1) + '" width="' + bwd.toFixed(1) + '" height="' + bhd.toFixed(1) + '" fill="url(#' + pfx + 'p' + (j % 2) + ')" stroke="#143a57" stroke-width="1"/>');
          if (!pnl.hideLabel && !vp.hideLabel) {
            outD.push('<text x="' + cxd.toFixed(1) + '" y="' + (byd - 2.5).toFixed(1) + '" text-anchor="middle" font-size="8.2" font-weight="800" fill="#143a57">' + pVals[j] + '</text>');
          }
          outD.push('<text x="' + cxd.toFixed(1) + '" y="' + (pb + 12) + '" text-anchor="middle" font-size="8.2" font-weight="700" fill="#1e293b">' + esc(pLbls[j] || '') + '</text>');
        }
      }
      return '<svg class="ws-svg" viewBox="0 0 ' + Wd + ' ' + Hd + '" role="img" aria-label="Dual bar chart comparison">' + outD.join('') + '</svg>';
    }
    var labels = pickLabels(vp, lang);
    var vals = vp.values || [];
    if (!vals.length) return '';
    var horiz = vp.orientation === 'horizontal';
    var yMin = typeof vp.yMin === 'number' ? vp.yMin : 0;
    var hasAvg = typeof vp.avgLine === 'number' && isFinite(vp.avgLine);
    var maxVal = yMin, i, foundKnown = false;
    for (i = 0; i < vals.length; i++) {
      if (vp.missingIndex === i) continue;
      if (!foundKnown || vals[i] > maxVal) { maxVal = vals[i]; foundKnown = true; }
    }
    if (!foundKnown) maxVal = vals[0] || 10;
    if (hasAvg && vp.avgLine > maxVal) maxVal = vp.avgLine;
    var explicitStep = typeof vp.unitPerGrid === 'number' && vp.unitPerGrid > 0;
    var step = explicitStep ? vp.unitPerGrid : niceStep(maxVal - yMin, 5);
    var yMax = Math.ceil((maxVal - yMin) / step) * step + yMin;
    if (yMax <= maxVal || (hasAvg && vp.avgLine >= yMax - step * 0.2)) yMax += step;
    if (yMax <= yMin) yMax = yMin + step;

    var avgTxt = hasAvg
      ? (vp.avgLabel ? loc(lang === 'en' ? (vp.avgLabelEn || vp.avgLabel) : (lang === 'sc' ? (vp.avgLabelSc || vp.avgLabel) : vp.avgLabel), lang)
                     : (loc('平均', lang) + ' ' + vp.avgLine))
      : '';
    var avgPillW = hasAvg ? Math.max(52, avgTxt.length * 6.8 + 14) : 0;
    var title = pickTitle(vp, lang);
    var showScale = explicitStep && !vp.hideScaleNote;
    var scaleTxt = showScale ? ((lang === 'en' ? '1 sq = ' : '每格代表 ') + step) : '';
    var W = 360, H = horiz ? Math.max(146, 48 + vals.length * 26) : ((title || showScale) ? 168 : 150);
    var padL = horiz ? 76 : 44, padR = (!horiz && hasAvg) ? Math.ceil(avgPillW + 10) : 18, padT = (title || showScale) ? 26 : 14, padB = horiz ? 26 : 30;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var out = [patternDefs(pfx)];
    if (title) {
      out.push('<text x="' + (showScale ? padL : (W / 2)) + '" y="15" text-anchor="' + (showScale ? 'start' : 'middle') + '" font-size="11" font-weight="800" fill="#143a57">' + esc(title) + '</text>');
    }
    if (showScale) {
      var sw = Math.max(56, scaleTxt.length * (lang === 'en' ? 6.2 : 9.5) + 12);
      var sx = W - padR - sw;
      out.push('<rect x="' + sx.toFixed(1) + '" y="4" width="' + sw.toFixed(1) + '" height="16" rx="8" fill="#eff6ff" stroke="#93c5fd" stroke-width="0.9"/>');
      out.push('<text x="' + (sx + sw / 2).toFixed(1) + '" y="15" text-anchor="middle" font-size="8.8" font-weight="800" fill="#1d4ed8">' + esc(scaleTxt) + '</text>');
    }

    var nTicks = Math.round((yMax - yMin) / step);
    if (nTicks > (explicitStep ? 16 : 12)) { step = niceStep(yMax - yMin, 6); nTicks = Math.round((yMax - yMin) / step); }
    var lblEvery = nTicks > 10 ? 2 : 1;

    if (!horiz) {
      for (i = 0; i <= nTicks; i++) {
        var tv = yMin + i * step;
        var y = padT + plotH - ((tv - yMin) / (yMax - yMin)) * plotH;
        out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + y.toFixed(1) + '" stroke="' + (i === 0 ? '#143a57' : '#cbd5e1') + '" stroke-width="' + (i === 0 ? '1.5' : '0.8') + '"/>');
        if (i % lblEvery === 0 || i === nTicks) {
          out.push('<text x="' + (padL - 5) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.2" font-weight="700" fill="#334155">' + tv + '</text>');
        }
      }
      out.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#143a57" stroke-width="1.5"/>');
      if (yMin > 0) {
        var by = padT + plotH - 6;
        out.push('<polyline points="' + (padL - 4) + ',' + (by + 4) + ' ' + (padL + 4) + ',' + (by + 1) + ' ' + (padL - 4) + ',' + (by - 2) + ' ' + (padL + 4) + ',' + (by - 5) + '" fill="none" stroke="#b45309" stroke-width="1.4"/>');
      }
      var slotW = plotW / vals.length;
      var barW = Math.min(36, slotW * 0.56);
      for (i = 0; i < vals.length; i++) {
        var bx = padL + i * slotW + (slotW - barW) / 2;
        var cx = bx + barW / 2;
        var bh = Math.max(0, ((vals[i] - yMin) / (yMax - yMin)) * plotH);
        var byTop = padT + plotH - bh;
        if (vp.missingIndex === i) {
          var mh = hasAvg ? Math.max(24, Math.min(plotH - 8, ((vp.avgLine - yMin) / (yMax - yMin)) * plotH)) : (plotH * 0.56);
          var mTop = padT + plotH - mh;
          out.push('<rect x="' + bx.toFixed(1) + '" y="' + mTop.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + mh.toFixed(1) + '" rx="3" fill="#fff7ed" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,2"/>');
          out.push('<text x="' + cx.toFixed(1) + '" y="' + (mTop + mh / 2 + 5).toFixed(1) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#b45309">?</text>');
        } else if (vp.highlightZero && vals[i] === 0 && yMin === 0) {
          out.push('<rect x="' + bx.toFixed(1) + '" y="' + (padT + plotH - 3).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="3" rx="1.5" fill="#b45309"/>');
          out.push('<rect x="' + (cx - 10).toFixed(1) + '" y="' + (padT + plotH - 21).toFixed(1) + '" width="20" height="15" rx="7.5" fill="#fff7ed" stroke="#b45309" stroke-width="1.2"/>');
          out.push('<text x="' + cx.toFixed(1) + '" y="' + (padT + plotH - 10.5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#9a3412">0</text>');
        } else {
          out.push('<rect x="' + bx.toFixed(1) + '" y="' + byTop.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="url(#' + pfx + 'p' + (i % 4 === 0 ? 0 : 1) + ')" stroke="#143a57" stroke-width="1.1"/>');
          if (!vp.hideLabel) {
            out.push('<text x="' + cx.toFixed(1) + '" y="' + (byTop - 3).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + vals[i] + '</text>');
          }
        }
        out.push('<text x="' + cx.toFixed(1) + '" y="' + (padT + plotH + 14) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + ((vp.missingIndex === i || (vp.highlightZero && vals[i] === 0)) ? '#9a3412' : '#1e293b') + '">' + esc(labels[i] || '') + '</text>');
      }
      if (hasAvg) {
        var ay = padT + plotH - ((vp.avgLine - yMin) / (yMax - yMin)) * plotH;
        ay = Math.max(padT + 9, Math.min(padT + plotH - 9, ay));
        out.push('<line x1="' + padL + '" y1="' + ay.toFixed(1) + '" x2="' + (padL + plotW + 2) + '" y2="' + ay.toFixed(1) + '" stroke="#b45309" stroke-width="1.6" stroke-dasharray="5,3"/>');
        out.push('<rect x="' + (padL + plotW + 4) + '" y="' + (ay - 9).toFixed(1) + '" width="' + avgPillW.toFixed(1) + '" height="18" rx="5" fill="#fff7ed" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="' + (padL + plotW + 4 + avgPillW / 2).toFixed(1) + '" y="' + (ay + 3.2).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#9a3412">' + esc(avgTxt) + '</text>');
      }
    } else {
      for (i = 0; i <= nTicks; i++) {
        var hv = yMin + i * step;
        var gx = padL + ((hv - yMin) / (yMax - yMin)) * plotW;
        out.push('<line x1="' + gx.toFixed(1) + '" y1="' + padT + '" x2="' + gx.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="' + (i === 0 ? '#143a57' : '#cbd5e1') + '" stroke-width="' + (i === 0 ? '1.5' : '0.8') + '"/>');
        if (i % lblEvery === 0 || i === nTicks) {
          out.push('<text x="' + gx.toFixed(1) + '" y="' + (padT + plotH + 13) + '" text-anchor="middle" font-size="9.2" font-weight="700" fill="#334155">' + hv + '</text>');
        }
      }
      out.push('<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (padL + plotW) + '" y2="' + (padT + plotH) + '" stroke="#143a57" stroke-width="1.5"/>');
      var rowH = plotH / vals.length;
      var hBarH = Math.min(18, rowH * 0.62);
      for (i = 0; i < vals.length; i++) {
        var hy = padT + i * rowH + (rowH - hBarH) / 2;
        var hw = Math.max(0, ((vals[i] - yMin) / (yMax - yMin)) * plotW);
        out.push('<rect x="' + padL + '" y="' + hy.toFixed(1) + '" width="' + hw.toFixed(1) + '" height="' + hBarH.toFixed(1) + '" fill="url(#' + pfx + 'p' + (i % 2) + ')" stroke="#143a57" stroke-width="1.1"/>');
        out.push('<text x="' + (padL - 6) + '" y="' + (hy + hBarH * 0.72).toFixed(1) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="#1e293b">' + esc(labels[i] || '') + '</text>');
        if (!vp.hideLabel) {
          out.push('<text x="' + (padL + hw + 4).toFixed(1) + '" y="' + (hy + hBarH * 0.72).toFixed(1) + '" font-size="9.5" font-weight="800" fill="#143a57">' + vals[i] + '</text>');
        }
      }
    }
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Bar chart">' + out.join('') + '</svg>';
  }

  function renderBarCompound(vp, lang, pfx) {
    var labels = pickLabels(vp, lang);
    var series = vp.series || [];
    if (!labels.length || !series.length) return '';
    var horiz = vp.orientation === 'horizontal' || !!vp.horizontal;
    var maxVal = 0, s, i;
    for (s = 0; s < series.length; s++) {
      var sv = series[s].values || [];
      for (i = 0; i < sv.length; i++) if (sv[i] > maxVal) maxVal = sv[i];
    }
    var step = (typeof vp.unitPerGrid === 'number' && vp.unitPerGrid > 0) ? vp.unitPerGrid : niceStep(maxVal, 5);
    var yMax = Math.ceil(maxVal / step) * step;
    if (yMax < maxVal) yMax += step;
    if (yMax <= 0) yMax = step;
    var nTicks = Math.round(yMax / step);
    if (nTicks > 12) { step = niceStep(yMax, 6); yMax = Math.ceil(maxVal / step) * step; nTicks = Math.round(yMax / step); }
    var maxDig = String(Math.round(yMax)).length;

    function pickSName(sr, idx) {
      if (lang === 'en' && sr.nameEn) return sr.nameEn;
      if (lang === 'sc' && sr.nameSc) return sr.nameSc;
      return loc(sr.name || ('S' + (idx + 1)), lang);
    }
    function estPx(txt) {
      var str = String(txt || ''), w = 0;
      for (var k = 0; k < str.length; k++) w += str.charCodeAt(k) > 255 ? 9.6 : 5.6;
      return w;
    }

    var maxCatPx = 38;
    for (i = 0; i < labels.length; i++) { var cp = estPx(labels[i]); if (cp > maxCatPx) maxCatPx = cp; }
    var W = 376;
    var padL = horiz ? Math.max(54, Math.min(104, Math.ceil(maxCatPx) + 10)) : Math.max(40, 10 + maxDig * 6.5);
    var padR = horiz ? Math.max(18, maxDig * 3.8 + 6) : 14;
    var padT = 28;
    var padB = horiz ? 26 : 30;
    var H = horiz ? Math.max(146, padT + padB + labels.length * (series.length * 12 + 12)) : 172;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var out = [patternDefs(pfx)];

    // Legend top-left + unit scale note top-right
    var lx = 10;
    for (s = 0; s < series.length; s++) {
      var sname = pickSName(series[s], s);
      out.push('<rect x="' + lx + '" y="6" width="12" height="10" fill="url(#' + pfx + 'p' + (s % 4) + ')" stroke="#143a57" stroke-width="1"/>');
      out.push('<text x="' + (lx + 15) + '" y="14.5" font-size="9.5" font-weight="800" fill="#143a57">' + esc(sname) + '</text>');
      lx += 16 + Math.ceil(estPx(sname)) + 14;
    }
    var scaleTxt = (lang === 'en' ? '1 sq = ' : '每格＝') + step;
    out.push('<text x="' + (W - 8) + '" y="14.5" text-anchor="end" font-size="8.8" font-weight="800" fill="#0f4c75">' + esc(scaleTxt) + '</text>');

    if (horiz) {
      var lblStride = (maxDig >= 5 && nTicks >= 6) ? 2 : 1;
      var tickFs = maxDig >= 5 ? 8 : 9;
      for (i = 0; i <= nTicks; i++) {
        var hv = i * step;
        var gx = padL + (hv / yMax) * plotW;
        out.push('<line x1="' + gx.toFixed(1) + '" y1="' + padT + '" x2="' + gx.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="' + (i === 0 ? '#143a57' : '#cbd5e1') + '" stroke-width="' + (i === 0 ? '1.5' : '0.8') + '"/>');
        if (i === 0 || i % lblStride === 0 || i === nTicks) {
          out.push('<text x="' + gx.toFixed(1) + '" y="' + (padT + plotH + 14) + '" text-anchor="middle" font-size="' + tickFs + '" font-weight="700" fill="#334155">' + hv + '</text>');
        }
      }
      out.push('<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (padL + plotW) + '" y2="' + (padT + plotH) + '" stroke="#143a57" stroke-width="1.5"/>');
      var rowH = plotH / labels.length;
      var barH = Math.min(12, Math.max(7, (rowH * 0.72) / series.length));
      for (i = 0; i < labels.length; i++) {
        var totalH = barH * series.length + (series.length - 1) * 2.5;
        var ry = padT + i * rowH + (rowH - totalH) / 2;
        out.push('<text x="' + (padL - 6) + '" y="' + (ry + totalH / 2 + 3.2).toFixed(1) + '" text-anchor="end" font-size="9" font-weight="700" fill="#1e293b">' + esc(labels[i]) + '</text>');
        for (s = 0; s < series.length; s++) {
          var vH = (series[s].values && series[s].values[i]) || 0;
          var bwH = Math.max(0, (vH / yMax) * plotW);
          var byH = ry + s * (barH + 2.5);
          out.push('<rect x="' + padL + '" y="' + byH.toFixed(1) + '" width="' + bwH.toFixed(1) + '" height="' + barH.toFixed(1) + '" fill="url(#' + pfx + 'p' + (s % 4) + ')" stroke="#143a57" stroke-width="1"/>');
          if (!vp.hideLabel) {
            out.push('<text x="' + (padL + bwH + 3.5).toFixed(1) + '" y="' + (byH + barH - 1.5).toFixed(1) + '" font-size="8.2" font-weight="800" fill="#143a57">' + vH + '</text>');
          }
        }
      }
      return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Horizontal compound bar chart">' + out.join('') + '</svg>';
    }

    for (i = 0; i <= nTicks; i++) {
      var tv = i * step;
      var y = padT + plotH - (tv / yMax) * plotH;
      out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + y.toFixed(1) + '" stroke="' + (i === 0 ? '#143a57' : '#cbd5e1') + '" stroke-width="' + (i === 0 ? '1.5' : '0.8') + '"/>');
      out.push('<text x="' + (padL - 5) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="' + (maxDig >= 6 ? 8.2 : 9.2) + '" font-weight="700" fill="#334155">' + tv + '</text>');
    }
    out.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#143a57" stroke-width="1.5"/>');

    var grpW = plotW / labels.length;
    var barW = Math.min(24, (grpW * 0.72) / series.length);
    for (i = 0; i < labels.length; i++) {
      var totalW = barW * series.length + (series.length - 1) * 3;
      var gxV = padL + i * grpW + (grpW - totalW) / 2;
      for (s = 0; s < series.length; s++) {
        var v = (series[s].values && series[s].values[i]) || 0;
        var bh = (v / yMax) * plotH;
        var bx = gxV + s * (barW + 3);
        var by = padT + plotH - bh;
        out.push('<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="url(#' + pfx + 'p' + (s % 4) + ')" stroke="#143a57" stroke-width="1"/>');
        if (!vp.hideLabel) {
          out.push('<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (by - 2.5).toFixed(1) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#143a57">' + v + '</text>');
        }
      }
      var cFs = (estPx(labels[i]) > grpW - 4) ? 8.2 : 9.2;
      out.push('<text x="' + (padL + i * grpW + grpW / 2).toFixed(1) + '" y="' + (padT + plotH + 14) + '" text-anchor="middle" font-size="' + cFs + '" font-weight="700" fill="#1e293b">' + esc(labels[i]) + '</text>');
    }
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Compound bar chart">' + out.join('') + '</svg>';
  }

  function parseT(lbl) {
    var str = String(lbl == null ? '' : lbl).trim();
    var hm = str.match(/^(\d{1,2}):(\d{2})$/);
    if (hm) return parseInt(hm[1], 10) + parseInt(hm[2], 10) / 60;
    var nm = str.match(/^(-?\d+(?:\.\d+)?)\s*(?:h|hr|hrs|小時|小时|時|时|s|sec|秒|min|分|分鐘|分钟)?$/i);
    return nm ? parseFloat(nm[1]) : NaN;
  }

  function journeyAxisTitle(vp, rawLabels, lang) {
    var u = String(vp.unit || ''), j = (rawLabels || []).join(' ');
    var isM = u === '米' || u === 'm' || u === '公尺';
    var tu = String(vp.timeUnit || '');
    var isS = /s|秒/i.test(tu) || /\d\s*(?:s|sec|秒)\b/i.test(j);
    var isMin = !isS && (/min|分/i.test(tu) || /\d\s*(?:min|分)/i.test(j));
    var dL = lang === 'en' ? (isM ? 'Distance (m)' : 'Distance (km)') : (isM ? '距離(米)' : '距離(公里)');
    if (lang === 'sc') dL = isM ? '距离(米)' : '距离(公里)';
    var tL = lang === 'en'
      ? (isS ? 'Time (s)' : (isMin ? 'Time (min)' : 'Time (h)'))
      : (lang === 'sc'
        ? (isS ? '时间(秒)' : (isMin ? '时间(分钟)' : '时间(小时)'))
        : (isS ? '時間(秒)' : (isMin ? '時間(分鐘)' : '時間(小時)')));
    return dL + ' ↑ · ' + tL + ' →';
  }

  function renderLineChart(vp, lang) {
    var rawLabels = vp.labels || vp.categories || [];
    var labels = pickLabels(vp, lang);
    var series = vp.series && vp.series.length ? vp.series : [{ name: '', values: vp.values || [] }];
    if (!labels.length || !series[0].values || !series[0].values.length) return '';
    var jr = !!vp.journey && series.length === 1;
    var hasLeg = series.length >= 2 && !jr;
    var yMin = typeof vp.yMin === 'number' ? vp.yMin : 0;
    var maxV = yMin, s, i;
    for (s = 0; s < series.length; s++) {
      for (i = 0; i < series[s].values.length; i++) if (series[s].values[i] > maxV) maxV = series[s].values[i];
    }
    var step = (typeof vp.unitPerGrid === 'number' && vp.unitPerGrid > 0) ? vp.unitPerGrid : niceStep(maxV - yMin, 4);
    var yMax = typeof vp.yMax === 'number' ? vp.yMax : (Math.ceil((maxV - yMin) / step) * step + yMin);
    if (yMax < maxV) yMax = Math.ceil((maxV - yMin) / step) * step + yMin;
    if (yMax <= yMin) yMax = yMin + step;

    var title = pickTitle(vp, lang) || (jr ? journeyAxisTitle(vp, rawLabels, lang) : '');
    var yUnit = pickYUnit(vp, lang);
    var subDivs = (typeof vp.subDivs === 'number' && vp.subDivs > 1) ? vp.subDivs : 1;
    var yBrk = !!(vp.yBreak && yMin > 0 && !jr);
    var W = 370;
    var padL = yMax >= 1000 ? 50 : 44, padR = 22, padB = 30;
    var padT = jr ? 34 : ((title && hasLeg) ? 44 : ((title && yUnit) ? 38 : (title || hasLeg ? 30 : 20)));
    var H = padT + (yBrk ? 138 : 122) + padB;
    var baseB = H - padB;
    var plotBot = yBrk ? (baseB - 20) : baseB;
    var plotW = W - padL - padR, plotH = plotBot - padT;
    var out = [];
    var strokes = ['#1d567f', '#b45309', '#2e7d32'];
    var dashes = ['', '5,3', '2,2'];

    if (title) {
      out.push('<text x="' + (W / 2) + '" y="14" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + esc(title) + '</text>');
    }
    if (yUnit && !jr) {
      var uy = (title && hasLeg) ? 29 : (title ? 28 : 14);
      out.push('<text x="6" y="' + uy + '" text-anchor="start" font-size="8.8" font-weight="700" fill="#52667a">(' + esc(yUnit) + ')</text>');
    }
    if (hasLeg) {
      var legY = title ? 29 : 14;
      var legX0 = yUnit ? 100 : 78;
      for (s = 0; s < series.length; s++) {
        var sr = series[s];
        var sName = lang === 'en' ? (sr.nameEn || sr.name || '') : (lang === 'sc' ? (sr.nameSc || sr.name || '') : (sr.name || ''));
        var lx = legX0 + s * 105;
        out.push('<line x1="' + (lx - 8) + '" y1="' + (legY - 3) + '" x2="' + (lx + 12) + '" y2="' + (legY - 3) + '" stroke="' + strokes[s % 3] + '" stroke-width="2.1"' + (dashes[s % 3] ? ' stroke-dasharray="' + dashes[s % 3] + '"' : '') + '/>');
        if (s === 1 || sr.marker === 'square') {
          out.push('<rect x="' + (lx - 1.5) + '" y="' + (legY - 6.5) + '" width="7" height="7" rx="1" fill="' + strokes[s % 3] + '" stroke="#fff" stroke-width="0.9"/>');
        } else {
          out.push('<circle cx="' + (lx + 2) + '" cy="' + (legY - 3) + '" r="3.4" fill="' + strokes[s % 3] + '" stroke="#fff" stroke-width="0.9"/>');
        }
        out.push('<text x="' + (lx + 16) + '" y="' + legY + '" font-size="9.5" font-weight="800" fill="#143a57">' + esc(sName) + '</text>');
      }
    }

    var nPts = labels.length;
    var ts = [], prop = false, t0 = 0, t1 = 1;
    if (jr && nPts >= 2) {
      var okT = true;
      for (i = 0; i < nPts; i++) {
        var pv = parseT(rawLabels[i] != null ? rawLabels[i] : labels[i]);
        if (!isFinite(pv) || (i > 0 && pv < ts[i - 1])) { okT = false; break; }
        ts.push(pv);
      }
      if (okT && ts[nPts - 1] > ts[0]) { prop = true; t0 = ts[0]; t1 = ts[nPts - 1]; }
    }
    var xStep = nPts > 1 ? plotW / (nPts - 1) : 0;
    function xAt(idx) {
      if (nPts <= 1) return padL;
      return prop ? (padL + ((ts[idx] - t0) / (t1 - t0)) * plotW) : (padL + idx * xStep);
    }
    function yAt(v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; }

    if (Array.isArray(vp.highlightSeg) && vp.highlightSeg.length === 2 && !jr) {
      var ha = Number(vp.highlightSeg[0]), hb = Number(vp.highlightSeg[1]);
      if (ha >= 0 && hb > ha && hb < nPts) {
        out.push('<rect x="' + xAt(ha).toFixed(1) + '" y="' + padT + '" width="' + (xAt(hb) - xAt(ha)).toFixed(1) + '" height="' + (baseB - padT) + '" fill="#fef3c7" opacity="0.55"/>');
      }
    }

    var nTicks = Math.round((yMax - yMin) / step);
    if (nTicks > 10) { step = niceStep(yMax - yMin, 5); nTicks = Math.round((yMax - yMin) / step); }
    for (i = 0; i <= nTicks; i++) {
      var tv = yMin + i * step;
      var y = yAt(tv);
      var isBase = (i === 0 && !yBrk);
      out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + y.toFixed(1) + '" stroke="' + (isBase ? '#143a57' : '#94a3b8') + '" stroke-width="' + (isBase ? '1.5' : '0.85') + '"/>');
      out.push('<text x="' + (padL - 6) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="#334155">' + tv + '</text>');
      if (subDivs > 1 && i < nTicks) {
        for (var sd = 1; sd < subDivs; sd++) {
          var sy = yAt(tv + (step * sd) / subDivs);
          out.push('<line x1="' + padL + '" y1="' + sy.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + sy.toFixed(1) + '" stroke="#e2e8f0" stroke-width="0.6"/>');
        }
      }
    }
    if (yBrk) {
      out.push('<line x1="' + padL + '" y1="' + baseB + '" x2="' + (padL + plotW) + '" y2="' + baseB + '" stroke="#143a57" stroke-width="1.5"/>');
      out.push('<text x="' + (padL - 6) + '" y="' + (baseB + 3.5) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="#334155">0</text>');
      out.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (plotBot + 3) + '" stroke="#143a57" stroke-width="1.5"/>');
      out.push('<path d="M' + (padL - 5) + ' ' + (plotBot + 8) + ' q2.5 -3.5 5 0 t5 0 M' + (padL - 5) + ' ' + (plotBot + 13) + ' q2.5 -3.5 5 0 t5 0" fill="none" stroke="#143a57" stroke-width="1.4" stroke-linecap="round"/>');
      out.push('<line x1="' + padL + '" y1="' + (baseB - 3) + '" x2="' + padL + '" y2="' + baseB + '" stroke="#143a57" stroke-width="1.5"/>');
    } else {
      out.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + baseB + '" stroke="#143a57" stroke-width="1.5"/>');
    }

    if (prop) {
      var span = t1 - t0, gStep = span <= 6 ? 1 : (span <= 12 ? 2 : (span <= 30 ? 5 : Math.ceil(span / 5)));
      for (var gtv = t0 + gStep; gtv < t1 - 1e-6; gtv += gStep) {
        var vgx = padL + ((gtv - t0) / span) * plotW;
        out.push('<line x1="' + vgx.toFixed(1) + '" y1="' + padT + '" x2="' + vgx.toFixed(1) + '" y2="' + baseB + '" stroke="#cbd5e1" stroke-width="0.7" stroke-dasharray="3,3"/>');
      }
    }
    for (i = 0; i < nPts; i++) {
      var gx = xAt(i);
      out.push('<line x1="' + gx.toFixed(1) + '" y1="' + padT + '" x2="' + gx.toFixed(1) + '" y2="' + baseB + '" stroke="#e2e8f0" stroke-width="0.7"/>');
      out.push('<text x="' + gx.toFixed(1) + '" y="' + (baseB + 14) + '" text-anchor="middle" font-size="9.2" font-weight="700" fill="#1e293b">' + esc(labels[i]) + '</text>');
    }

    for (s = 0; s < series.length; s++) {
      var pts = [], sv = series[s].values;
      if (jr) {
        for (i = 0; i < sv.length - 1; i++) {
          var x1 = xAt(i), y1 = yAt(sv[i]), x2 = xAt(i + 1), y2 = yAt(sv[i + 1]);
          var flat = sv[i + 1] === sv[i], down = sv[i + 1] < sv[i];
          var segCol = flat ? '#475569' : (down ? '#00897b' : '#1d567f');
          out.push('<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + segCol + '" stroke-width="' + (flat ? '2.7' : '2.3') + '"' + (flat ? ' stroke-dasharray="5,3"' : '') + ' stroke-linecap="round"/>');
        }
      } else {
        for (i = 0; i < sv.length; i++) pts.push(xAt(i).toFixed(1) + ',' + yAt(sv[i]).toFixed(1));
        out.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + strokes[s % 3] + '" stroke-width="2.1"' + (dashes[s % 3] ? ' stroke-dasharray="' + dashes[s % 3] + '"' : '') + '/>');
      }
      for (i = 0; i < sv.length; i++) {
        var cx = xAt(i), cy = yAt(sv[i]);
        var hl = vp.highlightPoint === i && s === 0;
        if (s === 1 || series[s].marker === 'square') {
          out.push('<rect x="' + (cx - 3.3).toFixed(1) + '" y="' + (cy - 3.3).toFixed(1) + '" width="6.6" height="6.6" rx="1" fill="' + strokes[s % 3] + '" stroke="#fff" stroke-width="1"/>');
        } else {
          out.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (hl ? '4.5' : '3.3') + '" fill="' + (hl ? '#ff9800' : strokes[s % 3]) + '" stroke="#fff" stroke-width="1"/>');
        }
        if (!vp.hideLabel && !(jr && i === 0 && sv[i] === 0)) {
          var ly;
          if (series.length >= 2) {
            var ov = series[1 - s].values[i];
            var below = (ov != null && ((s === 0 && sv[i] < ov) || (s === 1 && sv[i] <= ov)));
            ly = below ? (cy + 12.5) : (cy - 6);
            if (ly < padT + 7) ly = cy + 12.5;
            if (ly > baseB - 3) ly = cy - 6;
          } else {
            ly = jr ? (cy - 7) : ((cy - 6 < padT + 6) ? (cy + 13) : (cy - 6));
          }
          out.push('<text x="' + cx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="8.6" font-weight="800" fill="' + (series.length >= 2 ? strokes[s % 3] : '#143a57') + '">' + sv[i] + '</text>');
        }
      }
    }
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (jr ? 'Proportional travel graph' : 'Broken-line graph') + '">' + out.join('') + '</svg>';
  }

  function renderPieChart(vp, lang, pfx) {
    var labels = pickLabels(vp, lang);
    var vals = vp.values || [];
    if (!vals.length) return '';
    var sum = 0, i;
    for (i = 0; i < vals.length; i++) sum += Number(vals[i]) || 0;
    if (sum <= 0) return '';
    function fmtP(n) {
      var x = Number(n);
      if (!isFinite(x)) return '';
      return Math.abs(x - Math.round(x)) < 1e-6 ? String(Math.round(x)) : String(Number(x.toFixed(1)));
    }
    var title = pickTitle(vp, lang);
    var totalNote = lang === 'en'
      ? (vp.totalNoteEn || vp.totalNote || '')
      : (lang === 'sc' ? (vp.totalNoteSc || vp.totalNote || '') : (vp.totalNote || ''));
    var hide = !!(vp.hideLabel || vp.hideLabels || vp.hideValue || vp.hideResult) || vp.showPct === false;
    var labelMode = vp.labelMode || 'pct';
    var showRing = !!vp.showRing;
    var W = 360;
    var topOff = (title ? 20 : 0) + (totalNote ? 18 : 0);
    var r = showRing ? 48 : 55;
    var cx = showRing ? 88 : 90;
    var cy = topOff + (showRing ? 72 : 66);
    var rowH = vals.length >= 6 ? 20 : 22;
    var legTop = topOff + 14;
    var legX = showRing ? 176 : 168;
    var H = Math.max(cy + (showRing ? r + 24 : r + 14), legTop + vals.length * rowH + 10);
    var out = [patternDefs(pfx)];
    var overlays = [];
    if (title) {
      out.push('<text x="' + (W / 2) + '" y="15" text-anchor="middle" font-size="11" font-weight="800" fill="#143a57">' + esc(title) + '</text>');
    }
    if (totalNote) {
      var ny = title ? 31 : 15;
      out.push('<text x="' + (W / 2) + '" y="' + ny + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9f1239">' + esc(totalNote) + '</text>');
    }
    if (showRing) {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 6) + '" fill="none" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3,2.5"/>');
      var marks = [[-Math.PI / 2, '0°'], [0, '90°'], [Math.PI / 2, '180°'], [Math.PI, '270°']];
      for (i = 0; i < marks.length; i++) {
        var ma = marks[i][0];
        var xIn = cx + (r + 1.5) * Math.cos(ma), yIn = cy + (r + 1.5) * Math.sin(ma);
        var xOut = cx + (r + 7.5) * Math.cos(ma), yOut = cy + (r + 7.5) * Math.sin(ma);
        var xTxt = cx + (r + 16.5) * Math.cos(ma), yTxt = cy + (r + 16.5) * Math.sin(ma) + 3;
        out.push('<line x1="' + xIn.toFixed(1) + '" y1="' + yIn.toFixed(1) + '" x2="' + xOut.toFixed(1) + '" y2="' + yOut.toFixed(1) + '" stroke="#475569" stroke-width="1.1"/>');
        out.push('<text x="' + xTxt.toFixed(1) + '" y="' + yTxt.toFixed(1) + '" text-anchor="middle" font-size="8.4" font-weight="800" fill="#475569">' + marks[i][1] + '</text>');
      }
    }
    var ang = -Math.PI / 2;
    for (i = 0; i < vals.length; i++) {
      var frac = (Number(vals[i]) || 0) / sum;
      var sweep = frac * Math.PI * 2;
      var sweepDeg = frac * 360;
      var a2 = ang + sweep;
      var x1 = cx + r * Math.cos(ang), y1 = cy + r * Math.sin(ang);
      var x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      var large = sweep > Math.PI ? 1 : 0;
      var isMystery = (typeof vp.mysteryIndex === 'number' && vp.mysteryIndex === i);
      var disp = '';
      if (isMystery) disp = '?';
      else if (labelMode === 'angle') disp = fmtP(sweepDeg) + '°';
      else if (labelMode === 'fraction' || (vp.fractions && vp.fractions[i])) disp = (vp.fractions && vp.fractions[i]) ? String(vp.fractions[i]) : (fmtP(frac * 100) + '%');
      else if (labelMode === 'value') disp = fmtP(vals[i]);
      else disp = fmtP(frac * 100) + '%';

      out.push('<path d="M ' + cx + ' ' + cy + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z" fill="url(#' + pfx + 'p' + (i % 6) + ')" stroke="#143a57" stroke-width="1.2"/>');
      if (vp.rightAngleIdx === i && Math.abs(frac - 0.25) < 0.02) {
        var sq = 10;
        var ux1 = Math.cos(ang) * sq, uy1 = Math.sin(ang) * sq;
        var ux2 = Math.cos(a2) * sq, uy2 = Math.sin(a2) * sq;
        var pts = (cx + ux1).toFixed(1) + ',' + (cy + uy1).toFixed(1) + ' ' + (cx + ux1 + ux2).toFixed(1) + ',' + (cy + uy1 + uy2).toFixed(1) + ' ' + (cx + ux2).toFixed(1) + ',' + (cy + uy2).toFixed(1);
        overlays.push('<polyline points="' + pts + '" fill="none" stroke="#ffffff" stroke-width="3" stroke-linejoin="miter"/>');
        overlays.push('<polyline points="' + pts + '" fill="none" stroke="#143a57" stroke-width="1.4" stroke-linejoin="miter"/>');
      }
      if ((!hide || isMystery) && sweepDeg >= 24) {
        var midA = (ang + a2) / 2;
        var radPos = sweepDeg < 42 ? r * 0.67 : r * 0.56;
        var mx = cx + radPos * Math.cos(midA), my = cy + radPos * Math.sin(midA) + 3.2;
        var fz = isMystery ? 11.5 : (sweepDeg < 38 ? (disp.length >= 4 ? 7.8 : 8.5) : 9.4);
        overlays.push('<text x="' + mx.toFixed(1) + '" y="' + my.toFixed(1) + '" text-anchor="middle" font-size="' + fz + '" font-weight="900" fill="#0f172a" paint-order="stroke" stroke="#ffffff" stroke-width="3" stroke-linejoin="round">' + esc(disp) + '</text>');
      }
      // Legend row on right side
      var ly = legTop + i * rowH;
      out.push('<rect x="' + legX + '" y="' + ly + '" width="12" height="10.5" fill="url(#' + pfx + 'p' + (i % 6) + ')" stroke="#143a57" stroke-width="1"/>');
      var valTxt = (!hide || isMystery) ? (' (' + disp + ')') : '';
      out.push('<text x="' + (legX + 17) + '" y="' + (ly + 9) + '" font-size="9.8" font-weight="700" fill="#1e293b">' + esc((labels[i] || '') + valTxt) + '</text>');
      ang = a2;
    }
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Pie chart">' + out.join('') + overlays.join('') + '</svg>';
  }

  function renderProtractor(vp) {
    var deg = Number(vp.angle);
    if (isNaN(deg)) deg = 60;
    if (deg < 0) deg = 0;
    if (deg > 360) deg = 360;
    var startAng = typeof vp.startAngle === 'number' ? vp.startAngle : 0;
    var hideScale = !!vp.hideScale || !!(vp.labels && vp.labels.vertex);
    var extraRay = typeof vp.extraRay === 'number' ? vp.extraRay : null;
    var isReflexDraw = (deg > 180) || !!vp.reflexPrompt;
    var isLeftOuter = (!hideScale && startAng === 180 && deg <= 180);
    var isOffsetBase = (!hideScale && startAng > 0 && startAng < 180 && (startAng + deg) <= 180);

    var W = 320, H = isReflexDraw ? 184 : 158;
    var cx = 160, cy = hideScale ? (deg > 180 ? 102 : 126) : 134;
    var R = hideScale ? 80 : 108;
    if (hideScale && deg > 180) { H = 190; R = 74; }

    function pt(r, d) {
      var a = (d * Math.PI) / 180;
      return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
    }
    function arcPath(r, fromD, toD, large, sweep) {
      var p1 = pt(r, fromD), p2 = pt(r, toD);
      return 'M ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) +
        ' A ' + r + ' ' + r + ' 0 ' + large + ' ' + sweep + ' ' +
        p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }

    var out = [];
    if (!hideScale) {
      out.push('<path d="M ' + (cx - R) + ' ' + cy + ' A ' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="#f8fbff" stroke="#143a57" stroke-width="1.5"/>');
      out.push('<path d="M ' + (cx - 60) + ' ' + cy + ' A 60 60 0 0 1 ' + (cx + 60) + ' ' + cy + '" fill="none" stroke="#cbd5e1" stroke-width="0.9"/>');
      var a;
      for (a = 0; a <= 180; a += 5) {
        var isMajor = (a % 10 === 0);
        var p1 = pt(R, a), p2 = pt(R - (isMajor ? 10 : 5), a);
        out.push('<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="#334155" stroke-width="' + (isMajor ? '1.1' : '0.6') + '"/>');
        if (isMajor) {
          var outVal = 180 - a;
          var pOut = pt(R - 18, a);
          var outY = (a === 0 || a === 180) ? (cy - 4) : (pOut[1] + 3);
          out.push('<text x="' + pOut[0].toFixed(1) + '" y="' + outY.toFixed(1) + '" text-anchor="middle" font-size="7.2" font-weight="' + (isLeftOuter ? '800' : '600') + '" fill="' + (isLeftOuter ? '#0f172a' : '#64748b') + '">' + outVal + '</text>');
          if (a >= 10 && a <= 170) {
            var pIn = pt(R - 31, a);
            out.push('<text x="' + pIn[0].toFixed(1) + '" y="' + (pIn[1] + 3).toFixed(1) + '" text-anchor="middle" font-size="7.2" font-weight="' + (!isLeftOuter ? '800' : '600') + '" fill="' + (!isLeftOuter ? '#1565c0' : '#94a3b8') + '">' + a + '</text>');
          }
        }
      }
    }

    var baseDeg = isLeftOuter ? 180 : (isOffsetBase ? startAng : 0);
    var rayDeg;
    if (isLeftOuter) rayDeg = 180 - deg;
    else if (isOffsetBase) rayDeg = startAng + deg;
    else if (hideScale) rayDeg = deg === 360 ? 0 : deg;
    else rayDeg = deg > 180 ? (360 - deg) : deg;

    var rayLen = hideScale ? R : (R + 8);
    var bPt = pt(rayLen, baseDeg), mPt = pt(rayLen, rayDeg);
    var arcR = hideScale ? 26 : 34;

    if (Array.isArray(vp.arcRange) && vp.arcRange.length === 2) {
      var sp = vp.arcRange[1] - vp.arcRange[0];
      if (sp < 0) sp += 360;
      out.push('<path d="' + arcPath(arcR, vp.arcRange[0], vp.arcRange[1], sp > 180 ? 1 : 0, 0) + '" fill="none" stroke="#b91c1c" stroke-width="2.1"/>');
    } else if (deg === 360) {
      out.push('<path d="M ' + (cx + 28) + ' ' + cy + ' A 28 28 0 1 0 ' + (cx - 28) + ' ' + cy + ' A 28 28 0 1 0 ' + (cx + 28) + ' ' + cy + '" fill="none" stroke="#b91c1c" stroke-width="2.1"/>');
    } else if (isLeftOuter) {
      out.push('<path d="' + arcPath(arcR, 180, rayDeg, 0, 1) + '" fill="none" stroke="#b91c1c" stroke-width="2.1"/>');
    } else if (isOffsetBase) {
      out.push('<path d="' + arcPath(arcR, baseDeg, rayDeg, 0, 0) + '" fill="none" stroke="#b91c1c" stroke-width="2.1"/>');
    } else if (vp.reflexPrompt && deg <= 180) {
      out.push('<path d="' + arcPath(32, 0, rayDeg, 0, 0) + '" fill="none" stroke="#1565c0" stroke-width="2.1"/>');
      out.push('<path d="' + arcPath(23, 0, rayDeg, 1, 1) + '" fill="none" stroke="#b91c1c" stroke-width="2" stroke-dasharray="4 3"/>');
      out.push('<text x="' + cx + '" y="' + (cy + 36) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#b91c1c">?°</text>');
    } else if (deg > 180) {
      out.push('<path d="' + arcPath(28, 0, rayDeg, 1, hideScale ? 0 : 1) + '" fill="none" stroke="#b91c1c" stroke-width="2.1"/>');
    } else {
      out.push('<path d="' + arcPath(arcR, 0, rayDeg, 0, 0) + '" fill="none" stroke="#2f7fbf" stroke-width="1.9"/>');
    }

    out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + bPt[0].toFixed(1) + '" y2="' + bPt[1].toFixed(1) + '" stroke="#143a57" stroke-width="2.3" stroke-linecap="round"/>');
    if (extraRay != null) {
      var ePt = pt(rayLen, extraRay);
      out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + ePt[0].toFixed(1) + '" y2="' + ePt[1].toFixed(1) + '" stroke="#0f766e" stroke-width="2.1" stroke-linecap="round"/>');
    }
    out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + mPt[0].toFixed(1) + '" y2="' + mPt[1].toFixed(1) + '" stroke="#b45309" stroke-width="2.3" stroke-linecap="round"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="3.4" fill="#143a57"/>');

    if (vp.labels && vp.labels.vertex) {
      var lb0 = pt(rayLen + 11, baseDeg), lbr = pt(rayLen + 11, rayDeg);
      out.push('<text x="' + (cx - 4) + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#143a57">' + esc(vp.labels.vertex) + '</text>');
      out.push('<text x="' + lb0[0].toFixed(1) + '" y="' + (lb0[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#143a57">' + esc(vp.labels.zero || 'A') + '</text>');
      out.push('<text x="' + lbr[0].toFixed(1) + '" y="' + (lbr[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#b45309">' + esc(vp.labels.ray || 'C') + '</text>');
      if (extraRay != null && vp.labels.mid) {
        var lbe = pt(rayLen + 11, extraRay);
        out.push('<text x="' + lbe[0].toFixed(1) + '" y="' + (lbe[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#0f766e">' + esc(vp.labels.mid) + '</text>');
      }
    }
    if (!vp.hideLabel) {
      out.push('<text x="' + cx + '" y="' + (cy - 42) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">' + deg + '°</text>');
    }
    var aria = hideScale ? 'Angle diagram' : 'Protractor';
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + aria + '">' + out.join('') + '</svg>';
  }

  function renderSymmetry(vp, lang) {
    var sh = String(vp.shape || 'square');
    var W = 220, H = 128, cx = 110, cy = 62;
    var out = [];
    var sty = 'fill="#eef6fc" stroke="#143a57" stroke-width="2"';
    var u = vp.unit === 'cm' ? ' cm' : (lang === 'en' ? ' u' : ' 格');
    if (sh === 'grid_mirror') {
      var mode = vp.axisMode || 'v', d = Math.max(1, Number(vp.mirrorDist) || 3);
      var hasTot = vp.totalDist != null, sideLbl = hasTot ? '?' : (d + u);
      var g = 18, cols = 8, rows = 5, ox = 38, oy = 12, gx, gy;
      out.push('<rect x="' + ox + '" y="' + oy + '" width="' + (cols * g) + '" height="' + (rows * g) + '" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>');
      for (gx = 0; gx <= cols; gx++) out.push('<line x1="' + (ox + gx * g) + '" y1="' + oy + '" x2="' + (ox + gx * g) + '" y2="' + (oy + rows * g) + '" stroke="#cbd5e1" stroke-width="0.7"/>');
      for (gy = 0; gy <= rows; gy++) out.push('<line x1="' + ox + '" y1="' + (oy + gy * g) + '" x2="' + (ox + cols * g) + '" y2="' + (oy + gy * g) + '" stroke="#cbd5e1" stroke-width="0.7"/>');
      var axX = ox + 4 * g, axY = oy + 2 * g;
      if (mode === 'h') {
        var dy = Math.min(d, 2), ay = oy + 2.5 * g, py1 = ay - dy * g, py2 = ay + dy * g;
        out.push('<line x1="' + (ox - 4) + '" y1="' + ay + '" x2="' + (ox + cols * g + 4) + '" y2="' + ay + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>');
        out.push('<circle cx="' + axX + '" cy="' + py1 + '" r="4.5" fill="#143a57"/><text x="' + (axX + 9) + '" y="' + (py1 + 4) + '" font-size="10" font-weight="800" fill="#143a57">A</text>');
        out.push('<circle cx="' + axX + '" cy="' + py2 + '" r="4.5" fill="#fff" stroke="#047857" stroke-width="2" stroke-dasharray="2,2"/><text x="' + (axX + 9) + '" y="' + (py2 + 4) + '" font-size="10" font-weight="800" fill="#047857">A\'</text>');
        out.push('<line x1="' + (axX - 14) + '" y1="' + py1 + '" x2="' + (axX - 14) + '" y2="' + ay + '" stroke="#143a57" stroke-width="1.5"/>');
        out.push('<text x="' + (axX - 19) + '" y="' + ((py1 + ay) / 2 + 3.5) + '" text-anchor="end" font-size="9.5" font-weight="800" fill="#143a57">' + sideLbl + '</text>');
      } else if (mode === 'diag') {
        out.push('<line x1="' + (ox + g) + '" y1="' + (oy + 5 * g) + '" x2="' + (ox + 6 * g) + '" y2="' + oy + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>');
        out.push('<line x1="' + (ox + 2 * g) + '" y1="' + (oy + g) + '" x2="' + (ox + 5 * g) + '" y2="' + (oy + 4 * g) + '" stroke="#2f7fbf" stroke-width="1.5" stroke-dasharray="3,2"/>');
        out.push('<circle cx="' + (ox + 2 * g) + '" cy="' + (oy + g) + '" r="4.5" fill="#143a57"/><text x="' + (ox + 2 * g - 9) + '" y="' + (oy + g - 3) + '" font-size="10" font-weight="800" fill="#143a57">A</text>');
        out.push('<circle cx="' + (ox + 5 * g) + '" cy="' + (oy + 4 * g) + '" r="4.5" fill="#fff" stroke="#047857" stroke-width="2" stroke-dasharray="2,2"/><text x="' + (ox + 5 * g + 8) + '" y="' + (oy + 4 * g + 8) + '" font-size="10" font-weight="800" fill="#047857">A\'</text>');
      } else {
        var dx = Math.min(d, 3), px1 = axX - dx * g, px2 = axX + dx * g;
        out.push('<line x1="' + axX + '" y1="' + (oy - 4) + '" x2="' + axX + '" y2="' + (oy + rows * g + 4) + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,3"/>');
        out.push('<line x1="' + px1 + '" y1="' + axY + '" x2="' + px2 + '" y2="' + axY + '" stroke="#2f7fbf" stroke-width="1.4" stroke-dasharray="3,2"/>');
        out.push('<circle cx="' + px1 + '" cy="' + axY + '" r="4.5" fill="#143a57"/><text x="' + px1 + '" y="' + (axY - 8) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">A</text>');
        out.push('<circle cx="' + px2 + '" cy="' + axY + '" r="4.5" fill="#fff" stroke="#047857" stroke-width="2" stroke-dasharray="2,2"/><text x="' + px2 + '" y="' + (axY - 8) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#047857">A\'</text>');
        out.push('<line x1="' + px1 + '" y1="' + (axY + 14) + '" x2="' + axX + '" y2="' + (axY + 14) + '" stroke="#143a57" stroke-width="1.5"/>');
        out.push('<text x="' + ((px1 + axX) / 2) + '" y="' + (axY + 27) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + sideLbl + '</text>');
        if (vp.showTotalDist) {
          out.push('<line x1="' + px1 + '" y1="' + (axY + 38) + '" x2="' + px2 + '" y2="' + (axY + 38) + '" stroke="#047857" stroke-width="1.6"/>');
          out.push('<text x="' + axX + '" y="' + (axY + 50) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#047857">' + (hasTot ? ("A ↔ A' = " + vp.totalDist + u) : "A ↔ A' = ?") + '</text>');
        } else {
          out.push('<line x1="' + axX + '" y1="' + (axY + 14) + '" x2="' + px2 + '" y2="' + (axY + 14) + '" stroke="#047857" stroke-width="1.5" stroke-dasharray="3,2"/>');
          out.push('<text x="' + ((axX + px2) / 2) + '" y="' + (axY + 27) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#047857">?</text>');
        }
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grid mirror diagram">' + out.join('') + '</svg>';
    }
    if (sh === 'paper_fold') {
      var f = Number(vp.foldCount) || 1, h = Number(vp.punchCount) || 1;
      if (f >= 2) {
        out.push('<rect x="24" y="24" width="58" height="58" rx="4" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="24" y1="24" x2="82" y2="24" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="4,2"/>');
        out.push('<line x1="24" y1="24" x2="24" y2="82" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="4,2"/>');
        out.push('<circle cx="54" cy="54" r="6.5" fill="#fff" stroke="#143a57" stroke-width="1.8"/>');
        if (h > 1) out.push('<circle cx="68" cy="68" r="5" fill="#fff" stroke="#143a57" stroke-width="1.6"/>');
      } else {
        out.push('<rect x="30" y="18" width="50" height="72" rx="4" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="30" y1="18" x2="30" y2="90" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="4,2"/>');
        out.push('<circle cx="56" cy="52" r="6.5" fill="#fff" stroke="#143a57" stroke-width="1.8"/>');
        if (h > 1) out.push('<circle cx="56" cy="72" r="5.5" fill="#fff" stroke="#143a57" stroke-width="1.6"/>');
      }
      out.push('<path d="M 92,54 L 116,54 M 110,48 L 117,54 L 110,60" fill="none" stroke="#143a57" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>');
      out.push('<rect x="126" y="18" width="68" height="72" rx="4" fill="#f8fafc" stroke="#143a57" stroke-width="1.6" stroke-dasharray="4,3"/>');
      out.push('<line x1="160" y1="14" x2="160" y2="94" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,2"/>');
      if (f >= 2) out.push('<line x1="122" y1="54" x2="198" y2="54" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,2"/>');
      out.push('<text x="160" y="61" text-anchor="middle" font-size="18" font-weight="900" fill="#143a57">?</text>');
      var cap = f >= 2
        ? (lang === 'en' ? 'Fold twice, punch → unfold' : (lang === 'sc' ? '对折 2 次剪孔 → 展开' : '對摺 2 次剪孔 → 展開'))
        : (lang === 'en' ? 'Fold once, punch → unfold' : (lang === 'sc' ? '对折 1 次剪孔 → 展开' : '對摺 1 次剪孔 → 展開'));
      out.push('<text x="110" y="114" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + esc(cap) + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Paper fold symmetry">' + out.join('') + '</svg>';
    }
    var polyPts = null;
    if (sh === 'square') polyPts = '74,26 146,26 146,98 74,98';
    else if (sh === 'rect') polyPts = '58,32 162,32 162,92 58,92';
    else if (sh === 'eqtri') polyPts = '110,20 66,96 154,96';
    else if (sh === 'isotri') polyPts = '110,18 76,98 144,98';
    else if (sh === 'scalene') polyPts = '82,22 60,96 164,96';
    else if (sh === 'rhombus') polyPts = '110,18 158,62 110,106 62,62';
    else if (sh === 'parallelogram') polyPts = '78,30 162,30 142,94 58,94';
    else if (sh === 'isotrap') polyPts = '82,30 138,30 158,94 62,94';
    else if (sh === 'rtrap') polyPts = '70,30 132,30 156,94 70,94';
    else if (sh === 'kite') polyPts = '110,16 146,50 110,108 74,50';
    else if (sh === 'pentagon' || sh === 'hexagon' || sh === 'octagon' || sh === 'decagon') {
      var n = sh === 'pentagon' ? 5 : (sh === 'hexagon' ? 6 : (sh === 'octagon' ? 8 : 10)), pts = [], k;
      for (k = 0; k < n; k++) {
        var a = -Math.PI / 2 + (k * 2 * Math.PI) / n;
        pts.push((cx + 42 * Math.cos(a)).toFixed(1) + ',' + (cy + 42 * Math.sin(a)).toFixed(1));
      }
      polyPts = pts.join(' ');
    }
    if (polyPts) {
      if (vp.half) {
        var isH = vp.axisMode === 'h';
        var cid = 'wsc' + Math.floor(Math.random() * 1e6);
        out.push('<defs><clipPath id="' + cid + '"><rect x="0" y="0" width="' + (isH ? W : cx) + '" height="' + (isH ? cy : H) + '"/></clipPath></defs>');
        out.push('<polygon points="' + polyPts + '" ' + sty + ' clip-path="url(#' + cid + ')"/>');
        out.push('<polygon points="' + polyPts + '" fill="none" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4,3"/>');
        out.push(isH
          ? '<line x1="34" y1="' + cy + '" x2="186" y2="' + cy + '" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="5,3"/>'
          : '<line x1="' + cx + '" y1="10" x2="' + cx + '" y2="116" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="5,3"/>');
      } else {
        out.push('<polygon points="' + polyPts + '" ' + sty + '/>');
      }
    } else if (sh === 'circle') out.push('<circle cx="110" cy="62" r="42" ' + sty + '/>');
    else if (sh === 'semicircle') out.push('<path d="M 66 80 A 44 44 0 0 1 154 80 Z" ' + sty + '/>');
    else if (sh === 'two_equal_circles') {
      out.push('<circle cx="84" cy="62" r="26" ' + sty + '/><circle cx="136" cy="62" r="26" ' + sty + '/>');
    } else if (sh === 'two_unequal_circles') {
      out.push('<circle cx="84" cy="62" r="32" ' + sty + '/><circle cx="136" cy="62" r="20" ' + sty + '/>');
    } else if (sh === 'concentric_circles') {
      out.push('<circle cx="110" cy="62" r="42" ' + sty + '/><circle cx="110" cy="62" r="22" fill="#ffffff" stroke="#143a57" stroke-width="2"/><circle cx="110" cy="62" r="2.6" fill="#143a57"/>');
    } else if (sh === 'three_circles_line') {
      out.push('<circle cx="70" cy="62" r="20" ' + sty + '/><circle cx="110" cy="62" r="20" ' + sty + '/><circle cx="150" cy="62" r="20" ' + sty + '/>');
    } else if (sh === 'three_circles_tri') {
      out.push('<circle cx="110" cy="41" r="21" ' + sty + '/><circle cx="89" cy="77.4" r="21" ' + sty + '/><circle cx="131" cy="77.4" r="21" ' + sty + '/>');
    } else if (sh === 'circle_in_square') {
      out.push('<rect x="72" y="24" width="76" height="76" ' + sty + '/><circle cx="110" cy="62" r="25" fill="#ffffff" stroke="#143a57" stroke-width="2"/><circle cx="110" cy="62" r="2.4" fill="#143a57"/>');
    } else if (sh === 'circle_in_rect') {
      out.push('<rect x="56" y="32" width="108" height="60" ' + sty + '/><circle cx="110" cy="62" r="20" fill="#ffffff" stroke="#143a57" stroke-width="2"/><circle cx="110" cy="62" r="2.4" fill="#143a57"/>');
    } else if (sh === 'clock_6') {
      out.push('<circle cx="110" cy="62" r="42" fill="#f8fafc" stroke="#143a57" stroke-width="2"/>');
      out.push('<circle cx="110" cy="26" r="2" fill="#64748b"/><circle cx="146" cy="62" r="2" fill="#64748b"/><circle cx="110" cy="98" r="2" fill="#64748b"/><circle cx="74" cy="62" r="2" fill="#64748b"/>');
      out.push('<line x1="110" y1="62" x2="110" y2="30" stroke="#0284c7" stroke-width="2.6"/><line x1="110" y1="62" x2="110" y2="84" stroke="#b45309" stroke-width="4"/><circle cx="110" cy="62" r="3.4" fill="#143a57"/>');
    } else {
      var glyphs = {
        letter_A: 'M 80,100 L 110,24 L 140,100 M 91,73 L 129,73',
        letter_H: 'M 82,24 L 82,100 M 138,24 L 138,100 M 82,62 L 138,62',
        letter_M: 'M 74,100 L 74,26 L 110,72 L 146,26 L 146,100',
        letter_N: 'M 82,100 L 82,26 L 138,98 L 138,24',
        letter_S: 'M 136,36 C 136,22 84,22 84,42 C 84,60 136,62 136,82 C 136,102 82,102 82,88',
        letter_Z: 'M 80,26 L 140,26 L 80,98 L 140,98',
        char_ri: 'M 82,24 L 138,24 L 138,100 L 82,100 Z M 82,62 L 138,62',
        char_tian: 'M 74,26 L 146,26 L 146,98 L 74,98 Z M 110,26 L 110,98 M 74,62 L 146,62',
        char_pin: 'M 95,22 L 125,22 L 125,50 L 95,50 Z M 70,64 L 100,64 L 100,94 L 70,94 Z M 120,64 L 150,64 L 150,94 L 120,94 Z',
        char_gong: 'M 76,28 L 144,28 M 110,28 L 110,96 M 76,96 L 144,96',
        char_zhong: 'M 78,42 L 142,42 L 142,82 L 78,82 Z M 110,20 L 110,104'
      };
      if (glyphs[sh]) {
        out.push('<path d="' + glyphs[sh] + '" fill="none" stroke="#143a57" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>');
      } else {
        out.push('<rect x="74" y="26" width="72" height="72" ' + sty + '/>');
      }
    }
    if (vp.showAxes && !vp.hideAnswer && !vp.half) {
      out.push('<line x1="110" y1="10" x2="110" y2="116" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4,3"/>');
    }
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Symmetry figure">' + out.join('') + '</svg>';
  }

  function renderDirectionGrid(vp, lang) {
    var W = 230, H = 138;
    var out = [];
    var OCT = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'];
    var DEG8 = { '北': -90, '東北': -45, '東': 0, '東南': 45, '南': 90, '西南': 135, '西': 180, '西北': -135 };
    function dLab(d) {
      if (lang === 'en') return ({ '北': 'N', '東北': 'NE', '東': 'E', '東南': 'SE', '南': 'S', '西南': 'SW', '西': 'W', '西北': 'NW' })[d] || d;
      if (lang === 'sc') return ({ '東北': '东北', '東': '东', '東南': '东南' })[d] || d;
      return d;
    }
    function normN(v) {
      if (v === 'bottom' || v === 'south' || v === 'S' || v === 180 || v === '180') return 180;
      if (v === 'east' || v === 'E' || v === 90 || v === '90') return 90;
      if (v === 'west' || v === 'W' || v === 270 || v === '270') return 270;
      return 0;
    }
    function rotPt(pt, n, ang) {
      if (!ang) return [pt[0], pt[1]];
      var cx = (n - 1) / 2, cy = (n - 1) / 2, de = pt[0] - cx, ds = pt[1] - cy;
      if (ang === 90) return [cx - ds, cy + de];
      if (ang === 180) return [cx - de, cy - ds];
      return [cx + ds, cy - de];
    }
    function drawNorthArrow(nx, ny, ang) {
      var aRad = ((ang - 90) * Math.PI) / 180, ca = Math.cos(aRad), sa = Math.sin(aRad);
      var x1 = nx - 16 * ca, y1 = ny - 16 * sa, x2 = nx + 18 * ca, y2 = ny + 18 * sa;
      var px = -sa, py = ca;
      out.push('<circle cx="' + nx + '" cy="' + ny + '" r="24" fill="#f8fbff" stroke="#cbd5e1" stroke-width="1"/>');
      out.push('<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#143a57" stroke-width="2"/>');
      out.push('<polygon points="' + (nx + 22 * ca).toFixed(1) + ',' + (ny + 22 * sa).toFixed(1) + ' ' + (nx + 13 * ca + 5 * px).toFixed(1) + ',' + (ny + 13 * sa + 5 * py).toFixed(1) + ' ' + (nx + 13 * ca - 5 * px).toFixed(1) + ',' + (ny + 13 * sa - 5 * py).toFixed(1) + '" fill="#b45309"/>');
      out.push('<text x="' + (nx + 31 * ca).toFixed(1) + '" y="' + (ny + 31 * sa + 3.5).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#b45309">' + esc(dLab('北')) + '</text>');
    }
    if (vp.mode === 'rose') {
      var rcx = 115, rcy = 69, rr = 46, di;
      out.push('<circle cx="' + rcx + '" cy="' + rcy + '" r="' + rr + '" fill="#f8fbff" stroke="#143a57" stroke-width="1.5"/>');
      for (di = 0; di < 8; di++) {
        var rd = (DEG8[OCT[di]] * Math.PI) / 180, isCard = di % 2 === 0;
        out.push('<line x1="' + rcx + '" y1="' + rcy + '" x2="' + (rcx + rr * Math.cos(rd)).toFixed(1) + '" y2="' + (rcy + rr * Math.sin(rd)).toFixed(1) + '" stroke="' + (isCard ? '#64748b' : '#cbd5e1') + '" stroke-width="' + (isCard ? '1.3' : '1') + '"' + (isCard ? '' : ' stroke-dasharray="3,2"') + '/>');
        if (di === 0 || (!vp.hideLabel && isCard)) {
          out.push('<text x="' + (rcx + (rr + 12) * Math.cos(rd)).toFixed(1) + '" y="' + (rcy + (rr + 12) * Math.sin(rd) + 3.5).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="' + (di === 0 ? '#b45309' : '#143a57') + '">' + esc(dLab(OCT[di])) + '</text>');
        }
      }
      out.push('<polygon points="' + rcx + ',' + (rcy - 26) + ' ' + (rcx - 5) + ',' + (rcy - 14) + ' ' + (rcx + 5) + ',' + (rcy - 14) + '" fill="#b45309"/>');
      out.push('<circle cx="' + rcx + '" cy="' + rcy + '" r="3.5" fill="#143a57"/>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Compass rose">' + out.join('') + '</svg>';
    }
    if (vp.mode === 'facing') {
      var cx = 115, cy = 70, r = 44;
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f8fbff" stroke="#143a57" stroke-width="1.4"/>');
      out.push('<line x1="' + cx + '" y1="' + (cy - r) + '" x2="' + cx + '" y2="' + (cy + r) + '" stroke="#cbd5e1" stroke-width="1"/>');
      out.push('<line x1="' + (cx - r) + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#cbd5e1" stroke-width="1"/>');
      out.push('<text x="' + cx + '" y="' + (cy - r - 6) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">' + esc(dLab('北')) + '</text>');
      var fDir = vp.facing || '北', fDeg = DEG8[fDir] != null ? DEG8[fDir] : -90;
      var rad = (fDeg * Math.PI) / 180;
      var ax = cx + 32 * Math.cos(rad), ay = cy + 32 * Math.sin(rad);
      out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="#143a57" stroke-width="3" stroke-linecap="round"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#143a57"/>');
      var fi = OCT.indexOf(fDir); if (fi < 0) fi = 0;
      var lRad = (DEG8[OCT[(fi + 6) % 8]] * Math.PI) / 180, rRad = (DEG8[OCT[(fi + 2) % 8]] * Math.PI) / 180;
      var lTxt = lang === 'en' ? 'L' : '左', rTxt = lang === 'en' ? 'R' : '右';
      out.push('<text x="' + (cx + 56 * Math.cos(lRad)).toFixed(1) + '" y="' + (cy + 56 * Math.sin(lRad) + 4).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="' + (vp.highlightSide === 'left' ? '#b45309' : '#64748b') + '">' + lTxt + '</text>');
      out.push('<text x="' + (cx + 56 * Math.cos(rRad)).toFixed(1) + '" y="' + (cy + 56 * Math.sin(rRad) + 4).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="' + (vp.highlightSide === 'right' ? '#b45309' : '#64748b') + '">' + rTxt + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Facing compass">' + out.join('') + '</svg>';
    }
    if (vp.mode === 'turn') {
      var c1 = 58, c2 = 172, ty0 = 70, tr = 34;
      var tf = vp.turnFrom || vp.facing || '北', tDeg = DEG8[tf] != null ? DEG8[tf] : -90, tRad = (tDeg * Math.PI) / 180;
      out.push('<text x="' + c1 + '" y="22" text-anchor="middle" font-size="9.5" font-weight="800" fill="#52667a">' + (lang === 'en' ? 'Before' : (lang === 'sc' ? '转前' : '轉前')) + '</text>');
      out.push('<text x="' + c2 + '" y="22" text-anchor="middle" font-size="9.5" font-weight="800" fill="#52667a">' + (lang === 'en' ? 'After' : (lang === 'sc' ? '转后' : '轉後')) + '</text>');
      out.push('<circle cx="' + c1 + '" cy="' + ty0 + '" r="' + tr + '" fill="#eef6fc" stroke="#143a57" stroke-width="1.5"/>');
      out.push('<text x="' + c1 + '" y="' + (ty0 - tr + 10) + '" text-anchor="middle" font-size="8.5" font-weight="900" fill="#b45309">' + esc(dLab('北')) + '</text>');
      out.push('<line x1="' + c1 + '" y1="' + ty0 + '" x2="' + (c1 + 22 * Math.cos(tRad)).toFixed(1) + '" y2="' + (ty0 + 22 * Math.sin(tRad)).toFixed(1) + '" stroke="#143a57" stroke-width="3" stroke-linecap="round"/>');
      out.push('<circle cx="' + c1 + '" cy="' + ty0 + '" r="3.5" fill="#143a57"/>');
      out.push('<circle cx="' + c2 + '" cy="' + ty0 + '" r="' + tr + '" fill="#fff8e1" stroke="#b45309" stroke-width="1.5" stroke-dasharray="4,2"/>');
      out.push('<text x="' + c2 + '" y="' + (ty0 + 7) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#b45309">?</text>');
      var arcPath = vp.turnDir === 'left' ? 'M96,70 Q115,98 134,70' : 'M96,70 Q115,42 134,70';
      out.push('<path d="' + arcPath + '" fill="none" stroke="#b45309" stroke-width="2.2"/>');
      out.push('<polygon points="131,66 138,70 131,74" fill="#b45309"/>');
      var tLbl = vp.turnLabel ? (lang === 'en' ? (vp.turnLabel_en || vp.turnLabel) : (lang === 'sc' ? (vp.turnLabel_sc || vp.turnLabel) : vp.turnLabel))
        : (vp.turnDir === 'left' ? (lang === 'en' ? 'Left' : (lang === 'sc' ? '左转' : '左轉')) : (lang === 'en' ? 'Right' : (lang === 'sc' ? '右转' : '右轉')));
      out.push('<text x="115" y="124" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">' + esc(tLbl) + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Turn diagram">' + out.join('') + '</svg>';
    }
    var n = Number(vp.grid) || 5, ang = normN(vp.northAt);
    var cell = Math.min(22, Math.floor(110 / n)), gx0 = 16, gy0 = 14, gSize = n * cell, k;
    for (k = 0; k <= n; k++) {
      out.push('<line x1="' + (gx0 + k * cell) + '" y1="' + gy0 + '" x2="' + (gx0 + k * cell) + '" y2="' + (gy0 + gSize) + '" stroke="#94a3b8" stroke-width="0.9"/>');
      out.push('<line x1="' + gx0 + '" y1="' + (gy0 + k * cell) + '" x2="' + (gx0 + gSize) + '" y2="' + (gy0 + k * cell) + '" stroke="#94a3b8" stroke-width="0.9"/>');
    }
    if (vp.mode === 'path' && Array.isArray(vp.path) && vp.path.length >= 2) {
      var pts = vp.path.map(function (pt) { return rotPt(pt, n, ang); });
      for (k = 1; k < pts.length; k++) {
        var p1x = gx0 + (pts[k - 1][0] + 0.5) * cell, p1y = gy0 + (pts[k - 1][1] + 0.5) * cell;
        var p2x = gx0 + (pts[k][0] + 0.5) * cell, p2y = gy0 + (pts[k][1] + 0.5) * cell;
        out.push('<line x1="' + p1x + '" y1="' + p1y + '" x2="' + p2x + '" y2="' + p2y + '" stroke="#b45309" stroke-width="2.2"/>');
      }
      var sPt = pts[0], ePt = pts[pts.length - 1];
      out.push('<circle cx="' + (gx0 + (sPt[0] + 0.5) * cell) + '" cy="' + (gy0 + (sPt[1] + 0.5) * cell) + '" r="6.5" fill="#143a57"/>');
      out.push('<text x="' + (gx0 + (sPt[0] + 0.5) * cell) + '" y="' + (gy0 + (sPt[1] + 0.5) * cell + 3) + '" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">' + (lang === 'en' ? 'S' : '起') + '</text>');
      out.push('<circle cx="' + (gx0 + (ePt[0] + 0.5) * cell) + '" cy="' + (gy0 + (ePt[1] + 0.5) * cell) + '" r="6.5" fill="#ff9800" stroke="#143a57" stroke-width="1"/>');
      out.push('<text x="' + (gx0 + (ePt[0] + 0.5) * cell) + '" y="' + (gy0 + (ePt[1] + 0.5) * cell + 3) + '" text-anchor="middle" font-size="8" font-weight="900" fill="#143a57">' + (lang === 'en' ? 'E' : (lang === 'sc' ? '终' : '終')) + '</text>');
    } else {
      var f = rotPt(vp.from || [2, 2], n, ang), t = rotPt(vp.to || [2, 1], n, ang);
      var fx = gx0 + (f[0] + 0.5) * cell, fy = gy0 + (f[1] + 0.5) * cell;
      var tx = gx0 + (t[0] + 0.5) * cell, ty = gy0 + (t[1] + 0.5) * cell;
      if (vp.showArrow) out.push('<line x1="' + fx + '" y1="' + fy + '" x2="' + tx + '" y2="' + ty + '" stroke="#2f7fbf" stroke-width="2" stroke-dasharray="3,2"/>');
      var fTag = vp.fromLabel ? String(vp.fromLabel).slice(0, 2) : 'A';
      var tTag = vp.toLabel ? String(vp.toLabel).slice(0, 2) : 'B';
      if (lang === 'en') { fTag = fTag === '學校' ? 'Sc' : (fTag === '公園' ? 'Pk' : 'A'); tTag = tTag === '公園' ? 'Pk' : (tTag === '學校' ? 'Sc' : 'B'); }
      out.push('<circle cx="' + fx + '" cy="' + fy + '" r="7" fill="#143a57"/>');
      out.push('<text x="' + fx + '" y="' + (fy + 3) + '" text-anchor="middle" font-size="7.2" font-weight="900" fill="#fff">' + esc(fTag) + '</text>');
      out.push('<circle cx="' + tx + '" cy="' + ty + '" r="7" fill="#ff9800" stroke="#143a57" stroke-width="1"/>');
      out.push('<text x="' + tx + '" y="' + (ty + 3) + '" text-anchor="middle" font-size="7.2" font-weight="900" fill="#143a57">' + esc(tTag) + '</text>');
    }
    drawNorthArrow(gx0 + gSize + 52, gy0 + gSize / 2, ang);
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Direction grid">' + out.join('') + '</svg>';
  }

  function renderShapeGrid(vp, lang, pfx) {
    var W = 250, H = 122;
    var out = [patternDefs(pfx)];
    var unit = loc(vp.unit || '厘米', lang);
    if (vp.mode === 'area_shape') {
      var sh = vp.shape || 'tri', v = vp.variant || '', unk = vp.unknown || '';
      var uRaw = vp.unit === 'm' ? '米' : '厘米';
      var uStr = loc(uRaw, lang);
      var sqStr = vp.unit === 'm' ? 'm²' : 'cm²';
      var b = vp.base || vp.bottomBase || 8, h = vp.height || 5, tb = vp.topBase || 4;
      var areaLbl = unk ? (loc('面積', lang) + ' ' + vp.area + ' ' + sqStr) : '';
      if (sh === 'rect_area') {
        var rl = vp.length || b, rw = vp.width || h, isSq = !!vp.isSquare || rl === rw;
        var rbw = isSq ? 66 : Math.max(92, Math.min(144, Math.round(124 * rl / Math.max(rl, rw))));
        var rbh = isSq ? 66 : Math.max(48, Math.min(72, Math.round(124 * rw / Math.max(rl, rw))));
        var rx = Math.round((W - rbw) / 2), ry = Math.round((H - rbh) / 2) + 2;
        out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rbw + '" height="' + rbh + '" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        var topUnk = unk === 'side' || unk === 'length';
        var sideUnk = unk === 'width';
        var topTxt = topUnk ? '?' : (rl + ' ' + esc(uStr));
        var sideTxt = sideUnk ? '?' : (rw + ' ' + esc(uStr));
        out.push('<text x="' + (rx + rbw / 2) + '" y="' + (ry - 7) + '" text-anchor="middle" font-size="10" font-weight="800" fill="' + (topUnk ? '#b45309' : '#143a57') + '">' + topTxt + '</text>');
        if (isSq) {
          out.push('<line x1="' + (rx + rbw / 2 - 4) + '" y1="' + (ry + rbh - 3) + '" x2="' + (rx + rbw / 2 + 4) + '" y2="' + (ry + rbh + 3) + '" stroke="#143a57" stroke-width="1.4"/>');
          out.push('<line x1="' + (rx + rbw - 3) + '" y1="' + (ry + rbh / 2 - 4) + '" x2="' + (rx + rbw + 3) + '" y2="' + (ry + rbh / 2 + 4) + '" stroke="#143a57" stroke-width="1.4"/>');
        } else {
          out.push('<text x="' + (rx + rbw + 7) + '" y="' + (ry + rbh / 2 + 3.5) + '" font-size="10" font-weight="800" fill="' + (sideUnk ? '#b45309' : '#143a57') + '">' + sideTxt + '</text>');
        }
        if (areaLbl) {
          if (isSq) {
            out.push('<text x="' + (rx + rbw / 2) + '" y="' + (ry + rbh / 2 - 4) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0d47a1">' + esc(loc('面積', lang)) + '</text>');
            out.push('<text x="' + (rx + rbw / 2) + '" y="' + (ry + rbh / 2 + 9) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#0d47a1">' + vp.area + ' ' + sqStr + '</text>');
          } else {
            out.push('<text x="' + (rx + rbw / 2) + '" y="' + (ry + rbh / 2 + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0d47a1">' + esc(areaLbl) + '</text>');
          }
        }
      } else if (sh === 'rect_cut_rect') {
        var ocw = vp.length || vp.w || 12, och = vp.width || vp.h || 8;
        var ctw = vp.cutW || 4, cth = vp.cutH || 3;
        var cwPx = Math.max(36, Math.min(76, Math.round(148 * ctw / ocw)));
        var chPx = Math.max(24, Math.min(46, Math.round(76 * cth / och)));
        var cx = vp.hollow ? Math.round(50 + (148 - cwPx) / 2) : (198 - cwPx);
        var cy = vp.hollow ? Math.round(22 + (76 - chPx) / 2) : 22;
        out.push('<rect x="50" y="22" width="148" height="76" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<rect x="' + cx + '" y="' + cy + '" width="' + cwPx + '" height="' + chPx + '" fill="#fff8e1" stroke="#b45309" stroke-width="1.5" stroke-dasharray="4,3"/>');
        out.push('<text x="124" y="15" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + ocw + ' ' + esc(uStr) + '</text>');
        out.push('<text x="44" y="64" text-anchor="end" font-size="9.5" font-weight="800" fill="#143a57">' + och + ' ' + esc(uStr) + '</text>');
        out.push('<text x="' + (cx + cwPx / 2) + '" y="' + (cy + chPx / 2 + 3.5) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#b45309">' + ctw + '×' + cth + ' ' + esc(uStr) + '</text>');
      } else if (sh === 'max_sq_cut') {
        var ml = vp.length || 12, mw = vp.width || 7;
        out.push('<rect x="52" y="24" width="68" height="68" fill="#e0f2fe" stroke="#143a57" stroke-width="2"/>');
        out.push('<rect x="120" y="24" width="78" height="68" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="120" y1="24" x2="120" y2="92" stroke="#b45309" stroke-width="1.5" stroke-dasharray="4,3"/>');
        out.push('<text x="125" y="108" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + ml + ' ' + esc(uStr) + '</text>');
        out.push('<text x="46" y="62" text-anchor="end" font-size="9.5" font-weight="800" fill="#143a57">' + mw + ' ' + esc(uStr) + '</text>');
        out.push('<text x="86" y="61" text-anchor="middle" font-size="8.5" font-weight="800" fill="#b45309">' + (lang === 'en' ? 'Max sq' : '最大正方形') + '</text>');
      } else if (sh === 'l_shape') {
        out.push('<rect x="44" y="20" width="144" height="40" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<rect x="44" y="60" width="88" height="38" fill="#e0f2fe" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="44" y1="60" x2="132" y2="60" stroke="#b45309" stroke-width="1.3" stroke-dasharray="4,3"/>');
        out.push('<text x="116" y="14" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.w1 || 10) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="194" y="44" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.h1 || 4) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="88" y="112" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.w2 || 6) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="138" y="83" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.h2 || 3) + ' ' + esc(uStr) + '</text>');
      } else if (sh === 'rect_plus_tri') {
        out.push('<rect x="64" y="56" width="122" height="44" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<polygon points="64,56 186,56 125,16" fill="#e0f2fe" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="125" y1="16" x2="125" y2="56" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
        out.push('<rect x="125" y="49" width="7" height="7" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="125" y="114" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.w || b) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="192" y="82" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.h1 || 5) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="132" y="42" font-size="9.5" font-weight="800" fill="#b45309">' + (vp.h2 || h) + ' ' + esc(uStr) + '</text>');
      } else if (sh === 'rect_cut_tri') {
        out.push('<rect x="50" y="22" width="144" height="76" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<polygon points="134,98 194,98 194,50" fill="#fff8e1" stroke="#b45309" stroke-width="1.5" stroke-dasharray="4,3"/>');
        out.push('<rect x="187" y="91" width="7" height="7" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="122" y="15" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.w || 10) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="44" y="64" text-anchor="end" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.h || 6) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="164" y="112" text-anchor="middle" font-size="9" font-weight="800" fill="#b45309">' + (vp.triBase || b) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="200" y="78" font-size="9" font-weight="800" fill="#b45309">' + (vp.triH || h) + ' ' + esc(uStr) + '</text>');
      } else if (sh === 'rect_cut_para') {
        out.push('<rect x="46" y="20" width="152" height="80" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<polygon points="88,84 148,84 162,40 102,40" fill="#fff8e1" stroke="#b45309" stroke-width="1.5" stroke-dasharray="4,3"/>');
        out.push('<line x1="102" y1="40" x2="102" y2="84" stroke="#b45309" stroke-width="1.3" stroke-dasharray="3,2"/>');
        out.push('<rect x="102" y="77" width="7" height="7" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="122" y="14" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.w || 9) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="40" y="64" text-anchor="end" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.h || 6) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="118" y="96" text-anchor="middle" font-size="9" font-weight="800" fill="#b45309">' + (vp.pBase || b) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="108" y="66" font-size="9" font-weight="800" fill="#b45309">' + (vp.pH || h) + ' ' + esc(uStr) + '</text>');
      } else if (sh === 'rect_path') {
        out.push('<rect x="46" y="22" width="150" height="78" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<rect x="46" y="50" width="150" height="20" fill="#fff8e1" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
        out.push('<text x="121" y="15" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.w || 14) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="40" y="64" text-anchor="end" font-size="9.5" font-weight="800" fill="#143a57">' + (vp.h || 9) + ' ' + esc(uStr) + '</text>');
        out.push('<text x="202" y="64" font-size="9" font-weight="800" fill="#b45309">' + (vp.pathW || 2) + ' ' + esc(uStr) + '</text>');
      } else if (sh === 'trap_plus_tri') {
        out.push('<polygon points="44,30 98,30 128,96 28,96" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="44" y1="30" x2="44" y2="96" stroke="#b45309" stroke-width="1.3" stroke-dasharray="4,3"/>');
        out.push('<rect x="44" y="89" width="7" height="7" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<polygon points="128,96 218,96 174,34" fill="#e0f2fe" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="174" y1="34" x2="174" y2="96" stroke="#b45309" stroke-width="1.3" stroke-dasharray="4,3"/>');
        out.push('<rect x="174" y="89" width="7" height="7" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="71" y="23" text-anchor="middle" font-size="9" font-weight="800" fill="#143a57">' + tb + '</text>');
        out.push('<text x="78" y="111" text-anchor="middle" font-size="9" font-weight="800" fill="#143a57">' + (vp.bottomBase || b) + '</text>');
        out.push('<text x="50" y="68" font-size="9" font-weight="800" fill="#b45309">' + (vp.h1 || h) + '</text>');
        out.push('<text x="173" y="111" text-anchor="middle" font-size="9" font-weight="800" fill="#143a57">' + (vp.triBase || 6) + '</text>');
        out.push('<text x="180" y="70" font-size="9" font-weight="800" fill="#b45309">' + (vp.triH || 4) + '</text>');
      } else if (sh === 'tri') {
        var bL = unk === 'base' ? '?' : (b + ' ' + esc(uStr));
        var hL = unk === 'height' ? '?' : (h + ' ' + esc(uStr));
        if (v === 'obtuse') {
          out.push('<polygon points="36,96 138,96 184,26" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
          out.push('<line x1="138" y1="96" x2="184" y2="96" stroke="#143a57" stroke-width="1.4" stroke-dasharray="4,3"/>');
          out.push('<line x1="184" y1="26" x2="184" y2="96" stroke="#b45309" stroke-width="1.5" stroke-dasharray="4,3"/>');
          out.push('<rect x="176" y="88" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
          out.push('<text x="87" y="112" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + bL + '</text>');
          out.push('<text x="190" y="64" font-size="10" font-weight="800" fill="#b45309">' + hL + '</text>');
          if (vp.slant) out.push('<text x="150" y="54" text-anchor="end" font-size="9" font-weight="700" fill="#64748b">' + vp.slant + ' ' + esc(uStr) + '</text>');
        } else if (v === 'right') {
          out.push('<polygon points="64,96 186,96 64,26" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
          out.push('<rect x="64" y="88" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
          out.push('<text x="125" y="112" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + bL + '</text>');
          out.push('<text x="58" y="64" text-anchor="end" font-size="10" font-weight="800" fill="#b45309">' + hL + '</text>');
          if (vp.slant) out.push('<text x="134" y="54" font-size="9.5" font-weight="700" fill="#64748b">' + vp.slant + ' ' + esc(uStr) + '</text>');
        } else {
          out.push('<polygon points="56,96 196,96 140,26" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
          out.push('<line x1="140" y1="26" x2="140" y2="96" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
          out.push('<rect x="132" y="88" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
          out.push('<text x="126" y="112" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + bL + '</text>');
          out.push('<text x="146" y="64" font-size="10" font-weight="800" fill="#b45309">' + hL + '</text>');
          if (vp.slant) out.push('<text x="176" y="54" font-size="9.5" font-weight="700" fill="#64748b">' + vp.slant + ' ' + esc(uStr) + '</text>');
        }
        if (areaLbl) out.push('<text x="126" y="16" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0d47a1">' + esc(areaLbl) + '</text>');
      } else if (sh === 'para') {
        var bP = unk === 'base' ? '?' : (b + ' ' + esc(uStr));
        var hP = unk === 'height' ? '?' : (h + ' ' + esc(uStr));
        out.push('<polygon points="72,26 192,26 168,94 48,94" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="72" y1="26" x2="72" y2="94" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
        out.push('<rect x="72" y="86" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="114" y="110" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + bP + '</text>');
        out.push('<text x="78" y="64" font-size="10" font-weight="800" fill="#b45309">' + hP + '</text>');
        if (vp.slant) out.push('<text x="186" y="64" font-size="9.5" font-weight="700" fill="#64748b">' + vp.slant + ' ' + esc(uStr) + '</text>');
        if (areaLbl) out.push('<text x="128" y="17" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0d47a1">' + esc(areaLbl) + '</text>');
      } else {
        var tT = unk === 'topBase' ? '?' : (tb + ' ' + esc(uStr));
        var bT = unk === 'bottomBase' ? '?' : (b + ' ' + esc(uStr));
        var hT = unk === 'height' ? '?' : (h + ' ' + esc(uStr));
        if (v === 'right_trap') {
          out.push('<polygon points="68,26 148,26 188,94 68,94" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
          out.push('<rect x="68" y="86" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
          out.push('<rect x="68" y="26" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
          out.push('<text x="108" y="19" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + tT + '</text>');
          out.push('<text x="128" y="110" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + bT + '</text>');
          out.push('<text x="62" y="64" text-anchor="end" font-size="10" font-weight="800" fill="#b45309">' + hT + '</text>');
          if (vp.slant) out.push('<text x="176" y="58" font-size="9.5" font-weight="700" fill="#64748b">' + vp.slant + ' ' + esc(uStr) + '</text>');
        } else {
          out.push('<polygon points="84,26 164,26 192,94 56,94" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
          out.push('<line x1="84" y1="26" x2="84" y2="94" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
          out.push('<rect x="84" y="86" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
          out.push('<text x="124" y="19" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + tT + '</text>');
          out.push('<text x="124" y="110" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + bT + '</text>');
          out.push('<text x="90" y="64" font-size="10" font-weight="800" fill="#b45309">' + hT + '</text>');
          if (vp.slant) out.push('<text x="184" y="58" font-size="9.5" font-weight="700" fill="#64748b">' + vp.slant + ' ' + esc(uStr) + '</text>');
        }
        if (areaLbl) out.push('<text x="136" y="76" text-anchor="middle" font-size="9" font-weight="800" fill="#0d47a1">' + esc(areaLbl) + '</text>');
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Area shape">' + out.join('') + '</svg>';
    }
    if (vp.rows && vp.cols) {
      var r = Math.min(8, Number(vp.rows)), c = Math.min(10, Number(vp.cols));
      var cell = Math.min(20, Math.floor(170 / c), Math.floor(86 / r));
      var x0 = (W - c * cell) / 2, y0 = (H - r * cell) / 2, rr, cc, idx = 0;
      var sc1 = parseInt(vp.splitCol, 10), sr1 = parseInt(vp.splitRow, 10);
      var hasSC = !isNaN(sc1) && sc1 > 0 && sc1 < c, hasSR = !isNaN(sr1) && sr1 > 0 && sr1 < r;
      var exC = Array.isArray(vp.splitCols) ? vp.splitCols.filter(function (v) { return v > 0 && v < c; }) : [];
      var exR = Array.isArray(vp.splitRows) ? vp.splitRows.filter(function (v) { return v > 0 && v < r; }) : [];
      var ccCut = vp.cutCorner && vp.cutCorner.rows > 0 && vp.cutCorner.cols > 0 ? { rows: Number(vp.cutCorner.rows), cols: Number(vp.cutCorner.cols) } : null;
      var hCnt = Math.max(0, parseInt(vp.halfCells, 10) || 0);
      var wCnt = hCnt > 0 ? (vp.wholeCells != null ? parseInt(vp.wholeCells, 10) : (vp.filled || 0)) : 0;
      for (rr = 0; rr < r; rr++) {
        for (cc = 0; cc < c; cc++) {
          var isCut = !!(ccCut && rr >= r - ccCut.rows && cc >= c - ccCut.cols);
          var cx = x0 + cc * cell, cy = y0 + rr * cell;
          if (isCut) continue;
          idx++;
          if (hCnt > 0) {
            if (idx <= wCnt) {
              out.push('<rect x="' + cx + '" y="' + cy + '" width="' + cell + '" height="' + cell + '" fill="url(#' + pfx + 'p1)" stroke="#143a57" stroke-width="1"/>');
            } else if (idx <= wCnt + hCnt) {
              out.push('<rect x="' + cx + '" y="' + cy + '" width="' + cell + '" height="' + cell + '" fill="#ffffff" stroke="#143a57" stroke-width="1"/>');
              out.push('<polygon points="' + cx + ',' + cy + ' ' + (cx + cell) + ',' + cy + ' ' + cx + ',' + (cy + cell) + '" fill="url(#' + pfx + 'p0)" stroke="#143a57" stroke-width="1"/>');
            } else {
              out.push('<rect x="' + cx + '" y="' + cy + '" width="' + cell + '" height="' + cell + '" fill="#ffffff" stroke="#143a57" stroke-width="1"/>');
            }
            continue;
          }
          var fill = '#ffffff';
          if (vp.mode === 'frac_mul') {
            var inR = rr < (vp.rowShade || 0), inC = cc < (vp.colShade || 0);
            fill = (inR && inC) ? ('url(#' + pfx + 'p0)') : (inR || inC) ? ('url(#' + pfx + 'p1)') : '#ffffff';
          } else if (vp.filled && idx <= vp.filled) {
            if (hasSC && hasSR) fill = (((rr < sr1 ? 0 : 1) + (cc < sc1 ? 0 : 1)) % 2 === 0) ? ('url(#' + pfx + 'p1)') : '#e0f2fe';
            else if (hasSC) fill = cc < sc1 ? ('url(#' + pfx + 'p1)') : '#e0f2fe';
            else if (hasSR) fill = rr < sr1 ? ('url(#' + pfx + 'p1)') : '#e0f2fe';
            else fill = 'url(#' + pfx + 'p1)';
          }
          out.push('<rect x="' + cx + '" y="' + cy + '" width="' + cell + '" height="' + cell + '" fill="' + fill + '" stroke="#143a57" stroke-width="1"/>');
        }
      }
      if (ccCut) {
        out.push('<rect x="' + (x0 + (c - ccCut.cols) * cell) + '" y="' + (y0 + (r - ccCut.rows) * cell) + '" width="' + (ccCut.cols * cell) + '" height="' + (ccCut.rows * cell) + '" fill="#fff8e1" stroke="#b45309" stroke-width="1.4" stroke-dasharray="3,2"/>');
      }
      var allSC = (hasSC ? [sc1] : []).concat(exC), allSR = (hasSR ? [sr1] : []).concat(exR);
      for (var si = 0; si < allSC.length; si++) {
        var sx = x0 + allSC[si] * cell;
        out.push('<line x1="' + sx + '" y1="' + (y0 - 3) + '" x2="' + sx + '" y2="' + (y0 + r * cell + 3) + '" stroke="#b45309" stroke-width="2.4" stroke-dasharray="4,2"/>');
      }
      for (var sj = 0; sj < allSR.length; sj++) {
        var sy = y0 + allSR[sj] * cell;
        out.push('<line x1="' + (x0 - 3) + '" y1="' + sy + '" x2="' + (x0 + c * cell + 3) + '" y2="' + sy + '" stroke="#b45309" stroke-width="2.4" stroke-dasharray="4,2"/>');
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grid">' + out.join('') + '</svg>';
    }
    var L = Number(vp.length || 10), B = Number(vp.width || L);
    var comp = String(vp.comp || ''), unk = String(vp.unknown || '');
    if (comp === 'two_sq') {
      var sA = Number(vp.sideA || L), sB = Number(vp.sideB || sA);
      var sc2 = 132 / (sA + sB), wA = Math.max(40, Math.round(sA * sc2)), wB = Math.max(30, Math.round(sB * sc2));
      var baseY = 98, xA = Math.round((W - (wA + wB)) / 2), yA = baseY - wA, yB = baseY - wB;
      out.push('<path d="M' + xA + ',' + baseY + ' V' + yA + ' H' + (xA + wA) + ' V' + yB + ' H' + (xA + wA + wB) + ' V' + baseY + ' Z" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      out.push('<line x1="' + (xA + wA) + '" y1="' + Math.max(yA, yB) + '" x2="' + (xA + wA) + '" y2="' + baseY + '" stroke="#b45309" stroke-width="1.5" stroke-dasharray="4,3"/>');
      out.push('<text x="' + (xA + wA / 2) + '" y="' + (yA - 6) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + sA + ' ' + esc(unit) + '</text>');
      out.push('<text x="' + (xA + wA + wB / 2) + '" y="' + (yB - 6) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + sB + ' ' + esc(unit) + '</text>');
      out.push('<text x="' + (xA - 6) + '" y="' + (yA + wA / 2 + 4) + '" text-anchor="end" font-size="10" font-weight="800" fill="#143a57">' + sA + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Joined squares">' + out.join('') + '</svg>';
    }
    if (comp === 'l_cut') {
      var lw = 132, lh = Math.max(54, Math.min(72, Math.round((B / L) * 132))), lx = (W - lw) / 2, ly = (H - lh) / 2 - 4;
      var cx = Math.round(lw * 0.36), cy = Math.round(lh * 0.42);
      out.push('<path d="M' + lx + ',' + ly + ' H' + (lx + lw - cx) + ' V' + (ly + cy) + ' H' + (lx + lw) + ' V' + (ly + lh) + ' H' + lx + ' Z" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      out.push('<path d="M' + (lx + lw - cx) + ',' + ly + ' H' + (lx + lw) + ' V' + (ly + cy) + '" fill="none" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
      out.push('<text x="' + (W / 2) + '" y="' + (ly + lh + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + L + ' ' + esc(unit) + '</text>');
      out.push('<text x="' + (lx - 7) + '" y="' + (ly + lh / 2 + 4) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#143a57">' + B + ' ' + esc(unit) + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="L-cut shape">' + out.join('') + '</svg>';
    }
    if (comp === 'notch') {
      var nw0 = 136, nh0 = Math.max(54, Math.min(72, Math.round((B / L) * 136))), nx0 = (W - nw0) / 2, ny0 = (H - nh0) / 2 - 4;
      var gw = 38, gh = 22, gx = nx0 + (nw0 - gw) / 2;
      out.push('<path d="M' + nx0 + ',' + ny0 + ' H' + gx + ' V' + (ny0 + gh) + ' H' + (gx + gw) + ' V' + ny0 + ' H' + (nx0 + nw0) + ' V' + (ny0 + nh0) + ' H' + nx0 + ' Z" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      out.push('<text x="' + (W / 2) + '" y="' + (ny0 + nh0 + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + L + ' ' + esc(unit) + '</text>');
      out.push('<text x="' + (nx0 - 7) + '" y="' + (ny0 + nh0 / 2 + 4) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#143a57">' + B + ' ' + esc(unit) + '</text>');
      out.push('<text x="' + (W / 2) + '" y="' + (ny0 + gh + 13) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">' + loc('深 ', lang) + (vp.depth || 2) + ' ' + esc(unit) + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Notched rectangle">' + out.join('') + '</svg>';
    }
    if (comp === 'wall_3side') {
      var ww = L === B ? 74 : 132, wh = L === B ? 74 : Math.max(46, Math.min(68, Math.round((B / L) * 132)));
      var wx = (W - ww) / 2, wy = (H - wh) / 2;
      out.push('<line x1="' + (wx - 14) + '" y1="' + wy + '" x2="' + (wx + ww + 14) + '" y2="' + wy + '" stroke="#475569" stroke-width="3.5"/>');
      out.push('<path d="M' + wx + ',' + wy + ' V' + (wy + wh) + ' H' + (wx + ww) + ' V' + wy + '" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      out.push('<text x="' + (W / 2) + '" y="' + (wy - 7) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">' + loc('牆', lang) + '</text>');
      out.push('<text x="' + (W / 2) + '" y="' + (wy + wh + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + L + ' ' + esc(unit) + '</text>');
      out.push('<text x="' + (wx - 7) + '" y="' + (wy + wh / 2 + 4) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#143a57">' + B + ' ' + esc(unit) + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Wall 3-sided fence">' + out.join('') + '</svg>';
    }
    if (comp === 'poly' && Array.isArray(vp.sides)) {
      var ss = vp.sides;
      if (ss.length === 3) {
        out.push('<polygon points="58,96 192,96 125,22" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<text x="125" y="112" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + ss[0] + ' ' + esc(unit) + '</text>');
        out.push('<text x="80" y="56" text-anchor="end" font-size="10" font-weight="800" fill="#143a57">' + ss[1] + ' ' + esc(unit) + '</text>');
        out.push('<text x="170" y="56" font-size="10" font-weight="800" fill="#143a57">' + ss[2] + ' ' + esc(unit) + '</text>');
      } else {
        out.push('<polygon points="74,26 176,26 202,94 48,94" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<text x="125" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + ss[0] + ' ' + esc(unit) + '</text>');
        out.push('<text x="125" y="110" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + ss[1] + ' ' + esc(unit) + '</text>');
        out.push('<text x="52" y="64" text-anchor="end" font-size="10" font-weight="800" fill="#143a57">' + ss[2] + ' ' + esc(unit) + '</text>');
        out.push('<text x="198" y="64" font-size="10" font-weight="800" fill="#143a57">' + (ss[3] || ss[2]) + ' ' + esc(unit) + '</text>');
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Polygon perimeter">' + out.join('') + '</svg>';
    }
    var isSq = L === B;
    var rw = isSq ? 74 : 136, rh = isSq ? 74 : Math.max(46, Math.min(72, Math.round((B / L) * 136)));
    var rx = (W - rw) / 2, ry = (H - rh) / 2 - 4;
    out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
    if (isSq) {
      out.push('<line x1="' + (W / 2) + '" y1="' + (ry - 4) + '" x2="' + (W / 2) + '" y2="' + (ry + 4) + '" stroke="#143a57" stroke-width="1.5"/>');
      out.push('<line x1="' + (W / 2) + '" y1="' + (ry + rh - 4) + '" x2="' + (W / 2) + '" y2="' + (ry + rh + 4) + '" stroke="#143a57" stroke-width="1.5"/>');
      out.push('<line x1="' + (rx - 4) + '" y1="' + (ry + rh / 2) + '" x2="' + (rx + 4) + '" y2="' + (ry + rh / 2) + '" stroke="#143a57" stroke-width="1.5"/>');
      out.push('<line x1="' + (rx + rw - 4) + '" y1="' + (ry + rh / 2) + '" x2="' + (rx + rw + 4) + '" y2="' + (ry + rh / 2) + '" stroke="#143a57" stroke-width="1.5"/>');
    }
    var lblL = (unk === 'side' || unk === 'length') ? '?' : (L + ' ' + esc(unit));
    var lblB = (unk === 'side' || unk === 'width') ? '?' : (B + ' ' + esc(unit));
    out.push('<text x="' + (W / 2) + '" y="' + (ry + rh + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="' + (lblL === '?' ? '#b45309' : '#143a57') + '">' + lblL + '</text>');
    if (!isSq || unk === 'width') {
      out.push('<text x="' + (rx + rw + 8) + '" y="' + (ry + rh / 2 + 4) + '" font-size="10.5" font-weight="800" fill="' + (lblB === '?' ? '#b45309' : '#143a57') + '">' + lblB + '</text>');
    }
    if (unk && vp.perimeter != null) {
      out.push('<text x="' + (W / 2) + '" y="' + (ry + rh / 2 + 4) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0d47a1">' + loc('周界 ', lang) + vp.perimeter + ' ' + esc(unit) + '</text>');
    }
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Perimeter shape">' + out.join('') + '</svg>';
  }

  function renderCircleDiagram(vp, lang) {
    var W = 220, H = 132, cx = 110, cy = 66, r = 44;
    var out = [];
    var isM = vp.unit === 'm';
    var u = isM ? (lang === 'en' ? 'm' : '米') : loc('厘米', lang);
    var cm = (lang === 'en') ? (isM ? 'm' : 'cm') : u;
    var hideL = !!vp.hideLabel, hideN = !!vp.hideNames;
    var sh = String(vp.shape || 'full');
    var areaFill = (vp.mode === 'area') ? '#d1fae5' : '#eef6fc';
    var shadeFill = '#a7f3d0';
    if (sh === 'semicircle') {
      cy = 88;
      out.push('<path d="M ' + (cx - r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy + ' Z" fill="' + areaFill + '" stroke="none"/>');
      out.push('<path d="M ' + (cx - r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy + '" fill="none" stroke="#0284c7" stroke-width="2.4"/>');
      out.push('<line x1="' + (cx - r) + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#b45309" stroke-width="2.2" stroke-dasharray="5,2"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="2.8" fill="#143a57"/>');
      if (!hideL && vp.diameterCm && !vp.showRadius) out.push('<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">d = ' + vp.diameterCm + ' ' + esc(u) + '</text>');
      else if (!hideL && vp.radiusCm) out.push('<text x="' + (cx + r / 2) + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">r = ' + vp.radiusCm + ' ' + esc(u) + '</text>');
      else if (!hideL && vp.diameterCm) out.push('<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">d = ' + vp.diameterCm + ' ' + esc(u) + '</text>');
      else out.push('<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">d</text>');
    } else if (sh === 'quarter') {
      cx = 82; cy = 96; r = 52;
      out.push('<path d="M ' + cx + ' ' + cy + ' L ' + (cx + r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 0 ' + cx + ' ' + (cy - r) + ' Z" fill="' + areaFill + '" stroke="none"/>');
      out.push('<path d="M ' + cx + ' ' + (cy - r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy + '" fill="none" stroke="#0284c7" stroke-width="2.4"/>');
      out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#b45309" stroke-width="2.1" stroke-dasharray="5,2"/>');
      out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - r) + '" stroke="#b45309" stroke-width="2.1" stroke-dasharray="5,2"/>');
      out.push('<rect x="' + cx + '" y="' + (cy - 9) + '" width="9" height="9" fill="none" stroke="#143a57" stroke-width="1.2"/>');
      var qL = (!hideL && vp.radiusCm) ? ('r = ' + vp.radiusCm + ' ' + esc(u)) : 'r';
      out.push('<text x="' + (cx + r / 2) + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + qL + '</text>');
      out.push('<text x="' + (cx - 8) + '" y="' + (cy - r / 2 + 4) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#143a57">' + qL + '</text>');
    } else if (sh === 'three_quarter') {
      var tcx = 108, tcy = 68, tr = 44;
      out.push('<path d="M ' + tcx + ' ' + tcy + ' L ' + (tcx + tr) + ' ' + tcy + ' A ' + tr + ' ' + tr + ' 0 1 1 ' + tcx + ' ' + (tcy - tr) + ' Z" fill="' + areaFill + '" stroke="none"/>');
      out.push('<path d="M ' + (tcx + tr) + ' ' + tcy + ' A ' + tr + ' ' + tr + ' 0 1 1 ' + tcx + ' ' + (tcy - tr) + '" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round"/>');
      out.push('<line x1="' + tcx + '" y1="' + tcy + '" x2="' + (tcx + tr) + '" y2="' + tcy + '" stroke="#b45309" stroke-width="2.1" stroke-dasharray="5,2"/>');
      out.push('<line x1="' + tcx + '" y1="' + tcy + '" x2="' + tcx + '" y2="' + (tcy - tr) + '" stroke="#b45309" stroke-width="2.1" stroke-dasharray="5,2"/>');
      out.push('<rect x="' + tcx + '" y="' + (tcy - 9) + '" width="9" height="9" fill="none" stroke="#143a57" stroke-width="1.2"/>');
      var tqL = (!hideL && vp.radiusCm) ? ('r = ' + vp.radiusCm + ' ' + esc(u)) : 'r';
      out.push('<text x="' + (tcx + tr / 2 - 5) + '" y="' + (tcy + 13) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">' + tqL + '</text>');
      out.push('<text x="' + (tcx + 7) + '" y="' + (tcy - tr / 2 - 2) + '" text-anchor="start" font-size="10" font-weight="800" fill="#b45309">' + tqL + '</text>');
      out.push('<text x="' + (tcx - tr - 8) + '" y="' + (tcy + 4) + '" text-anchor="end" font-size="10" font-weight="800" fill="#0284c7">' + (lang === 'en' ? '¾ arc' : '¾弧') + '</text>');
    } else if (sh === 'track') {
      var lx = 64, rx = 156, ty = 34, by = 98, tr2 = 32;
      out.push('<path d="M ' + lx + ' ' + ty + ' L ' + rx + ' ' + ty + ' A ' + tr2 + ' ' + tr2 + ' 0 0 1 ' + rx + ' ' + by + ' L ' + lx + ' ' + by + ' A ' + tr2 + ' ' + tr2 + ' 0 0 1 ' + lx + ' ' + ty + ' Z" fill="' + areaFill + '" stroke="none"/>');
      out.push('<path d="M ' + lx + ' ' + by + ' A ' + tr2 + ' ' + tr2 + ' 0 0 1 ' + lx + ' ' + ty + ' M ' + rx + ' ' + ty + ' A ' + tr2 + ' ' + tr2 + ' 0 0 1 ' + rx + ' ' + by + '" fill="none" stroke="#0284c7" stroke-width="2.4"/>');
      out.push('<line x1="' + lx + '" y1="' + ty + '" x2="' + rx + '" y2="' + ty + '" stroke="#b45309" stroke-width="2.2"/>');
      out.push('<line x1="' + lx + '" y1="' + by + '" x2="' + rx + '" y2="' + by + '" stroke="#b45309" stroke-width="2.2"/>');
      out.push('<line x1="' + lx + '" y1="' + ty + '" x2="' + lx + '" y2="' + by + '" stroke="#64748b" stroke-width="1.3" stroke-dasharray="4,3"/>');
      out.push('<line x1="' + rx + '" y1="' + ty + '" x2="' + rx + '" y2="' + by + '" stroke="#64748b" stroke-width="1.3" stroke-dasharray="4,3"/>');
      var tdL = (!hideL && vp.diameterCm) ? ('d = ' + vp.diameterCm + ' ' + esc(u)) : 'd';
      var tsL = (!hideL && vp.straightCm) ? (vp.straightCm + ' ' + esc(u)) : (lang === 'en' ? 'straight' : (lang === 'sc' ? '直边' : '直邊'));
      out.push('<text x="110" y="' + (ty - 8) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b45309">' + tsL + '</text>');
      out.push('<text x="110" y="' + (by + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b45309">' + tsL + '</text>');
      out.push('<text x="' + (lx + 5) + '" y="' + ((ty + by) / 2 + 4) + '" text-anchor="start" font-size="10" font-weight="800" fill="#475569">' + tdL + '</text>');
    } else if (sh === 'arch') {
      var al = 74, ar = 146, am = 58, ab = 112, aR = 36;
      out.push('<path d="M ' + al + ' ' + am + ' A ' + aR + ' ' + aR + ' 0 0 1 ' + ar + ' ' + am + ' L ' + ar + ' ' + ab + ' L ' + al + ' ' + ab + ' Z" fill="' + areaFill + '" stroke="none"/>');
      out.push('<path d="M ' + al + ' ' + am + ' A ' + aR + ' ' + aR + ' 0 0 1 ' + ar + ' ' + am + '" fill="none" stroke="#0284c7" stroke-width="2.4"/>');
      out.push('<path d="M ' + al + ' ' + am + ' L ' + al + ' ' + ab + ' L ' + ar + ' ' + ab + ' L ' + ar + ' ' + am + '" fill="none" stroke="#b45309" stroke-width="2.2"/>');
      out.push('<line x1="' + al + '" y1="' + am + '" x2="' + ar + '" y2="' + am + '" stroke="#64748b" stroke-width="1.3" stroke-dasharray="4,3"/>');
      var awV = vp.sideCm || vp.diameterCm, ahV = vp.heightCm || vp.sideCm;
      if (!hideL && awV) out.push('<text x="110" y="' + (ab + 15) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b45309">' + awV + ' ' + esc(u) + '</text>');
      if (!hideL && ahV) out.push('<text x="' + (ar + 7) + '" y="' + ((am + ab) / 2 + 4) + '" text-anchor="start" font-size="10" font-weight="800" fill="#b45309">' + ahV + ' ' + esc(u) + '</text>');
      out.push('<text x="110" y="16" text-anchor="middle" font-size="10" font-weight="800" fill="#0284c7">' + (lang === 'en' ? 'Half arc' : '半弧') + '</text>');
    } else if (sh === 'nested_semi') {
      var ncx = 110, ncy = 92, nR = 54, nr = 27;
      out.push('<path d="M ' + (ncx - nR) + ' ' + ncy + ' A ' + nR + ' ' + nR + ' 0 0 1 ' + (ncx + nR) + ' ' + ncy + ' A ' + nr + ' ' + nr + ' 0 0 0 ' + ncx + ' ' + ncy + ' A ' + nr + ' ' + nr + ' 0 0 0 ' + (ncx - nR) + ' ' + ncy + ' Z" fill="' + areaFill + '" stroke="none"/>');
      out.push('<path d="M ' + (ncx - nR) + ' ' + ncy + ' A ' + nR + ' ' + nR + ' 0 0 1 ' + (ncx + nR) + ' ' + ncy + '" fill="none" stroke="#0284c7" stroke-width="2.4"/>');
      out.push('<path d="M ' + (ncx - nR) + ' ' + ncy + ' A ' + nr + ' ' + nr + ' 0 0 1 ' + ncx + ' ' + ncy + ' A ' + nr + ' ' + nr + ' 0 0 1 ' + (ncx + nR) + ' ' + ncy + '" fill="none" stroke="#0d9488" stroke-width="2.2"/>');
      out.push('<line x1="' + (ncx - nR) + '" y1="' + ncy + '" x2="' + (ncx + nR) + '" y2="' + ncy + '" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="4,3"/>');
      var nBig = (!hideL && vp.diameterCm) ? ('d = ' + vp.diameterCm + ' ' + esc(u)) : (lang === 'en' ? 'Big ½' : (lang === 'sc' ? '大半圆' : '大半圓'));
      var nSm = vp.innerDiamCm != null ? vp.innerDiamCm : (vp.diameterCm ? Number(vp.diameterCm) / 2 : '');
      out.push('<text x="' + ncx + '" y="28" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0284c7">' + nBig + '</text>');
      if (!hideL && nSm) {
        out.push('<text x="' + (ncx - nr) + '" y="' + (ncy + 16) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#0d9488">' + nSm + ' ' + esc(u) + '</text>');
        out.push('<text x="' + (ncx + nr) + '" y="' + (ncy + 16) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#0d9488">' + nSm + ' ' + esc(u) + '</text>');
      }
    } else if (sh === 'sq_minus_circle' || sh === 'sq_minus_4q') {
      var sVal = vp.sideCm != null ? vp.sideCm : vp.side;
      var sL = (!hideL && sVal != null) ? (String(sVal) + (/[a-zA-Z\u4e00-\u9fff]/.test(String(sVal)) ? '' : (' ' + cm))) : (lang === 'en' ? 'side a' : (lang === 'sc' ? '边长 a' : '邊長 a'));
      var sqX0 = 64, sqY0 = 14, sqS = 92, sqCx = 110, sqCy = 60, sqR = 46;
      out.push('<rect x="' + sqX0 + '" y="' + sqY0 + '" width="' + sqS + '" height="' + sqS + '" fill="' + shadeFill + '" stroke="#064e3b" stroke-width="2"/>');
      if (sh === 'sq_minus_4q') {
        out.push('<path d="M 64,14 L 110,14 A 46,46 0 0,1 64,60 Z M 156,14 L 156,60 A 46,46 0 0,1 110,14 Z M 156,106 L 110,106 A 46,46 0 0,1 156,60 Z M 64,106 L 64,60 A 46,46 0 0,1 110,106 Z" fill="#ffffff" stroke="#047857" stroke-width="1.8"/>');
        out.push('<text x="' + sqCx + '" y="' + (sqCy + 4) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#064e3b">' + (lang === 'en' ? 'Shaded' : (lang === 'sc' ? '阴影' : '陰影')) + '</text>');
        out.push('<text x="' + sqCx + '" y="' + (sqY0 + sqS + 17) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#064e3b">' + esc(sL) + (lang === 'en' ? ' (4×¼=1)' : (lang === 'sc' ? '（四角=1圆）' : '（四角=1圓）')) + '</text>');
      } else {
        out.push('<circle cx="' + sqCx + '" cy="' + sqCy + '" r="' + sqR + '" fill="#ffffff" stroke="#047857" stroke-width="1.9"/>');
        out.push('<line x1="' + sqX0 + '" y1="' + sqCy + '" x2="' + (sqX0 + sqS) + '" y2="' + sqCy + '" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4,2"/>');
        out.push('<circle cx="' + sqCx + '" cy="' + sqCy + '" r="2.6" fill="#064e3b"/>');
        out.push('<text x="' + sqCx + '" y="' + (sqCy - 7) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">' + (lang === 'en' ? 'd = side' : (lang === 'sc' ? '直径 = 边长' : '直徑 = 邊長')) + '</text>');
        out.push('<text x="' + sqCx + '" y="' + (sqY0 + sqS + 17) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#064e3b">' + esc(sL) + '</text>');
      }
    } else if (sh === 'rect_minus_semi') {
      var rx1 = 44, ry1 = 22, rw1 = 132, rh1 = 76;
      out.push('<rect x="' + rx1 + '" y="' + ry1 + '" width="' + rw1 + '" height="' + rh1 + '" fill="' + shadeFill + '" stroke="#064e3b" stroke-width="2"/>');
      out.push('<path d="M 72,' + ry1 + ' A 38,38 0 0,0 148,' + ry1 + ' Z" fill="#ffffff" stroke="#047857" stroke-width="1.9"/>');
      out.push('<line x1="72" y1="' + ry1 + '" x2="148" y2="' + ry1 + '" stroke="#b45309" stroke-width="1.7" stroke-dasharray="4,2"/>');
      out.push('<text x="110" y="14" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">' + (lang === 'en' ? 'Cut ½ circle' : (lang === 'sc' ? '挖去半圆' : '挖去半圓')) + '</text>');
      out.push('<text x="110" y="' + (ry1 + rh1 - 12) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#064e3b">' + (lang === 'en' ? 'Rect − ½ circle' : (lang === 'sc' ? '阴影 = 长方形 − 半圆' : '陰影 = 長方形 − 半圓')) + '</text>');
      var rsL = (!hideL && vp.sideCm) ? String(vp.sideCm) : (lang === 'en' ? 'Base' : (lang === 'sc' ? '长方形底边' : '長方形底邊'));
      out.push('<text x="110" y="' + (ry1 + rh1 + 17) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#064e3b">' + esc(rsL) + '</text>');
    } else if (sh === 'circle_in_square') {
      var sqX = 66, sqY = 14, sqW = 88, ccx = sqX + sqW / 2, ccy = sqY + sqW / 2, cr = sqW / 2;
      out.push('<rect x="' + sqX + '" y="' + sqY + '" width="' + sqW + '" height="' + sqW + '" fill="#f8fafc" stroke="#143a57" stroke-width="2"/>');
      out.push('<circle cx="' + ccx + '" cy="' + ccy + '" r="' + cr + '" fill="#eef6fc" stroke="#0284c7" stroke-width="1.9"/>');
      out.push('<circle cx="' + ccx + '" cy="' + ccy + '" r="2.8" fill="#143a57"/>');
      out.push('<text x="' + ccx + '" y="' + (ccy + 14) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">O</text>');
      if (vp.showRadius) {
        out.push('<line x1="' + ccx + '" y1="' + ccy + '" x2="' + (ccx + cr) + '" y2="' + ccy + '" stroke="#b45309" stroke-width="2"/>');
        out.push('<text x="' + (ccx + cr / 2) + '" y="' + (ccy - 6) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">' + (vp.radiusCm ? (vp.radiusCm + ' cm') : 'r') + '</text>');
      }
      if (vp.showDiameter) {
        out.push('<line x1="' + sqX + '" y1="' + ccy + '" x2="' + (sqX + sqW) + '" y2="' + ccy + '" stroke="#b45309" stroke-width="1.9" stroke-dasharray="4,2"/>');
        if (vp.unknown === 'd') out.push('<text x="' + ccx + '" y="' + (ccy - 7) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b91c1c">d = ?</text>');
      }
      if (vp.sideCm) out.push('<text x="' + ccx + '" y="' + (sqY + sqW + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + vp.sideCm + ' ' + esc(cm) + '</text>');
      else if (vp.unknown === 'side') out.push('<text x="' + ccx + '" y="' + (sqY + sqW + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b91c1c">? ' + esc(cm) + '</text>');
    } else if (sh === 'circles_in_rect') {
      var cnt = (vp.count === 3) ? 3 : 2;
      var cr2 = (cnt === 3) ? 24 : 32;
      var rw = cnt * cr2 * 2, rh = cr2 * 2;
      var rx0 = vp.rectW ? 18 : Math.round((W - rw) / 2), ry0 = 24, cys = ry0 + cr2, ci0;
      out.push('<rect x="' + rx0 + '" y="' + ry0 + '" width="' + rw + '" height="' + rh + '" fill="' + (vp.mode === 'area' ? shadeFill : '#f8fafc') + '" stroke="#143a57" stroke-width="2"/>');
      for (ci0 = 0; ci0 < cnt; ci0++) {
        var ccx2 = rx0 + cr2 + ci0 * cr2 * 2;
        out.push('<circle cx="' + ccx2 + '" cy="' + cys + '" r="' + cr2 + '" fill="' + (vp.mode === 'area' ? '#ffffff' : '#eef6fc') + '" stroke="#0284c7" stroke-width="1.8"/>');
        out.push('<circle cx="' + ccx2 + '" cy="' + cys + '" r="2.4" fill="#143a57"/>');
      }
      if (vp.showRadius) {
        out.push('<line x1="' + (rx0 + cr2) + '" y1="' + cys + '" x2="' + (rx0 + cr2 * 2) + '" y2="' + cys + '" stroke="#b45309" stroke-width="2"/>');
        out.push('<text x="' + (rx0 + cr2) + '" y="' + (ry0 - 6) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">' + (vp.radiusCm ? ('r = ' + vp.radiusCm + ' cm') : 'r') + '</text>');
      }
      if (vp.rectL) out.push('<text x="' + (rx0 + rw / 2) + '" y="' + (ry0 + rh + 17) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + vp.rectL + ' ' + esc(cm) + '</text>');
      if (vp.rectW) out.push('<text x="' + (rx0 + rw + 6) + '" y="' + (cys + 4) + '" font-size="10" font-weight="800" fill="#143a57">' + vp.rectW + ' ' + esc(cm) + '</text>');
    } else if (sh === 'touching_circles') {
      var r1 = Number(vp.r1) || 4, r2 = Number(vp.r2) || 6, sumR = r1 + r2;
      var p1 = Math.max(22, Math.min(44, Math.round(70 * r1 / sumR)));
      var p2 = Math.max(22, Math.min(44, Math.round(70 * r2 / sumR)));
      var x1 = 110 - p1, x2 = 110 + p2, cy2 = 70;
      out.push('<circle cx="' + x1 + '" cy="' + cy2 + '" r="' + p1 + '" fill="#eef6fc" stroke="#0284c7" stroke-width="1.9"/>');
      out.push('<circle cx="' + x2 + '" cy="' + cy2 + '" r="' + p2 + '" fill="#fef3c7" stroke="#b45309" stroke-width="1.9"/>');
      out.push('<line x1="' + x1 + '" y1="' + cy2 + '" x2="' + x2 + '" y2="' + cy2 + '" stroke="#143a57" stroke-width="1.8" stroke-dasharray="4,2"/>');
      out.push('<circle cx="' + x1 + '" cy="' + cy2 + '" r="2.8" fill="#143a57"/>');
      out.push('<circle cx="' + x2 + '" cy="' + cy2 + '" r="2.8" fill="#143a57"/>');
      out.push('<text x="' + x1 + '" y="' + (cy2 - 7) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">A</text>');
      out.push('<text x="' + x2 + '" y="' + (cy2 - 7) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">B</text>');
      if (vp.distCm) out.push('<text x="110" y="16" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">AB = ' + vp.distCm + ' cm</text>');
      out.push('<text x="' + (x1 + p1 / 2) + '" y="' + (cy2 + 14) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0284c7">' + r1 + ' cm</text>');
      out.push('<text x="' + (x2 - p2 / 2) + '" y="' + (cy2 + 14) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">' + (vp.unknown === 'r2' ? '? cm' : (r2 + ' cm')) + '</text>');
    } else if (sh === 'tri_in_circle') {
      var cy3 = 66, R3 = 46, ox = 98, ax = ox + 40, ay = cy3 - 23, bx = ox + 40, by = cy3 + 23;
      out.push('<circle cx="' + ox + '" cy="' + cy3 + '" r="' + R3 + '" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      out.push('<path d="M ' + ox + ',' + cy3 + ' L ' + ax + ',' + ay + ' L ' + bx + ',' + by + ' Z" fill="rgba(234,88,12,0.16)" stroke="#b45309" stroke-width="2"/>');
      out.push('<line x1="' + ox + '" y1="' + cy3 + '" x2="' + ax + '" y2="' + ay + '" stroke="#0284c7" stroke-width="2.2"/>');
      out.push('<line x1="' + ox + '" y1="' + cy3 + '" x2="' + bx + '" y2="' + by + '" stroke="#0284c7" stroke-width="2.2"/>');
      out.push('<circle cx="' + ox + '" cy="' + cy3 + '" r="3" fill="#143a57"/>');
      out.push('<circle cx="' + ax + '" cy="' + ay + '" r="2.8" fill="#b45309"/>');
      out.push('<circle cx="' + bx + '" cy="' + by + '" r="2.8" fill="#b45309"/>');
      out.push('<text x="' + (ox - 8) + '" y="' + (cy3 + 4) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#143a57">O</text>');
      out.push('<text x="' + (ax + 6) + '" y="' + (ay - 2) + '" font-size="10.5" font-weight="800" fill="#b45309">A</text>');
      out.push('<text x="' + (bx + 6) + '" y="' + (by + 9) + '" font-size="10.5" font-weight="800" fill="#b45309">B</text>');
      if (vp.radiusCm) out.push('<text x="' + (ox + 15) + '" y="' + (cy3 - 17) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0284c7">' + vp.radiusCm + ' cm</text>');
      if (vp.chordCm) out.push('<text x="' + (ax + 7) + '" y="' + (cy3 + 4) + '" font-size="9.5" font-weight="800" fill="#b45309">' + vp.chordCm + ' cm</text>');
    } else if (sh === 'fold_center') {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      out.push('<line x1="' + (cx - r) + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#0284c7" stroke-width="1.9" stroke-dasharray="5,3"/>');
      out.push('<line x1="' + cx + '" y1="' + (cy - r) + '" x2="' + cx + '" y2="' + (cy + r) + '" stroke="#b45309" stroke-width="1.9" stroke-dasharray="5,3"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#b91c1c"/>');
      out.push('<text x="' + (cx + 9) + '" y="' + (cy - 6) + '" font-size="11" font-weight="800" fill="#b91c1c">' + (hideN ? '?' : 'O') + '</text>');
    } else {
      var hasInner = !!(vp.innerRadiusCm || vp.innerRadius);
      var outN = Number(vp.outerRadius || vp.radiusCm || 0), inN = Number(vp.innerRadiusCm || vp.innerRadius || 0);
      var rIn = (hasInner && outN > 0 && inN > 0 && inN < outN) ? Math.max(12, Math.min(r - 9, Math.round(r * inN / outN))) : 22;
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (hasInner && vp.mode === 'area' ? shadeFill : areaFill) + '" stroke="#143a57" stroke-width="2"/>');
      if (hasInner) {
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + rIn + '" fill="#ffffff" stroke="#b45309" stroke-width="1.7" stroke-dasharray="4,2"/>');
        out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.round(r * 0.7)) + '" y2="' + (cy - Math.round(r * 0.7)) + '" stroke="#047857" stroke-width="2"/>');
        var outLbl = vp.pathWidth != null ? (lang === 'en' ? ('w=' + vp.pathWidth) : (lang === 'sc' ? ('宽 ' + vp.pathWidth) : ('闊 ' + vp.pathWidth))) : (hideL ? 'R' : ('R=' + outN));
        out.push('<text x="' + (cx + Math.round(r * 0.76)) + '" y="' + (cy - Math.round(r * 0.68)) + '" font-size="10" font-weight="800" fill="#047857">' + esc(outLbl) + '</text>');
        out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx - rIn) + '" y2="' + cy + '" stroke="#b45309" stroke-width="2"/>');
        out.push('<text x="' + (cx - rIn / 2) + '" y="' + (cy + 13) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">' + (hideL ? 'r' : ('r=' + inN)) + '</text>');
      } else {
        if (vp.showDiameter) {
          out.push('<line x1="' + (cx - r) + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#b45309" stroke-width="2.2"/>');
          if (!hideN) out.push('<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">' + ((!hideL && vp.diameterCm) ? ('d=' + vp.diameterCm) : 'd') + '</text>');
        }
        if (vp.showRadius) {
          if (vp.showDiameter) {
            out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 34) + '" y2="' + (cy - 28) + '" stroke="#0284c7" stroke-width="2.2"/>');
            if (!hideN) out.push('<text x="' + (cx + 18) + '" y="' + (cy - 18) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#0284c7">' + ((!hideL && vp.radiusCm) ? ('r=' + vp.radiusCm) : 'r') + '</text>');
          } else {
            out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#0284c7" stroke-width="2.2"/>');
            if (!hideN) out.push('<text x="' + (cx + r / 2) + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#0284c7">' + ((!hideL && vp.radiusCm) ? ('r=' + vp.radiusCm) : 'r') + '</text>');
          }
        }
      }
      if (vp.showChord) {
        out.push('<line x1="' + (cx - 26) + '" y1="' + (cy - 34) + '" x2="' + (cx + 32) + '" y2="' + (cy - 27) + '" stroke="#7c3aed" stroke-width="2.3"/>');
        if (!hideL && !hideN) out.push('<text x="' + (cx + 3) + '" y="' + (cy - 37) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#7c3aed">' + (lang === 'en' ? 'chord' : '弦') + '</text>');
      }
      if (vp.pointIn) {
        var px = vp.pointIn === 'on' ? (cx + 31) : (vp.pointIn === 'in' ? (cx + 16) : (cx + 62));
        var py = vp.pointIn === 'on' ? (cy - 31) : (vp.pointIn === 'in' ? (cy - 12) : (cy - 8));
        out.push('<circle cx="' + px + '" cy="' + py + '" r="4" fill="#b91c1c" stroke="#ffffff" stroke-width="1.2"/>');
        out.push('<text x="' + (px + 7) + '" y="' + (py - 4) + '" font-size="10.5" font-weight="800" fill="#b91c1c">' + esc(vp.ptLabel || 'P') + '</text>');
      }
      if (vp.showCenter !== false) {
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (vp.highlight === 'center' ? '4.5' : '3') + '" fill="' + (vp.highlight === 'center' ? '#b91c1c' : '#143a57') + '"/>');
        out.push('<text x="' + (cx - 10) + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">O</text>');
      }
    }
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Circle diagram">' + out.join('') + '</svg>';
  }

  function renderNumberLine(vp) {
    var mn = Number(vp.min), mx = Number(vp.max), st = Number(vp.step);
    if (isNaN(mn) || isNaN(mx) || mx <= mn) return '';
    if (!st || st <= 0) st = (mx - mn) / 2;
    var W = 350, H = 68, x0 = 28, x1 = 322, y = 38;
    var out = ['<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="#143a57" stroke-width="2"/>'];
    var n = Math.min(12, Math.round((mx - mn) / st)), i;
    for (i = 0; i <= n; i++) {
      var v = mn + i * st;
      var x = x0 + ((v - mn) / (mx - mn)) * (x1 - x0);
      out.push('<line x1="' + x.toFixed(1) + '" y1="' + (y - 6) + '" x2="' + x.toFixed(1) + '" y2="' + (y + 6) + '" stroke="#143a57" stroke-width="1.4"/>');
      var lbl = vp.plainInt ? Math.round(v).toLocaleString('en-US') : (Math.round(v * 1000) / 1000);
      out.push('<text x="' + x.toFixed(1) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e293b">' + lbl + '</text>');
    }
    if (typeof vp.highlight === 'number' && vp.highlight >= mn && vp.highlight <= mx && !vp.noMarker) {
      var hx = x0 + ((vp.highlight - mn) / (mx - mn)) * (x1 - x0);
      out.push('<circle cx="' + hx.toFixed(1) + '" cy="' + y + '" r="4.5" fill="#ff9800" stroke="#143a57" stroke-width="1.3"/>');
      if (!vp.hideValue) {
        var hLbl = vp.plainInt ? Math.round(vp.highlight).toLocaleString('en-US') : vp.highlight;
        out.push('<text x="' + hx.toFixed(1) + '" y="' + (y - 12) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#b45309">' + hLbl + '</text>');
      }
    } else if (Array.isArray(vp.highlights) && vp.highlights.length && !vp.noMarker) {
      for (var hi = 0; hi < vp.highlights.length; hi++) {
        var hv = Number(vp.highlights[hi]);
        if (isNaN(hv) || hv < mn || hv > mx) continue;
        var hxx = x0 + ((hv - mn) / (mx - mn)) * (x1 - x0);
        out.push('<circle cx="' + hxx.toFixed(1) + '" cy="' + y + '" r="4.2" fill="' + (hi % 2 === 0 ? '#143a57' : '#ffffff') + '" stroke="#143a57" stroke-width="1.6"/>');
        if (!vp.hideValue) {
          out.push('<text x="' + hxx.toFixed(1) + '" y="' + (y - 12) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">' + hv + '</text>');
        }
      }
    }
    return '<svg class="ws-svg ws-svg-nl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Number line">' + out.join('') + '</svg>';
  }

  function renderFractionBar(vp, pfx) {
    var copiesRaw = (!vp.parts || !vp.parts.length) ? Math.max(1, Math.round(Number(vp.copies) || 1)) : 1;
    var hasEllipsis = copiesRaw > 6;
    var copiesShow = hasEllipsis ? 4 : copiesRaw;
    var parts = (vp.parts && vp.parts.length) ? vp.parts : [];
    if (!parts.length) {
      for (var ci = 0; ci < copiesShow; ci++) {
        parts.push({ numerator: vp.numerator || 1, denominator: vp.denominator || 4 });
      }
    }
    var p, k, out = [patternDefs(pfx)];
    if (parts.length === 1 && Number(parts[0].denominator) === 100 && (vp.decimalScale || vp.percentGrid)) {
      var n100 = Math.max(0, Math.min(100, Math.round(Number(parts[0].numerator) || 0)));
      var cell = 11, gx = 20, gy = 10, gw = cell * 10, Wg = 150, Hg = 134;
      for (var i = 0; i < 100; i++) {
        var r = Math.floor(i / 10), c = i % 10;
        out.push('<rect x="' + (gx + c * cell) + '" y="' + (gy + r * cell) + '" width="' + cell + '" height="' + cell + '" fill="' + (i < n100 ? ('url(#' + pfx + 'p0)') : '#ffffff') + '" stroke="#475569" stroke-width="0.65"/>');
      }
      out.push('<line x1="' + (gx + 5 * cell) + '" y1="' + gy + '" x2="' + (gx + 5 * cell) + '" y2="' + (gy + gw) + '" stroke="#143a57" stroke-width="1.3"/>');
      out.push('<line x1="' + gx + '" y1="' + (gy + 5 * cell) + '" x2="' + (gx + gw) + '" y2="' + (gy + 5 * cell) + '" stroke="#143a57" stroke-width="1.3"/>');
      out.push('<rect x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gw + '" fill="none" stroke="#143a57" stroke-width="1.6"/>');
      var gLbl = vp.percentGrid ? '10 × 10 = 100%' : '10 × 10 = 1';
      out.push('<text x="' + (gx + gw / 2) + '" y="' + (gy + gw + 12) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#475569">' + gLbl + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + Wg + ' ' + Hg + '" role="img" aria-label="' + (vp.percentGrid ? 'Percent hundred grid' : 'Decimal hundred grid') + '">' + out.join('') + '</svg>';
    }
    if (parts.length === 1 && Number(parts[0].denominator) === 100 && (vp.changeDir === 'up' || vp.changeDir === 'down')) {
      var pCh = Math.max(0, Math.min(150, Number(parts[0].numerator) || 0));
      var Wc = 310, Hc = 62, bx0 = 14, by0 = 20, bh0 = 22;
      if (vp.changeDir === 'up') {
        var maxP = Math.max(125, 100 + pCh);
        var baseW = Math.round((100 / maxP) * 268);
        var extW = Math.max(16, Math.round((pCh / maxP) * 268));
        out.push('<rect x="' + bx0 + '" y="' + by0 + '" width="' + baseW + '" height="' + bh0 + '" fill="#eef6fc" stroke="#143a57" stroke-width="1.3"/>');
        out.push('<text x="' + (bx0 + baseW / 2).toFixed(1) + '" y="' + (by0 + 14.5) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">100%</text>');
        out.push('<rect x="' + (bx0 + baseW) + '" y="' + by0 + '" width="' + extW + '" height="' + bh0 + '" fill="url(#' + pfx + 'p1)" stroke="#143a57" stroke-width="1.3"/>');
        out.push('<text x="' + (bx0 + baseW + extW / 2).toFixed(1) + '" y="' + (by0 - 5) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#143a57">+' + pCh + '%</text>');
        out.push('<line x1="' + bx0 + '" y1="' + (by0 + bh0) + '" x2="' + bx0 + '" y2="' + (by0 + bh0 + 4) + '" stroke="#475569" stroke-width="1"/>');
        out.push('<line x1="' + (bx0 + baseW) + '" y1="' + (by0 + bh0) + '" x2="' + (bx0 + baseW) + '" y2="' + (by0 + bh0 + 4) + '" stroke="#143a57" stroke-width="1.2"/>');
        out.push('<text x="' + bx0 + '" y="' + (by0 + bh0 + 15) + '" text-anchor="start" font-size="9" font-weight="700" fill="#475569">0%</text>');
        out.push('<text x="' + (bx0 + baseW) + '" y="' + (by0 + bh0 + 15) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#143a57">100%</text>');
      } else {
        var fullW = 248;
        var cutP = Math.min(100, pCh);
        var cutW = Math.max(12, Math.round((cutP / 100) * fullW));
        var keepW = Math.max(0, fullW - cutW);
        if (keepW > 0) {
          out.push('<rect x="' + bx0 + '" y="' + by0 + '" width="' + keepW + '" height="' + bh0 + '" fill="url(#' + pfx + 'p1)" stroke="#143a57" stroke-width="1.3"/>');
        }
        out.push('<rect x="' + (bx0 + keepW) + '" y="' + by0 + '" width="' + cutW + '" height="' + bh0 + '" fill="#ffffff" stroke="#143a57" stroke-width="1.3" stroke-dasharray="4,2.5"/>');
        out.push('<line x1="' + (bx0 + keepW + 3) + '" y1="' + (by0 + bh0 - 3) + '" x2="' + (bx0 + fullW - 3) + '" y2="' + (by0 + 3) + '" stroke="#64748b" stroke-width="0.9"/>');
        out.push('<text x="' + (bx0 + keepW + cutW / 2).toFixed(1) + '" y="' + (by0 - 5) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#143a57">−' + cutP + '%</text>');
        out.push('<text x="' + bx0 + '" y="' + (by0 + bh0 + 15) + '" text-anchor="start" font-size="9" font-weight="700" fill="#475569">0%</text>');
        out.push('<text x="' + (bx0 + fullW / 2) + '" y="' + (by0 + bh0 + 15) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">50%</text>');
        out.push('<text x="' + (bx0 + fullW) + '" y="' + (by0 + bh0 + 15) + '" text-anchor="end" font-size="9" font-weight="800" fill="#143a57">100%</text>');
      }
      return '<svg class="ws-svg ws-svg-nl" viewBox="0 0 ' + Wc + ' ' + Hc + '" role="img" aria-label="Percent change bar">' + out.join('') + '</svg>';
    }
    var hasScale = parts.length === 1 && (vp.decimalScale || vp.percentScale);
    var maxUnits = 1;
    for (p = 0; p < parts.length; p++) {
      var dChk = Math.max(1, Number(parts[p].denominator) || 4);
      var nChk = Math.max(0, Number(parts[p].numerator) || 0);
      if (nChk > dChk) maxUnits = Math.max(maxUnits, Math.min(3, Math.ceil(nChk / dChk)));
    }
    var isCopies = copiesRaw >= 2 && (!vp.parts || !vp.parts.length);
    var W = 310, barH = isCopies ? (copiesShow >= 4 ? 14 : 18) : 22;
    var gap = isCopies ? (copiesShow >= 4 ? 5 : 7) : 12;
    var ellH = hasEllipsis ? 14 : 0;
    var extraH = (hasScale || maxUnits > 1) ? 14 : 0;
    var H = parts.length * (barH + gap) + ellH + 10 + extraH;
    for (p = 0; p < parts.length; p++) {
      var rawDen = Math.max(1, Number(parts[p].denominator) || 4);
      var rawNum = Math.max(0, Math.min(rawDen * maxUnits, Number(parts[p].numerator) || 0));
      var y = 8 + p * (barH + gap) + (hasEllipsis && p === parts.length - 1 ? ellH : 0);
      if (hasEllipsis && p === parts.length - 1) {
        out.push('<text x="134" y="' + (y - 3) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#475569">⋮</text>');
      }
      var patId = isCopies ? 'p0' : ('p' + (p % 2));
      if (rawDen > 20) {
        var fillW = (rawNum / (rawDen * maxUnits)) * 240;
        out.push('<rect x="14" y="' + y + '" width="240" height="' + barH + '" fill="#ffffff" stroke="#143a57" stroke-width="1.2"/>');
        if (fillW > 0.5) {
          out.push('<rect x="14" y="' + y + '" width="' + fillW.toFixed(1) + '" height="' + barH + '" fill="url(#' + pfx + patId + ')" stroke="#143a57" stroke-width="1.1"/>');
        }
        for (k = 1; k < 10; k++) {
          var tx = (14 + k * 24).toFixed(1);
          out.push('<line x1="' + tx + '" y1="' + (y + barH - 5) + '" x2="' + tx + '" y2="' + (y + barH) + '" stroke="#64748b" stroke-width="0.9"/>');
        }
      } else {
        var totalCells = rawDen * maxUnits;
        var cw = 240 / totalCells;
        for (k = 0; k < totalCells; k++) {
          out.push('<rect x="' + (14 + k * cw).toFixed(1) + '" y="' + y + '" width="' + cw.toFixed(1) + '" height="' + barH + '" fill="' + (k < rawNum ? ('url(#' + pfx + patId + ')') : '#ffffff') + '" stroke="#143a57" stroke-width="1.05"/>');
        }
        if (maxUnits > 1) {
          for (var u = 1; u < maxUnits; u++) {
            var ux = (14 + (240 / maxUnits) * u).toFixed(1);
            out.push('<line x1="' + ux + '" y1="' + (y - 2) + '" x2="' + ux + '" y2="' + (y + barH + 2) + '" stroke="#0f172a" stroke-width="2.1"/>');
          }
        }
      }
      if (!vp.hideLabel && !isCopies) {
        out.push('<text x="264" y="' + (y + 15) + '" font-size="11" font-weight="800" fill="#143a57">' + rawNum + '/' + rawDen + '</text>');
      }
    }
    if (isCopies) {
      var topY = 8, botY = 8 + (parts.length - 1) * (barH + gap) + ellH + barH;
      var midY = (topY + botY) / 2;
      out.push('<path d="M258 ' + topY + ' L263 ' + topY + ' L263 ' + botY + ' L258 ' + botY + '" fill="none" stroke="#143a57" stroke-width="1.3"/>');
      out.push('<rect x="268" y="' + (midY - 11).toFixed(1) + '" width="38" height="22" rx="6" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.1"/>');
      out.push('<text x="287" y="' + (midY + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#0c4a6e">×' + copiesRaw + '</text>');
    }
    if (maxUnits > 1) {
      var uy = 8 + parts.length * (barH + gap) + 2;
      for (var u2 = 0; u2 <= maxUnits; u2++) {
        var ux2 = (14 + (240 / maxUnits) * u2).toFixed(1);
        out.push('<text x="' + ux2 + '" y="' + uy + '" text-anchor="middle" font-size="9" font-weight="800" fill="#334155">' + u2 + '</text>');
      }
    } else if (hasScale) {
      var sy = 8 + barH + 12;
      var s0 = vp.percentScale ? '0%' : '0', s5 = vp.percentScale ? '50%' : '0.5', s1 = vp.percentScale ? '100%' : '1';
      out.push('<text x="14" y="' + sy + '" text-anchor="start" font-size="9" font-weight="700" fill="#475569">' + s0 + '</text>');
      out.push('<text x="134" y="' + sy + '" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">' + s5 + '</text>');
      out.push('<text x="254" y="' + sy + '" text-anchor="end" font-size="9" font-weight="700" fill="#475569">' + s1 + '</text>');
    }
    return '<svg class="ws-svg ws-svg-nl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Fraction bar">' + out.join('') + '</svg>';
  }

  function renderWaterDisplacement(vp, lang, pfx) {
    var tL = function (zh, sc, en) { return lang === 'en' ? en : (lang === 'sc' ? (sc || zh) : zh); };
    var mode = vp.mode || (vp.l2 ? 'tank2' : (vp.overflow != null ? 'bucket' : ((vp.l && vp.w) || vp.baseArea ? 'tank' : 'cylinder')));
    if (mode === 'multi') mode = ((vp.l && vp.w) || vp.baseArea) ? 'tank' : 'cylinder';
    var hide = vp.hideLabel !== false;
    var out = [patternDefs(pfx)];

    function drawBalls(cx, by, cnt, kind) {
      if (kind === 'wood') {
        out.push('<rect x="' + (cx - 14) + '" y="' + (by - 12) + '" width="28" height="14" rx="3" fill="#fef3c7" stroke="#92400e" stroke-width="1.4"/>');
        return;
      }
      if (cnt > 1 || kind === 'marble') {
        var n = Math.min(6, Math.max(1, Number(cnt) || 1));
        var r = n > 4 ? 5.2 : 6.4;
        for (var i = 0; i < n; i++) {
          var row = Math.floor(i / 3), col = i % 3, inR = row === Math.floor((n - 1) / 3) ? ((n - 1) % 3) + 1 : 3;
          var x = cx + (col - (inR - 1) / 2) * (r * 2.2), y = by - r - 2 - row * (r * 1.9);
          out.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="#475569" stroke="#143a57" stroke-width="1.1"/>');
        }
        return;
      }
      if (kind === 'iron') {
        out.push('<rect x="' + (cx - 12) + '" y="' + (by - 18) + '" width="24" height="16" rx="2" fill="#64748b" stroke="#143a57" stroke-width="1.3"/>');
        return;
      }
      out.push('<ellipse cx="' + cx + '" cy="' + (by - 9) + '" rx="14" ry="8" fill="#64748b" stroke="#143a57" stroke-width="1.2"/>');
    }

    if (mode === 'tank2') {
      var l1 = Number(vp.l || 20), w1 = Number(vp.w || 10), h1 = Number(vp.h1 || 10);
      var l2 = Number(vp.l2 || 15), w2 = Number(vp.w2 || 10), sc = Number(vp.scoop || 0), scU = vp.scoopUnit || 'L';
      out.push('<rect x="16" y="24" width="84" height="72" rx="3" fill="#fff" stroke="#143a57" stroke-width="1.8"/>');
      out.push('<rect x="17" y="48" width="82" height="47" fill="url(#' + pfx + 'p1)" stroke="#2f7fbf" stroke-width="1"/>');
      out.push('<text x="58" y="16" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + esc(tL('甲缸', '甲缸', 'Tank A')) + '</text>');
      out.push('<text x="58" y="76" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + esc(tL('水深 ' + h1 + ' cm', '水深 ' + h1 + ' cm', 'h=' + h1 + 'cm')) + '</text>');
      out.push('<text x="58" y="111" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0369a1">' + esc(l1 + '×' + w1 + ' cm') + '</text>');
      out.push('<path d="M108,54 Q140,28 170,54" fill="none" stroke="#143a57" stroke-width="2" stroke-linecap="round"/>');
      out.push('<polygon points="174,57 164,56 170,48" fill="#143a57"/>');
      if (sc > 0) {
        out.push('<text x="140" y="24" text-anchor="middle" font-size="8.8" font-weight="800" fill="#b45309">' + esc(tL('舀走 ' + sc + ' ' + scU, '舀走 ' + sc + ' ' + scU, '−' + sc + ' ' + scU)) + '</text>');
        out.push('<text x="140" y="36" text-anchor="middle" font-size="8.5" font-weight="700" fill="#143a57">' + esc(tL('餘水倒入', '余水倒入', 'pour rest')) + '</text>');
      } else {
        out.push('<text x="140" y="34" text-anchor="middle" font-size="9" font-weight="800" fill="#143a57">' + esc(tL('全倒入', '全倒入', 'Pour all')) + '</text>');
      }
      out.push('<rect x="180" y="24" width="84" height="72" rx="3" fill="#fff" stroke="#143a57" stroke-width="1.8"/>');
      out.push('<rect x="181" y="42" width="82" height="53" fill="url(#' + pfx + 'p2)" stroke="#2f7fbf" stroke-width="1"/>');
      out.push('<text x="222" y="16" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + esc(tL('乙缸', '乙缸', 'Tank B')) + '</text>');
      out.push('<text x="222" y="72" text-anchor="middle" font-size="10" font-weight="900" fill="#b45309">' + esc(hide ? tL('水深 ? cm', '水深 ? cm', 'h=? cm') : (vp.h2 + ' cm')) + '</text>');
      out.push('<text x="222" y="111" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0369a1">' + esc(l2 + '×' + w2 + ' cm') + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 280 124" role="img" aria-label="Two-tank water pouring">' + out.join('') + '</svg>';
    }

    if (mode === 'bucket') {
      var sp = Number(vp.spout || 500), wt = vp.water != null ? Number(vp.water) : sp, ov = Number(vp.overflow || 150);
      var gap = Math.max(0, sp - wt), hasG = gap > 0, cnt = Number(vp.count || 1);
      var bx = 24, by = 16, bw = 88, bh = 88, sy = 40, gH = hasG ? 20 : 0;
      out.push('<path d="M' + bx + ',' + by + ' V' + (by + bh) + ' H' + (bx + bw) + ' V' + (sy + 6) + ' L' + (bx + bw + 26) + ',' + (sy + 18) + ' L' + (bx + bw + 23) + ',' + (sy + 24) + ' L' + (bx + bw) + ',' + (sy + 13) + ' V' + by + '" fill="#fff" stroke="#143a57" stroke-width="1.9" stroke-linejoin="round"/>');
      out.push('<rect x="' + (bx + 1.5) + '" y="' + (sy + gH) + '" width="' + (bw - 3) + '" height="' + (by + bh - sy - gH - 1.5) + '" fill="url(#' + pfx + 'p1)"/>');
      if (hasG) {
        out.push('<rect x="' + (bx + 1.5) + '" y="' + sy + '" width="' + (bw - 3) + '" height="' + gH + '" fill="#fef3c7" stroke="#b45309" stroke-width="1.2" stroke-dasharray="3 2"/>');
        out.push('<text x="' + (bx + bw / 2) + '" y="' + (sy + 13) + '" text-anchor="middle" font-size="8.8" font-weight="800" fill="#92400e">' + esc(tL('原 ' + wt + ' mL', '原 ' + wt + ' mL', 'Init ' + wt)) + '</text>');
      } else {
        out.push('<text x="' + (bx + bw / 2) + '" y="' + (sy + 13) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#143a57">' + esc(tL('原已滿至口', '原已满至口', 'Full to spout')) + '</text>');
      }
      drawBalls(bx + bw / 2, by + bh - 2, cnt, vp.object);
      out.push('<path d="M' + (bx + bw + 23) + ',' + (sy + 21) + ' Q168,' + (sy + 26) + ' 175,80" fill="none" stroke="#2f7fbf" stroke-width="2.8" stroke-linecap="round"/>');
      out.push('<rect x="164" y="58" width="66" height="46" rx="4" fill="#fff" stroke="#143a57" stroke-width="1.8"/>');
      out.push('<rect x="165.5" y="76" width="63" height="26.5" fill="url(#' + pfx + 'p1)"/>');
      out.push('<text x="197" y="51" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + esc(tL('接水杯', '接水杯', 'Beaker')) + '</text>');
      out.push('<text x="197" y="93" text-anchor="middle" font-size="10" font-weight="900" fill="#143a57">' + esc(ov + ' mL') + '</text>');
      out.push('<text x="' + (bx + bw / 2) + '" y="119" text-anchor="middle" font-size="9" font-weight="800" fill="#143a57">' + esc(tL('排水口 ' + sp + ' mL', '排水口 ' + sp + ' mL', 'Spout ' + sp + ' mL')) + '</text>');
      out.push('<text x="197" y="119" text-anchor="middle" font-size="9" font-weight="800" fill="#0369a1">' + esc(tL('溢出 ' + ov + ' mL', '溢出 ' + ov + ' mL', 'Spill ' + ov + ' mL')) + '</text>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 260 128" role="img" aria-label="Overflow bucket">' + out.join('') + '</svg>';
    }

    if (mode === 'tank') {
      var l = Number(vp.l || 20), w = Number(vp.w || 15), h1 = Number(vp.h1 || 10);
      var wall = Number(vp.wall || 0), baseA = vp.baseArea != null ? Number(vp.baseArea) : NaN, ask = vp.ask || '';
      var h2 = vp.h2 != null ? Number(vp.h2) : (vp.vol != null && l && w ? h1 + Number(vp.vol) / (l * w) : h1);
      var H = Number(vp.h || Math.max(h1, h2, 10) * 1.3);
      var fx = 50, fy = 34, fw = 112, fh = 74, dx = 22, dy = -13;
      var sideP = (fx + fw) + ',' + fy + ' ' + (fx + fw + dx) + ',' + (fy + dy) + ' ' + (fx + fw + dx) + ',' + (fy + fh + dy) + ' ' + (fx + fw) + ',' + (fy + fh);
      var topP = fx + ',' + fy + ' ' + (fx + dx) + ',' + (fy + dy) + ' ' + (fx + fw + dx) + ',' + (fy + dy) + ' ' + (fx + fw) + ',' + fy;
      if (wall > 0) {
        var pad = 7, tp = vp.lid ? pad : 0;
        out.push('<rect x="' + fx + '" y="' + fy + '" width="' + fw + '" height="' + fh + '" fill="#e2e8f0" stroke="#143a57" stroke-width="1.9"/>');
        out.push('<polygon points="' + sideP + '" fill="#cbd5e1" stroke="#143a57" stroke-width="1.6"/>');
        out.push('<polygon points="' + topP + '" fill="#f1f5f9" stroke="#143a57" stroke-width="1.6"/>');
        out.push('<rect x="' + (fx + pad) + '" y="' + (fy + tp) + '" width="' + (fw - pad * 2) + '" height="' + (fh - pad - tp) + '" fill="#fff" stroke="#0369a1" stroke-width="1.4" stroke-dasharray="3 2"/>');
        out.push('<text x="' + (fx + fw / 2) + '" y="' + (fy + fh / 2 + 4) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#0369a1">' + esc(tL('內空間', '内空间', 'Inner')) + '</text>');
        out.push('<rect x="44" y="2" width="160" height="17" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="124" y="13.5" text-anchor="middle" font-size="9" font-weight="800" fill="#92400e">' + esc(tL('壁厚 ' + wall + ' cm（' + (vp.lid ? '有蓋' : '無蓋') + '）', '壁厚 ' + wall + ' cm（' + (vp.lid ? '有盖' : '无盖') + '）', 'Wall ' + wall + ' cm (' + (vp.lid ? 'lidded' : 'open') + ')')) + '</text>');
        out.push('<text x="' + (fx + fw / 2) + '" y="123" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + esc(tL('外長 ' + l + ' cm', '外长 ' + l + ' cm', 'Out L ' + l)) + '</text>');
        out.push('<text x="' + (fx + fw + dx + 5) + '" y="' + (fy + fh / 2) + '" text-anchor="start" font-size="9" font-weight="800" fill="#143a57">' + esc(tL('外闊 ' + w, '外宽 ' + w, 'W ' + w)) + '</text>');
        out.push('<text x="' + (fx - 5) + '" y="' + (fy + fh / 2 + 3) + '" text-anchor="end" font-size="9" font-weight="800" fill="#143a57">' + esc(tL('外高 ' + H, '外高 ' + H, 'H ' + H)) + '</text>');
        return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 264 132" role="img" aria-label="Container wall thickness">' + out.join('') + '</svg>';
      }
      var yOf = function (c) { return fy + fh - Math.max(0, Math.min(1, c / H)) * fh; };
      var y1 = yOf(h1), y2 = yOf(h2), drop = h2 < h1, isOv = ask === 'overflow', isMax = !!vp.hideObj || ask === 'maxCount', wTop = isMax ? y1 : y2;
      out.push('<rect x="' + fx + '" y="' + wTop.toFixed(1) + '" width="' + fw + '" height="' + (fy + fh - wTop).toFixed(1) + '" fill="url(#' + pfx + 'p1)"/>');
      if (isMax) {
        out.push('<rect x="' + fx + '" y="' + fy + '" width="' + fw + '" height="' + Math.max(6, y1 - fy).toFixed(1) + '" fill="#fef3c7" opacity="0.7"/>');
        out.push('<line x1="' + fx + '" y1="' + y1.toFixed(1) + '" x2="' + (fx + fw) + '" y2="' + y1.toFixed(1) + '" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4 2"/>');
        out.push('<text x="' + (fx + fw / 2) + '" y="' + ((fy + y1) / 2 + 3).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#92400e">' + esc(tL('空餘空間', '空余空间', 'Free space')) + '</text>');
      } else if (Math.abs(y2 - y1) > 1.5) {
        out.push('<rect x="' + fx + '" y="' + Math.min(y1, y2).toFixed(1) + '" width="' + fw + '" height="' + Math.abs(y2 - y1).toFixed(1) + '" fill="#fef3c7" opacity="0.65"/>');
        out.push('<line x1="' + fx + '" y1="' + y1.toFixed(1) + '" x2="' + (fx + fw) + '" y2="' + y1.toFixed(1) + '" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4 2"/>');
      }
      if (!isMax && vp.object !== 'none') drawBalls(fx + fw / 2, drop ? fy - 4 : fy + fh - 2, Number(vp.count || 1), vp.object);
      out.push('<rect x="' + fx + '" y="' + fy + '" width="' + fw + '" height="' + fh + '" fill="none" stroke="#143a57" stroke-width="1.9"/>');
      out.push('<polygon points="' + sideP + '" fill="none" stroke="#143a57" stroke-width="1.5"/>');
      out.push('<polygon points="' + topP + '" fill="none" stroke="#143a57" stroke-width="1.5"/>');
      if (isFinite(baseA)) out.push('<text x="' + (fx + fw / 2) + '" y="123" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + esc(tL('底面積 ' + baseA + ' cm²', '底面积 ' + baseA + ' cm²', 'Base ' + baseA + ' cm²')) + '</text>');
      else {
        out.push('<text x="' + (fx + fw / 2) + '" y="123" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + esc(l + ' cm') + '</text>');
        out.push('<text x="' + (fx + fw + dx / 2 + 8) + '" y="' + (fy + fh + 2) + '" text-anchor="start" font-size="9" font-weight="800" fill="#143a57">' + esc(w + ' cm') + '</text>');
      }
      var l1Y = y1 + 3, l2Y = y2 + 3; if (Math.abs(l1Y - l2Y) < 13) l2Y = drop ? l1Y + 13 : l1Y - 13;
      var l1T = (isFinite(baseA) && vp.waterL != null) ? tL('原 ' + vp.waterL + ' L', '原 ' + vp.waterL + ' L', vp.waterL + ' L') : tL('原 ' + h1, '原 ' + h1, h1 + 'cm');
      out.push('<text x="' + (fx - 5) + '" y="' + l1Y.toFixed(1) + '" text-anchor="end" font-size="9" font-weight="800" fill="#b45309">' + esc(l1T) + '</text>');
      if (isOv || isMax) out.push('<text x="' + (fx - 5) + '" y="' + (fy + 5) + '" text-anchor="end" font-size="9" font-weight="800" fill="#0369a1">' + esc(tL('缸高 ' + H, '缸高 ' + H, 'H ' + H)) + '</text>');
      else if (h2 !== h1) {
        var rT = (hide && (ask === 'dh' || ask === 'h2')) ? (ask === 'h2' ? tL('現 ?', '现 ?', '? cm') : tL('升 ?', '升 ?', '+?')) : tL((drop ? '降 ' : '現 ') + h2, (drop ? '降 ' : '现 ') + h2, h2 + 'cm');
        out.push('<text x="' + (fx - 5) + '" y="' + l2Y.toFixed(1) + '" text-anchor="end" font-size="9" font-weight="800" fill="#0369a1">' + esc(rT) + '</text>');
      }
      if (isOv && vp.vol != null) {
        out.push('<rect x="190" y="30" width="76" height="34" rx="7" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/>');
        out.push('<text x="228" y="44" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">' + esc(tL('投入體積', '投入体积', 'Object')) + '</text>');
        out.push('<text x="228" y="58" text-anchor="middle" font-size="9.5" font-weight="900" fill="#b45309">' + esc(vp.vol + ' cm³') + '</text>');
        out.push('<text x="228" y="80" text-anchor="middle" font-size="9" font-weight="800" fill="#0369a1">' + esc(tL('溢出 ? mL', '溢出 ? mL', 'Spill ? mL')) + '</text>');
      } else if (isMax && vp.perVol != null) {
        out.push('<rect x="190" y="38" width="76" height="34" rx="7" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/>');
        out.push('<text x="228" y="52" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">' + esc(tL('每顆波子', '每颗玻璃珠', '1 marble')) + '</text>');
        out.push('<text x="228" y="66" text-anchor="middle" font-size="9.5" font-weight="900" fill="#b45309">' + esc(vp.perVol + ' cm³') + '</text>');
      } else if (vp.vol != null && hide && (ask === 'dh' || ask === 'h2')) {
        out.push('<rect x="190" y="38" width="76" height="34" rx="7" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/>');
        out.push('<text x="228" y="52" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">' + esc(tL('投入體積', '投入体积', 'Object')) + '</text>');
        out.push('<text x="228" y="66" text-anchor="middle" font-size="9.5" font-weight="900" fill="#b45309">' + esc(vp.vol + ' cm³') + '</text>');
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 274 134" role="img" aria-label="Rectangular tank displacement">' + out.join('') + '</svg>';
    }

    // Default: Cylinder (add / remove / multi / floating / reverse before|after)
    var bef = Number(vp.before != null ? vp.before : (vp.h1 || 200));
    var aft = Number(vp.after != null ? vp.after : (vp.h2 || 350));
    var dropC = aft < bef || vp.action === 'remove', askC = vp.ask || '';
    var hideA = hide && askC === 'after', hideB = hide && askC === 'before', dvC = Math.abs(aft - bef);
    var mx = Math.max(bef, aft, 100) * 1.22;
    var drawCyl = function (x, lvl, label, showObj, isFloat) {
      var h = Math.max(12, Math.min(72, (lvl / mx) * 74));
      var yTop = 95 - h;
      out.push('<rect x="' + x + '" y="18" width="66" height="78" rx="3" fill="#fff" stroke="#143a57" stroke-width="1.8"/>');
      out.push('<rect x="' + (x + 1) + '" y="' + yTop.toFixed(1) + '" width="64" height="' + h.toFixed(1) + '" fill="url(#' + pfx + 'p1)" stroke="#2f7fbf" stroke-width="1"/>');
      for (var ti = 1; ti <= 3; ti++) {
        var ty = 96 - ti * 20;
        out.push('<line x1="' + x + '" y1="' + ty + '" x2="' + (x + 8) + '" y2="' + ty + '" stroke="#143a57" stroke-width="1.1"/>');
      }
      if (showObj) drawBalls(x + 33, isFloat ? yTop + 6 : 94, Number(vp.count || 1), isFloat ? 'wood' : vp.object);
      out.push('<text x="' + (x + 33) + '" y="111" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + esc(label) + '</text>');
    };
    var lBef = hideB ? tL('原水位 ? mL', '原水位 ? mL', 'Init ? mL') : tL('原水位 ' + bef + ' mL', '原水位 ' + bef + ' mL', 'Init ' + bef + ' mL');
    var lAft = hideA ? tL('放入後 ? mL', '放入后 ? mL', 'After ? mL') : (dropC ? tL('取出後 ' + aft + ' mL', '取出后 ' + aft + ' mL', 'After ' + aft + ' mL') : tL('放入後 ' + aft + ' mL', '放入后 ' + aft + ' mL', 'After ' + aft + ' mL'));
    drawCyl(32, bef, lBef, dropC, false);
    out.push('<text x="140" y="60" text-anchor="middle" font-size="16" font-weight="900" fill="#143a57">→</text>');
    if (hideA || hideB) out.push('<text x="140" y="42" text-anchor="middle" font-size="9" font-weight="800" fill="#b45309">' + esc('+' + dvC + ' cm³') + '</text>');
    else if (dropC) out.push('<text x="140" y="42" text-anchor="middle" font-size="8.8" font-weight="800" fill="#b45309">' + esc(tL('取出', '取出', 'Remove')) + '</text>');
    drawCyl(182, aft, lAft, !dropC, !!vp.floating);
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 280 122" role="img" aria-label="Water displacement">' + out.join('') + '</svg>';
  }

  function renderQuadId(props, lang) {
    var VERTS = {
      square: [[52,32],[148,32],[148,128],[52,128]],
      square_rot45: [[100,18],[162,80],[100,142],[38,80]],
      rect: [[34,44],[166,44],[166,122],[34,122]],
      rect_rot: [[57,42],[157,67],[142,127],[42,102]],
      rhombus: [[100,37],[172,85],[100,133],[28,85]],
      rhombus_upright: [[75,42],[160,42],[124,119],[39,119]],
      parallelogram: [[62,44],[170,44],[138,126],[30,126]],
      trapezoid: [[54,42],[124,42],[170,128],[32,128]],
      right_trapezoid: [[44,42],[122,42],[164,128],[44,128]],
      right_trapezoid_vert: [[48,32],[152,58],[152,136],[48,136]],
      isosceles_trapezoid: [[66,42],[134,42],[168,128],[32,128]],
      kite: [[100,18],[152,64],[100,154],[48,64]],
      generic_quad: [[46,38],[146,52],[166,132],[34,116]]
    };
    var pStr = function (vs) { return vs.map(function (v) { return v[0] + ',' + v[1]; }).join(' '); };
    var tL = function (zh, sc, en) { return lang === 'en' ? en : (lang === 'sc' ? sc : zh); };
    var raSvg = function (vs, idxs) {
      var s = '', sz = 12;
      for (var k = 0; k < idxs.length; k++) {
        var p = vs[idxs[k]], pr = vs[(idxs[k] + vs.length - 1) % vs.length], nx = vs[(idxs[k] + 1) % vs.length];
        var ux = pr[0] - p[0], uy = pr[1] - p[1], ul = Math.hypot(ux, uy) || 1;
        ux = ux / ul * sz; uy = uy / ul * sz;
        var vx = nx[0] - p[0], vy = nx[1] - p[1], vl = Math.hypot(vx, vy) || 1;
        vx = vx / vl * sz; vy = vy / vl * sz;
        s += '<path d="M' + (p[0]+ux).toFixed(1) + ' ' + (p[1]+uy).toFixed(1) + 'L' + (p[0]+ux+vx).toFixed(1) + ' ' + (p[1]+uy+vy).toFixed(1) + 'L' + (p[0]+vx).toFixed(1) + ' ' + (p[1]+vy).toFixed(1) + '" fill="none" stroke="#d97706" stroke-width="2.4"/>';
      }
      return s;
    };
    if (props.mode === 'grid') {
      var cols = props.cols || 5, rows = props.rows || 5, padX = 24, padY = 20, step = 30;
      var W = padX * 2 + (cols - 1) * step, H = padY * 2 + (rows - 1) * step;
      var gx = function (c) { return padX + c * step; }, gy = function (r) { return padY + r * step; };
      var s = '', c, r, i;
      for (c = 0; c < cols; c++) s += '<line x1="' + gx(c) + '" y1="' + padY + '" x2="' + gx(c) + '" y2="' + (H - padY) + '" stroke="#cbd5e1" stroke-width="1"/>';
      for (r = 0; r < rows; r++) s += '<line x1="' + padX + '" y1="' + gy(r) + '" x2="' + (W - padX) + '" y2="' + gy(r) + '" stroke="#cbd5e1" stroke-width="1"/>';
      for (c = 0; c < cols; c++) for (r = 0; r < rows; r++) s += '<circle cx="' + gx(c) + '" cy="' + gy(r) + '" r="2.2" fill="#94a3b8"/>';
      var pts = props.pts || [];
      if (pts.length >= 2) {
        var mp = pts.map(function (pt) { return [gx(pt[0]), gy(pt[1])]; });
        s += props.closed
          ? '<polygon points="' + pStr(mp) + '" fill="#e0f2fe" stroke="#143a57" stroke-width="2.6" stroke-linejoin="round"/>'
          : '<polyline points="' + pStr(mp) + '" fill="none" stroke="#143a57" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
        var lbls = props.ptLabels || [];
        for (i = 0; i < mp.length; i++) {
          s += '<circle cx="' + mp[i][0] + '" cy="' + mp[i][1] + '" r="4" fill="#143a57"/>';
          if (lbls[i]) {
            var ox = pts[i][0] > (cols - 1) / 2 ? 8 : -12;
            var oy = pts[i][1] > (rows - 1) / 2 ? 12 : -6;
            s += '<text x="' + (mp[i][0] + ox) + '" y="' + (mp[i][1] + oy) + '" font-size="11" font-weight="800" fill="#143a57">' + esc(lbls[i]) + '</text>';
          }
        }
      }
      var cands = props.candidates || [];
      for (i = 0; i < cands.length; i++) {
        var cx = gx(cands[i].c), cy = gy(cands[i].r);
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/>';
        s += '<text x="' + (cx + 8) + '" y="' + (cy - 5) + '" font-size="11.5" font-weight="800" fill="#c2410c">' + esc(cands[i].label) + '</text>';
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Geoboard">' + s + '</svg>';
    }
    if (props.mode === 'sticks') {
      var lens = props.lengths || [6, 6, 6, 6], unit = props.unit || 'cm', maxL = Math.max.apply(null, lens) || 1;
      var H2 = 16 + lens.length * 26, s2 = '';
      for (var si = 0; si < lens.length; si++) {
        var w = Math.max(32, Math.round((lens[si] / maxL) * 130)), y = 12 + si * 26;
        s2 += '<rect x="14" y="' + y + '" width="' + w + '" height="12" rx="6" fill="#e0f2fe" stroke="#143a57" stroke-width="1.8"/>';
        s2 += '<text x="' + (22 + w) + '" y="' + (y + 10) + '" font-size="11.5" font-weight="800" fill="#143a57">' + esc(lens[si] + ' ' + unit) + '</text>';
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 210 ' + H2 + '" role="img" aria-label="Sticks">' + s2 + '</svg>';
    }
    if (props.mode === 'euler') {
      var b = props.blank || '', bs = Array.isArray(props.blanks) ? props.blanks : [], bl = props.blankLabels || {};
      var isB = function (k) { return b === k || bs.indexOf(k) >= 0; };
      var lOf = function (k, zh, sc, en) { return isB(k) ? (bl[k] || '？') : tL(zh, sc, en); };
      var lP = lOf('para', '平行四邊形', '平行四边形', 'Parallelogram');
      var lR = lOf('rect', '長方形', '长方形', 'Rectangle');
      var lH = lOf('rhombus', '菱形', '菱形', 'Rhombus');
      var lS = lOf('square', '正方形', '正方形', 'Square');
      var lT = lOf('trap', '梯形', '梯形', 'Trapezium');
      var se = '<rect x="6" y="10" width="194" height="150" rx="18" fill="#f8fafc" stroke="#143a57" stroke-width="2"/>' +
        '<text x="103" y="30" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + (isB('para') ? '#c2410c' : '#143a57') + '">' + esc(lP) + '</text>' +
        '<ellipse cx="76" cy="96" rx="56" ry="42" fill="rgba(20,58,87,0.06)" stroke="#0f766e" stroke-width="1.8"/>' +
        '<ellipse cx="130" cy="96" rx="56" ry="42" fill="rgba(194,65,12,0.06)" stroke="#c2410c" stroke-width="1.8"/>' +
        '<text x="50" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="' + (isB('rect') ? '#c2410c' : '#0f766e') + '">' + esc(lR) + '</text>' +
        '<text x="156" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#c2410c">' + esc(lH) + '</text>' +
        '<rect x="78" y="82" width="50" height="26" rx="8" fill="#ffffff" stroke="#143a57" stroke-width="1.8"/>' +
        '<text x="103" y="99" text-anchor="middle" font-size="11" font-weight="800" fill="' + (isB('square') ? '#c2410c' : '#143a57') + '">' + esc(lS) + '</text>' +
        '<rect x="210" y="46" width="66" height="80" rx="14" fill="#fff" stroke="#9d174d" stroke-width="1.8" stroke-dasharray="5 3"/>' +
        '<text x="243" y="90" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + (isB('trap') ? '#c2410c' : '#9d174d') + '">' + esc(lT) + '</text>';
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 282 170" role="img" aria-label="Quadrilateral inclusion">' + se + '</svg>';
    }
    if (props.mode === 'cut') {
      if (props.pieces) {
        var ps = props.pieces, sp = '';
        if (ps === 'two_right_tri' || ps === 'two_right_iso_tri') {
          var hh = ps === 'two_right_iso_tri' ? 80 : 60;
          sp += '<polygon points="24,120 24,' + (120 - hh) + ' 104,120" fill="#e0f2fe" stroke="#143a57" stroke-width="2.4"/>';
          sp += '<polygon points="122,' + (120 - hh) + ' 202,' + (120 - hh) + ' 202,120" fill="#ffedd5" stroke="#c2410c" stroke-width="2.4"/>';
        } else if (ps === 'two_eq_tri') {
          sp += '<polygon points="60,38 100,112 20,112" fill="#e0f2fe" stroke="#143a57" stroke-width="2.4"/>';
          sp += '<polygon points="120,38 200,38 160,112" fill="#ffedd5" stroke="#c2410c" stroke-width="2.4"/>';
        } else if (ps === 'two_squares') {
          sp += '<rect x="30" y="46" width="64" height="64" fill="#e0f2fe" stroke="#143a57" stroke-width="2.4"/>';
          sp += '<rect x="114" y="46" width="64" height="64" fill="#ffedd5" stroke="#c2410c" stroke-width="2.4"/>';
        } else if (ps === 'two_right_trap') {
          sp += '<polygon points="18,44 68,44 96,114 18,114" fill="#e0f2fe" stroke="#143a57" stroke-width="2.4" stroke-linejoin="round"/>';
          sp += '<path d="M18 55h10v-11M18 103h10v11" fill="none" stroke="#d97706" stroke-width="2"/>';
          sp += '<polygon points="122,44 200,44 200,114 150,114" fill="#ffedd5" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>';
          sp += '<path d="M190 44v11h10M190 114v-11h10" fill="none" stroke="#d97706" stroke-width="2"/>';
        }
        return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 224 144" role="img" aria-label="Combine shapes">' + sp + '</svg>';
      }
      var kc = VERTS[props.shape] ? props.shape : 'square', vc = VERTS[kc], cl = props.cutLine || 'diag', cut = '';
      if (cl === 'max_sq') {
        var sqX = vc[0][0] + Math.abs(vc[3][1] - vc[0][1]);
        cut = '<line x1="' + sqX + '" y1="' + vc[0][1] + '" x2="' + sqX + '" y2="' + vc[3][1] + '" stroke="#c2410c" stroke-width="2.4" stroke-dasharray="6 4"/>' +
          '<path d="M' + sqX + ' ' + (vc[3][1] - 10) + 'h-10v10" fill="none" stroke="#d97706" stroke-width="2"/>';
      } else if (cl === 'diag') cut = '<line x1="' + vc[0][0] + '" y1="' + vc[0][1] + '" x2="' + vc[2][0] + '" y2="' + vc[2][1] + '" stroke="#c2410c" stroke-width="2.4" stroke-dasharray="6 4"/>';
      else if (cl === 'diag_both') cut = '<line x1="' + vc[0][0] + '" y1="' + vc[0][1] + '" x2="' + vc[2][0] + '" y2="' + vc[2][1] + '" stroke="#c2410c" stroke-width="2.2" stroke-dasharray="6 4"/><line x1="' + vc[1][0] + '" y1="' + vc[1][1] + '" x2="' + vc[3][0] + '" y2="' + vc[3][1] + '" stroke="#c2410c" stroke-width="2.2" stroke-dasharray="6 4"/>';
      else if (cl === 'mid_v') cut = '<line x1="' + ((vc[0][0]+vc[1][0])/2) + '" y1="' + vc[0][1] + '" x2="' + ((vc[3][0]+vc[2][0])/2) + '" y2="' + vc[3][1] + '" stroke="#c2410c" stroke-width="2.4" stroke-dasharray="6 4"/>';
      else if (cl === 'mid_h') cut = '<line x1="' + ((vc[0][0]+vc[3][0])/2) + '" y1="' + ((vc[0][1]+vc[3][1])/2) + '" x2="' + ((vc[1][0]+vc[2][0])/2) + '" y2="' + ((vc[1][1]+vc[2][1])/2) + '" stroke="#c2410c" stroke-width="2.4" stroke-dasharray="6 4"/>';
      else if (cl === 'drop_alt') cut = '<line x1="' + vc[0][0] + '" y1="' + vc[0][1] + '" x2="' + vc[0][0] + '" y2="' + vc[3][1] + '" stroke="#c2410c" stroke-width="2.4" stroke-dasharray="6 4"/><path d="M' + vc[0][0] + ' ' + (vc[3][1]-10) + 'h10v10" fill="none" stroke="#d97706" stroke-width="2"/>';
      var cutLbl = '';
      if (props.sideLabels) {
        var ccx = 0, ccy = 0, ci2;
        for (ci2 = 0; ci2 < vc.length; ci2++) { ccx += vc[ci2][0]; ccy += vc[ci2][1]; }
        ccx /= vc.length; ccy /= vc.length;
        for (ci2 = 0; ci2 < props.sideLabels.length && ci2 < vc.length; ci2++) {
          if (!props.sideLabels[ci2]) continue;
          var ca = vc[ci2], cb = vc[(ci2 + 1) % vc.length], cmx = (ca[0] + cb[0]) / 2, cmy = (ca[1] + cb[1]) / 2;
          var cdx = cb[0] - ca[0], cdy = cb[1] - ca[1], cln = Math.hypot(cdx, cdy) || 1, cnx = -cdy / cln, cny = cdx / cln;
          if ((cmx + cnx * 10 - ccx) * (cmx + cnx * 10 - ccx) + (cmy + cny * 10 - ccy) * (cmy + cny * 10 - ccy) < (cmx - cnx * 10 - ccx) * (cmx - cnx * 10 - ccx) + (cmy - cny * 10 - ccy) * (cmy - cny * 10 - ccy)) { cnx = -cnx; cny = -cny; }
          cutLbl += '<text x="' + (cmx + cnx * 16).toFixed(1) + '" y="' + (cmy + cny * 15 + 4).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#143a57">' + esc(props.sideLabels[ci2]) + '</text>';
        }
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 200 166" role="img" aria-label="Cut quadrilateral"><polygon points="' + pStr(vc) + '" fill="#e0f2fe" stroke="#143a57" stroke-width="2.6" stroke-linejoin="round"/>' + (props.rightAngles ? raSvg(vc, props.rightAngles) : '') + cut + cutLbl + '</svg>';
    }
    var key = VERTS[props.shape] ? props.shape : 'square', vs = VERTS[key], ex = '';
    var both = !!(props.parallel && props.parallel.length && props.ticks && props.ticks.length);
    if (props.parallel) {
      for (var pi = 0; pi < props.parallel.length; pi++) {
        for (var pj = 0; pj < props.parallel[pi].length; pj++) {
          var ei = props.parallel[pi][pj], a = vs[ei], b2 = vs[(ei + 1) % vs.length];
          var dx = b2[0] - a[0], dy = b2[1] - a[1];
          if (dx < -1 || (Math.abs(dx) <= 1 && dy < 0)) { dx = -dx; dy = -dy; }
          var ln = Math.hypot(dx, dy) || 1, tx = dx / ln, ty = dy / ln, nx2 = -ty, ny2 = tx;
          var mx = (a[0] + b2[0]) / 2 + tx * (both ? -12 : 0), my = (a[1] + b2[1]) / 2 + ty * (both ? -12 : 0);
          for (var pc = 0; pc <= pi; pc++) {
            var of = (pc - pi / 2) * 5.5, px = mx + tx * of, py = my + ty * of;
            ex += '<path d="M' + (px-tx*3+nx2*4.5).toFixed(1) + ' ' + (py-ty*3+ny2*4.5).toFixed(1) + 'L' + (px+tx*4).toFixed(1) + ' ' + (py+ty*4).toFixed(1) + 'L' + (px-tx*3-nx2*4.5).toFixed(1) + ' ' + (py-ty*3-ny2*4.5).toFixed(1) + '" fill="none" stroke="#0f766e" stroke-width="2.2"/>';
          }
        }
      }
    }
    if (props.ticks) {
      for (var ti = 0; ti < props.ticks.length; ti++) {
        var ei2 = props.ticks[ti][0], cnt = props.ticks[ti][1] || 1, a2 = vs[ei2], b3 = vs[(ei2 + 1) % vs.length];
        var dx2 = b3[0] - a2[0], dy2 = b3[1] - a2[1];
        if (dx2 < -1 || (Math.abs(dx2) <= 1 && dy2 < 0)) { dx2 = -dx2; dy2 = -dy2; }
        var ln2 = Math.hypot(dx2, dy2) || 1, tx2 = dx2 / ln2, ty2 = dy2 / ln2, nx3 = -ty2, ny3 = tx2;
        var mx2 = (a2[0] + b3[0]) / 2 + tx2 * (both ? 12 : 0), my2 = (a2[1] + b3[1]) / 2 + ty2 * (both ? 12 : 0);
        for (var tc = 0; tc < cnt; tc++) {
          var of2 = (tc - (cnt - 1) / 2) * 4.5, qx = mx2 + tx2 * of2, qy = my2 + ty2 * of2;
          ex += '<line x1="' + (qx-nx3*5.5).toFixed(1) + '" y1="' + (qy-ny3*5.5).toFixed(1) + '" x2="' + (qx+nx3*5.5).toFixed(1) + '" y2="' + (qy+ny3*5.5).toFixed(1) + '" stroke="#b91c1c" stroke-width="2.2"/>';
        }
      }
    }
    var ra = props.rightAngles || (key === 'right_trapezoid' ? [0, 3] : (key === 'right_trapezoid_vert' ? [2, 3] : null));
    if (ra && ra.length) ex += raSvg(vs, ra);
    if (props.sideLabels) {
      var cx0 = 0, cy0 = 0, li;
      for (li = 0; li < vs.length; li++) { cx0 += vs[li][0]; cy0 += vs[li][1]; }
      cx0 /= vs.length; cy0 /= vs.length;
      for (li = 0; li < props.sideLabels.length && li < vs.length; li++) {
        if (!props.sideLabels[li]) continue;
        var sa = vs[li], sb = vs[(li + 1) % vs.length], smx = (sa[0]+sb[0])/2, smy = (sa[1]+sb[1])/2;
        var sdx = sb[0]-sa[0], sdy = sb[1]-sa[1], sln = Math.hypot(sdx, sdy) || 1, snx = -sdy/sln, sny = sdx/sln;
        if ((smx+snx*10-cx0)*(smx+snx*10-cx0)+(smy+sny*10-cy0)*(smy+sny*10-cy0) < (smx-snx*10-cx0)*(smx-snx*10-cx0)+(smy-sny*10-cy0)*(smy-sny*10-cy0)) { snx = -snx; sny = -sny; }
        ex += '<text x="' + (smx+snx*16).toFixed(1) + '" y="' + (smy+sny*15+4).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#143a57">' + esc(props.sideLabels[li]) + '</text>';
      }
    }
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 200 166" role="img" aria-label="Quadrilateral"><polygon points="' + pStr(vs) + '" fill="#e0f2fe" stroke="#143a57" stroke-width="2.6" stroke-linejoin="round"/>' + ex + '</svg>';
  }

  function renderBalanceScale(props, lang) {
    var vn = String(props.varName || 'x');
    if (props.exprMode === 'expr' || props.exprMode === 'eval') {
      var isEv = props.exprMode === 'eval';
      var coef = props.coef != null ? Number(props.coef) : 1;
      var c = Number(props.constVal) || 0;
      var divBy = Number(props.divBy) || 0;
      var revSub = !!props.reverseSub, revDiv = !!props.reverseDiv;
      var evVal = props.evalVal != null ? String(props.evalVal) : '';
      var items = [];
      function pushBoxes(cnt, take) {
        if (cnt <= 0) return;
        if (cnt <= 5) {
          for (var b = 0; b < cnt; b++) items.push({ k: 'box', t: vn, take: take });
        } else {
          items.push({ k: 'box', t: vn, take: take });
          items.push({ k: 'op', t: '× ' + cnt });
        }
      }
      if (revDiv && c) {
        items.push({ k: 'tot', t: String(c) });
        items.push({ k: 'op', t: '÷' });
        items.push({ k: 'box', t: vn });
        items.push({ k: 'lbl', t: lang === 'en' ? 'parts' : '份' });
      } else if (divBy >= 2) {
        items.push({ k: 'div', d: divBy });
        if (c > 0) { items.push({ k: 'op', t: '+' }); items.push({ k: 'pos', t: '+' + c }); }
        else if (c < 0) { items.push({ k: 'op', t: '−' }); items.push({ k: 'neg', t: '−' + (-c) }); }
      } else if (revSub) {
        items.push({ k: 'tot', t: String(c) });
        items.push({ k: 'op', t: '−' });
        pushBoxes(coef, true);
      } else {
        pushBoxes(coef, false);
        if (c > 0) { if (coef > 0) items.push({ k: 'op', t: '+' }); items.push({ k: 'pos', t: '+' + c }); }
        else if (c < 0) { items.push({ k: 'op', t: '−' }); items.push({ k: 'neg', t: '−' + (-c) }); }
      }
      function itemW(it) {
        if (it.k === 'box') return 30;
        if (it.k === 'div') return Math.min(it.d, 5) * 22 + 48;
        if (it.k === 'op') return it.t.length > 2 ? 32 : 16;
        if (it.k === 'lbl') return lang === 'en' ? 34 : 18;
        return Math.max(34, it.t.length * 9 + 14);
      }
      var totW = 0, gap = 6, idx;
      for (idx = 0; idx < items.length; idx++) totW += itemW(items[idx]) + (idx ? gap : 0);
      var x0 = Math.max(12, Math.round((320 - totW) / 2)), y0 = isEv ? 30 : 22;
      var H = isEv ? 96 : 84;
      var s = '<svg class="ws-svg" viewBox="0 0 320 ' + H + '" role="img" aria-label="Algebraic mystery-box model">';
      if (isEv) {
        var pill = vn + ' = ' + evVal + ' → ?';
        var pw = Math.max(88, pill.length * 8 + 20);
        s += '<rect x="' + Math.round((320 - pw) / 2) + '" y="4" width="' + pw + '" height="20" rx="10" fill="#e8eaf6" stroke="#3949ab" stroke-width="1.4"/>';
        s += '<text x="160" y="18" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1a237e">' + esc(pill) + '</text>';
      }
      var cx = x0;
      for (idx = 0; idx < items.length; idx++) {
        var it = items[idx], w = itemW(it);
        if (it.k === 'box') {
          s += '<rect x="' + cx + '" y="' + y0 + '" width="30" height="30" rx="6" fill="' + (it.take ? '#ffebee' : '#e8eaf6') + '" stroke="' + (it.take ? '#c62828' : '#3949ab') + '" stroke-width="2"' + (it.take ? ' stroke-dasharray="4 2"' : '') + '/>';
          s += '<text x="' + (cx + 15) + '" y="' + (y0 + 20) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + (it.take ? '#b71c1c' : '#1a237e') + '">' + esc(it.t) + '</text>';
        } else if (it.k === 'div') {
          var showD = Math.min(it.d, 5), bx = cx + 44;
          s += '<rect x="' + cx + '" y="' + y0 + '" width="26" height="30" rx="6" fill="#e8eaf6" stroke="#3949ab" stroke-width="2"/>';
          s += '<text x="' + (cx + 13) + '" y="' + (y0 + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1a237e">' + esc(vn) + '</text>';
          s += '<text x="' + (cx + 35) + '" y="' + (y0 + 20) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#334155">÷' + it.d + '</text>';
          s += '<rect x="' + bx + '" y="' + (y0 + 3) + '" width="' + (showD * 22) + '" height="24" rx="5" fill="#f8fafc" stroke="#3949ab" stroke-width="1.6"/>';
          for (var j = 0; j < showD; j++) {
            var jx = bx + j * 22;
            if (j === 0) s += '<rect x="' + (jx + 1) + '" y="' + (y0 + 4) + '" width="20" height="22" rx="4" fill="#3949ab"/>';
            if (j > 0) s += '<line x1="' + jx + '" y1="' + (y0 + 4) + '" x2="' + jx + '" y2="' + (y0 + 26) + '" stroke="#9fa8da" stroke-width="1.3" stroke-dasharray="3 2"/>';
            if (j === 0) s += '<text x="' + (jx + 11) + '" y="' + (y0 + 19) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff">1</text>';
            else if (j === showD - 1 && it.d > 5) s += '<text x="' + (jx + 11) + '" y="' + (y0 + 19) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#3949ab">…' + it.d + '</text>';
          }
        } else if (it.k === 'op' || it.k === 'lbl') {
          s += '<text x="' + (cx + w / 2) + '" y="' + (y0 + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#334155">' + esc(it.t) + '</text>';
        } else {
          var bg = it.k === 'tot' ? '#e3f2fd' : (it.k === 'neg' ? '#ffebee' : '#fff3e0');
          var bd = it.k === 'tot' ? '#1565c0' : (it.k === 'neg' ? '#c62828' : '#ef6c00');
          var fg = it.k === 'tot' ? '#0d47a1' : (it.k === 'neg' ? '#b71c1c' : '#e65100');
          s += '<rect x="' + cx + '" y="' + (y0 + 2) + '" width="' + w + '" height="26" rx="13" fill="' + bg + '" stroke="' + bd + '" stroke-width="1.6"/>';
          s += '<text x="' + (cx + w / 2) + '" y="' + (y0 + 19) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="' + fg + '">' + esc(it.t) + '</text>';
        }
        cx += w + gap;
      }
      var note = isEv
        ? (lang === 'en' ? ('Replace each ' + vn + ' with ' + evVal + ' and calculate')
          : (lang === 'sc' ? ('把每个 ' + vn + ' 换成 ' + evVal + ' 再计算') : ('把每個 ' + vn + ' 換成 ' + evVal + ' 再計算')))
        : (lang === 'en' ? 'Look at the mystery boxes and numbers to write the expression'
          : (lang === 'sc' ? '观察谜盒与数量，写出对应代数式' : '觀察謎盒與數量，寫出對應代數式'));
      s += '<text x="160" y="' + (H - 8) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">' + esc(note) + '</text></svg>';
      return s;
    }
    if (props.eqDivMode) {
      var d = Math.max(2, Math.min(12, Number(props.divBy) || 2));
      var c = Number(props.constVal) || 0;
      var rhs = Number(props.rhs) || 0;
      var showN = Math.min(d, 6), cellW = 34, barW = showN * cellW, bx0 = (320 - barW) / 2;
      var s = '<svg class="ws-svg" viewBox="0 0 320 116" role="img" aria-label="Equal-share bar model">';
      var hdr = lang === 'en' ? ('Whole ' + vn + ' split into ' + d + ' equal parts')
        : (lang === 'sc' ? ('整条 ' + vn + ' 平均分成 ' + d + ' 份') : ('整條 ' + vn + ' 平均分成 ' + d + ' 份'));
      s += '<text x="160" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0d47a1">' + esc(hdr) + '</text>';
      s += '<rect x="' + bx0 + '" y="24" width="' + barW + '" height="30" rx="6" fill="#e3f2fd" stroke="#0d47a1" stroke-width="2"/>';
      for (var i = 0; i < showN; i++) {
        var cx = bx0 + i * cellW;
        if (i === 0) s += '<rect x="' + (cx + 1) + '" y="25" width="' + (cellW - 2) + '" height="28" rx="5" fill="#1976d2"/>';
        if (i > 0) s += '<line x1="' + cx + '" y1="25" x2="' + cx + '" y2="53" stroke="#64b5f6" stroke-width="1.6" stroke-dasharray="3 2"/>';
        var lbl = i === 0 ? (vn + '÷' + d) : (i === showN - 1 && d > 6 ? '…' + d : '');
        if (lbl) s += '<text x="' + (cx + cellW / 2) + '" y="43" text-anchor="middle" font-size="11" font-weight="900" fill="' + (i === 0 ? '#fff' : '#0d47a1') + '">' + esc(lbl) + '</text>';
      }
      if (props.hideExpr) {
        var dNote = lang === 'en' ? 'Look at the equal-share bar to write the equation'
          : (lang === 'sc' ? '观察等分条形，写出对应方程' : '觀察等分條形，寫出對應方程');
        s += '<text x="160" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">' + esc(dNote) + '</text></svg>';
      } else {
        var eqStr = (vn + ' ÷ ' + d) + (c > 0 ? ' + ' + c : (c < 0 ? ' − ' + (-c) : ''));
        eqStr = props.rhsLeft ? (rhs + ' = ' + eqStr) : (eqStr + ' = ' + rhs);
        s += '<rect x="74" y="68" width="172" height="32" rx="10" fill="#f8fafc" stroke="#90caf9" stroke-width="1.6"/>';
        s += '<text x="160" y="89" text-anchor="middle" font-size="14" font-weight="900" fill="#143a57">' + esc(eqStr) + '</text></svg>';
      }
      return s;
    }
    var lx = Number(props.leftX) || 0, lc = Number(props.leftC) || 0;
    var rx = Number(props.rightX) || 0, rc = Number(props.rightC) || 0;
    var expandN = (Number(props.expandN) || 0) >= 2 ? (Number(props.expandN) | 0) : 0;
    var expandC = Number(props.expandC) || 0;
    var groups = Array.isArray(props.leftXGroups) && props.leftXGroups.length >= 2 ? props.leftXGroups : null;
    var combineOp = props.combineOp || '+';
    if (!expandN && !groups && lx === 1 && lc === 0 && rx === 0 && rc === 0) return '';
    function panItems(xn, cn) {
      var arr = [], k;
      for (k = 0; k < Math.min(xn, 9); k++) arr.push({ t: 'x', g: 0 });
      if (cn > 14) {
        for (k = 0; k < Math.floor(cn / 10); k++) arr.push({ t: '10' });
        for (k = 0; k < (cn % 10); k++) arr.push({ t: '1' });
      } else if (cn > 0) {
        for (k = 0; k < cn; k++) arr.push({ t: '1' });
      } else if (cn < 0) {
        var hl = -cn;
        if (hl > 8) {
          for (k = 0; k < Math.floor(hl / 10); k++) arr.push({ t: 'h10' });
          for (k = 0; k < (hl % 10); k++) arr.push({ t: 'h' });
        } else {
          for (k = 0; k < hl; k++) arr.push({ t: 'h' });
        }
      }
      return arr;
    }
    function groupedItems(grps, op, cn) {
      var arr = [], gi, k, isSub = (op === '−' || op === '-');
      for (gi = 0; gi < grps.length; gi++) {
        if (gi > 0) arr.push({ t: 'sep', op: isSub ? '−' : '+' });
        var cnt = Math.min(Number(grps[gi]) || 0, 9);
        for (k = 0; k < cnt; k++) arr.push({ t: 'x', g: gi, sub: gi > 0 && isSub });
      }
      if (cn !== 0) {
        var extra = panItems(0, cn);
        for (k = 0; k < extra.length; k++) arr.push(extra[k]);
      }
      return arr;
    }
    var lL = groups ? groupedItems(groups, combineOp, lc) : panItems(lx, lc);
    var rL = panItems(rx, rc);
    var lRows = Math.max(1, Math.ceil(lL.length / 5)), rRows = Math.max(1, Math.ceil(rL.length / 5));
    var rows = Math.max(lRows, rRows);
    var BY = 24;
    var pY = expandN
      ? Math.max(96, BY + 16 + Math.max(expandN * 25 + 14, (rRows - 1) * 20 + 30))
      : Math.max(88, BY + 18 + 28 + (rows - 1) * 20);
    var bY = pY + 34, H = bY + 12;
    function drawParenPan(cx, copies, innerC) {
      var g = '<line x1="' + cx + '" y1="' + BY + '" x2="' + cx + '" y2="' + (pY - 9) + '" stroke="#546e7a" stroke-width="2.2"/>' +
        '<ellipse cx="' + cx + '" cy="' + pY + '" rx="64" ry="9" fill="#e2e8f0" stroke="#334155" stroke-width="1.8"/>';
      var neg = innerC < 0, absC = Math.abs(innerC), cmp = absC > 5, maxD = Math.min(absC, 5);
      var rowH = 25, top = pY - 12 - copies * rowH, gi, k;
      for (gi = 0; gi < copies; gi++) {
        var w = Math.min(124, cmp ? 68 : (25 + maxD * 18 + 7)), gx = cx - w / 2, by = top + gi * rowH, bx = gx + 5;
        g += '<rect x="' + gx + '" y="' + by + '" width="' + w + '" height="22" rx="6" fill="#f8fafc" stroke="#1565c0" stroke-width="1.5" stroke-dasharray="4 2"/>';
        g += '<rect x="' + bx + '" y="' + (by + 2.5) + '" width="17" height="17" rx="4" fill="#1976d2" stroke="#0d47a1" stroke-width="1.3"/>' +
          '<text x="' + (bx + 8.5) + '" y="' + (by + 15) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">' + esc(vn) + '</text>';
        if (cmp) {
          g += '<text x="' + (bx + 41) + '" y="' + (by + 15) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + (neg ? '#1d4ed8' : '#b45309') + '">' + (neg ? '− ' : '+ ') + absC + '</text>';
        } else {
          for (k = 0; k < maxD; k++) {
            var dx = gx + 33 + k * 18;
            g += neg
              ? '<circle cx="' + dx + '" cy="' + (by + 11) + '" r="7.5" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.3" stroke-dasharray="3 2"/><text x="' + dx + '" y="' + (by + 14.5) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1d4ed8">−</text>'
              : '<circle cx="' + dx + '" cy="' + (by + 11) + '" r="7.5" fill="#fde68a" stroke="#d97706" stroke-width="1.3"/><text x="' + dx + '" y="' + (by + 14.5) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#143a57">1</text>';
          }
        }
      }
      return g;
    }
    function drawPan(cx, list) {
      var g = '<line x1="' + cx + '" y1="' + BY + '" x2="' + cx + '" y2="' + (pY - 9) + '" stroke="#546e7a" stroke-width="2.2"/>' +
        '<ellipse cx="' + cx + '" cy="' + pY + '" rx="62" ry="9" fill="#e2e8f0" stroke="#334155" stroke-width="1.8"/>';
      for (var i = 0; i < list.length; i++) {
        var r = Math.floor(i / 5), c2 = i % 5, rc2 = Math.min(5, list.length - r * 5);
        var bx = cx - (rc2 * 22) / 2 + c2 * 22 + 1, by = pY - 26 - r * 20, it = list[i];
        if (it.t === 'sep') {
          g += '<text x="' + (bx + 9) + '" y="' + (by + 13) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#b91c1c">' + esc(it.op || '+') + '</text>';
        } else if (it.t === 'x') {
          if (it.sub) {
            g += '<rect x="' + bx + '" y="' + by + '" width="18" height="17" rx="4" fill="#f3e8ff" stroke="#6b21a8" stroke-width="1.4" stroke-dasharray="3 2"/>' +
              '<text x="' + (bx + 9) + '" y="' + (by + 12.5) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#6b21a8">' + esc(vn) + '</text>';
          } else {
            var xFill = it.g === 1 ? '#5e35b1' : '#1976d2', xStroke = it.g === 1 ? '#311b92' : '#0d47a1';
            g += '<rect x="' + bx + '" y="' + by + '" width="18" height="17" rx="4" fill="' + xFill + '" stroke="' + xStroke + '" stroke-width="1.4"/>' +
              '<text x="' + (bx + 9) + '" y="' + (by + 12.5) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">' + esc(vn) + '</text>';
          }
        } else if (it.t === '10') {
          g += '<rect x="' + (bx - 1) + '" y="' + by + '" width="20" height="17" rx="4" fill="#fbbf24" stroke="#d97706" stroke-width="1.4"/>' +
            '<text x="' + (bx + 9) + '" y="' + (by + 12.5) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#143a57">10</text>';
        } else if (it.t === 'h10') {
          g += '<rect x="' + (bx - 1) + '" y="' + by + '" width="20" height="17" rx="4" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.4" stroke-dasharray="3 2"/>' +
            '<text x="' + (bx + 9) + '" y="' + (by + 12.5) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1d4ed8">−10</text>';
        } else if (it.t === 'h') {
          g += '<circle cx="' + (bx + 9) + '" cy="' + (by + 8.5) + '" r="8.5" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.4" stroke-dasharray="3 2"/>' +
            '<text x="' + (bx + 9) + '" y="' + (by + 12) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">−</text>';
        } else {
          g += '<circle cx="' + (bx + 9) + '" cy="' + (by + 8.5) + '" r="8.5" fill="#fde68a" stroke="#d97706" stroke-width="1.4"/>' +
            '<text x="' + (bx + 9) + '" y="' + (by + 12) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#143a57">1</text>';
        }
      }
      return g;
    }
    return '<svg class="ws-svg" viewBox="0 0 300 ' + H + '" role="img" aria-label="Balance scale">' +
      '<line x1="36" y1="' + BY + '" x2="264" y2="' + BY + '" stroke="#143a57" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="150" cy="' + BY + '" r="5" fill="#143a57"/>' +
      '<polygon points="150,' + BY + ' 135,' + bY + ' 165,' + bY + '" fill="#94a3b8" stroke="#143a57" stroke-width="1.8"/>' +
      '<rect x="116" y="' + bY + '" width="68" height="7" rx="3" fill="#143a57"/>' +
      (expandN ? drawParenPan(78, expandN, expandC) : drawPan(78, lL)) + drawPan(222, rL) + '</svg>';
  }

  function renderVolumeLayers(props, lang) {
    function tV(tc, sc, en) { return lang === 'en' ? en : (lang === 'sc' ? sc : tc); }
    function iso(i, j, k, hw, hh, d) { return [(i - j) * hw, (i + j) * hh - k * d]; }
    function pStr(arr) { return arr.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
    function drawOne(cfg, ox, accent) {
      var L = Number(cfg.length) || 4, W = Number(cfg.width) || 3, H = Number(cfg.height) || 2;
      var u = cfg.unit === 'm' ? 'm' : 'cm', u2 = u + '²', u3 = u + '³';
      var unk = cfg.unknown || '', cut = cfg.cutout || null;
      var maxD = Math.max(L, W, H, 1);
      var sL = (L === W && W === H) ? 2.8 : Math.max(1.6, Math.min(4.2, 1.2 + (L / maxD) * 2.8));
      var sW = (L === W && W === H) ? 2.8 : Math.max(1.4, Math.min(3.4, 1.1 + (W / maxD) * 2.2));
      var sH = (L === W && W === H) ? 2.8 : Math.max(1.3, Math.min(3.2, 1.0 + (H / maxD) * 2.1));
      var hw = 15, hh = 8.5, d = 14;
      function P(i, j, k) { var q = iso(i, j, k, hw, hh, d); return [q[0] + ox, q[1]]; }
      var p000 = P(0,0,0), pL00 = P(sL,0,0), pLW0 = P(sL,sW,0), p0W0 = P(0,sW,0);
      var p00H = P(0,0,sH), pL0H = P(sL,0,sH), pLWH = P(sL,sW,sH), p0WH = P(0,sW,sH);
      var fTop = accent ? '#dbeafe' : '#dcfce7', fLeft = accent ? '#93c5fd' : '#86efac', fRight = accent ? '#60a5fa' : '#4ade80';
      var st = accent ? '#1e40af' : '#166534';
      var g = '';
      if (cut && cut.length > 0 && cut.width > 0 && cut.height > 0) {
        var cL = Math.max(0.65, Math.min(sL * 0.55, sL * (cut.length / L)));
        var cW = Math.max(0.65, Math.min(sW * 0.55, sW * (cut.width / W)));
        var cH = Math.max(0.65, Math.min(sH * 0.62, sH * (cut.height / H)));
        var x0 = sL - cL, y0 = sW - cW, z0 = sH - cH;
        g += '<polygon points="' + pStr([p0W0, pLW0, P(sL,sW,z0), P(x0,sW,z0), P(x0,sW,sH), p0WH]) + '" fill="' + fLeft + '" stroke="' + st + '" stroke-width="1.4" stroke-linejoin="round"/>';
        g += '<polygon points="' + pStr([pLW0, pL00, pL0H, P(sL,y0,sH), P(sL,y0,z0), P(sL,sW,z0)]) + '" fill="' + fRight + '" stroke="' + st + '" stroke-width="1.4" stroke-linejoin="round"/>';
        g += '<polygon points="' + pStr([p00H, pL0H, P(sL,y0,sH), P(x0,y0,sH), P(x0,sW,sH), p0WH]) + '" fill="' + fTop + '" stroke="' + st + '" stroke-width="1.4" stroke-linejoin="round"/>';
        g += '<polygon points="' + pStr([P(x0,y0,sH), P(x0,sW,sH), P(x0,sW,z0), P(x0,y0,z0)]) + '" fill="' + fRight + '" stroke="' + st + '" stroke-width="1.1"/>';
        g += '<polygon points="' + pStr([P(x0,y0,sH), P(sL,y0,sH), P(sL,y0,z0), P(x0,y0,z0)]) + '" fill="' + fLeft + '" stroke="' + st + '" stroke-width="1.1"/>';
        g += '<polygon points="' + pStr([P(x0,y0,z0), P(sL,y0,z0), P(sL,sW,z0), P(x0,sW,z0)]) + '" fill="' + fTop + '" stroke="' + st + '" stroke-width="1.1"/>';
        [[P(x0,sW,sH), pLWH], [P(sL,y0,sH), pLWH], [P(sL,sW,z0), pLWH]].forEach(function (ln) {
          g += '<line x1="' + ln[0][0].toFixed(1) + '" y1="' + ln[0][1].toFixed(1) + '" x2="' + ln[1][0].toFixed(1) + '" y2="' + ln[1][1].toFixed(1) + '" stroke="#c2410c" stroke-width="1.4" stroke-dasharray="3.5 2.5"/>';
        });
        var cTagW = P(sL, y0, sH);
        g += '<text x="' + (cTagW[0] + 10).toFixed(1) + '" y="' + (cTagW[1] - 8).toFixed(1) + '" text-anchor="start" font-size="9" font-weight="900" fill="#c2410c" paint-order="stroke" stroke="#ffffff" stroke-width="3" stroke-linejoin="round">' + esc(tV('切去', '切去', 'Cut') + ' ' + cut.length + '·' + cut.width + '·' + cut.height + u) + '</text>';
      } else {
        g += '<polygon points="' + pStr([p0WH, pLWH, pLW0, p0W0]) + '" fill="' + fLeft + '" stroke="' + st + '" stroke-width="1.4" stroke-linejoin="round"/>';
        g += '<polygon points="' + pStr([pL0H, pLWH, pLW0, pL00]) + '" fill="' + fRight + '" stroke="' + st + '" stroke-width="1.4" stroke-linejoin="round"/>';
        g += '<polygon points="' + pStr([p00H, pL0H, pLWH, p0WH]) + '" fill="' + fTop + '" stroke="' + st + '" stroke-width="1.4" stroke-linejoin="round"/>';
        g += '<line x1="' + p000[0].toFixed(1) + '" y1="' + p000[1].toFixed(1) + '" x2="' + p00H[0].toFixed(1) + '" y2="' + p00H[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="3 2.5"/>';
        g += '<line x1="' + p000[0].toFixed(1) + '" y1="' + p000[1].toFixed(1) + '" x2="' + pL00[0].toFixed(1) + '" y2="' + pL00[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="3 2.5"/>';
        g += '<line x1="' + p000[0].toFixed(1) + '" y1="' + p000[1].toFixed(1) + '" x2="' + p0W0[0].toFixed(1) + '" y2="' + p0W0[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="3 2.5"/>';
        // Countable cube subdivision lines for small cm³ solids
        if (!cfg.baseArea && !unk && u === 'cm' && L <= 6 && W <= 6 && H <= 6 && L * W * H <= 64 && L === Math.floor(L) && W === Math.floor(W) && H === Math.floor(H)) {
          var ci;
          for (ci = 1; ci < L; ci++) {
            var a1 = P(sL * ci / L, 0, sH), b1 = P(sL * ci / L, sW, sH), c1 = P(sL * ci / L, sW, 0);
            g += '<line x1="' + a1[0].toFixed(1) + '" y1="' + a1[1].toFixed(1) + '" x2="' + b1[0].toFixed(1) + '" y2="' + b1[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.38" stroke-width="0.8"/>';
            g += '<line x1="' + b1[0].toFixed(1) + '" y1="' + b1[1].toFixed(1) + '" x2="' + c1[0].toFixed(1) + '" y2="' + c1[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.38" stroke-width="0.8"/>';
          }
          for (ci = 1; ci < W; ci++) {
            var a2 = P(0, sW * ci / W, sH), b2 = P(sL, sW * ci / W, sH), c2 = P(sL, sW * ci / W, 0);
            g += '<line x1="' + a2[0].toFixed(1) + '" y1="' + a2[1].toFixed(1) + '" x2="' + b2[0].toFixed(1) + '" y2="' + b2[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.38" stroke-width="0.8"/>';
            g += '<line x1="' + b2[0].toFixed(1) + '" y1="' + b2[1].toFixed(1) + '" x2="' + c2[0].toFixed(1) + '" y2="' + c2[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.38" stroke-width="0.8"/>';
          }
          for (ci = 1; ci < H; ci++) {
            var a3 = P(0, sW, sH * ci / H), b3 = P(sL, sW, sH * ci / H), c3 = P(sL, 0, sH * ci / H);
            g += '<line x1="' + a3[0].toFixed(1) + '" y1="' + a3[1].toFixed(1) + '" x2="' + b3[0].toFixed(1) + '" y2="' + b3[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.38" stroke-width="0.8"/>';
            g += '<line x1="' + b3[0].toFixed(1) + '" y1="' + b3[1].toFixed(1) + '" x2="' + c3[0].toFixed(1) + '" y2="' + c3[1].toFixed(1) + '" stroke="' + st + '" stroke-opacity="0.38" stroke-width="0.8"/>';
          }
        }
      }
      var lPt = P(sL / 2, sW, 0), wPt = P(sL, sW / 2, 0), hPt = P(sL, 0, sH / 2);
      var lT = (unk === 'length' || unk === 'edge') ? ('?' + u) : (L + u);
      var wT = (unk === 'width' || unk === 'edge') ? ('?' + u) : (W + u);
      var hT = (unk === 'height' || unk === 'edge') ? ('?' + u) : (H + u);
      if (cfg.baseArea) {
        var cTop = P(sL / 2, sW / 2, sH);
        g += '<text x="' + cTop[0].toFixed(1) + '" y="' + (cTop[1] + 3).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="900" fill="#166534">' + esc(tV('底面積 ', '底面积 ', 'Base ') + cfg.baseArea + u2) + '</text>';
        g += '<text x="' + (hPt[0] + 6).toFixed(1) + '" y="' + (hPt[1] + 3).toFixed(1) + '" text-anchor="start" font-size="10" font-weight="900" fill="' + (unk === 'height' ? '#b91c1c' : '#143a57') + '">' + esc(hT) + '</text>';
      } else {
        g += '<text x="' + (lPt[0] - 5).toFixed(1) + '" y="' + (lPt[1] + 12).toFixed(1) + '" text-anchor="end" font-size="9.8" font-weight="900" fill="' + ((unk === 'length' || unk === 'edge') ? '#b91c1c' : '#143a57') + '">' + esc(lT) + '</text>';
        g += '<text x="' + (wPt[0] + 5).toFixed(1) + '" y="' + (wPt[1] + 12).toFixed(1) + '" text-anchor="start" font-size="9.8" font-weight="900" fill="' + ((unk === 'width' || unk === 'edge') ? '#b91c1c' : '#143a57') + '">' + esc(wT) + '</text>';
        g += '<text x="' + (hPt[0] + 6).toFixed(1) + '" y="' + (hPt[1] + 3).toFixed(1) + '" text-anchor="start" font-size="9.8" font-weight="900" fill="' + ((unk === 'height' || unk === 'edge') ? '#b91c1c' : '#143a57') + '">' + esc(hT) + '</text>';
      }
      var xs = [p000[0], pL00[0], pLW0[0], p0W0[0], p00H[0], pL0H[0], pLWH[0], p0WH[0]];
      var ys = [p000[1], pL00[1], pLW0[1], p0W0[1], p00H[1], pL0H[1], pLWH[1], p0WH[1]];
      var maxY = Math.max.apply(null, ys);
      if (cfg.givenVol != null) {
        g += '<text x="' + ox.toFixed(1) + '" y="' + (maxY + 25).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#b91c1c">' + esc(tV('體積 = ', '体积 = ', 'V = ') + cfg.givenVol + ' ' + u3) + '</text>';
        maxY += 16;
      }
      return { svg: g, minX: Math.min.apply(null, xs) - 34, maxX: Math.max.apply(null, xs) + 38, minY: Math.min.apply(null, ys) - 18, maxY: maxY + 20 };
    }
    if (Array.isArray(props.parts) && props.parts.length >= 2) {
      var list = props.parts.slice(0, 3), body = '', ox = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (var pi = 0; pi < list.length; pi++) {
        if (pi > 0) {
          body += '<text x="' + (ox - 68).toFixed(1) + '" y="14" text-anchor="middle" font-size="16" font-weight="900" fill="#2f7fbf">+</text>';
        }
        var part = list[pi] || {};
        if (!part.unit && props.unit) part = Object.assign({ unit: props.unit }, part);
        var res = drawOne(part, ox, pi % 2 === 1);
        body += res.svg;
        if (res.minX < minX) minX = res.minX;
        if (res.maxX > maxX) maxX = res.maxX;
        if (res.minY < minY) minY = res.minY;
        if (res.maxY > maxY) maxY = res.maxY;
        ox += 145;
      }
      return '<svg class="ws-svg" viewBox="' + minX.toFixed(1) + ' ' + minY.toFixed(1) + ' ' + (maxX - minX).toFixed(1) + ' ' + (maxY - minY).toFixed(1) + '" role="img" aria-label="Composite 3D solid">' + body + '</svg>';
    }
    var r = drawOne(props, 0, false);
    return '<svg class="ws-svg ws-svg-sm" viewBox="' + r.minX.toFixed(1) + ' ' + r.minY.toFixed(1) + ' ' + (r.maxX - r.minX).toFixed(1) + ' ' + (r.maxY - r.minY).toFixed(1) + '" role="img" aria-label="3D solid">' + r.svg + '</svg>';
  }

  /* 16. 3-D solids, cross-sections & nets (5S2, print-friendly & anti-spoiler) */
  function renderSolidId(props, lang) {
    var AL = { box:'cuboid', rectangular_prism:'cuboid', triPrism:'tri_prism', triangular_prism:'tri_prism', prism:'tri_prism', pyramid:'square_pyramid', sq_pyramid:'square_pyramid', pentagonal_prism:'penta_prism', hexagonal_prism:'hex_prism', triangular_pyramid:'tri_pyramid', tetrahedron:'tri_pyramid', pentagonal_pyramid:'penta_pyramid', hexagonal_pyramid:'hex_pyramid' };
    var key = String((props && props.solid) || 'cuboid');
    key = AL[key] || key;
    function pr(x, y, z, ox, oy, s) { return { x: ox + x * s + z * s * 0.42, y: oy - y * s - z * s * 0.28 }; }
    function pts(a) { return a.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' '); }
    function poly(a, f, ex) { return '<polygon points="' + pts(a) + '" fill="' + (f || '#dbeafe') + '" stroke="#1e3a8a" stroke-width="1.8" stroke-linejoin="round"' + (ex || '') + '/>'; }
    function ln(a, b, d) { return '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="#1e3a8a" stroke-width="' + (d ? '1.3" stroke-dasharray="4 3" opacity="0.55' : '1.8') + '"/>'; }
    function boxC(dx, dy, dz, ox, oy, s) {
      return [pr(0,0,0,ox,oy,s),pr(dx,0,0,ox,oy,s),pr(dx,dy,0,ox,oy,s),pr(0,dy,0,ox,oy,s),pr(0,0,dz,ox,oy,s),pr(dx,0,dz,ox,oy,s),pr(dx,dy,dz,ox,oy,s),pr(0,dy,dz,ox,oy,s)];
    }
    function ring(cx, cz, r, y, n, ox, oy, s, a0) {
      var o = [], i, a;
      for (i = 0; i < n; i++) { a = (a0 || 0) + (i / n) * Math.PI * 2; o.push(pr(cx + r * Math.cos(a), y, cz + r * Math.sin(a), ox, oy, s)); }
      return o;
    }
    function drawBox(dx, dy, dz, ox, oy, s) {
      var v = boxC(dx, dy, dz, ox, oy, s);
      return ln(v[0],v[4],1) + ln(v[4],v[5],1) + ln(v[4],v[7],1) +
        poly([v[3],v[2],v[6],v[7]],'#bfdbfe',' opacity=".92"') +
        poly([v[1],v[5],v[6],v[2]],'#93c5fd',' opacity=".88"') +
        poly([v[0],v[1],v[2],v[3]],'#eff6ff',' opacity=".96"') +
        ln(v[0],v[1]) + ln(v[1],v[2]) + ln(v[2],v[3]) + ln(v[3],v[0]) +
        ln(v[1],v[5]) + ln(v[5],v[6]) + ln(v[6],v[2]) + ln(v[3],v[7]) + ln(v[7],v[6]);
    }
    function drawN(n, isPyr) {
      var oy = isPyr ? 168 : 166, s = isPyr ? 56 : 54, r = isPyr ? 0.6 : 0.56, h = isPyr ? 1.28 : 1.18, a0 = -Math.PI / 2 + Math.PI / n;
      var b = ring(0.65,0.55,r,0,n,46,oy,s,a0), tp = isPyr ? pr(0.65,h,0.55,46,oy,s) : ring(0.65,0.55,r,h,n,46,oy,s,a0);
      var o = poly(b, '#bfdbfe', isPyr ? ' opacity=".7"' : ' opacity=".35" stroke-dasharray="4 3"'), fs = [], i, j;
      for (i = 0; i < n; i++) { j = (i + 1) % n; fs.push({ i: i, j: j, z: Math.sin(a0 + i * 6.2832 / n) + Math.sin(a0 + j * 6.2832 / n) }); }
      fs.sort(function (u, v) { return v.z - u.z; });
      fs.forEach(function (f) {
        var col = f.z < -0.5 ? '#eff6ff' : '#93c5fd';
        if (isPyr) o += f.z <= 0.35 ? poly([b[f.i], b[f.j], tp], col, ' opacity=".9"') : ln(b[f.i], tp, 1);
        else o += f.z > 0.25 ? ln(b[f.i], tp[f.i], 1) : poly([b[f.i], b[f.j], tp[f.j], tp[f.i]], col, ' opacity=".93"');
      });
      if (isPyr) { for (i = 0; i < n; i++) o += ln(b[i], tp); return o; }
      return o + poly(tp, '#bfdbfe', ' opacity=".95"');
    }
    function drawTri(isPyr) {
      var s = isPyr ? 58 : 56, A = pr(0,0,0,40,172,s), B = pr(isPyr?1.3:1.25,0,0,40,172,s), C = pr(isPyr?0.65:0.62,0,1.05,40,172,s);
      if (isPyr) {
        var ap = pr(0.65,1.28,0.36,40,172,s);
        return ln(A,C,1) + ln(C,B,1) + poly([A,B,C],'#bfdbfe',' opacity=".55"') + poly([B,C,ap],'#93c5fd',' opacity=".85"') + poly([A,B,ap],'#eff6ff',' opacity=".92"') + ln(A,ap) + ln(B,ap) + ln(C,ap);
      }
      var A2 = pr(0,1.2,0,40,172,s), B2 = pr(1.25,1.2,0,40,172,s), C2 = pr(0.62,1.2,1.05,40,172,s);
      return ln(A,C,1) + ln(C,B,1) + poly([A2,B2,C2],'#bfdbfe',' opacity=".92"') + poly([B,B2,C2,C],'#93c5fd',' opacity=".85"') + poly([A,B,B2,A2],'#eff6ff',' opacity=".95"') + ln(A,B) + ln(B,B2) + ln(B2,A2) + ln(A2,A) + ln(A2,C2) + ln(B2,C2);
    }
    function drawSqPyr() {
      var b = [pr(0,0,0,48,172,58),pr(1.15,0,0,48,172,58),pr(1.15,0,1.15,48,172,58),pr(0,0,1.15,48,172,58)], ap = pr(0.575,1.22,0.575,48,172,58);
      return poly(b,'#bfdbfe',' opacity=".85"') + poly([b[0],b[1],ap],'#eff6ff',' opacity=".9"') + poly([b[1],b[2],ap],'#93c5fd',' opacity=".85"') + ln(b[0],ap) + ln(b[1],ap) + ln(b[2],ap) + ln(b[3],ap);
    }
    function drawRound(isCone) {
      var oy = isCone ? 176 : 172, r = isCone ? 0.58 : 0.5, h = isCone ? 1.42 : 1.32;
      var bot = ring(0.55,0.5,r,0,28,52,oy,56), L = pr(0.55-r,0,0.5,52,oy,56), R = pr(0.55+r,0,0.5,52,oy,56);
      if (isCone) {
        var ap = pr(0.55,h,0.5,52,oy,56);
        return poly(bot,'#bfdbfe',' opacity=".9"') + '<path d="M'+L.x.toFixed(1)+','+L.y.toFixed(1)+' L'+ap.x.toFixed(1)+','+ap.y.toFixed(1)+' L'+R.x.toFixed(1)+','+R.y.toFixed(1)+'Z" fill="#eff6ff" stroke="#1e3a8a" stroke-width="1.8" opacity=".86"/>';
      }
      var LT = pr(0.55-r,h,0.5,52,oy,56), RT = pr(0.55+r,h,0.5,52,oy,56);
      return poly(bot,'#bfdbfe',' opacity=".85"') + '<path d="M'+L.x.toFixed(1)+','+L.y.toFixed(1)+' L'+LT.x.toFixed(1)+','+LT.y.toFixed(1)+' L'+RT.x.toFixed(1)+','+RT.y.toFixed(1)+' L'+R.x.toFixed(1)+','+R.y.toFixed(1)+'Z" fill="#eff6ff" stroke="#1e3a8a" stroke-width="1.8" opacity=".9"/>' + poly(ring(0.55,0.5,r,h,28,52,oy,56),'#bfdbfe',' opacity=".95"');
    }
    var body = '';
    if (props.mode === 'net') {
      var L = Array.isArray(props.netLabels) ? props.netLabels : [];
      var nk = String(props.netKind || 'cross').toLowerCase(), valid = props.netValid !== false;
      function cells(list, sz) {
        return list.map(function (c, i) {
          var lb = L[i];
          return '<rect x="'+c[0]+'" y="'+c[1]+'" width="'+sz+'" height="'+sz+'" fill="'+(c[2]||'#dbeafe')+'" stroke="#334155" stroke-width="1.5"/>' +
            (lb ? '<text x="'+(c[0]+sz/2)+'" y="'+(c[1]+sz/2+5)+'" text-anchor="middle" font-size="13" font-weight="800" fill="#1e293b">'+esc(lb)+'</text>' : '');
        }).join('');
      }
      if (valid && key === 'tri_prism') body = '<g stroke="#334155" stroke-width="1.5"><rect x="34" y="64" width="44" height="62" fill="#dbeafe"/><rect x="78" y="64" width="44" height="62" fill="#bbf7d0"/><rect x="122" y="64" width="44" height="62" fill="#dbeafe"/><polygon points="78,64 122,64 100,26" fill="#fde68a"/><polygon points="78,126 122,126 100,164" fill="#fde68a"/></g>';
      else if (valid && key === 'square_pyramid') body = '<g stroke="#334155" stroke-width="1.5"><rect x="78" y="76" width="44" height="44" fill="#bbf7d0"/><polygon points="78,76 122,76 100,32" fill="#dbeafe"/><polygon points="78,120 122,120 100,164" fill="#dbeafe"/><polygon points="78,76 78,120 34,98" fill="#dbeafe"/><polygon points="122,76 122,120 166,98" fill="#dbeafe"/></g>';
      else if (valid && key === 'cylinder') body = '<g stroke="#334155" stroke-width="1.5"><rect x="44" y="64" width="112" height="58" fill="#bbf7d0"/><circle cx="100" cy="40" r="24" fill="#dbeafe"/><circle cx="100" cy="146" r="24" fill="#fde68a"/></g>';
      else if (valid && key === 'cone') body = '<g stroke="#334155" stroke-width="1.5"><path d="M100,28 L156,104 A68,68 0 0,1 44,104 Z" fill="#dbeafe"/><circle cx="100" cy="140" r="24" fill="#bbf7d0"/></g>';
      else if (!valid) {
        if (nk === 'strip') body = cells([[16,86,'#fee2e2'],[44,86,'#fee2e2'],[72,86,'#fee2e2'],[100,86,'#fee2e2'],[128,86,'#fee2e2'],[156,86,'#fee2e2']],28);
        else if (nk === 'tian') body = cells([[52,52,'#fee2e2'],[84,52,'#fecaca'],[52,84,'#fecaca'],[84,84,'#fee2e2'],[116,84],[116,116]],32);
        else if (nk === 'five') body = cells([[84,24],[52,56],[84,56,'#fecaca'],[116,56],[84,88]],32);
        else body = cells([[84,12],[56,40],[84,40,'#fecaca'],[112,40],[84,68],[84,96],[84,124,'#fca5a5']],28);
      } else if (nk === 'z') body = cells([[36,36],[68,36],[68,68,'#bbf7d0'],[100,68],[100,100],[132,100,'#fde68a']],32);
      else if (nk === 't') body = cells([[52,24],[84,24,'#bbf7d0'],[116,24],[84,56],[84,88,'#fde68a'],[84,120]],32);
      else if (key === 'cuboid') body = '<g stroke="#334155" stroke-width="1.5"><rect x="64" y="22" width="44" height="28" fill="#dbeafe"/><rect x="36" y="50" width="28" height="36" fill="#eff6ff"/><rect x="64" y="50" width="44" height="36" fill="#bbf7d0"/><rect x="108" y="50" width="28" height="36" fill="#eff6ff"/><rect x="136" y="50" width="44" height="36" fill="#dbeafe"/><rect x="64" y="86" width="44" height="28" fill="#fde68a"/></g>';
      else body = cells([[84,20],[20,52],[52,52],[84,52,'#bbf7d0'],[116,52],[84,84,'#fde68a']],32);
    } else {
      var S = {
        cuboid: function () { return drawBox(1.7,0.85,1.12,36,170,54); },
        cube: function () { return drawBox(1,1,1,48,168,70); },
        tri_prism: function () { return drawTri(0); },
        penta_prism: function () { return drawN(5,0); },
        hex_prism: function () { return drawN(6,0); },
        tri_pyramid: function () { return drawTri(1); },
        square_pyramid: drawSqPyr,
        penta_pyramid: function () { return drawN(5,1); },
        hex_pyramid: function () { return drawN(6,1); },
        cylinder: function () { return drawRound(0); },
        cone: function () { return drawRound(1); },
        sphere: function () { return '<circle cx="100" cy="96" r="48" fill="#eff6ff" stroke="#1e3a8a" stroke-width="1.8"/><ellipse cx="100" cy="96" rx="48" ry="16" fill="none" stroke="#1e3a8a" stroke-width="1.5" stroke-dasharray="5 3"/>'; }
      };
      body = (S[key] || S.cuboid)();
      if (props.cut || props.cutPlane) {
        var pl = props.cutPlane || 'horizontal';
        function cutP(a) { return '<polygon points="' + pts(a) + '" fill="rgba(251,146,60,.36)" stroke="#ea580c" stroke-width="2.3" stroke-dasharray="5 3" stroke-linejoin="round"/>'; }
        if (key === 'sphere') body += pl === 'offset' ? '<circle cx="100" cy="74" r="30" fill="rgba(251,146,60,.32)" stroke="#ea580c" stroke-width="2.3"/>' : '<circle cx="100" cy="96" r="40" fill="rgba(251,146,60,.32)" stroke="#ea580c" stroke-width="2.3"/>';
        else if (key === 'cylinder') body += pl === 'vertical' ? cutP([pr(0.05,0,0.5,52,172,56),pr(1.05,0,0.5,52,172,56),pr(1.05,1.32,0.5,52,172,56),pr(0.05,1.32,0.5,52,172,56)]) : cutP(ring(0.55,0.5,0.5,0.66,28,52,172,56));
        else if (key === 'cone') body += pl === 'vertical' ? cutP([pr(0.55,1.42,0.5,52,176,56),pr(-0.03,0,0.5,52,176,56),pr(1.13,0,0.5,52,176,56)]) : cutP(ring(0.55,0.5,0.32,0.62,24,52,176,56));
        else if (key === 'tri_prism') {
          if (pl === 'vertical') { var zC = 0.36, tC = zC / 1.05, xL = 0.62 * tC, xR = 1.25 + (0.62 - 1.25) * tC; body += cutP([pr(xL,0,zC,40,172,56),pr(xR,0,zC,40,172,56),pr(xR,1.2,zC,40,172,56),pr(xL,1.2,zC,40,172,56)]); }
          else body += cutP([pr(0,0.6,0,40,172,56),pr(1.25,0.6,0,40,172,56),pr(0.62,0.6,1.05,40,172,56)]);
        } else if (key === 'penta_prism' || key === 'hex_prism') {
          var nn = key[0] === 'p' ? 5 : 6;
          body += pl === 'vertical' ? cutP([pr(0.15,0,0.55,46,166,54),pr(1.15,0,0.55,46,166,54),pr(1.15,1.18,0.55,46,166,54),pr(0.15,1.18,0.55,46,166,54)]) : cutP(ring(0.65,0.55,0.56,0.59,nn,46,166,54,-Math.PI/2+Math.PI/nn));
        } else if (key === 'square_pyramid') {
          body += pl === 'vertical' ? cutP([pr(0.575,1.22,0.575,48,172,58),pr(0,0,0.575,48,172,58),pr(1.15,0,0.575,48,172,58)]) : cutP([pr(0.22,0.55,0.22,48,172,58),pr(0.93,0.55,0.22,48,172,58),pr(0.93,0.55,0.93,48,172,58),pr(0.22,0.55,0.93,48,172,58)]);
        } else if (key === 'tri_pyramid') {
          body += pl === 'vertical' ? cutP([pr(0.65,1.28,0.36,40,172,58),pr(0.32,0,0,40,172,58),pr(0.65,0,1.05,40,172,58)]) : cutP([pr(0.32,0.62,0.18,40,172,58),pr(0.98,0.62,0.18,40,172,58),pr(0.65,0.62,0.7,40,172,58)]);
        } else if (key === 'penta_pyramid' || key === 'hex_pyramid') {
          var pn = key[0] === 'p' ? 5 : 6;
          body += pl === 'vertical' ? cutP([pr(0.65,1.28,0.55,46,168,56),pr(0.1,0,0.55,46,168,56),pr(1.2,0,0.55,46,168,56)]) : cutP(ring(0.65,0.55,0.32,0.6,pn,46,168,56,-Math.PI/2+Math.PI/pn));
        } else {
          var isC = key === 'cube', dx = isC ? 1 : 1.7, dy = isC ? 1 : 0.85, dz = isC ? 1 : 1.12, bx = isC ? 48 : 36, by = isC ? 168 : 170, bs = isC ? 70 : 54;
          body += pl === 'vertical' ? cutP([pr(dx/2,0,0,bx,by,bs),pr(dx/2,0,dz,bx,by,bs),pr(dx/2,dy,dz,bx,by,bs),pr(dx/2,dy,0,bx,by,bs)]) : cutP([pr(0,dy/2,0,bx,by,bs),pr(dx,dy/2,0,bx,by,bs),pr(dx,dy/2,dz,bx,by,bs),pr(0,dy/2,dz,bx,by,bs)]);
        }
      }
    }
    return '<svg class="ws-svg ws-svg-sm" viewBox="8 10 184 176" role="img" aria-label="3-D solid diagram">' + body + '</svg>';
  }

  function renderDecimalShift(vp, lang) {
    var raw = String(vp.value == null ? '' : vp.value).trim();
    var factor = String(vp.factor == null ? '' : vp.factor).trim();
    if (!raw || !factor) return '';
    var op = (vp.op === '÷' || vp.op === '/') ? '÷' : '×';
    var parts = raw.split('.');
    var intPart = parts[0].replace(/[^0-9]/g, '') || '0';
    var fracPart = (parts[1] || '').replace(/[^0-9]/g, '');
    var digitsByPow = {};
    var i;
    for (i = 0; i < intPart.length; i++) {
      digitsByPow[intPart.length - 1 - i] = intPart.charAt(i);
    }
    for (i = 0; i < fracPart.length; i++) {
      digitsByPow[-(i + 1)] = fracPart.charAt(i);
    }
    var maxP = Math.max(0, intPart.length - 1);
    var minP = -fracPart.length;
    var hiP = Math.max(2, maxP);
    if (hiP > 3) hiP = 3;
    var loP = Math.min(-3, minP);
    if (loP < -4) loP = -4;
    if (hiP - loP + 1 > 7) {
      if (op === '÷') hiP = Math.max(maxP, loP + 6);
      else loP = Math.min(minP, hiP - 6);
    }
    var cols = [];
    for (i = hiP; i >= loP; i--) cols.push(i);
    var NAMES = {
      '3': ['千', '千', 'Th'],
      '2': ['百', '百', 'H'],
      '1': ['十', '十', 'T'],
      '0': ['個', '个', 'O'],
      '-1': ['十分', '十分', '1/10'],
      '-2': ['百分', '百分', '1/100'],
      '-3': ['千分', '千分', '1/1000'],
      '-4': ['萬分', '万分', '1/10000']
    };
    var lIdx = lang === 'en' ? 2 : (lang === 'sc' ? 1 : 0);
    var leftX = 12, topY = 26, gridW = 316, colW = gridW / cols.length;
    var hdrH = 22, rowH = 26;
    var body = '';
    var titleText = lang === 'en'
      ? ('Place-value shift grid (' + op + ' ' + factor + ')')
      : (lang === 'sc' ? ('位值移位草稿格（' + op + ' ' + factor + '）') : ('位值移位草稿格（' + op + ' ' + factor + '）'));
    body += '<text x="12" y="17" font-size="10.5" font-weight="700" fill="#1e3a8a">' + esc(titleText) + '</text>';
    body += '<rect x="' + (leftX + gridW - 58) + '" y="4" width="58" height="17" rx="8.5" fill="#eef5fc" stroke="#1d567f" stroke-width="1.2"/>';
    body += '<text x="' + (leftX + gridW - 29) + '" y="16" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">' + esc(op + ' ' + factor) + '</text>';
    body += '<rect x="' + leftX + '" y="' + topY + '" width="' + gridW + '" height="' + hdrH + '" fill="#eef5fc" stroke="#1e3a8a" stroke-width="1.2"/>';
    body += '<rect x="' + leftX + '" y="' + (topY + hdrH) + '" width="' + gridW + '" height="' + rowH + '" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.2"/>';
    body += '<rect x="' + leftX + '" y="' + (topY + hdrH + rowH) + '" width="' + gridW + '" height="' + rowH + '" fill="#fafcff" stroke="#64748b" stroke-width="1" stroke-dasharray="3 2"/>';
    var dotX = null;
    for (i = 0; i < cols.length; i++) {
      var p = cols[i];
      var x = leftX + i * colW;
      var cx = x + colW / 2;
      if (i > 0) {
        var isDotBoundary = (cols[i - 1] === 0 && p === -1);
        if (isDotBoundary) {
          dotX = x;
          body += '<line x1="' + x.toFixed(1) + '" y1="' + topY + '" x2="' + x.toFixed(1) + '" y2="' + (topY + hdrH + rowH * 2) + '" stroke="#b45309" stroke-width="1.6" stroke-dasharray="3 2"/>';
        } else {
          body += '<line x1="' + x.toFixed(1) + '" y1="' + topY + '" x2="' + x.toFixed(1) + '" y2="' + (topY + hdrH + rowH * 2) + '" stroke="#94a3b8" stroke-width="0.9"/>';
        }
      }
      var lbl = (NAMES[String(p)] && NAMES[String(p)][lIdx]) || '';
      body += '<text x="' + cx.toFixed(1) + '" y="' + (topY + 15) + '" text-anchor="middle" font-size="' + (lang === 'en' && p <= -3 ? '8.5' : '9.8') + '" font-weight="700" fill="#1e3a8a">' + esc(lbl) + '</text>';
      if (digitsByPow[p] !== undefined) {
        body += '<text x="' + cx.toFixed(1) + '" y="' + (topY + hdrH + 18.5) + '" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0f172a">' + esc(digitsByPow[p]) + '</text>';
      }
    }
    if (dotX !== null) {
      body += '<circle cx="' + dotX.toFixed(1) + '" cy="' + (topY + hdrH + 19) + '" r="2.7" fill="#b45309"/>';
      body += '<circle cx="' + dotX.toFixed(1) + '" cy="' + (topY + hdrH + rowH + 19) + '" r="2.4" fill="none" stroke="#b45309" stroke-width="1.3"/>';
    }
    var aria = lang === 'en' ? 'Decimal place-value shift grid' : (lang === 'sc' ? '小数位值移位表' : '小數位值移位表');
    return '<svg class="ws-svg" viewBox="0 0 340 108" role="img" aria-label="' + esc(aria) + '">' + body + '</svg>';
  }

  function renderVerticalDiv(vp, lang) {
    if (vp.op !== '÷' && vp.op !== '/') return '';
    var a = String(vp.a == null ? '' : vp.a).trim();
    var b = String(vp.b == null ? '' : vp.b).trim();
    if (!a || !b) return '';
    var hasDecDiv = b.indexOf('.') >= 0;
    var isIntDiv = !hasDecDiv && /^\d+$/.test(a) && /^\d+$/.test(b) && a.length <= 4;
    var body = '';
    if (isIntDiv) {
      var cols = a.length;
      var colW = 28;
      var x0 = 84;
      var xEnd = x0 + cols * colW + 10;
      var allHeads = lang === 'en' ? ['Th', 'H', 'T', 'O'] : (lang === 'sc' ? ['千', '百', '十', '个'] : ['千', '百', '十', '個']);
      var heads = allHeads.slice(4 - cols);
      for (var c = 0; c < cols; c++) {
        var cx = x0 + c * colW + colW / 2;
        body += '<text x="' + cx + '" y="12" text-anchor="middle" font-size="9" font-weight="700" fill="#64748b">' + esc(heads[c]) + '</text>';
        body += '<rect x="' + (x0 + c * colW + 4) + '" y="16" width="20" height="17" rx="3" fill="none" stroke="#94a3b8" stroke-width="1.1" stroke-dasharray="3 2"/>';
        body += '<text x="' + cx + '" y="58" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="18.5" font-weight="800" fill="#0f172a">' + esc(a[c]) + '</text>';
      }
      body += '<path d="M ' + (x0 - 4) + ' 37 L ' + xEnd + ' 37" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>';
      body += '<path d="M ' + (x0 - 4) + ' 37 Q ' + (x0 - 12) + ' 51 ' + (x0 - 16) + ' 65" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>';
      body += '<text x="' + (x0 - 20) + '" y="58" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="18.5" font-weight="800" fill="#0f172a">' + esc(b) + '</text>';
      body += '<line x1="' + x0 + '" y1="74" x2="' + (xEnd - 4) + '" y2="74" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3"/>';
      body += '<line x1="' + x0 + '" y1="90" x2="' + (xEnd - 4) + '" y2="90" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3 3"/>';
      var hint = lang === 'en' ? 'Align quotient above each place' : (lang === 'sc' ? '商对齐各位，逐位试商' : '商對齊各位，逐位試商');
      body += '<text x="114" y="104" text-anchor="middle" font-size="9" font-weight="700" fill="#64748b">' + esc(hint) + '</text>';
      var ariaInt = lang === 'en' ? ('Long division workspace: ' + a + ' ÷ ' + b) : ('直式除法草稿：' + a + ' ÷ ' + b);
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 228 112" role="img" aria-label="' + esc(ariaInt) + '">' + body + '</svg>';
    }
    body += '<line x1="76" y1="24" x2="188" y2="24" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3"/>';
    body += '<path d="M 76 30 L 190 30" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>';
    body += '<path d="M 76 30 Q 67 45 63 60" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>';
    body += '<text x="58" y="53" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="18.5" font-weight="800" fill="#0f172a">' + esc(b) + '</text>';
    body += '<text x="84" y="53" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="18.5" font-weight="800" letter-spacing="2" fill="#0f172a">' + esc(a) + '</text>';
    body += '<line x1="78" y1="68" x2="186" y2="68" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3 3"/>';
    body += '<line x1="78" y1="84" x2="186" y2="84" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3 3"/>';
    if (hasDecDiv) {
      var tip = lang === 'en'
        ? 'Make divisor whole, shift both sides'
        : (lang === 'sc' ? '先把除数化为整数，两边同步移位' : '先把除數化為整數，兩邊同步移位');
      body += '<text x="108" y="100" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">' + esc(tip) + '</text>';
    }
    var aria = lang === 'en' ? ('Long division workspace: ' + a + ' ÷ ' + b) : ('直式除法草稿：' + a + ' ÷ ' + b);
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 216 108" role="img" aria-label="' + esc(aria) + '">' + body + '</svg>';
  }

  function renderVerticalAddSub(vp, lang) {
    var opRaw = String(vp.op || '').trim();
    if ((opRaw !== '+' && opRaw !== '−' && opRaw !== '-') || vp.hideResult !== true) return '';
    var opDisp = opRaw === '+' ? '+' : '−';
    var aRaw = String(vp.a == null ? '' : vp.a).trim();
    var bRaw = String(vp.b == null ? '' : vp.b).trim();
    if (!/^\d+(?:\.\d+)?$/.test(aRaw) || !/^\d+(?:\.\d+)?$/.test(bRaw)) return '';
    var aP = aRaw.split('.'), bP = bRaw.split('.');
    var aW = aP[0], aD = aP[1] || '', bW = bP[0], bD = bP[1] || '';
    var decCols = Math.max(aD.length, bD.length);
    var resIntLen = String(Math.floor(Math.abs(parseFloat(aRaw) + (opRaw === '+' ? parseFloat(bRaw) : 0)))).length;
    var wholeCols = Math.max(aW.length, bW.length, resIntLen, 1);
    var wHeads = lang === 'en' ? ['H', 'T', 'O'] : (lang === 'sc' ? ['百', '十', '个'] : ['百', '十', '個']);
    var dHeads = lang === 'en' ? ['t', 'h'] : ['十分', '百分'];
    var cw = 26, dotW = 12, x0 = 30;
    var totalW = x0 + wholeCols * cw + (decCols > 0 ? dotW + decCols * cw : 0) + 14;
    var H = 114;
    function colX(kind, idx) {
      if (kind === 'w') return x0 + idx * cw + cw / 2;
      if (kind === 'dot') return x0 + wholeCols * cw + dotW / 2;
      return x0 + wholeCols * cw + dotW + idx * cw + cw / 2;
    }
    var body = '', i, cx;
    for (i = 0; i < wholeCols; i++) {
      cx = colX('w', i);
      var wh = wHeads[wHeads.length - wholeCols + i] || '';
      body += '<text x="' + cx + '" y="14" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">' + esc(wh) + '</text>';
      body += '<circle cx="' + cx + '" cy="25" r="5.5" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2 2"/>';
    }
    for (i = 0; i < decCols; i++) {
      cx = colX('d', i);
      body += '<text x="' + cx + '" y="14" text-anchor="middle" font-size="8.8" font-weight="800" fill="#475569">' + esc(dHeads[i] || '') + '</text>';
      if (i < decCols - 1 || opRaw !== '+') {
        body += '<circle cx="' + cx + '" cy="25" r="5.5" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2 2"/>';
      }
    }
    function drawRow(wStr, dStr, yBase) {
      var r = '', wPad = wStr.padStart(wholeCols, ' ');
      for (var wi = 0; wi < wholeCols; wi++) {
        if (wPad.charAt(wi) !== ' ') {
          r += '<text x="' + colX('w', wi) + '" y="' + yBase + '" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="16" font-weight="800" fill="#0f172a">' + wPad.charAt(wi) + '</text>';
        }
      }
      if (decCols > 0) {
        var dotFill = dStr.length > 0 ? '#0f172a' : '#94a3b8';
        r += '<text x="' + colX('dot', 0) + '" y="' + yBase + '" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="17" font-weight="900" fill="' + dotFill + '">.</text>';
        for (var di = 0; di < decCols; di++) {
          var dx = colX('d', di);
          if (di < dStr.length) {
            r += '<text x="' + dx + '" y="' + yBase + '" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="16" font-weight="800" fill="#0f172a">' + dStr.charAt(di) + '</text>';
          } else {
            r += '<rect x="' + (dx - 9) + '" y="' + (yBase - 14) + '" width="18" height="17" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2.5 2"/>';
            r += '<text x="' + dx + '" y="' + (yBase - 1) + '" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="12" font-weight="700" fill="#94a3b8">0</text>';
          }
        }
      }
      return r;
    }
    body += drawRow(aW, aD, 47);
    body += drawRow(bW, bD, 68);
    body += '<text x="' + (x0 - 11) + '" y="67" text-anchor="middle" font-size="15.5" font-weight="900" fill="#0f172a">' + opDisp + '</text>';
    body += '<line x1="' + (x0 - 18) + '" y1="75" x2="' + (totalW - 10) + '" y2="75" stroke="#0f172a" stroke-width="1.9"/>';
    for (i = 0; i < wholeCols; i++) {
      body += '<rect x="' + (colX('w', i) - 11) + '" y="81" width="22" height="22" rx="3" fill="#ffffff" stroke="#94a3b8" stroke-width="1.15"/>';
    }
    if (decCols > 0) {
      body += '<text x="' + colX('dot', 0) + '" y="98" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="17" font-weight="900" fill="#0f172a">.</text>';
      for (i = 0; i < decCols; i++) {
        body += '<rect x="' + (colX('d', i) - 11) + '" y="81" width="22" height="22" rx="3" fill="#ffffff" stroke="#94a3b8" stroke-width="1.15"/>';
      }
    }
    return '<svg viewBox="0 0 ' + totalW + ' ' + H + '" width="' + totalW + '" height="' + H + '" role="img" aria-label="Decimal column ' + opDisp + '">' + body + '</svg>';
  }

  function renderVerticalMul(vp, lang) {
    if (vp.op !== '×' && vp.op !== 'x' && vp.op !== '*') return '';
    var a = String(vp.a == null ? '' : vp.a).trim();
    var b = String(vp.b == null ? '' : vp.b).trim();
    var hasDec = a.indexOf('.') >= 0 || b.indexOf('.') >= 0;
    if (hasDec && /^\d+(?:\.\d+)?$/.test(a) && /^\d+(?:\.\d+)?$/.test(b) && vp.hideResult !== false) {
      var aDig = a.replace('.', ''), bDig = b.replace('.', '');
      var aDp = a.indexOf('.') >= 0 ? (a.length - 1 - a.indexOf('.')) : 0;
      var bDp = b.indexOf('.') >= 0 ? (b.length - 1 - b.indexOf('.')) : 0;
      var totDp = aDp + bDp;
      var prodLenD = String(parseInt(aDig || '0', 10) * parseInt(bDig || '0', 10)).length;
      var colsD = Math.max(3, Math.min(6, Math.max(aDig.length, bDig.length, prodLenD, totDp + 1)));
      var twoRowsD = bDig.replace(/^0+/, '').length >= 2;
      var cwD = 25, gridW = colsD * cwD;
      var WD = Math.max(216, gridW + 58);
      var x0D = Math.round((WD - gridW) / 2) + 8;
      var HD = twoRowsD ? 174 : 118;
      var bodyD = '', di, dcx;
      var aPadD = aDig.padStart(colsD, ' '), bPadD = bDig.padStart(colsD, ' ');
      for (di = 0; di < colsD; di++) {
        dcx = x0D + di * cwD + cwD / 2;
        if (aPadD.charAt(di) !== ' ') {
          bodyD += '<text x="' + dcx + '" y="32" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="16.5" font-weight="800" fill="#0f172a">' + aPadD.charAt(di) + '</text>';
        }
        if (bPadD.charAt(di) !== ' ') {
          bodyD += '<text x="' + dcx + '" y="55" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="16.5" font-weight="800" fill="#0f172a">' + bPadD.charAt(di) + '</text>';
        }
      }
      if (aDp > 0) bodyD += '<circle cx="' + (x0D + (colsD - aDp) * cwD) + '" cy="30" r="2.7" fill="#d97706"/>';
      if (bDp > 0) bodyD += '<circle cx="' + (x0D + (colsD - bDp) * cwD) + '" cy="53" r="2.7" fill="#d97706"/>';
      bodyD += '<text x="' + (x0D - 11) + '" y="54" text-anchor="middle" font-size="15.5" font-weight="800" fill="#0f172a">×</text>';
      bodyD += '<line x1="' + (x0D - 17) + '" y1="62" x2="' + (x0D + gridW + 3) + '" y2="62" stroke="#0f172a" stroke-width="1.9"/>';
      function decBoxRow(yTop, shiftZero, showSlots) {
        var r = '';
        for (var c = 0; c < colsD; c++) {
          var bx = x0D + c * cwD + 2;
          var isZ = shiftZero && c === colsD - 1;
          r += '<rect x="' + bx + '" y="' + yTop + '" width="' + (cwD - 4) + '" height="21" rx="3" fill="' + (isZ ? '#f8fafc' : '#ffffff') + '" stroke="' + (isZ ? '#cbd5e1' : '#94a3b8') + '" stroke-width="1.1"' + (isZ ? ' stroke-dasharray="2.5 2"' : '') + '/>';
          if (isZ) r += '<text x="' + (bx + (cwD - 4) / 2) + '" y="' + (yTop + 15) + '" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="12" font-weight="700" fill="#94a3b8">0</text>';
          if (showSlots && c > 0) {
            r += '<circle cx="' + (x0D + c * cwD) + '" cy="' + (yTop + 18) + '" r="2.1" fill="none" stroke="#f59e0b" stroke-width="1" stroke-dasharray="1.5 1.5"/>';
          }
        }
        return r;
      }
      if (!twoRowsD) {
        bodyD += decBoxRow(69, false, true);
      } else {
        bodyD += decBoxRow(68, false, false);
        bodyD += '<text x="' + (x0D - 11) + '" y="109" text-anchor="middle" font-size="14" font-weight="800" fill="#475569">+</text>';
        bodyD += decBoxRow(94, true, false);
        bodyD += '<line x1="' + (x0D - 17) + '" y1="121" x2="' + (x0D + gridW + 3) + '" y2="121" stroke="#0f172a" stroke-width="1.8"/>';
        bodyD += decBoxRow(127, false, true);
      }
      var cueD = lang === 'en'
        ? 'Multiply as whole numbers, then place the dot'
        : (lang === 'sc' ? '先当整数乘，数清小数位再点小数点' : '先當整數乘，數清小數位再點小數點');
      bodyD += '<text x="' + (WD / 2) + '" y="' + (HD - 7) + '" text-anchor="middle" font-size="8.7" font-weight="700" fill="#92400e">' + esc(cueD) + '</text>';
      var ariaD = lang === 'en' ? ('Decimal column multiplication: ' + a + ' × ' + b) : ('小數直式乘法草稿：' + a + ' × ' + b);
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + WD + ' ' + HD + '" role="img" aria-label="' + esc(ariaD) + '">' + bodyD + '</svg>';
    }
    if (vp.hideResult !== true) return '';
    if (!/^\d+$/.test(a) || !/^\d+$/.test(b)) return '';
    var prodLen = String(parseInt(a, 10) * parseInt(b, 10)).length;
    var cols = Math.max(3, Math.min(5, Math.max(a.length, b.length, prodLen)));
    var allHeads = lang === 'en'
      ? ['TTh', 'Th', 'H', 'T', 'O']
      : (lang === 'sc' ? ['万', '千', '百', '十', '个'] : ['萬', '千', '百', '十', '個']);
    var heads = allHeads.slice(5 - cols);
    var twoRows = b.length >= 2;
    var cw = 26, x0 = 32, W = x0 + cols * cw + 14;
    var H = twoRows ? 168 : 112;
    var body = '';
    var i, cx;
    for (i = 0; i < cols; i++) {
      cx = x0 + i * cw + cw / 2;
      body += '<text x="' + cx + '" y="14" text-anchor="middle" font-size="9.5" font-weight="800" fill="#475569">' + esc(heads[i]) + '</text>';
      if (i < cols - 1) {
        body += '<circle cx="' + cx + '" cy="25" r="6" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2 2"/>';
      }
    }
    var aPad = a.padStart(cols, ' '), bPad = b.padStart(cols, ' ');
    for (i = 0; i < cols; i++) {
      cx = x0 + i * cw + cw / 2;
      if (aPad.charAt(i) !== ' ') {
        body += '<text x="' + cx + '" y="47" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="16.5" font-weight="800" fill="#0f172a">' + aPad.charAt(i) + '</text>';
      }
      if (bPad.charAt(i) !== ' ') {
        body += '<text x="' + cx + '" y="68" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="16.5" font-weight="800" fill="#0f172a">' + bPad.charAt(i) + '</text>';
      }
    }
    body += '<text x="' + (x0 - 10) + '" y="67" text-anchor="middle" font-size="15" font-weight="800" fill="#0f172a">×</text>';
    body += '<line x1="' + (x0 - 16) + '" y1="75" x2="' + (x0 + cols * cw + 2) + '" y2="75" stroke="#0f172a" stroke-width="1.9"/>';
    function boxRow(yTop, shiftZero) {
      var r = '';
      for (var c = 0; c < cols; c++) {
        var bx = x0 + c * cw + 2;
        var isZeroBox = shiftZero && c === cols - 1;
        r += '<rect x="' + bx + '" y="' + yTop + '" width="' + (cw - 4) + '" height="21" rx="3" fill="' + (isZeroBox ? '#f8fafc' : '#ffffff') + '" stroke="' + (isZeroBox ? '#cbd5e1' : '#94a3b8') + '" stroke-width="1.1"' + (isZeroBox ? ' stroke-dasharray="2.5 2"' : '') + '/>';
        if (isZeroBox) {
          r += '<text x="' + (bx + (cw - 4) / 2) + '" y="' + (yTop + 15) + '" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="12" font-weight="700" fill="#94a3b8">0</text>';
        }
      }
      return r;
    }
    if (!twoRows) {
      body += boxRow(81, false);
    } else {
      body += boxRow(80, false);
      body += '<text x="' + (x0 - 10) + '" y="121" text-anchor="middle" font-size="14" font-weight="800" fill="#475569">+</text>';
      body += boxRow(106, true);
      body += '<line x1="' + (x0 - 16) + '" y1="133" x2="' + (x0 + cols * cw + 2) + '" y2="133" stroke="#0f172a" stroke-width="1.8"/>';
      body += boxRow(139, false);
    }
    var ariaM = lang === 'en' ? ('Column multiplication grid: ' + a + ' × ' + b) : ('直式乘法對位格：' + a + ' × ' + b);
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ariaM) + '">' + body + '</svg>';
  }

  function renderPlaceValueChart(vp, lang) {
    if (vp.decimalValue != null) {
      var dv = String(vp.decimalValue).trim();
      var parts = dv.split('.');
      var ip = (parts[0] || '0').replace(/[^0-9?]/g, '') || '0';
      var dp = (parts[1] || '').replace(/[^0-9?]/g, '');
      var isEn0 = lang === 'en', isSc0 = lang === 'sc';
      var showTens = ip.length >= 2;
      var cols = [];
      if (showTens) cols.push({ lab: isEn0 ? '10s' : '十位', ch: ip.charAt(ip.length - 2), hl: false });
      cols.push({ lab: isEn0 ? '1s' : (isSc0 ? '个位' : '個位'), ch: ip.charAt(ip.length - 1), hl: vp.highlightDecimalPlace === 0 });
      cols.push({ lab: '.', ch: '.', dot: true, hl: false });
      var dLabs = isEn0 ? ['0.1', '0.01', '0.001', '0.0001'] : (isSc0 ? ['十分位', '百分位', '千分位', '万分位'] : ['十分位', '百分位', '千分位', '萬分位']);
      var dCount = Math.max(2, Math.min(4, Math.max(dp.length, Number(vp.highlightDecimalPlace) || 0)));
      for (var di = 0; di < dCount; di++) {
        cols.push({ lab: dLabs[di], ch: di < dp.length ? dp.charAt(di) : '', hl: Number(vp.highlightDecimalPlace) === (di + 1) });
      }
      var xCur = 12, Wd = 12, Hd = 68, bDec = '';
      for (var ci = 0; ci < cols.length; ci++) {
        var c = cols[ci], cw0 = c.dot ? 18 : 54;
        bDec += '<rect x="' + xCur + '" y="8" width="' + cw0 + '" height="20" fill="' + (c.dot ? '#fef3c7' : '#f1f5f9') + '" stroke="#334155" stroke-width="0.9"/>';
        bDec += '<text x="' + (xCur + cw0 / 2) + '" y="21.5" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">' + esc(c.lab) + '</text>';
        bDec += '<rect x="' + xCur + '" y="28" width="' + cw0 + '" height="30" fill="' + (c.hl ? '#e2e8f0' : '#ffffff') + '" stroke="' + (c.hl ? '#0f172a' : '#475569') + '" stroke-width="' + (c.hl ? '2' : '0.9') + '"/>';
        if (c.ch) {
          bDec += '<text x="' + (xCur + cw0 / 2) + '" y="48.5" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="' + (c.dot ? '18' : '15') + '" font-weight="900" fill="#0f172a">' + esc(c.ch) + '</text>';
        }
        xCur += cw0;
      }
      Wd = xCur + 12;
      return '<svg class="ws-svg ws-svg-nl" viewBox="0 0 ' + Wd + ' ' + Hd + '" role="img" aria-label="' + (isEn0 ? 'Decimal place value chart' : '小數位值表') + '">' + bDec + '</svg>';
    }
    var raw = vp.digits != null ? String(vp.digits) : (vp.value != null ? String(vp.value) : '');
    raw = raw.replace(/[^0-9]/g, '');
    if (!raw) return '';
    if (raw.length > 9) raw = raw.slice(-9);
    while (raw.length < 9) raw = '0' + raw;
    var firstNZ = -1, i;
    for (i = 0; i < 9; i++) { if (raw.charAt(i) !== '0') { firstNZ = i; break; } }
    if (firstNZ < 0) firstNZ = 8;
    var isEn = lang === 'en', isSc = lang === 'sc';
    var labs = isEn
      ? ['100M', '10M', '1M', '100K', '10K', '1K', '100', '10', '1']
      : (isSc ? ['亿', '千万', '百万', '十万', '万', '千', '百', '十', '个'] : ['億', '千萬', '百萬', '十萬', '萬', '千', '百', '十', '個']);
    var groups = isEn
      ? [{ s: 0, n: 3, lab: 'Millions', bg: '#f5f3ff' }, { s: 3, n: 3, lab: 'Thousands', bg: '#eff6ff' }, { s: 6, n: 3, lab: 'Ones', bg: '#f0fdfa' }]
      : [
          { s: 0, n: 1, lab: isSc ? '亿段' : '億段', bg: '#fffbeb' },
          { s: 1, n: 4, lab: isSc ? '万段（四位一节）' : '萬段（四位一節）', bg: '#eff6ff' },
          { s: 5, n: 4, lab: isSc ? '个段（由右起）' : '個段（由右起）', bg: '#f0fdfa' }
        ];
    var cw = 38, x0 = 13, W = 368, H = 88;
    var body = '<rect x="' + x0 + '" y="6" width="' + (cw * 9) + '" height="74" rx="5" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>';
    for (i = 0; i < groups.length; i++) {
      var g = groups[i], gx = x0 + g.s * cw, gw = g.n * cw;
      body += '<rect x="' + gx + '" y="6" width="' + gw + '" height="20" fill="' + g.bg + '" stroke="#94a3b8" stroke-width="0.9"/>';
      body += '<text x="' + (gx + gw / 2) + '" y="19.5" text-anchor="middle" font-size="9" font-weight="800" fill="#1e293b">' + esc(g.lab) + '</text>';
    }
    for (i = 0; i < 9; i++) {
      var cx = x0 + i * cw;
      body += '<rect x="' + cx + '" y="26" width="' + cw + '" height="20" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.8"/>';
      body += '<text x="' + (cx + cw / 2) + '" y="39.5" text-anchor="middle" font-size="' + (isEn ? '8.5' : '9.5') + '" font-weight="800" fill="#334155">' + esc(labs[i]) + '</text>';
      body += '<rect x="' + cx + '" y="46" width="' + cw + '" height="34" fill="#ffffff" stroke="#94a3b8" stroke-width="0.8"/>';
      if (i >= firstNZ) {
        body += '<text x="' + (cx + cw / 2) + '" y="69" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="16" font-weight="900" fill="#0f172a">' + raw.charAt(i) + '</text>';
      }
    }
    var cuts = isEn ? [3, 6] : [1, 5];
    for (i = 0; i < cuts.length; i++) {
      var lx = x0 + cuts[i] * cw;
      body += '<line x1="' + lx + '" y1="6" x2="' + lx + '" y2="80" stroke="#0f172a" stroke-width="2"/>';
    }
    body += '<rect x="' + x0 + '" y="6" width="' + (cw * 9) + '" height="74" rx="5" fill="none" stroke="#0f172a" stroke-width="1.6"/>';
    var ariaP = isEn ? '9-place value chart' : (isSc ? '九栏数位表' : '九欄數位表');
    return '<svg class="ws-svg ws-svg-wide" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ariaP) + '">' + body + '</svg>';
  }

  function renderRemainderStrip(vp, lang) {
    var total = Number(vp.total), part = Number(vp.part), count = parseInt(vp.count, 10);
    if (!total || !part || !count || count < 1) return '';
    var isEn = lang === 'en', isSc = lang === 'sc';
    var u = isEn ? (vp.unit_en || vp.unit || '') : (isSc ? (vp.unit_sc || vp.unit || '') : (vp.unit || ''));
    var x0 = 14, W = 340, yBar = 28, hBar = 28;
    var usedR = Math.min(0.86, Math.max(0.28, (count * part) / total));
    var usedW = W * usedR, remW = W - usedW, segW = usedW / count;
    var topLbl = isEn ? ('Total: ' + total + ' ' + u) : (isSc ? ('总量：' + total + ' ' + u) : ('總量：' + total + ' ' + u));
    var qLbl = isEn ? (count + ' full parts (' + part + ' ' + u + ' each)') : (isSc ? ('满 ' + count + ' 份（每份 ' + part + ' ' + u + '）') : ('滿 ' + count + ' 份（每份 ' + part + ' ' + u + '）'));
    var remLbl = isEn ? ('Leftover ? ' + u) : (isSc ? ('剩余 ? ' + u) : ('剩餘 ? ' + u));
    var body = '<text x="184" y="14" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">' + esc(topLbl) + '</text>';
    body += '<line x1="' + x0 + '" y1="20" x2="' + (x0 + W) + '" y2="20" stroke="#475569" stroke-width="1.3"/>';
    body += '<line x1="' + x0 + '" y1="16" x2="' + x0 + '" y2="24" stroke="#475569" stroke-width="1.3"/>';
    body += '<line x1="' + (x0 + W) + '" y1="16" x2="' + (x0 + W) + '" y2="24" stroke="#475569" stroke-width="1.3"/>';
    for (var i = 0; i < count; i++) {
      var sx = x0 + i * segW;
      body += '<rect x="' + sx.toFixed(1) + '" y="' + yBar + '" width="' + segW.toFixed(1) + '" height="' + hBar + '" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.4"/>';
      if (segW >= 26) body += '<text x="' + (sx + segW / 2).toFixed(1) + '" y="' + (yBar + 18) + '" text-anchor="middle" font-size="9.8" font-weight="800" fill="#1e293b">' + part + '</text>';
    }
    var rx = x0 + usedW;
    body += '<rect x="' + rx.toFixed(1) + '" y="' + yBar + '" width="' + remW.toFixed(1) + '" height="' + hBar + '" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" stroke-dasharray="4 2.5"/>';
    body += '<text x="' + (rx + remW / 2).toFixed(1) + '" y="' + (yBar + 18.5) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0f172a">?</text>';
    body += '<text x="' + (x0 + usedW / 2).toFixed(1) + '" y="73" text-anchor="middle" font-size="9.8" font-weight="800" fill="#334155">' + esc(qLbl) + '</text>';
    body += '<text x="' + Math.min(340, rx + remW / 2).toFixed(1) + '" y="73" text-anchor="middle" font-size="9.8" font-weight="900" fill="#0f172a">' + esc(remLbl) + '</text>';
    var ariaR = isEn ? ('Remainder strip diagram: ' + total + ' ' + u) : (isSc ? ('余数刻度条图：' + total + ' ' + u) : ('餘數刻度條圖：' + total + ' ' + u));
    return '<svg class="ws-svg ws-svg-wide" viewBox="0 0 368 84" role="img" aria-label="' + esc(ariaR) + '">' + body + '</svg>';
  }

  function renderFactorRainbow(vp, lang) {
    var n = parseInt(vp.n, 10);
    if (!isFinite(n) || n < 2) return '';
    var isEn = lang === 'en', isSc = lang === 'sc';
    var ttl = isEn ? ('Factor Rainbow Workspace: ' + n + ' (pair factors from 1 and ' + n + ')')
      : (isSc ? ('因数彩虹草稿：' + n + '（先写 1 和 ' + n + '，再成对往内填）') : ('因數彩虹草稿：' + n + '（先寫 1 和 ' + n + '，再成對往內填）'));
    var body = '<text x="184" y="14" text-anchor="middle" font-size="10.2" font-weight="800" fill="#0f172a">' + esc(ttl) + '</text>';
    body += '<path d="M 38 66 Q 184 10 330 66" fill="none" stroke="#334155" stroke-width="1.6" stroke-dasharray="4 3"/>';
    body += '<path d="M 96 66 Q 184 26 272 66" fill="none" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 3"/>';
    body += '<path d="M 154 66 Q 184 42 214 66" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 3"/>';
    var xs = [38, 96, 154, 214, 272, 330], lbls = ['1', '', '', '', '', String(n)];
    for (var i = 0; i < xs.length; i++) {
      var isEnd = i === 0 || i === 5;
      body += '<circle cx="' + xs[i] + '" cy="72" r="14" fill="' + (isEnd ? '#f1f5f9' : '#ffffff') + '" stroke="#0f172a" stroke-width="' + (isEnd ? '1.8' : '1.2') + '"' + (isEnd ? '' : ' stroke-dasharray="3 2"') + '/>';
      if (lbls[i]) body += '<text x="' + xs[i] + '" y="76.5" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">' + esc(lbls[i]) + '</text>';
    }
    var tip = isEn ? 'Remember: square numbers count the middle factor once!' : (isSc ? '提示：平方数（如 4×4）中间因数只计 1 次！' : '提示：平方數（如 4×4）中間因數只計 1 次！');
    body += '<text x="184" y="100" text-anchor="middle" font-size="9.2" font-weight="700" fill="#475569">' + esc(tip) + '</text>';
    return '<svg class="ws-svg ws-svg-wide" viewBox="0 0 368 106" role="img" aria-label="' + esc(ttl) + '">' + body + '</svg>';
  }

  function renderSieveGrid(vp, lang) {
    var max = Math.min(30, Math.max(10, parseInt(vp.max, 10) || 30));
    var isEn = lang === 'en', isSc = lang === 'sc';
    var ttl = isEn ? ('Mini Sieve of Eratosthenes (1–' + max + '): cross 1, circle primes, cross multiples')
      : (isSc ? ('迷你爱氏筛草稿（1–' + max + '）：划 1 → 圈质数 → 划倍数') : ('迷你愛氏篩草稿（1–' + max + '）：劃 1 → 圈質數 → 劃倍數'));
    var body = '<text x="184" y="13" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">' + esc(ttl) + '</text>';
    for (var k = 1; k <= max; k++) {
      var r = Math.floor((k - 1) / 10), c = (k - 1) % 10;
      var cx = 19 + c * 33, cy = 20 + r * 25;
      body += '<rect x="' + cx + '" y="' + cy + '" width="30" height="22" rx="3" fill="#ffffff" stroke="#334155" stroke-width="1.1"/>';
      body += '<text x="' + (cx + 15) + '" y="' + (cy + 15) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">' + k + '</text>';
    }
    return '<svg class="ws-svg ws-svg-wide" viewBox="0 0 368 98" role="img" aria-label="' + esc(ttl) + '">' + body + '</svg>';
  }

  function renderFactorPair(vp, lang) {
    var a = parseInt(vp.a, 10), b = parseInt(vp.b, 10);
    if (!isFinite(a) || !isFinite(b) || a < 1 || b < 1) return '';
    var isEn = lang === 'en', isSc = lang === 'sc';
    var m = String(vp.mode || '').toLowerCase();
    var ttl = isEn ? ('Short-Division Workspace: ' + a + ' & ' + b)
      : (isSc ? ('短除法草稿区：' + a + ' 和 ' + b) : ('短除法草稿區：' + a + ' 和 ' + b));
    var body = '<text x="184" y="14" text-anchor="middle" font-size="10.2" font-weight="800" fill="#0f172a">' + esc(ttl) + '</text>';
    // Left half: crisp HK short-division L-frame
    body += '<rect x="30" y="25" width="28" height="22" rx="3" fill="#ffffff" stroke="#334155" stroke-width="1.2" stroke-dasharray="3 2"/>';
    body += '<text x="44" y="40" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748b">?</text>';
    body += '<path d="M 66 23 L 66 50 L 176 50" fill="none" stroke="#0f172a" stroke-width="1.9"/>';
    body += '<text x="98" y="42" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0f172a">' + a + '</text>';
    body += '<text x="148" y="42" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0f172a">' + b + '</text>';
    body += '<rect x="30" y="54" width="28" height="21" rx="3" fill="#ffffff" stroke="#64748b" stroke-width="1.1" stroke-dasharray="3 2"/>';
    body += '<path d="M 66 52 L 66 77 L 176 77" fill="none" stroke="#475569" stroke-width="1.3" stroke-dasharray="4 2.5"/>';
    body += '<line x1="82" y1="71" x2="114" y2="71" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2 2"/>';
    body += '<line x1="132" y1="71" x2="164" y2="71" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2 2"/>';
    body += '<line x1="82" y1="95" x2="114" y2="95" stroke="#475569" stroke-width="1.1"/>';
    body += '<line x1="132" y1="95" x2="164" y2="95" stroke="#475569" stroke-width="1.1"/>';
    // Right half: B&W rule reminder box (zero HCF/LCM spoiler on word problems)
    body += '<rect x="192" y="25" width="160" height="72" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="1.2"/>';
    var h1, h2, h3;
    if (!vp.hideAnswer && m === 'hcf') {
      h1 = isEn ? 'Goal: H.C.F.' : (isSc ? '目标：最大公因数 (H.C.F.)' : '目標：最大公因數 (H.C.F.)');
      h2 = isEn ? 'Multiply left primes only' : (isSc ? '只把左边质除数相乘' : '只把左邊質除數相乘');
      h3 = isEn ? 'Stop when bottom is coprime' : (isSc ? '除至底行互质即停' : '除至底行互質即停');
    } else if (!vp.hideAnswer && m === 'lcm') {
      h1 = isEn ? 'Goal: L.C.M.' : (isSc ? '目标：最小公倍数 (L.C.M.)' : '目標：最小公倍數 (L.C.M.)');
      h2 = isEn ? 'L-shape: left × bottom row' : (isSc ? 'L 形全乘：左柱 × 底行' : 'L 形全乘：左柱 × 底行');
      h3 = isEn ? 'Stop when bottom is coprime' : (isSc ? '除至底行互质即停' : '除至底行互質即停');
    } else {
      h1 = isEn ? 'Short-Division Check' : (isSc ? '短除法口诀（除至互质）' : '短除法口訣（除至互質）');
      h2 = isEn ? 'H.C.F. = left column only' : (isSc ? 'H.C.F. = 只乘左边质除数' : 'H.C.F. = 只乘左邊質除數');
      h3 = isEn ? 'L.C.M. = L-shape (left × bottom)' : (isSc ? 'L.C.M. = L 形全乘（左 × 底）' : 'L.C.M. = L 形全乘（左 × 底）');
    }
    body += '<text x="272" y="44" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">' + esc(h1) + '</text>';
    body += '<text x="272" y="64" text-anchor="middle" font-size="9.4" font-weight="700" fill="#1e293b">' + esc(h2) + '</text>';
    body += '<text x="272" y="83" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">' + esc(h3) + '</text>';
    return '<svg class="ws-svg ws-svg-wide" viewBox="0 0 368 106" role="img" aria-label="' + esc(ttl) + '">' + body + '</svg>';
  }

  function renderOrderOpsStep(vp, lang) {
    var expr = String(vp.expr || vp.expression || '').trim();
    if (!expr) return '';
    var isEn = lang === 'en', isSc = lang === 'sc';
    var ttl = isEn ? 'Step-by-Step Order Workspace'
      : (isSc ? '脱式步骤草稿区（先划出先算部分）' : '脫式步驟草稿區（先劃出先算部分）');
    var s1Lbl = isEn ? 'Step 1' : '第 1 步';
    var s2Lbl = isEn ? 'Final' : (isSc ? '答案' : '答案');
    var body = '<text x="184" y="14" text-anchor="middle" font-size="10.2" font-weight="800" fill="#0f172a">' + esc(ttl) + '</text>';
    // Left half: crisp B&W step-by-step scratch frame (zero answer spoiler)
    body += '<rect x="16" y="23" width="182" height="26" rx="5" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>';
    body += '<text x="107" y="40.5" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">' + esc(expr) + '</text>';
    body += '<text x="24" y="69" font-size="11.5" font-weight="800" fill="#0f172a">=</text>';
    body += '<line x1="38" y1="71" x2="152" y2="71" stroke="#334155" stroke-width="1.2" stroke-dasharray="4 2.5"/>';
    body += '<text x="196" y="69" text-anchor="end" font-size="8.6" font-weight="700" fill="#64748b">' + esc(s1Lbl) + '</text>';
    body += '<text x="24" y="93" font-size="11.5" font-weight="800" fill="#0f172a">=</text>';
    body += '<line x1="38" y1="95" x2="152" y2="95" stroke="#0f172a" stroke-width="1.4"/>';
    body += '<text x="196" y="93" text-anchor="end" font-size="8.6" font-weight="700" fill="#475569">' + esc(s2Lbl) + '</text>';
    // Right half: neutral B&W Order-of-Operations rule box
    body += '<rect x="206" y="23" width="146" height="74" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="1.2"/>';
    var h1 = isEn ? 'Order of Operations' : (isSc ? '运算次序口诀' : '運算次序口訣');
    var h2 = isEn ? '1. Brackets ( )  →  2. × ÷' : (isSc ? '① 括号 ( ) → ② 乘除 × ÷' : '① 括號 ( ) → ② 乘除 × ÷');
    var h3 = isEn ? '3. + − · Same rank: L → R' : (isSc ? '③ 加减 + − · 同级从左至右' : '③ 加減 + − · 同級由左至右');
    body += '<text x="279" y="42" text-anchor="middle" font-size="9.8" font-weight="800" fill="#0f172a">' + esc(h1) + '</text>';
    body += '<text x="279" y="63" text-anchor="middle" font-size="9.2" font-weight="700" fill="#1e293b">' + esc(h2) + '</text>';
    body += '<text x="279" y="83" text-anchor="middle" font-size="8.8" font-weight="700" fill="#475569">' + esc(h3) + '</text>';
    return '<svg class="ws-svg ws-svg-wide" viewBox="0 0 368 106" role="img" aria-label="' + esc(ttl + ': ' + expr) + '">' + body + '</svg>';
  }

  function renderFractionPizza(vp, pfx) {
    var den = Math.max(2, Math.min(16, Math.round(Number(vp.denominator) || 4)));
    var wh = Math.max(0, Math.min(5, Math.round(Number(vp.wholes) || 0)));
    var num = Math.max(0, Math.min(den, Math.round(Number(vp.numerator) || 0)));
    var totalCircles = wh + (num > 0 || wh === 0 ? 1 : 0);
    if (totalCircles > 5) totalCircles = 5;
    var r = totalCircles >= 4 ? 25 : 30;
    var stepX = r * 2 + 12;
    var W = Math.max(120, totalCircles * stepX + 12);
    var H = r * 2 + 20;
    var cy = r + 10;
    var out = [patternDefs(pfx)];
    for (var c = 0; c < totalCircles; c++) {
      var cx = 6 + r + c * stepX;
      var filled = c < wh ? den : num;
      var slice = (2 * Math.PI) / den;
      var start = -Math.PI / 2;
      for (var k = 0; k < den; k++) {
        var a0 = start + k * slice, a1 = a0 + slice;
        var x1 = cx + r * Math.cos(a0), y1 = cy + r * Math.sin(a0);
        var x2 = cx + r * Math.cos(a1), y2 = cy + r * Math.sin(a1);
        var lg = (a1 - a0) > Math.PI ? 1 : 0;
        var fill = k < filled ? ('url(#' + pfx + 'p0)') : '#ffffff';
        out.push('<path d="M ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
          ' A ' + r + ' ' + r + ' 0 ' + lg + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
          ' Z" fill="' + fill + '" stroke="#143a57" stroke-width="1"/>');
      }
      out.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r + '" fill="none" stroke="#0f172a" stroke-width="1.5"/>');
    }
    return '<svg class="ws-svg ws-svg-nl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Fraction circle diagram">' + out.join('') + '</svg>';
  }

  function render(type, props, lang) {
    if (!type || !props) return '';
    var pfx = 'wsP' + (++pidSeq) + '_';
    try {
      if (type === 'bar_chart') return renderBarChart(props, lang, pfx);
      if (type === 'bar_compound') return renderBarCompound(props, lang, pfx);
      if (type === 'line_chart') return renderLineChart(props, lang);
      if (type === 'pie_chart') return renderPieChart(props, lang, pfx);
      if (type === 'protractor') return renderProtractor(props);
      if (type === 'symmetry') return renderSymmetry(props, lang);
      if (type === 'direction_grid') return renderDirectionGrid(props, lang);
      if (type === 'shape_grid') return renderShapeGrid(props, lang, pfx);
      if (type === 'circle_diagram') return renderCircleDiagram(props, lang);
      if (type === 'solid_id') return renderSolidId(props, lang);
      if (type === 'decimal_shift') return renderDecimalShift(props, lang);
      if (type === 'remainder_strip') return renderRemainderStrip(props, lang);
      if (type === 'factor_rainbow') return renderFactorRainbow(props, lang);
      if (type === 'sieve_grid') return renderSieveGrid(props, lang);
      if (type === 'factor_pair') return renderFactorPair(props, lang);
      if (type === 'order_ops_step') return renderOrderOpsStep(props, lang);
      if (type === 'vertical') {
        if (props.op === '×' || props.op === 'x' || props.op === '*') return renderVerticalMul(props, lang);
        if (props.op === '+' || props.op === '−' || props.op === '-') return renderVerticalAddSub(props, lang);
        return renderVerticalDiv(props, lang);
      }
      if (type === 'place_value') return renderPlaceValueChart(props, lang);
      if (type === 'number_line') return renderNumberLine(props);
      if (type === 'fraction_bar') return renderFractionBar(props, pfx);
      if (type === 'fraction_pizza') return renderFractionPizza(props, pfx);
      if (type === 'water_displacement') return renderWaterDisplacement(props, lang, pfx);
      if (type === 'quad_id') return renderQuadId(props, lang);
      if (type === 'balance_scale') return renderBalanceScale(props, lang);
      if (type === 'volume_layers') return renderVolumeLayers(props, lang);
    } catch (e) {
      return '';
    }
    return '';
  }

  window.SoboWsDiagrams = { render: render, loc: loc };
})();
