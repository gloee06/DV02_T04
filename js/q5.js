/* Q5 - trail plot of total bed-days (x, log) vs average bed-days per case (y).
   Renders into #q5-chart. Controls go in #q5-controls, summary in #q5-summary, table in #q5-table. */
(function () {
  'use strict';
  var CHART_ID = 'q5-chart', CONTROLS_ID = 'q5-controls', SUMMARY_ID = 'q5-summary', TABLE_ID = 'q5-table';
  var DATA_URL = 'data/q5_bed_days.csv';
  var BREAKS = { 'Victoria': 2012, 'New South Wales': 2017 };
  var SHORT = { 'New South Wales':'NSW','Victoria':'Vic','Queensland':'Qld','Western Australia':'WA','South Australia':'SA',
    'Tasmania':'Tas','Australian Capital Territory':'ACT','Northern Territory':'NT' };
  var COLOURS = ['#2d6449','#cf704b','#286b62','#b8860b','#7b5ea7','#3c7fb0','#8a8f3a','#555d57'];
  var EMBEDDED = [["New South Wales",2011,10618,50344,4.74],["New South Wales",2012,11121,49958,4.49],["New South Wales",2013,11421,47039,4.12],["New South Wales",2014,11313,46040,4.07],["New South Wales",2015,11084,54331,4.9],["New South Wales",2016,11474,60349,5.26],["New South Wales",2017,11016,59514,5.4],["New South Wales",2018,9794,59524,6.08],["New South Wales",2019,9942,62998,6.34],["New South Wales",2020,9274,58371,6.29],["New South Wales",2021,9003,55098,6.12],["Victoria",2011,9326,33924,3.64],["Victoria",2012,8098,30245,3.73],["Victoria",2013,7784,29066,3.73],["Victoria",2014,8523,29025,3.41],["Victoria",2015,9198,50072,5.44],["Victoria",2016,10360,67778,6.54],["Victoria",2017,10794,64054,5.93],["Victoria",2018,11453,63844,5.57],["Victoria",2019,11392,61009,5.36],["Victoria",2020,9884,47937,4.85],["Victoria",2021,11130,54699,4.91],["Queensland",2011,6322,28533,4.51],["Queensland",2012,6813,30414,4.46],["Queensland",2013,7821,29019,3.71],["Queensland",2014,7725,29016,3.76],["Queensland",2015,8306,34270,4.13],["Queensland",2016,8702,39817,4.58],["Queensland",2017,9134,39864,4.36],["Queensland",2018,9381,38839,4.14],["Queensland",2019,9515,40189,4.22],["Queensland",2020,9801,37850,3.86],["Queensland",2021,10447,40889,3.91],["Western Australia",2011,3442,18485,5.37],["Western Australia",2012,3493,17899,5.12],["Western Australia",2013,3475,17226,4.96],["Western Australia",2014,3154,16589,5.26],["Western Australia",2015,3183,18445,5.79],["Western Australia",2016,3031,21902,7.23],["Western Australia",2017,3195,19160,6.0],["Western Australia",2018,3274,15080,4.61],["Western Australia",2019,3534,17822,5.04],["Western Australia",2020,3636,18788,5.17],["Western Australia",2021,3568,22288,6.25],["South Australia",2011,2359,12032,5.1],["South Australia",2012,2311,12433,5.38],["South Australia",2013,2221,11571,5.21],["South Australia",2014,2381,11196,4.7],["South Australia",2015,2467,11167,4.53],["South Australia",2016,2654,13195,4.97],["South Australia",2017,2394,13779,5.76],["South Australia",2018,2489,12658,5.09],["South Australia",2019,2457,10803,4.4],["South Australia",2020,2503,12180,4.87],["South Australia",2021,2632,11852,4.5],["Tasmania",2011,493,3106,6.3],["Tasmania",2012,536,2848,5.31],["Tasmania",2013,570,2891,5.07],["Tasmania",2014,646,2869,4.44],["Tasmania",2015,677,3443,5.09],["Tasmania",2016,657,3964,6.03],["Tasmania",2017,659,4310,6.54],["Tasmania",2018,781,4676,5.99],["Tasmania",2019,708,4080,5.76],["Tasmania",2020,778,3482,4.48],["Tasmania",2021,805,4860,6.04],["Australian Capital Territory",2011,537,2576,4.8],["Australian Capital Territory",2012,601,2266,3.77],["Australian Capital Territory",2013,573,2517,4.39],["Australian Capital Territory",2014,542,2026,3.74],["Australian Capital Territory",2015,700,2896,4.14],["Australian Capital Territory",2016,654,2672,4.09],["Australian Capital Territory",2017,632,2609,4.13],["Australian Capital Territory",2018,712,2984,4.19],["Australian Capital Territory",2019,665,2804,4.22],["Australian Capital Territory",2020,629,2537,4.03],["Australian Capital Territory",2021,740,2739,3.7],["Northern Territory",2011,456,3010,6.6],["Northern Territory",2012,496,2955,5.96],["Northern Territory",2013,561,3661,6.53],["Northern Territory",2014,575,2967,5.16],["Northern Territory",2015,691,3461,5.01],["Northern Territory",2016,709,3793,5.35],["Northern Territory",2017,703,3997,5.69],["Northern Territory",2018,832,5278,6.34],["Northern Territory",2019,656,3809,5.81],["Northern Territory",2020,787,3467,4.41],["Northern Territory",2021,710,4073,5.74]];

  function embeddedRows() {
    return EMBEDDED.map(function (r) { return { Jurisdiction: r[0], Calendar_year: r[1], Cases: r[2], BedDays: r[3], AvgBedDays: r[4] }; });
  }
  function clean(rows) {
    return rows.map(function (r) {
      return { g: r.Jurisdiction || r.Group, y: +(r.Calendar_year || r.Year), cases: +r.Cases, bd: +r.BedDays, avg: +r.AvgBedDays };
    }).filter(function (d) { return d.g && isFinite(d.y) && isFinite(d.bd) && isFinite(d.avg); });
  }

  function renderQ5Chart(data, targetId) {
    var host = document.getElementById(targetId);
    if (!host || !window.d3) return;
    var d3 = window.d3;
    host.innerHTML = '';
    var years = Array.from(new Set(data.map(function (d) { return d.y; }))).sort(d3.ascending);
    var groups = Array.from(new Set(data.map(function (d) { return d.g; }))).sort();
    var colour = d3.scaleOrdinal().domain(groups).range(COLOURS);
    var state = { upTo: years[years.length - 1], focus: 'all', timer: null };
    var byG = d3.group(data, function (d) { return d.g; });
    byG.forEach(function (v) { v.sort(function (a, b) { return a.y - b.y; }); });

    var W = 900, H = 540, m = { t: 18, r: 64, b: 54, l: 58 };
    var x = d3.scaleLog().domain([d3.min(data, function (d) { return d.bd; }) * 0.85, d3.max(data, function (d) { return d.bd; }) * 1.12]).range([m.l, W - m.r]);
    var y = d3.scaleLinear().domain([Math.floor(d3.min(data, function (d) { return d.avg; }) - 0.3), Math.ceil(d3.max(data, function (d) { return d.avg; }) + 0.2)]).range([H - m.b, m.t]);

    // controls
    var ctl = document.getElementById(CONTROLS_ID);
    if (ctl) {
      ctl.innerHTML = '';
      var row = document.createElement('div'); row.className = 'q5-row';
      row.innerHTML = '<label for="q5-year">Show trails up to <strong id="q5-year-out">' + state.upTo + '</strong></label>' +
        '<input id="q5-year" type="range" min="0" max="' + (years.length - 1) + '" value="' + (years.length - 1) + '" aria-label="Last year shown on the trails">' +
        '<button type="button" id="q5-play" class="q5-btn">Play</button>' +
        '<label for="q5-focus">Highlight</label><select id="q5-focus" class="q5-select"><option value="all">All jurisdictions</option>' +
        groups.map(function (g) { return '<option value="' + g + '">' + g + '</option>'; }).join('') + '</select>';
      ctl.appendChild(row);
    }

    var svg = d3.select(host).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('role', 'img')
      .attr('aria-label', 'Trail plot. Each line follows one jurisdiction from 2011 to 2021, showing total bed-days on the horizontal axis and average bed-days per case on the vertical axis.');
    svg.append('g').attr('class', 'q5-grid').attr('transform', 'translate(' + m.l + ',0)')
      .call(d3.axisLeft(y).ticks(8).tickSize(-(W - m.l - m.r))).call(function (g) { g.select('.domain').remove(); });
    svg.append('g').attr('class', 'q5-xaxis').attr('transform', 'translate(0,' + (H - m.b) + ')')
      .call(d3.axisBottom(x).tickValues([2000, 5000, 10000, 20000, 50000].filter(function (t) { return t >= x.domain()[0] && t <= x.domain()[1]; })).tickFormat(d3.format(',')));
    svg.append('text').attr('class', 'q5-axis-label').attr('x', (m.l + W - m.r) / 2).attr('y', H - 10).attr('text-anchor', 'middle').text('Total bed-days in the year (log scale) \u2192 more hospital use');
    svg.append('text').attr('class', 'q5-axis-label').attr('transform', 'rotate(-90)').attr('x', -H / 2).attr('y', 15).attr('text-anchor', 'middle').text('Average bed-days per case \u2192 longer stays');
    var layer = svg.append('g');
    var tip = d3.select(host).append('div').attr('class', 'q5-tooltip').style('display', 'none');
    var line = d3.line().x(function (d) { return x(d.bd); }).y(function (d) { return y(d.avg); });

    function showTip(e, d) {
      var box = host.getBoundingClientRect();
      tip.style('display', 'block').style('left', Math.min(e.clientX - box.left + 12, box.width - 190) + 'px').style('top', (e.clientY - box.top + 12) + 'px')
        .html('<strong>' + d.g + ' \u00B7 ' + d.y + '</strong><br>Cases: ' + d.cases.toLocaleString() + '<br>Bed-days: ' + d.bd.toLocaleString() +
          '<br>Average per case: ' + d.avg.toFixed(2) + (BREAKS[d.g] === d.y ? '<br><em>Reporting break from this year</em>' : ''));
    }

    function draw() {
      layer.selectAll('*').remove();
      var labels = [];
      groups.forEach(function (g) {
        var pts = byG.get(g).filter(function (d) { return d.y <= state.upTo; });
        if (!pts.length) return;
        var c = colour(g), dim = state.focus !== 'all' && state.focus !== g;
        var gg = layer.append('g').attr('opacity', dim ? 0.14 : 1);
        gg.append('path').datum(pts).attr('d', line).attr('fill', 'none').attr('stroke', c).attr('stroke-width', dim ? 1.5 : 2.2).attr('stroke-linejoin', 'round');
        gg.selectAll('circle').data(pts).enter().append('circle')
          .attr('cx', function (d) { return x(d.bd); }).attr('cy', function (d) { return y(d.avg); })
          .attr('r', function (d, i) { return i === pts.length - 1 ? 6 : 3.2; })
          .attr('fill', function (d) { return d.y === years[0] ? '#fff' : c; }).attr('stroke', c).attr('stroke-width', 1.6)
          .attr('tabindex', dim ? -1 : 0).attr('role', 'img')
          .attr('aria-label', function (d) { return d.g + ' ' + d.y + ': ' + d.bd.toLocaleString() + ' bed-days, ' + d.avg.toFixed(2) + ' per case'; })
          .on('mousemove', showTip).on('mouseout', function () { tip.style('display', 'none'); })
          .on('focus', function (e, d) { var b = this.getBoundingClientRect(), hb = host.getBoundingClientRect(); showTip({ clientX: b.left + 8, clientY: b.top + 8 }, d); })
          .on('blur', function () { tip.style('display', 'none'); });
        var br = pts.filter(function (d) { return BREAKS[g] === d.y; })[0];
        if (br) gg.append('path').attr('transform', 'translate(' + x(br.bd) + ',' + y(br.avg) + ')').attr('d', d3.symbol().type(d3.symbolDiamond).size(120)())
          .attr('fill', 'none').attr('stroke', '#202725').attr('stroke-width', 1.4);
        var last = pts[pts.length - 1];
        labels.push({ g: g, c: c, dim: dim, x: x(last.bd) + 10, y: y(last.avg) + 4 });
      });
      labels.sort(function (a, b) { return a.y - b.y; });
      for (var i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 13 && Math.abs(labels[i].x - labels[i - 1].x) < 40) labels[i].y = labels[i - 1].y + 13;
      labels.forEach(function (l) {
        layer.append('text').attr('x', l.x).attr('y', l.y).attr('fill', l.c).attr('opacity', l.dim ? 0.25 : 1)
          .attr('font-size', 12).attr('font-weight', 700).attr('font-family', 'var(--sans, sans-serif)').text(SHORT[l.g] || l.g);
      });
      var out = document.getElementById('q5-year-out'); if (out) out.textContent = state.upTo;
    }

    var slider = document.getElementById('q5-year'), play = document.getElementById('q5-play'), sel = document.getElementById('q5-focus');
    function setYear(i) { state.upTo = years[i]; if (slider) slider.value = i; draw(); }
    function stop() { if (state.timer) { clearInterval(state.timer); state.timer = null; } if (play) play.textContent = 'Play'; }
    if (slider) slider.addEventListener('input', function () { stop(); setYear(+slider.value); });
    if (sel) sel.addEventListener('change', function () { state.focus = sel.value; draw(); });
    if (play) play.addEventListener('click', function () {
      if (state.timer) { stop(); return; }
      var i = state.upTo === years[years.length - 1] ? 0 : years.indexOf(state.upTo);
      play.textContent = 'Pause'; setYear(i);
      state.timer = setInterval(function () { i++; if (i >= years.length) { stop(); return; } setYear(i); }, 650);
    });
    draw();

    // legend note
    var note = document.createElement('p'); note.className = 'q5-break-note';
    note.innerHTML = 'Hollow dot = ' + years[0] + '. Large dot = last year shown. \u25C7 = reporting break (Victoria 2012, New South Wales 2017). Moving right means more total bed-days; moving up means longer average stays.';
    host.appendChild(note);

    // summary + table
    var first = years[0], lastY = years[years.length - 1];
    var rowsT = groups.map(function (g) {
      var a = byG.get(g).filter(function (d) { return d.y === first; })[0], b = byG.get(g).filter(function (d) { return d.y === lastY; })[0];
      return a && b ? { g: g, a: a, b: b, dBd: (b.bd / a.bd - 1) * 100, dAvg: (b.avg / a.avg - 1) * 100 } : null;
    }).filter(Boolean);
    var upBd = rowsT.filter(function (r) { return r.dBd > 0; }).length, upAvg = rowsT.filter(function (r) { return r.dAvg > 0; }).length;
    var maxBd = rowsT.slice().sort(function (p, q) { return q.dBd - p.dBd; })[0];
    var sum = document.getElementById(SUMMARY_ID);
    if (sum) sum.textContent = 'Total bed-days rose in ' + upBd + ' of ' + rowsT.length + ' jurisdictions between ' + first + ' and ' + lastY + ' (largest rise: ' + maxBd.g + ', ' +
      (maxBd.dBd >= 0 ? '+' : '') + maxBd.dBd.toFixed(1) + '%). Average bed-days per case rose in only ' + upAvg + ', so in most jurisdictions the average stay did not get longer. Victoria and New South Wales include reporting breaks.';
    var tb = document.getElementById(TABLE_ID);
    if (tb) {
      var f = d3.format(',');
      tb.innerHTML = '<div class="q5-table-wrap"><table class="q5-table"><caption>' + first + ' compared with ' + lastY + '</caption><thead><tr><th>Jurisdiction</th><th>Bed-days ' + first + '</th><th>Bed-days ' + lastY +
        '</th><th>Change</th><th>Avg / case ' + first + '</th><th>Avg / case ' + lastY + '</th><th>Change</th></tr></thead><tbody>' +
        rowsT.map(function (r) {
          return '<tr><th scope="row">' + r.g + '</th><td>' + f(r.a.bd) + '</td><td>' + f(r.b.bd) + '</td><td>' + (r.dBd >= 0 ? '+' : '') + r.dBd.toFixed(1) + '%</td><td>' +
            r.a.avg.toFixed(2) + '</td><td>' + r.b.avg.toFixed(2) + '</td><td>' + (r.dAvg >= 0 ? '+' : '') + r.dAvg.toFixed(1) + '%</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
  }
  window.renderQ5Chart = renderQ5Chart;

  async function init() {
    var rows = null;
    try { rows = typeof loadDataset === 'function' ? await loadDataset(DATA_URL) : await d3.csv(DATA_URL); } catch (e) { rows = null; }
    var data = rows && rows.length ? clean(rows) : [];
    if (!data.length || new Set(data.map(function (d) { return d.g; })).size < 8) data = clean(embeddedRows());
    renderQ5Chart(data, CHART_ID);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();