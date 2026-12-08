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
    var labels = pickLabels(vp, lang);
    var vals = vp.values || [];
    if (!vals.length) return '';
    var horiz = vp.orientation === 'horizontal';
    var yMin = typeof vp.yMin === 'number' ? vp.yMin : 0;
    var maxVal = vals[0], i;
    for (i = 1; i < vals.length; i++) if (vals[i] > maxVal) maxVal = vals[i];
    var step = (typeof vp.unitPerGrid === 'number' && vp.unitPerGrid > 0) ? vp.unitPerGrid : niceStep(maxVal - yMin, 5);
    var yMax = Math.ceil((maxVal - yMin) / step) * step + yMin;
    if (yMax <= maxVal) yMax += step;
    if (yMax <= yMin) yMax = yMin + step;

    var title = pickTitle(vp, lang);
    var W = 360, H = horiz ? Math.max(138, 44 + vals.length * 26) : (title ? 166 : 150);
    var padL = horiz ? 72 : 42, padR = 18, padT = title ? 26 : 14, padB = horiz ? 26 : 30;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var out = [patternDefs(pfx)];
    if (title) {
      out.push('<text x="' + (W / 2) + '" y="15" text-anchor="middle" font-size="11" font-weight="800" fill="#143a57">' + esc(title) + '</text>');
    }

    var nTicks = Math.round((yMax - yMin) / step);
    if (nTicks > 12) { step = niceStep(yMax - yMin, 6); nTicks = Math.round((yMax - yMin) / step); }

    if (!horiz) {
      for (i = 0; i <= nTicks; i++) {
        var tv = yMin + i * step;
        var y = padT + plotH - ((tv - yMin) / (yMax - yMin)) * plotH;
        out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + y.toFixed(1) + '" stroke="' + (i === 0 ? '#143a57' : '#cbd5e1') + '" stroke-width="' + (i === 0 ? '1.5' : '0.8') + '"/>');
        out.push('<text x="' + (padL - 5) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="#334155">' + tv + '</text>');
      }
      out.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#143a57" stroke-width="1.5"/>');
      if (yMin > 0) {
        var by = padT + plotH - 6;
        out.push('<polyline points="' + (padL - 4) + ',' + (by + 4) + ' ' + (padL + 4) + ',' + (by + 1) + ' ' + (padL - 4) + ',' + (by - 2) + ' ' + (padL + 4) + ',' + (by - 5) + '" fill="none" stroke="#b45309" stroke-width="1.4"/>');
      }
      var slotW = plotW / vals.length;
      var barW = Math.min(38, slotW * 0.56);
      for (i = 0; i < vals.length; i++) {
        var bx = padL + i * slotW + (slotW - barW) / 2;
        var bh = Math.max(0, ((vals[i] - yMin) / (yMax - yMin)) * plotH);
        var byTop = padT + plotH - bh;
        if (vp.missingIndex === i) {
          out.push('<rect x="' + bx.toFixed(1) + '" y="' + (padT + plotH * 0.4).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + (plotH * 0.6).toFixed(1) + '" fill="#f8fafc" stroke="#143a57" stroke-width="1.2" stroke-dasharray="3,2"/>');
          out.push('<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (padT + plotH * 0.72).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#143a57">?</text>');
        } else {
          out.push('<rect x="' + bx.toFixed(1) + '" y="' + byTop.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="url(#' + pfx + 'p' + (i % 4 === 0 ? 0 : 1) + ')" stroke="#143a57" stroke-width="1.1"/>');
          if (!vp.hideLabel) {
            out.push('<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (byTop - 3).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + vals[i] + '</text>');
          }
        }
        out.push('<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (padT + plotH + 14) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e293b">' + esc(labels[i] || '') + '</text>');
      }
      if (typeof vp.avgLine === 'number' && !vp.hideLabel) {
        var ay = padT + plotH - ((vp.avgLine - yMin) / (yMax - yMin)) * plotH;
        out.push('<line x1="' + padL + '" y1="' + ay.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + ay.toFixed(1) + '" stroke="#b45309" stroke-width="1.4" stroke-dasharray="5,3"/>');
        out.push('<text x="' + (padL + plotW - 2) + '" y="' + (ay - 3).toFixed(1) + '" text-anchor="end" font-size="9" font-weight="800" fill="#b45309">' + esc(loc('平均', lang)) + ' ' + vp.avgLine + '</text>');
      }
    } else {
      for (i = 0; i <= nTicks; i++) {
        var hv = yMin + i * step;
        var gx = padL + ((hv - yMin) / (yMax - yMin)) * plotW;
        out.push('<line x1="' + gx.toFixed(1) + '" y1="' + padT + '" x2="' + gx.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="' + (i === 0 ? '#143a57' : '#cbd5e1') + '" stroke-width="' + (i === 0 ? '1.5' : '0.8') + '"/>');
        out.push('<text x="' + gx.toFixed(1) + '" y="' + (padT + plotH + 13) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">' + hv + '</text>');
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
    var maxVal = 0, s, i;
    for (s = 0; s < series.length; s++) {
      var sv = series[s].values || [];
      for (i = 0; i < sv.length; i++) if (sv[i] > maxVal) maxVal = sv[i];
    }
    var step = (typeof vp.unitPerGrid === 'number' && vp.unitPerGrid > 0) ? vp.unitPerGrid : niceStep(maxVal, 5);
    var yMax = Math.ceil(maxVal / step) * step;
    if (yMax <= maxVal) yMax += step;
    var W = 360, H = 166, padL = 40, padR = 16, padT = 26, padB = 30;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var out = [patternDefs(pfx)];

    // Legend top right
    var lx = padL;
    for (s = 0; s < series.length; s++) {
      out.push('<rect x="' + lx + '" y="6" width="12" height="10" fill="url(#' + pfx + 'p' + (s % 4) + ')" stroke="#143a57" stroke-width="1"/>');
      var sname = loc(series[s].name || ('S' + (s + 1)), lang);
      out.push('<text x="' + (lx + 16) + '" y="14.5" font-size="9.5" font-weight="800" fill="#143a57">' + esc(sname) + '</text>');
      lx += 16 + sname.length * 10 + 18;
    }

    var nTicks = Math.round(yMax / step);
    if (nTicks > 10) { step = niceStep(yMax, 5); nTicks = Math.round(yMax / step); }
    for (i = 0; i <= nTicks; i++) {
      var tv = i * step;
      var y = padT + plotH - (tv / yMax) * plotH;
      out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + y.toFixed(1) + '" stroke="' + (i === 0 ? '#143a57' : '#cbd5e1') + '" stroke-width="' + (i === 0 ? '1.5' : '0.8') + '"/>');
      out.push('<text x="' + (padL - 5) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="#334155">' + tv + '</text>');
    }
    out.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#143a57" stroke-width="1.5"/>');

    var grpW = plotW / labels.length;
    var barW = Math.min(24, (grpW * 0.72) / series.length);
    for (i = 0; i < labels.length; i++) {
      var totalW = barW * series.length + (series.length - 1) * 3;
      var gx = padL + i * grpW + (grpW - totalW) / 2;
      for (s = 0; s < series.length; s++) {
        var v = (series[s].values && series[s].values[i]) || 0;
        var bh = (v / yMax) * plotH;
        var bx = gx + s * (barW + 3);
        var by = padT + plotH - bh;
        out.push('<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="url(#' + pfx + 'p' + (s % 4) + ')" stroke="#143a57" stroke-width="1"/>');
        if (!vp.hideLabel) {
          out.push('<text x="' + (bx + barW / 2).toFixed(1) + '" y="' + (by - 2.5).toFixed(1) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#143a57">' + v + '</text>');
        }
      }
      out.push('<text x="' + (padL + i * grpW + grpW / 2).toFixed(1) + '" y="' + (padT + plotH + 14) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e293b">' + esc(labels[i]) + '</text>');
    }
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Compound bar chart">' + out.join('') + '</svg>';
  }

  function renderLineChart(vp, lang) {
    var labels = pickLabels(vp, lang);
    var series = vp.series && vp.series.length ? vp.series : [{ name: '', values: vp.values || [] }];
    if (!labels.length || !series[0].values || !series[0].values.length) return '';
    var yMin = typeof vp.yMin === 'number' ? vp.yMin : 0;
    var maxV = yMin, s, i;
    for (s = 0; s < series.length; s++) {
      for (i = 0; i < series[s].values.length; i++) if (series[s].values[i] > maxV) maxV = series[s].values[i];
    }
    var step = (typeof vp.unitPerGrid === 'number' && vp.unitPerGrid > 0) ? vp.unitPerGrid : niceStep(maxV - yMin, 4);
    var yMax = typeof vp.yMax === 'number' ? vp.yMax : (Math.ceil((maxV - yMin) / step) * step + yMin);
    if (yMax < maxV) yMax = Math.ceil((maxV - yMin) / step) * step + yMin;
    if (yMax <= yMin) yMax = yMin + step;

    var title = pickTitle(vp, lang);
    var yUnit = pickYUnit(vp, lang);
    var subDivs = (typeof vp.subDivs === 'number' && vp.subDivs > 1) ? vp.subDivs : 1;
    var W = 370, H = title ? 172 : 154;
    var padL = 44, padR = 20, padT = title ? 26 : 16, padB = 30;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var out = [];

    if (title) {
      out.push('<text x="' + (W / 2) + '" y="15" text-anchor="middle" font-size="11" font-weight="800" fill="#143a57">' + esc(title) + '</text>');
    }
    if (yUnit) {
      out.push('<text x="' + (padL - 4) + '" y="' + (padT - 5) + '" text-anchor="end" font-size="8.5" font-weight="700" fill="#52667a">' + esc(yUnit) + '</text>');
    }

    var nTicks = Math.round((yMax - yMin) / step);
    if (nTicks > 10) { step = niceStep(yMax - yMin, 5); nTicks = Math.round((yMax - yMin) / step); }
    for (i = 0; i <= nTicks; i++) {
      var tv = yMin + i * step;
      var y = padT + plotH - ((tv - yMin) / (yMax - yMin)) * plotH;
      out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + y.toFixed(1) + '" stroke="' + (i === 0 ? '#143a57' : '#94a3b8') + '" stroke-width="' + (i === 0 ? '1.5' : '0.85') + '"/>');
      out.push('<text x="' + (padL - 6) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="#334155">' + tv + '</text>');
      if (subDivs > 1 && i < nTicks) {
        var sd;
        for (sd = 1; sd < subDivs; sd++) {
          var sy = padT + plotH - (((tv + (step * sd) / subDivs) - yMin) / (yMax - yMin)) * plotH;
          out.push('<line x1="' + padL + '" y1="' + sy.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + sy.toFixed(1) + '" stroke="#e2e8f0" stroke-width="0.6"/>');
        }
      }
    }
    out.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#143a57" stroke-width="1.5"/>');

    var nPts = labels.length;
    var xStep = nPts > 1 ? plotW / (nPts - 1) : 0;
    for (i = 0; i < nPts; i++) {
      var gx = padL + i * xStep;
      out.push('<line x1="' + gx.toFixed(1) + '" y1="' + padT + '" x2="' + gx.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#e2e8f0" stroke-width="0.7"/>');
      out.push('<text x="' + gx.toFixed(1) + '" y="' + (padT + plotH + 14) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e293b">' + esc(labels[i]) + '</text>');
    }

    var strokes = ['#1d567f', '#b45309', '#2e7d32'];
    var dashes = ['', '5,3', '2,2'];
    for (s = 0; s < series.length; s++) {
      var pts = [], sv = series[s].values;
      for (i = 0; i < sv.length; i++) {
        var px = padL + i * xStep;
        var py = padT + plotH - ((sv[i] - yMin) / (yMax - yMin)) * plotH;
        pts.push(px.toFixed(1) + ',' + py.toFixed(1));
      }
      out.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + strokes[s % 3] + '" stroke-width="2.1"' + (dashes[s % 3] ? ' stroke-dasharray="' + dashes[s % 3] + '"' : '') + '/>');
      for (i = 0; i < sv.length; i++) {
        var cx = padL + i * xStep;
        var cy = padT + plotH - ((sv[i] - yMin) / (yMax - yMin)) * plotH;
        var hl = vp.highlightPoint === i;
        out.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (hl ? '4.5' : '3.3') + '" fill="' + (hl ? '#ff9800' : strokes[s % 3]) + '" stroke="#fff" stroke-width="1"/>');
        if (!vp.hideLabel) {
          out.push('<text x="' + cx.toFixed(1) + '" y="' + (cy - 6).toFixed(1) + '" text-anchor="middle" font-size="8.8" font-weight="800" fill="#143a57">' + sv[i] + '</text>');
        }
      }
    }
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Broken-line graph">' + out.join('') + '</svg>';
  }

  function renderPieChart(vp, lang, pfx) {
    var labels = pickLabels(vp, lang);
    var vals = vp.values || [];
    if (!vals.length) return '';
    var sum = 0, i;
    for (i = 0; i < vals.length; i++) sum += Number(vals[i]) || 0;
    if (sum <= 0) return '';
    var title = pickTitle(vp, lang);
    var W = 360, H = title ? 162 : 148;
    var cx = 92, cy = title ? 92 : 76, r = 56;
    var out = [patternDefs(pfx)];
    if (title) {
      out.push('<text x="' + (W / 2) + '" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#143a57">' + esc(title) + '</text>');
    }
    var ang = -Math.PI / 2;
    for (i = 0; i < vals.length; i++) {
      var frac = vals[i] / sum;
      var sweep = frac * Math.PI * 2;
      var a2 = ang + sweep;
      var x1 = cx + r * Math.cos(ang), y1 = cy + r * Math.sin(ang);
      var x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      var large = sweep > Math.PI ? 1 : 0;
      out.push('<path d="M ' + cx + ' ' + cy + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z" fill="url(#' + pfx + 'p' + (i % 6) + ')" stroke="#143a57" stroke-width="1.2"/>');
      if (vp.rightAngleIdx === i && Math.abs(frac - 0.25) < 0.02) {
        var sq = 10;
        var ux1 = Math.cos(ang) * sq, uy1 = Math.sin(ang) * sq;
        var ux2 = Math.cos(a2) * sq, uy2 = Math.sin(a2) * sq;
        out.push('<polyline points="' + (cx + ux1).toFixed(1) + ',' + (cy + uy1).toFixed(1) + ' ' + (cx + ux1 + ux2).toFixed(1) + ',' + (cy + uy1 + uy2).toFixed(1) + ' ' + (cx + ux2).toFixed(1) + ',' + (cy + uy2).toFixed(1) + '" fill="none" stroke="#143a57" stroke-width="1.3"/>');
      }
      // Legend row on right side
      var ly = (title ? 40 : 24) + i * 23;
      out.push('<rect x="172" y="' + ly + '" width="13" height="11" fill="url(#' + pfx + 'p' + (i % 6) + ')" stroke="#143a57" stroke-width="1"/>');
      var valTxt = '';
      if (!vp.hideLabel) {
        if (vp.mysteryIndex === i) valTxt = ' (?)';
        else if (vp.fractions && vp.fractions[i]) valTxt = ' (' + vp.fractions[i] + ')';
        else if (vp.labelMode === 'angle') valTxt = ' (' + Math.round(frac * 360) + '°)';
        else if (vp.showPct) valTxt = ' (' + Math.round(frac * 1000) / 10 + '%)';
      }
      out.push('<text x="190" y="' + (ly + 9.5) + '" font-size="10.2" font-weight="700" fill="#1e293b">' + esc((labels[i] || '') + valTxt) + '</text>');
      ang = a2;
    }
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Pie chart">' + out.join('') + '</svg>';
  }

  function renderProtractor(vp) {
    var deg = Number(vp.angle);
    if (isNaN(deg)) deg = 60;
    var W = 320, H = 148, cx = 160, cy = 128, R = 96;
    var out = [];
    if (vp.labels && vp.labels.vertex) {
      // Angle naming diagram (vertex + two labeled rays)
      var rad = (deg * Math.PI) / 180;
      var rx = cx + 82 * Math.cos(rad), ry = cy - 82 * Math.sin(rad);
      out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 88) + '" y2="' + cy + '" stroke="#143a57" stroke-width="2.2"/>');
      out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + rx.toFixed(1) + '" y2="' + ry.toFixed(1) + '" stroke="#143a57" stroke-width="2.2"/>');
      var ar = 26, ax = cx + ar * Math.cos(rad), ay = cy - ar * Math.sin(rad);
      out.push('<path d="M ' + (cx + ar) + ' ' + cy + ' A ' + ar + ' ' + ar + ' 0 ' + (deg > 180 ? 1 : 0) + ' 0 ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + '" fill="none" stroke="#2f7fbf" stroke-width="1.8"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="#143a57"/>');
      out.push('<text x="' + (cx - 12) + '" y="' + (cy + 14) + '" font-size="12" font-weight="900" fill="#143a57">' + esc(vp.labels.vertex) + '</text>');
      out.push('<text x="' + (cx + 94) + '" y="' + (cy + 4) + '" font-size="12" font-weight="900" fill="#143a57">' + esc(vp.labels.zero || 'A') + '</text>');
      out.push('<text x="' + (rx + (rx < cx ? -14 : 8)).toFixed(1) + '" y="' + (ry - 6).toFixed(1) + '" font-size="12" font-weight="900" fill="#143a57">' + esc(vp.labels.ray || 'C') + '</text>');
      return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Angle diagram">' + out.join('') + '</svg>';
    }
    // Semicircular protractor body
    out.push('<path d="M ' + (cx - R) + ' ' + cy + ' A ' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="#f8fbff" stroke="#143a57" stroke-width="1.5"/>');
    out.push('<path d="M ' + (cx - 56) + ' ' + cy + ' A 56 56 0 0 1 ' + (cx + 56) + ' ' + cy + '" fill="none" stroke="#cbd5e1" stroke-width="0.9"/>');
    var a;
    for (a = 0; a <= 180; a += 5) {
      var rRad = (a * Math.PI) / 180;
      var len = (a % 10 === 0) ? 10 : 5;
      var x1 = cx + R * Math.cos(rRad), y1 = cy - R * Math.sin(rRad);
      var x2 = cx + (R - len) * Math.cos(rRad), y2 = cy - (R - len) * Math.sin(rRad);
      out.push('<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#334155" stroke-width="' + (a % 10 === 0 ? '1.1' : '0.6') + '"/>');
      if (a % 20 === 0) {
        var tx = cx + (R - 20) * Math.cos(rRad), ty = cy - (R - 20) * Math.sin(rRad) + 3;
        if (a === 0 || a === 180) ty = cy - 4;
        out.push('<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-size="8.2" font-weight="700" fill="#1e293b">' + a + '</text>');
      }
    }
    // Base ray & target angle ray
    var clamped = Math.max(0, Math.min(180, deg));
    var tRad = (clamped * Math.PI) / 180;
    var tx2 = cx + (R + 10) * Math.cos(tRad), ty2 = cy - (R + 10) * Math.sin(tRad);
    out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R + 10) + '" y2="' + cy + '" stroke="#143a57" stroke-width="2.2"/>');
    out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + tx2.toFixed(1) + '" y2="' + ty2.toFixed(1) + '" stroke="#b45309" stroke-width="2.3"/>');
    var arcR = 34, ax2 = cx + arcR * Math.cos(tRad), ay2 = cy - arcR * Math.sin(tRad);
    out.push('<path d="M ' + (cx + arcR) + ' ' + cy + ' A ' + arcR + ' ' + arcR + ' 0 0 0 ' + ax2.toFixed(1) + ' ' + ay2.toFixed(1) + '" fill="rgba(47,127,191,.15)" stroke="#2f7fbf" stroke-width="1.6"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="3.2" fill="#143a57"/>');
    if (!vp.hideLabel) {
      out.push('<text x="' + cx + '" y="' + (cy - 40) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">' + deg + '°</text>');
    }
    return '<svg class="ws-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Protractor">' + out.join('') + '</svg>';
  }

  function renderSymmetry(vp) {
    var sh = String(vp.shape || 'square');
    var W = 220, H = 122, cx = 110, cy = 62;
    var out = [];
    var sty = 'fill="#eef6fc" stroke="#143a57" stroke-width="2"';
    if (sh === 'square') out.push('<rect x="74" y="26" width="72" height="72" ' + sty + '/>');
    else if (sh === 'rect') out.push('<rect x="58" y="32" width="104" height="60" ' + sty + '/>');
    else if (sh === 'eqtri') out.push('<polygon points="110,20 66,96 154,96" ' + sty + '/>');
    else if (sh === 'isotri') out.push('<polygon points="110,18 76,98 144,98" ' + sty + '/>');
    else if (sh === 'scalene') out.push('<polygon points="82,22 60,96 164,96" ' + sty + '/>');
    else if (sh === 'rhombus') out.push('<polygon points="110,18 158,62 110,106 62,62" ' + sty + '/>');
    else if (sh === 'parallelogram') out.push('<polygon points="78,30 162,30 142,94 58,94" ' + sty + '/>');
    else if (sh === 'isotrap') out.push('<polygon points="82,30 138,30 158,94 62,94" ' + sty + '/>');
    else if (sh === 'rtrap') out.push('<polygon points="70,30 132,30 156,94 70,94" ' + sty + '/>');
    else if (sh === 'kite') out.push('<polygon points="110,16 146,50 110,108 74,50" ' + sty + '/>');
    else if (sh === 'pentagon' || sh === 'hexagon') {
      var n = sh === 'pentagon' ? 5 : 6, pts = [], k;
      for (k = 0; k < n; k++) {
        var a = -Math.PI / 2 + (k * 2 * Math.PI) / n;
        pts.push((cx + 42 * Math.cos(a)).toFixed(1) + ',' + (cy + 42 * Math.sin(a)).toFixed(1));
      }
      out.push('<polygon points="' + pts.join(' ') + '" ' + sty + '/>');
    } else if (sh === 'circle') out.push('<circle cx="110" cy="62" r="42" ' + sty + '/>');
    else if (sh === 'semicircle') out.push('<path d="M 66 80 A 44 44 0 0 1 154 80 Z" ' + sty + '/>');
    else if (sh === 'two_equal_circles') {
      out.push('<circle cx="86" cy="62" r="28" ' + sty + '/><circle cx="134" cy="62" r="28" ' + sty + '/>');
    } else if (sh === 'two_unequal_circles') {
      out.push('<circle cx="82" cy="62" r="32" ' + sty + '/><circle cx="136" cy="62" r="20" ' + sty + '/>');
    } else if (sh.indexOf('letter_') === 0) {
      out.push('<text x="110" y="88" text-anchor="middle" font-size="76" font-weight="900" font-family="Arial,sans-serif" fill="#143a57">' + esc(sh.slice(7)) + '</text>');
    } else if (sh.indexOf('char_') === 0) {
      var chMap = { char_zhong: '中', char_tian: '田', char_ri: '日', char_pin: '品' };
      out.push('<text x="110" y="86" text-anchor="middle" font-size="68" font-weight="900" fill="#143a57">' + (chMap[sh] || '中') + '</text>');
    } else {
      // grid_mirror or paper_fold
      var gx, gy;
      for (gx = 0; gx <= 6; gx++) out.push('<line x1="' + (50 + gx * 20) + '" y1="18" x2="' + (50 + gx * 20) + '" y2="106" stroke="#cbd5e1" stroke-width="0.8"/>');
      for (gy = 0; gy <= 4; gy++) out.push('<line x1="50" y1="' + (18 + gy * 22) + '" x2="170" y2="' + (18 + gy * 22) + '" stroke="#cbd5e1" stroke-width="0.8"/>');
      out.push('<line x1="110" y1="12" x2="110" y2="112" stroke="#b45309" stroke-width="2" stroke-dasharray="5,3"/>');
      out.push('<polygon points="110,40 70,40 90,84 110,84" fill="#dbeafe" stroke="#143a57" stroke-width="1.8"/>');
    }
    if (vp.showAxes && !vp.hideAnswer) {
      out.push('<line x1="110" y1="10" x2="110" y2="114" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4,3"/>');
    }
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Symmetry figure">' + out.join('') + '</svg>';
  }

  function renderDirectionGrid(vp, lang) {
    var W = 230, H = 138;
    var out = [];
    if (vp.mode === 'facing') {
      var cx = 115, cy = 70, r = 46;
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f8fbff" stroke="#143a57" stroke-width="1.4"/>');
      out.push('<line x1="' + cx + '" y1="' + (cy - r) + '" x2="' + cx + '" y2="' + (cy + r) + '" stroke="#cbd5e1" stroke-width="1"/>');
      out.push('<line x1="' + (cx - r) + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#cbd5e1" stroke-width="1"/>');
      out.push('<text x="' + cx + '" y="' + (cy - r - 6) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#143a57">' + esc(loc('北', lang)) + '</text>');
      out.push('<text x="' + (cx + r + 10) + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">?</text>');
      var fDeg = { '北': -90, '東': 0, '南': 90, '西': 180 }[vp.facing || '北'];
      if (fDeg == null) fDeg = -90;
      var rad = (fDeg * Math.PI) / 180;
      out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 34 * Math.cos(rad)).toFixed(1) + '" y2="' + (cy + 34 * Math.sin(rad)).toFixed(1) + '" stroke="#b45309" stroke-width="3"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#143a57"/>');
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Compass">' + out.join('') + '</svg>';
    }
    var n = Number(vp.grid) || 5;
    var cell = 22, gx0 = 20, gy0 = 14, gSize = n * cell, k;
    for (k = 0; k <= n; k++) {
      out.push('<line x1="' + (gx0 + k * cell) + '" y1="' + gy0 + '" x2="' + (gx0 + k * cell) + '" y2="' + (gy0 + gSize) + '" stroke="#94a3b8" stroke-width="0.9"/>');
      out.push('<line x1="' + gx0 + '" y1="' + (gy0 + k * cell) + '" x2="' + (gx0 + gSize) + '" y2="' + (gy0 + k * cell) + '" stroke="#94a3b8" stroke-width="0.9"/>');
    }
    var f = vp.from || [2, 2], t = vp.to || [2, 1];
    var fx = gx0 + (f[0] + 0.5) * cell, fy = gy0 + (f[1] + 0.5) * cell;
    var tx = gx0 + (t[0] + 0.5) * cell, ty = gy0 + (t[1] + 0.5) * cell;
    if (vp.showArrow) {
      out.push('<line x1="' + fx + '" y1="' + fy + '" x2="' + tx + '" y2="' + ty + '" stroke="#2f7fbf" stroke-width="2" stroke-dasharray="3,2"/>');
    }
    out.push('<circle cx="' + fx + '" cy="' + fy + '" r="6" fill="#143a57"/>');
    out.push('<text x="' + fx + '" y="' + (fy + 3.2) + '" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fff">A</text>');
    out.push('<circle cx="' + tx + '" cy="' + ty + '" r="6" fill="#ff9800" stroke="#143a57" stroke-width="1"/>');
    out.push('<text x="' + tx + '" y="' + (ty + 3.2) + '" text-anchor="middle" font-size="8.5" font-weight="900" fill="#143a57">B</text>');
    // Compass arrow on right
    var nx = gx0 + gSize + 44, ny = gy0 + gSize / 2;
    var northDown = vp.northAt === 'bottom';
    out.push('<line x1="' + nx + '" y1="' + (ny - 22) + '" x2="' + nx + '" y2="' + (ny + 22) + '" stroke="#143a57" stroke-width="1.8"/>');
    out.push(northDown
      ? '<polygon points="' + nx + ',' + (ny + 28) + ' ' + (nx - 5) + ',' + (ny + 18) + ' ' + (nx + 5) + ',' + (ny + 18) + '" fill="#143a57"/>'
      : '<polygon points="' + nx + ',' + (ny - 28) + ' ' + (nx - 5) + ',' + (ny - 18) + ' ' + (nx + 5) + ',' + (ny - 18) + '" fill="#143a57"/>');
    out.push('<text x="' + nx + '" y="' + (northDown ? (ny + 42) : (ny - 32)) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#143a57">' + esc(loc('北', lang)) + '</text>');
    out.push('<text x="' + nx + '" y="' + (gy0 + gSize - 2) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="#52667a">A→B</text>');
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Direction grid">' + out.join('') + '</svg>';
  }

  function renderShapeGrid(vp, lang, pfx) {
    var W = 250, H = 122;
    var out = [patternDefs(pfx)];
    var unit = loc(vp.unit || '厘米', lang);
    if (vp.mode === 'area_shape') {
      var sh = vp.shape || 'tri';
      var b = vp.base || vp.bottomBase || 8, h = vp.height || 5, tb = vp.topBase || 4;
      if (sh === 'tri') {
        out.push('<polygon points="56,96 196,96 144,24" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="144" y1="24" x2="144" y2="96" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
        out.push('<rect x="136" y="88" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="126" y="112" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + b + ' ' + esc(unit) + '</text>');
        out.push('<text x="150" y="64" font-size="10.5" font-weight="800" fill="#b45309">' + h + ' ' + esc(unit) + '</text>');
      } else if (sh === 'para') {
        out.push('<polygon points="72,26 192,26 168,94 48,94" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="72" y1="26" x2="72" y2="94" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
        out.push('<rect x="72" y="86" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="114" y="110" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + b + ' ' + esc(unit) + '</text>');
        out.push('<text x="78" y="64" font-size="10.5" font-weight="800" fill="#b45309">' + h + ' ' + esc(unit) + '</text>');
      } else {
        out.push('<polygon points="84,26 164,26 192,94 56,94" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
        out.push('<line x1="84" y1="26" x2="84" y2="94" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/>');
        out.push('<rect x="84" y="86" width="8" height="8" fill="none" stroke="#b45309" stroke-width="1.1"/>');
        out.push('<text x="124" y="20" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + tb + ' ' + esc(unit) + '</text>');
        out.push('<text x="124" y="110" text-anchor="middle" font-size="10" font-weight="800" fill="#143a57">' + b + ' ' + esc(unit) + '</text>');
        out.push('<text x="90" y="64" font-size="10" font-weight="800" fill="#b45309">' + h + ' ' + esc(unit) + '</text>');
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Area shape">' + out.join('') + '</svg>';
    }
    if (vp.rows && vp.cols) {
      var r = Math.min(8, Number(vp.rows)), c = Math.min(10, Number(vp.cols));
      var cell = Math.min(20, Math.floor(170 / c), Math.floor(86 / r));
      var x0 = (W - c * cell) / 2, y0 = (H - r * cell) / 2, rr, cc, idx = 0;
      for (rr = 0; rr < r; rr++) {
        for (cc = 0; cc < c; cc++) {
          idx++;
          var fill = '#ffffff';
          if (vp.mode === 'frac_mul') {
            var inR = rr < (vp.rowShade || 0), inC = cc < (vp.colShade || 0);
            fill = (inR && inC) ? ('url(#' + pfx + 'p0)') : (inR || inC) ? ('url(#' + pfx + 'p1)') : '#ffffff';
          } else if (vp.filled && idx <= vp.filled) {
            fill = 'url(#' + pfx + 'p1)';
          }
          out.push('<rect x="' + (x0 + cc * cell) + '" y="' + (y0 + rr * cell) + '" width="' + cell + '" height="' + cell + '" fill="' + fill + '" stroke="#143a57" stroke-width="1"/>');
        }
      }
      return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grid">' + out.join('') + '</svg>';
    }
    var L = vp.length || 10, B = vp.width || 6;
    var rw = 136, rh = Math.max(46, Math.min(72, Math.round((B / L) * 136)));
    var rx = (W - rw) / 2, ry = (H - rh) / 2 - 4;
    out.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
    out.push('<text x="' + (W / 2) + '" y="' + (ry + rh + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">' + L + ' ' + esc(unit) + '</text>');
    out.push('<text x="' + (rx + rw + 8) + '" y="' + (ry + rh / 2 + 4) + '" font-size="10.5" font-weight="800" fill="#143a57">' + B + ' ' + esc(unit) + '</text>');
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Rectangle">' + out.join('') + '</svg>';
  }

  function renderCircleDiagram(vp, lang) {
    var W = 220, H = 124, cx = 110, cy = 62, r = 42;
    var out = [];
    var u = loc('厘米', lang);
    if (vp.shape === 'semicircle') {
      cy = 84;
      out.push('<path d="M ' + (cx - r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + cy + ' Z" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="2.8" fill="#143a57"/>');
      if (vp.diameterCm) out.push('<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">d = ' + vp.diameterCm + ' ' + esc(u) + '</text>');
    } else if (vp.shape === 'quarter') {
      cx = 82; cy = 92; r = 52;
      out.push('<path d="M ' + cx + ' ' + cy + ' L ' + (cx + r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 0 ' + cx + ' ' + (cy - r) + ' Z" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      out.push('<rect x="' + cx + '" y="' + (cy - 9) + '" width="9" height="9" fill="none" stroke="#143a57" stroke-width="1.2"/>');
      if (vp.radiusCm) out.push('<text x="' + (cx + r / 2) + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#143a57">r = ' + vp.radiusCm + ' ' + esc(u) + '</text>');
    } else {
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#eef6fc" stroke="#143a57" stroke-width="2"/>');
      if (vp.innerRadiusCm) {
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="22" fill="#ffffff" stroke="#143a57" stroke-width="1.6" stroke-dasharray="3,2"/>');
      }
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="2.8" fill="#143a57"/>');
      if (vp.showDiameter && !vp.showRadius) {
        out.push('<line x1="' + (cx - r) + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4,2"/>');
      } else {
        out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#b45309" stroke-width="1.8"/>');
      }
      if (!vp.hideLabel && vp.radiusCm) {
        out.push('<text x="' + (cx + r / 2) + '" y="' + (cy - 5) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">r=' + vp.radiusCm + '</text>');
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
    }
    return '<svg class="ws-svg ws-svg-nl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Number line">' + out.join('') + '</svg>';
  }

  function renderFractionBar(vp, pfx) {
    var parts = (vp.parts && vp.parts.length) ? vp.parts : [{ numerator: vp.numerator || 1, denominator: vp.denominator || 4 }];
    var W = 310, barH = 22, gap = 12, H = parts.length * (barH + gap) + 10;
    var out = [patternDefs(pfx)], p, k;
    for (p = 0; p < parts.length; p++) {
      var den = Math.max(1, Math.min(16, Number(parts[p].denominator) || 4));
      var num = Math.max(0, Math.min(den, Number(parts[p].numerator) || 0));
      var y = 8 + p * (barH + gap), cw = 240 / den;
      for (k = 0; k < den; k++) {
        out.push('<rect x="' + (14 + k * cw).toFixed(1) + '" y="' + y + '" width="' + cw.toFixed(1) + '" height="' + barH + '" fill="' + (k < num ? ('url(#' + pfx + 'p' + (p % 2) + ')') : '#ffffff') + '" stroke="#143a57" stroke-width="1.1"/>');
      }
      if (!vp.hideLabel) {
        out.push('<text x="264" y="' + (y + 15) + '" font-size="11" font-weight="800" fill="#143a57">' + num + '/' + den + '</text>');
      }
    }
    return '<svg class="ws-svg ws-svg-nl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Fraction bar">' + out.join('') + '</svg>';
  }

  function renderWaterDisplacement(vp, lang, pfx) {
    var W = 280, H = 122;
    var out = [patternDefs(pfx)];
    var bef = Number(vp.before || vp.h1 || 200), aft = Number(vp.after || vp.h2 || 350);
    var mx = Math.max(aft * 1.2, 100);
    var drawCyl = function (x, lvl, label, hasObj) {
      var h = Math.max(12, Math.min(72, (lvl / mx) * 74));
      out.push('<rect x="' + x + '" y="18" width="64" height="78" fill="#ffffff" stroke="#143a57" stroke-width="1.8"/>');
      out.push('<rect x="' + (x + 1) + '" y="' + (95 - h).toFixed(1) + '" width="62" height="' + h.toFixed(1) + '" fill="url(#' + pfx + 'p1)" stroke="#2f7fbf" stroke-width="1"/>');
      if (hasObj) out.push('<ellipse cx="' + (x + 32) + '" cy="86" rx="13" ry="7" fill="#475569" stroke="#143a57" stroke-width="1"/>');
      out.push('<text x="' + (x + 32) + '" y="111" text-anchor="middle" font-size="9.5" font-weight="800" fill="#143a57">' + esc(label) + '</text>');
    };
    drawCyl(42, bef, loc('原水位', lang) + ' ' + bef, false);
    out.push('<text x="140" y="62" text-anchor="middle" font-size="16" font-weight="900" fill="#143a57">→</text>');
    drawCyl(174, aft, loc('放入後', lang) + ' ' + aft, true);
    return '<svg class="ws-svg ws-svg-sm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Water displacement">' + out.join('') + '</svg>';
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
      if (type === 'symmetry') return renderSymmetry(props);
      if (type === 'direction_grid') return renderDirectionGrid(props, lang);
      if (type === 'shape_grid') return renderShapeGrid(props, lang, pfx);
      if (type === 'circle_diagram') return renderCircleDiagram(props, lang);
      if (type === 'number_line') return renderNumberLine(props);
      if (type === 'fraction_bar') return renderFractionBar(props, pfx);
      if (type === 'water_displacement') return renderWaterDisplacement(props, lang, pfx);
    } catch (e) {
      return '';
    }
    return '';
  }

  window.SoboWsDiagrams = { render: render, loc: loc };
})();
