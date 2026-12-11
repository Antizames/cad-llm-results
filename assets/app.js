(() => {
  'use strict';

  const ru = d3.formatLocale({decimal: ',', thousands: ' ', grouping: [3], currency: ['', '']});
  const f1 = ru.format('.1f');
  const pct = (v) => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : f1(v)) + '%';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = reduce ? 0 : 500;
  const ALL = [];

  // ---------- общие помощники ----------
  const tip = document.getElementById('tip');
  function showTip(e, head, lines) {
    tip.replaceChildren();
    const h = document.createElement('div');
    h.className = 'tip-h';
    h.textContent = head;
    tip.append(h);
    lines.forEach((l) => {
      const d = document.createElement('div');
      if (Array.isArray(l)) {
        const s = document.createElement('span');
        s.className = 'sw';
        s.style.background = l[0];
        d.append(s, document.createTextNode(l[1]));
      } else d.textContent = l;
      tip.append(d);
    });
    tip.hidden = false;
    const w = tip.offsetWidth, hh = tip.offsetHeight;
    let x = e.clientX + 14, y = e.clientY - hh - 12;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    if (x < 8) x = 8;
    if (y < 8) y = e.clientY + 18;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }
  function hideTip() { tip.hidden = true; }

  function watch(el, draw) {
    let w = el.clientWidth;
    const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; draw(false); } });
    ro.observe(el);
    ALL.push(() => draw(false));
  }
  const setText = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = v == null ? '—' : v; };
  const pressed = (group, btn) => group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  function textW(svg, s, cls) {
    const t = svg.append('text').attr('class', cls || null).text(s);
    const w = t.node().getComputedTextLength();
    t.remove();
    return w;
  }
  function chip(label, color, line, dash) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.setAttribute('aria-pressed', 'true');
    const i = document.createElement('i');
    if (line) { i.className = 'ln' + (dash ? ' dash' : ''); i.style.borderTopColor = color; } else i.style.background = color;
    b.append(i, document.createTextNode(label));
    return b;
  }
  function toggle(b, set, id) {
    const on = b.getAttribute('aria-pressed') !== 'true';
    if (!on && set.size === 1) return false;
    b.setAttribute('aria-pressed', String(on));
    if (on) set.add(id); else set.delete(id);
    return true;
  }
  function grow(sel, attr, to) {
    if (reduce) { sel.attr(attr, to); return; }
    sel.attr(attr, 0).transition().duration(DUR).attr(attr, to);
  }
  function drawIn(path) {
    if (reduce) return;
    const L = path.node().getTotalLength();
    path.attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L)
      .transition().duration(700).attr('stroke-dashoffset', 0)
      .on('end', () => path.attr('stroke-dasharray', null).attr('stroke-dashoffset', null));
  }

  function sortable(table, rows, cols, sort) {
    const tr = table.createTHead().insertRow();
    cols.forEach((c) => {
      const th = document.createElement('th');
      th.textContent = c.l;
      th.dataset.k = c.k;
      th.tabIndex = 0;
      if (c.n) th.className = 'n';
      tr.append(th);
    });
    const tb = table.createTBody();
    function render() {
      const s = rows.slice().sort((a, b) => {
        const x = a[sort.k], y = b[sort.k];
        if (x == null && y == null) return 0;
        if (x == null) return 1;
        if (y == null) return -1;
        const r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'ru');
        return sort.dir === 'asc' ? r : -r;
      });
      tb.replaceChildren();
      s.forEach((r) => {
        const row = tb.insertRow();
        cols.forEach((c) => {
          const td = row.insertCell();
          const v = r[c.k];
          td.textContent = v == null ? '—' : c.f ? c.f(v) : v;
          if (c.n) td.className = 'n';
        });
      });
      tr.querySelectorAll('th').forEach((th) => th.setAttribute('aria-sort', th.dataset.k === sort.k ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'));
    }
    const click = (th) => {
      const k = th.dataset.k, num = cols.find((c) => c.k === k).n;
      sort = {k, dir: sort.k === k ? (sort.dir === 'asc' ? 'desc' : 'asc') : (num ? 'desc' : 'asc')};
      render();
    };
    tr.addEventListener('click', (e) => { const th = e.target.closest('th'); if (th) click(th); });
    tr.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const th = e.target.closest('th');
      if (th) { e.preventDefault(); click(th); }
    });
    render();
  }

  // ---------- плитки ----------
  function kpis(ctb, ver, modes) {
    const best = d3.greatest(ctb.filter((r) => r.group === 'наша'), (r) => r.solved);
    const fc = ctb.find((r) => r.id === 'futurecad');
    const V = Object.fromEntries(ver.map((r) => [r.id, r]));
    const m = (mode, a) => (modes.find((r) => r.mode === mode && r.attempts === a) || {}).solved;
    const strict3 = m('Строгое описание, вся деталь', 3), free1 = m('Свободное ТЗ, вся деталь', 1);
    const bestPara = d3.greatest(ver.filter((r) => r.para != null), (r) => r.para);
    const bestNew = d3.greatest(ver.filter((r) => r.new_tz != null), (r) => r.new_tz);
    setText('lead-best', best.solved);
    setText('lead-new', bestNew.new_tz);
    setText('lead-para', bestPara.para);
    setText('k-best', best.solved);
    setText('k-best-n', `${best.id}. FutureCAD-7B — ${fc.solved}`);
    setText('k-para', bestPara.para);
    setText('k-para-n', `${bestPara.id}. У v1u — ${V.v1u.para}, у v1n — ${V.v1n.para}`);
    setText('k-new', bestNew.new_tz);
    setText('k-new-n', `${bestNew.id} (жадный @1 — ${V['v1w-dpo'] ? V['v1w-dpo'].new_tz : '—'}, плато v1u — ${V.v1u.new_tz})`);
    setText('k-strict', strict3);
    setText('k-strict-n', `Свободное ТЗ — ${free1}`);
    setText('lead-strict', strict3);
    setText('lead-free', free1);
  }

  // ---------- внешний тест ----------
  function ctbChart(rows) {
    const el = document.getElementById('ctb-chart');
    const COL = {'наша': 'var(--red)', 'открытая CAD-модель': 'var(--slate)', 'без обучения': 'var(--grey)'};
    const refs = rows.filter((r) => r.group === 'по статье').sort((a, b) => b.pct - a.pct);
    const st = {metric: 'solved', all: false, refs: true, groups: new Set(Object.keys(COL))};
    const METRIC = {
      solved: {v: (r) => r.solved / r.total * 100, max: 55, title: 'решено, % из 194'},
      built: {v: (r) => r.built / r.total * 100, max: 100, title: 'построилось, % из 194'},
      prec: {v: (r) => (r.built ? r.solved / r.built * 100 : 0), max: 100, title: 'верных среди построенных, %'},
    };
    function draw(anim) {
      const M = METRIC[st.metric];
      const data = rows.filter((r) => r.group !== 'по статье' && st.groups.has(r.group) && (st.all || r.chart === 1))
        .map((r) => ({...r, v: M.v(r)})).sort((a, b) => b.v - a.v);
      const showRefs = st.refs && st.metric === 'solved';
      const W = el.clientWidth;
      d3.select(el).selectAll('*').remove();
      const svg = d3.select(el).append('svg').attr('width', W).attr('role', 'img').attr('aria-label', 'Внешний тест CADTestBench по моделям: ' + M.title);
      const narrow = W < 620;
      const lw = narrow ? 0 : Math.min(270, (d3.max(data, (d) => textW(svg, d.model, 'lbl')) || 0) + 14);
      const valW = textW(svg, '100%', 'val') + 12;
      const rowH = narrow ? 44 : 28, mt = showRefs ? 44 : 10, mb = 30;
      const H = mt + data.length * rowH + mb;
      svg.attr('height', H);
      const x0 = lw, x = d3.scaleLinear().domain([0, M.max]).range([x0, W - valW]);
      const ticks = x.ticks(W < 440 ? 3 : 5);
      svg.append('g').attr('class', 'grid').selectAll('line').data(ticks).join('line')
        .attr('x1', x).attr('x2', x).attr('y1', mt - 4).attr('y2', H - mb + 4);
      svg.append('g').selectAll('text').data(ticks).join('text').attr('x', x).attr('y', H - 8).attr('text-anchor', 'middle').text((d) => d + '%');
      if (showRefs) {
        refs.forEach((r, i) => {
          const y = 14 + i * 17;
          svg.append('line').attr('class', 'refl').attr('x1', x(r.pct)).attr('x2', x(r.pct)).attr('y1', y + 5).attr('y2', H - mb + 4);
          svg.append('text').attr('class', 'lbl halo').attr('x', x(r.pct) - 6).attr('y', y + 2).attr('text-anchor', 'end').text(r.model.split(' (')[0] + ' · ' + pct(r.pct));
        });
      }
      const barY = narrow ? 21 : 5, barH = 18;
      const row = svg.append('g').selectAll('g').data(data, (d) => d.id).join('g').attr('transform', (d, i) => `translate(0,${mt + i * rowH})`);
      if (narrow) row.append('text').attr('class', 'lbl').attr('x', 0).attr('y', 14).text((d) => d.model);
      else row.append('text').attr('class', 'lbl').attr('x', lw - 12).attr('y', barY + barH / 2 + 4).attr('text-anchor', 'end').text((d) => d.model);
      const bars = row.append('rect').attr('x', x0).attr('y', barY).attr('height', barH).attr('rx', 2).style('fill', (d) => COL[d.group]);
      const wOf = (d) => Math.max(1, x(d.v) - x0);
      if (anim) grow(bars, 'width', wOf); else bars.attr('width', wOf);
      row.append('text').attr('class', 'val').attr('x', (d) => x(d.v) + 6).attr('y', barY + barH / 2 + 4).text((d) => pct(d.v));
      row.append('rect').attr('x', 0).attr('width', W).attr('height', rowH).attr('fill', 'transparent')
        .on('pointermove', (e, d) => showTip(e, d.model, [
          d.group + (d.size && d.size !== '—' ? ', ' + d.size : ''),
          `решено ${d.solved} из ${d.total} (${pct(d.solved / d.total * 100)})`,
          `построилось ${d.built} (${pct(d.built / d.total * 100)})`,
          `верных среди построенных ${pct(d.built ? d.solved / d.built * 100 : 0)}`,
        ]))
        .on('pointerleave', hideTip);
    }
    const sec = document.getElementById('ctb');
    const seg = sec.querySelector('.seg');
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      pressed(seg, b);
      st.metric = b.dataset.metric;
      draw(true);
    });
    sec.querySelectorAll('#ctb-groups .chip').forEach((c) => c.addEventListener('click', () => { if (toggle(c, st.groups, c.dataset.group)) draw(true); }));
    document.getElementById('ctb-all').addEventListener('change', (e) => { st.all = e.target.checked; draw(true); });
    document.getElementById('ctb-refs').addEventListener('change', (e) => { st.refs = e.target.checked; draw(false); });
    watch(el, draw);
    draw(true);

    const tab = rows.map((r) => ({...r, prec: r.built ? r.solved / r.built * 100 : null}));
    sortable(document.getElementById('ctb-table'), tab, [
      {k: 'model', l: 'Модель'}, {k: 'group', l: 'Группа'}, {k: 'size', l: 'Размер'},
      {k: 'solved', l: 'Решено из 194', n: 1}, {k: 'pct', l: '%', n: 1, f: f1},
      {k: 'built', l: 'Построилось', n: 1}, {k: 'prec', l: 'Верных среди построенных', n: 1, f: pct},
    ], {k: 'pct', dir: 'desc'});
  }

  // ---------- версии ----------
  const SETS = [
    {k: 'new_tz', l: 'Новые ТЗ', of: 'new_tz_of'},
    {k: 'hstrict', l: 'Живые строгие ТЗ', of: 'hstrict_of'},
    {k: 'ctb', l: 'CADTestBench', of: 'ctb_of'},
    {k: 'para', l: 'Свободный текст', of: 'para_of'},
    {k: 'human1', l: 'Вручную, набор 1', of: 'human1_of'},
    {k: 'human2', l: 'Вручную, набор 2', of: 'human2_of'},
    {k: 'gen', l: 'Детали генератора', of: 'gen_of'},
  ];

  function verChart(ver) {
    const rows = ver.slice().sort((a, b) => a.order - b.order);
    const el = document.getElementById('ver-chart');
    const st = {set: SETS[0], zoom: 'near'};
    const segSets = document.getElementById('ver-sets');
    SETS.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = s.l;
      b.dataset.k = s.k;
      b.setAttribute('aria-pressed', String(i === 0));
      segSets.append(b);
    });
    segSets.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      pressed(segSets, b);
      st.set = SETS.find((s) => s.k === b.dataset.k);
      draw(true);
    });
    const segZoom = document.querySelector('#versions [aria-label="Масштаб"]');
    segZoom.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      pressed(segZoom, b);
      st.zoom = b.dataset.zoom;
      draw(true);
    });

    function draw(anim) {
      const S = st.set, W = el.clientWidth, H = 330;
      const pts = rows.map((r) => ({id: r.id, change: r.change, v: r[S.k], of: r[S.of]}));
      const has = pts.filter((p) => p.v != null);
      const of = rows[0][S.of];
      const vmax = d3.max(has, (p) => p.v);
      const ymax = st.zoom === 'full' ? of : Math.min(of, Math.ceil(vmax * 1.2 / 5) * 5);
      d3.select(el).selectAll('*').remove();
      const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', `${S.l}: решено по версиям, из ${of}`);
      const rot = W < 700;
      const ml = 46, mr = 18, mt = 30, mb = rot ? 58 : 34;
      const x = d3.scalePoint().domain(rows.map((r) => r.id)).range([ml + 16, W - mr - 16]);
      const y = d3.scaleLinear().domain([0, ymax]).range([H - mb, mt]);
      const ticks = y.ticks(5);
      svg.append('g').attr('class', 'grid').selectAll('line').data(ticks).join('line').attr('x1', ml).attr('x2', W - mr).attr('y1', y).attr('y2', y);
      svg.append('g').selectAll('text').data(ticks).join('text').attr('x', ml - 8).attr('y', (d) => y(d) + 4).attr('text-anchor', 'end').text((d) => d);
      svg.append('text').attr('x', ml - 8).attr('y', 12).text(`решено из ${of}`);
      svg.append('g').selectAll('text').data(rows).join('text')
        .attr('class', (r) => (r[S.k] == null ? null : 'lbl'))
        .attr('text-anchor', rot ? 'end' : 'middle')
        .attr('transform', (r) => `translate(${x(r.id)},${H - mb + 20}) rotate(${rot ? -40 : 0})`)
        .text((r) => r.id);
      const n1 = pts.find((p) => p.id === 'v1n'), n2 = pts.find((p) => p.id === 'v1n-s1');
      if (n1 && n2 && n1.v != null && n2.v != null) {
        const lo = Math.min(n1.v, n2.v), hi = Math.max(n1.v, n2.v);
        svg.append('rect').attr('class', 'band-noise').attr('x', ml).attr('width', W - mr - ml).attr('y', y(hi) - 4).attr('height', y(lo) - y(hi) + 8);
      }
      const path = svg.append('path').attr('fill', 'none').style('stroke', 'var(--red)').attr('stroke-width', 2.5)
        .attr('d', d3.line().x((p) => x(p.id)).y((p) => y(p.v))(has));
      if (anim && has.length > 1) drawIn(path);
      svg.append('g').selectAll('circle').data(has).join('circle').attr('cx', (p) => x(p.id)).attr('cy', (p) => y(p.v)).attr('r', 5)
        .style('fill', 'var(--red)').style('stroke', 'var(--bg)').attr('stroke-width', 2);
      svg.append('g').selectAll('text').data(has).join('text').attr('class', 'val halo').attr('x', (p) => x(p.id)).attr('y', (p) => y(p.v) - 12)
        .attr('text-anchor', 'middle').text((p) => p.v);
      const guide = svg.append('line').attr('class', 'guide').attr('y1', mt).attr('y2', H - mb).style('opacity', 0);
      svg.append('rect').attr('x', ml).attr('y', 0).attr('width', Math.max(0, W - ml - mr)).attr('height', H - mb).attr('fill', 'transparent')
        .on('pointermove', (e) => {
          const [mx] = d3.pointer(e);
          const p = d3.least(pts, (q) => Math.abs(x(q.id) - mx));
          guide.attr('x1', x(p.id)).attr('x2', x(p.id)).style('opacity', 1);
          showTip(e, p.id, [p.change, p.v == null ? 'на этом наборе не мерили' : `${p.v} из ${p.of} (${pct(p.v / p.of * 100)})`]);
        })
        .on('pointerleave', () => { guide.style('opacity', 0); hideTip(); });
    }
    watch(el, draw);
    draw(true);

    const t = document.getElementById('ver-table');
    const head = t.createTHead().insertRow();
    ['Версия', 'Что изменили'].concat(SETS.map((s) => `${s.l}, из ${rows[0][s.of]}`)).forEach((h, i) => {
      const th = document.createElement('th');
      th.textContent = h;
      if (i > 1) th.className = 'n';
      head.append(th);
    });
    const best = Object.fromEntries(SETS.map((s) => [s.k, d3.max(rows, (r) => r[s.k])]));
    const tb = t.createTBody();
    rows.forEach((r) => {
      const tr = tb.insertRow();
      tr.insertCell().textContent = r.id;
      tr.insertCell().textContent = r.change;
      SETS.forEach((s) => {
        const td = tr.insertCell();
        td.className = 'n';
        const v = r[s.k];
        if (v == null) { td.textContent = '—'; td.classList.add('na'); return; }
        const sh = v / r[s.of] * 100;
        td.style.background = `color-mix(in srgb, var(--red) ${Math.round(sh * 0.4)}%, transparent)`;
        td.append(document.createTextNode(v + ' '));
        const sm = document.createElement('small');
        sm.textContent = pct(sh);
        td.append(sm);
        if (v === best[s.k]) td.classList.add('best');
      });
    });
  }

  // ---------- свободный текст ----------
  function textChart(ver) {
    const el = document.getElementById('text-chart'), leg = document.getElementById('text-legend');
    const MODELS = [
      {id: 'v1n', c: 'var(--grey)', l: 'v1n: без свободного текста'},
      {id: 'v1u', c: 'var(--slate)', l: 'v1u: свободный текст (1 автор)'},
      {id: 'v1v', c: 'var(--amber)', l: 'v1v: + приёмы v1.4, патчи и Gated DeltaNet'},
      {id: 'v1w-dpo', c: 'var(--red)', l: 'v1w-dpo: + пересказы 35B, справка дерева и DPO'},
    ];
    const on = new Set(MODELS.map((m) => m.id));
    MODELS.forEach((m) => {
      const b = chip(m.l, m.c);
      leg.append(b);
      b.addEventListener('click', () => { if (toggle(b, on, m.id)) draw(true); });
    });
    const V = Object.fromEntries(ver.map((r) => [r.id, r]));
    const sets = ['para', 'human1', 'human2', 'new_tz', 'hstrict', 'gen', 'ctb']
      .map((k) => SETS.find((s) => s.k === k))
      .filter(Boolean);
    function draw(anim) {
      const W = el.clientWidth, ms = MODELS.filter((m) => on.has(m.id));
      d3.select(el).selectAll('*').remove();
      const svg = d3.select(el).append('svg').attr('width', W).attr('role', 'img').attr('aria-label', 'Доля решённых по наборам для версий v1n, v1s и v1u');
      const narrow = W < 620;
      const lw = narrow ? 0 : 230, valW = textW(svg, '384 · 100%', 'val') + 12;
      const barH = 15, gap = 4, top = narrow ? 20 : 0, pad = 18;
      const gH = top + ms.length * (barH + gap) + pad;
      const mb = 28, H = sets.length * gH + mb;
      svg.attr('height', H);
      const x = d3.scaleLinear().domain([0, 100]).range([lw, W - valW]);
      const ticks = [0, 25, 50, 75, 100];
      svg.append('g').attr('class', 'grid').selectAll('line').data(ticks).join('line').attr('x1', x).attr('x2', x).attr('y1', 0).attr('y2', H - mb + 4);
      svg.append('g').selectAll('text').data(ticks).join('text').attr('x', x).attr('y', H - 8).attr('text-anchor', 'middle').text((d) => d + '%');
      sets.forEach((s, i) => {
        const g = svg.append('g').attr('transform', `translate(0,${i * gH})`);
        const blockH = ms.length * (barH + gap) - gap;
        g.append('text').attr('class', 'lbl').attr('x', narrow ? 0 : lw - 12).attr('y', narrow ? 14 : blockH / 2 + 5)
          .attr('text-anchor', narrow ? 'start' : 'end').text(`${s.l}, из ${V.v1n[s.of]}`);
        ms.forEach((m, j) => {
          const r = V[m.id], v = r[s.k], of = r[s.of], y0 = top + j * (barH + gap);
          if (v == null) { g.append('text').attr('x', lw + 4).attr('y', y0 + barH - 3).text(m.id + ': не мерили'); return; }
          const sh = v / of * 100;
          const rect = g.append('rect').attr('x', lw).attr('y', y0).attr('height', barH).attr('rx', 2).style('fill', m.c);
          if (anim) grow(rect, 'width', Math.max(1, x(sh) - lw)); else rect.attr('width', Math.max(1, x(sh) - lw));
          g.append('text').attr('class', 'val').attr('x', x(sh) + 6).attr('y', y0 + barH - 3).text(`${v} · ${pct(sh)}`);
          g.append('rect').attr('x', 0).attr('y', y0 - gap / 2).attr('width', W).attr('height', barH + gap).attr('fill', 'transparent')
            .on('pointermove', (e) => showTip(e, `${m.id} · ${s.l}`, [`${v} из ${of} (${pct(sh)})`]))
            .on('pointerleave', hideTip);
        });
      });
    }
    watch(el, draw);
    draw(true);
  }

  // ---------- линейный график с переключаемыми сериями ----------
  function lineChart(el, leg, cfg) {
    const on = new Set(cfg.series.map((s) => s.id));
    cfg.series.forEach((s) => {
      const b = chip(s.name, s.color, true, s.dash);
      leg.append(b);
      b.addEventListener('click', () => { if (toggle(b, on, s.id)) draw(true); });
    });
    function draw(anim) {
      const W = el.clientWidth, H = cfg.height || 320;
      const ss = cfg.series.filter((s) => on.has(s.id));
      d3.select(el).selectAll('*').remove();
      const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', cfg.aria);
      const ml = 46, mr = cfg.endValues ? 40 : 20, mt = 30, mb = 40;
      const x = d3.scalePoint().domain(cfg.cats).range([ml + 24, W - mr - 12]);
      const y = d3.scaleLinear().domain([0, cfg.ymax]).range([H - mb, mt]);
      const ticks = y.ticks(5);
      svg.append('g').attr('class', 'grid').selectAll('line').data(ticks).join('line').attr('x1', ml).attr('x2', W - mr).attr('y1', y).attr('y2', y);
      svg.append('g').selectAll('text').data(ticks).join('text').attr('x', ml - 8).attr('y', (d) => y(d) + 4).attr('text-anchor', 'end').text(cfg.yfmt || ((d) => d));
      svg.append('text').attr('x', ml - 8).attr('y', 12).text(cfg.ytitle);
      svg.append('g').selectAll('text').data(cfg.cats).join('text').attr('class', 'lbl').attr('x', (d) => x(d)).attr('y', H - mb + 20).attr('text-anchor', 'middle').text((d) => d);
      if (cfg.xtitle) svg.append('text').attr('x', W - mr).attr('y', H - 2).attr('text-anchor', 'end').text(cfg.xtitle);
      (cfg.refs || []).forEach((r) => {
        svg.append('line').attr('class', 'refl').attr('x1', ml).attr('x2', W - mr).attr('y1', y(r.y)).attr('y2', y(r.y));
        svg.append('text').attr('class', 'lbl halo').attr('x', W - mr).attr('y', y(r.y) - 7).attr('text-anchor', 'end').text(r.label);
      });
      const ends = [];
      ss.forEach((s) => {
        const pts = cfg.cats.map((c, i) => ({c, v: s.vals[i]})).filter((p) => p.v != null);
        const path = svg.append('path').attr('fill', 'none').style('stroke', s.color).attr('stroke-width', 2.5)
          .attr('d', d3.line().x((p) => x(p.c)).y((p) => y(p.v))(pts));
        if (s.dash) path.attr('stroke-dasharray', '7 5');
        else if (anim) drawIn(path);
        svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', (p) => x(p.c)).attr('cy', (p) => y(p.v)).attr('r', 4.5)
          .style('fill', s.color).style('stroke', 'var(--bg)').attr('stroke-width', 1.5);
        if (cfg.endValues && pts.length) { const p = pts[pts.length - 1]; ends.push({s, x: x(p.c) + 9, y: y(p.v) + 4, t: cfg.endValues(s, p.v)}); }
      });
      ends.sort((a, b) => a.y - b.y).forEach((e, i, a) => { if (i && e.y - a[i - 1].y < 16) e.y = a[i - 1].y + 16; });
      ends.forEach((e) => svg.append('text').attr('class', 'val halo').attr('x', e.x).attr('y', e.y).style('fill', e.s.color).text(e.t));
      const guide = svg.append('line').attr('class', 'guide').attr('y1', mt).attr('y2', H - mb).style('opacity', 0);
      svg.append('rect').attr('x', ml).attr('y', 0).attr('width', Math.max(0, W - ml - mr)).attr('height', H - mb).attr('fill', 'transparent')
        .on('pointermove', (e) => {
          const [mx] = d3.pointer(e);
          const i = d3.leastIndex(cfg.cats, (c) => Math.abs(x(c) - mx));
          guide.attr('x1', x(cfg.cats[i])).attr('x2', x(cfg.cats[i])).style('opacity', 1);
          const lines = ss.filter((s) => s.vals[i] != null).map((s) => [s.color, s.name + ': ' + cfg.tipVal(s, i)]);
          showTip(e, cfg.tipTitle(i), lines.concat((cfg.refs || []).map((r) => r.label)));
        })
        .on('pointerleave', () => { guide.style('opacity', 0); hideTip(); });
    }
    watch(el, draw);
    draw(true);
  }

  function inputChart(modes) {
    const total = modes[0].total;
    const get = (m, a) => { const r = modes.find((x) => x.mode === m && x.attempts === a); return r ? r.solved : null; };
    const free = get('Свободное ТЗ, вся деталь', 1);
    const S = [
      ['whole', 'вся деталь сразу', 'var(--red)', 'Строгое описание, вся деталь'],
      ['steps', 'по шагам, деталь переписывается', 'var(--slate)', 'Строгое описание, по шагам'],
      ['patch', 'по шагам, элемент добавляется правкой', 'var(--amber)', 'Строгое описание, элемент добавляется правкой'],
    ];
    lineChart(document.getElementById('input-chart'), document.getElementById('input-legend'), {
      cats: ['1 попытка', 'до 2 попыток', 'до 3 попыток'], ymax: total, ytitle: `решено из ${total}`, height: 330,
      aria: `Решено из ${total} задач при строгом описании по числу попыток`,
      refs: free == null ? [] : [{y: free, label: `свободное ТЗ, один ответ: ${free}`}],
      series: S.map(([id, name, color, mode]) => ({id, name, color, vals: [1, 2, 3].map((a) => get(mode, a))})),
      endValues: (s, v) => String(v),
      tipTitle: (i) => ['1 попытка', 'до 2 попыток', 'до 3 попыток'][i],
      tipVal: (s, i) => `${s.vals[i]} из ${total} (${pct(s.vals[i] / total * 100)})`,
    });
  }

  function elChart(rows) {
    const cats = rows.map((r) => String(r.elements));
    const mk = (id, name, color, f, n, dash) => ({
      id, name, color, dash, f, n,
      vals: rows.map((r) => Math.round(r[f] / r[n] * 1000) / 10),
    });
    lineChart(document.getElementById('el-chart'), document.getElementById('el-legend'), {
      cats, ymax: 100, ytitle: 'доля решённых', xtitle: 'элементов в детали', height: 340, yfmt: (d) => d + '%',
      aria: 'Доля решённых по числу элементов в детали',
      series: [
        mk('s3', 'строгое описание, до 3 попыток', 'var(--red)', 'strict_3', 'strict_n'),
        mk('s1', 'строгое описание, 1 попытка', 'var(--red)', 'strict_1', 'strict_n', true),
        mk('v', 'свободный текст, v1v', 'var(--amber)', 'free_v1v', 'free_n'),
        mk('u', 'свободный текст, v1u', 'var(--slate)', 'free_v1u', 'free_n'),
        mk('n', 'свободный текст, v1n', 'var(--grey)', 'free_v1n', 'free_n'),
      ],
      tipTitle: (i) => `элементов в детали: ${cats[i]}`,
      tipVal: (s, i) => `${rows[i][s.f]} из ${rows[i][s.n]} (${pct(s.vals[i])})`,
    });
  }

  // ---------- основа ----------
  function baseChart(rows) {
    const el = document.getElementById('base-chart');
    function draw(anim) {
      const W = el.clientWidth;
      d3.select(el).selectAll('*').remove();
      const svg = d3.select(el).append('svg').attr('width', W).attr('role', 'img').attr('aria-label', 'Кандидаты в основу: доля решённых без обучения и после пробного дообучения');
      const narrow = W < 560;
      const lw = narrow ? 0 : Math.min(220, (d3.max(rows, (r) => textW(svg, r.model, 'lbl')) || 0) + 16);
      const rowH = narrow ? 50 : 40, mt = 34, mb = 30, H = mt + rows.length * rowH + mb;
      svg.attr('height', H);
      const x = d3.scaleLinear().domain([0, 60]).range([lw + 30, W - 50]);
      const ticks = [0, 20, 40, 60];
      svg.append('g').attr('class', 'grid').selectAll('line').data(ticks).join('line').attr('x1', x).attr('x2', x).attr('y1', mt - 6).attr('y2', H - mb + 4);
      svg.append('g').selectAll('text').data(ticks).join('text').attr('x', x).attr('y', H - 8).attr('text-anchor', 'middle').text((d) => d + '%');
      const lg = svg.append('g').attr('transform', `translate(${narrow ? 0 : lw},12)`);
      lg.append('circle').attr('cx', 6).attr('cy', 0).attr('r', 5).style('fill', 'var(--grey)');
      lg.append('text').attr('x', 16).attr('y', 4).text('без обучения');
      lg.append('circle').attr('cx', 126).attr('cy', 0).attr('r', 5).style('fill', 'var(--red)');
      lg.append('text').attr('x', 136).attr('y', 4).text('после пробного дообучения');
      rows.forEach((r, i) => {
        const g = svg.append('g').attr('transform', `translate(0,${mt + i * rowH})`);
        const cy = narrow ? 32 : rowH / 2;
        g.append('text').attr('class', 'lbl').attr('x', narrow ? 0 : lw - 12).attr('y', narrow ? 14 : cy + 4).attr('text-anchor', narrow ? 'start' : 'end').text(r.model);
        const ln = g.append('line').attr('x1', x(r.fewshot)).attr('y1', cy).attr('y2', cy).style('stroke', 'var(--grey)').attr('stroke-width', 3);
        if (anim && !reduce) ln.attr('x2', x(r.fewshot)).transition().duration(DUR).attr('x2', x(r.pilot_sft)); else ln.attr('x2', x(r.pilot_sft));
        g.append('circle').attr('cx', x(r.fewshot)).attr('cy', cy).attr('r', 7).style('fill', 'var(--grey)');
        g.append('circle').attr('cx', x(r.pilot_sft)).attr('cy', cy).attr('r', 7).style('fill', 'var(--red)');
        g.append('text').attr('class', 'val').attr('x', x(r.fewshot) - 12).attr('y', cy + 4).attr('text-anchor', 'end').text(pct(r.fewshot));
        g.append('text').attr('class', 'val').attr('x', x(r.pilot_sft) + 12).attr('y', cy + 4).text(pct(r.pilot_sft));
        g.append('rect').attr('x', 0).attr('width', W).attr('height', rowH).attr('fill', 'transparent')
          .on('pointermove', (e) => showTip(e, r.model, [`без обучения: ${pct(r.fewshot)} (44 задачи)`, `после пробного дообучения: ${pct(r.pilot_sft)} (242 задачи)`]))
          .on('pointerleave', hideTip);
      });
    }
    watch(el, draw);
    draw(true);
  }

  // ---------- загрузка ----------
  const names = ['ctb', 'versions', 'input_modes', 'elements', 'base'];
  Promise.all(names.map((n) => d3.csv(`data/${n}.csv?v=20261211a`, d3.autoType)))
    .then(([ctb, ver, modes, els, base]) => {
      kpis(ctb, ver, modes);
      ctbChart(ctb);
      verChart(ver);
      textChart(ver);
      inputChart(modes);
      elChart(els);
      baseChart(base);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ALL.forEach((f) => f()));
    })
    .catch((err) => {
      document.querySelectorAll('.chart').forEach((c) => { c.textContent = 'Не удалось загрузить данные: ' + err.message; });
    });
})();
