'use strict';
const $ = id => document.getElementById(id);
const fmt = (n, d = 2) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
const sgn = n => (n >= 0 ? '+' : '−') + fmt(Math.abs(n));
const { national, provinces: raw } = window.IPM_DATA;

// nama di CSV: [nama tampilan, kode, wilayah, kolom, baris] pada peta kotak
const META = {
  'ACEH': ['Aceh', 'ACEH', 'Sumatera', 0, 0], 'SUMATERA UTARA': ['Sumatera Utara', 'SUMUT', 'Sumatera', 1, 1],
  'RIAU': ['Riau', 'RIAU', 'Sumatera', 2, 1], 'KEP. RIAU': ['Kep. Riau', 'KEPRI', 'Sumatera', 3, 1],
  'SUMATERA BARAT': ['Sumatera Barat', 'SUMBAR', 'Sumatera', 1, 2], 'JAMBI': ['Jambi', 'JAMBI', 'Sumatera', 2, 2],
  'KEP. BANGKA BELITUNG': ['Kep. Bangka Belitung', 'BABEL', 'Sumatera', 3, 3], 'BENGKULU': ['Bengkulu', 'BKL', 'Sumatera', 1, 3],
  'SUMATERA SELATAN': ['Sumatera Selatan', 'SUMSEL', 'Sumatera', 2, 3], 'LAMPUNG': ['Lampung', 'LPG', 'Sumatera', 2, 4],
  'BANTEN': ['Banten', 'BTN', 'Jawa', 3, 5], 'DKI JAKARTA': ['DKI Jakarta', 'DKI', 'Jawa', 4, 4],
  'JAWA BARAT': ['Jawa Barat', 'JABAR', 'Jawa', 4, 5], 'JAWA TENGAH': ['Jawa Tengah', 'JATENG', 'Jawa', 5, 5],
  'DI YOGYAKARTA': ['DI Yogyakarta', 'DIY', 'Jawa', 5, 6], 'JAWA TIMUR': ['Jawa Timur', 'JATIM', 'Jawa', 6, 5],
  'BALI': ['Bali', 'BALI', 'Bali dan Nusa Tenggara', 7, 5], 'NUSA TENGGARA BARAT': ['Nusa Tenggara Barat', 'NTB', 'Bali dan Nusa Tenggara', 8, 5],
  'NUSA TENGGARA TIMUR': ['Nusa Tenggara Timur', 'NTT', 'Bali dan Nusa Tenggara', 9, 5],
  'KALIMANTAN BARAT': ['Kalimantan Barat', 'KALBAR', 'Kalimantan', 5, 1], 'KALIMANTAN TENGAH': ['Kalimantan Tengah', 'KALTENG', 'Kalimantan', 6, 2],
  'KALIMANTAN SELATAN': ['Kalimantan Selatan', 'KALSEL', 'Kalimantan', 7, 2], 'KALIMANTAN TIMUR': ['Kalimantan Timur', 'KALTIM', 'Kalimantan', 7, 1],
  'KALIMANTAN UTARA': ['Kalimantan Utara', 'KALTARA', 'Kalimantan', 7, 0],
  'SULAWESI UTARA': ['Sulawesi Utara', 'SULUT', 'Sulawesi', 10, 0], 'GORONTALO': ['Gorontalo', 'GTO', 'Sulawesi', 9, 0],
  'SULAWESI TENGAH': ['Sulawesi Tengah', 'SULTENG', 'Sulawesi', 9, 1], 'SULAWESI BARAT': ['Sulawesi Barat', 'SULBAR', 'Sulawesi', 8, 2],
  'SULAWESI SELATAN': ['Sulawesi Selatan', 'SULSEL', 'Sulawesi', 9, 2], 'SULAWESI TENGGARA': ['Sulawesi Tenggara', 'SULTRA', 'Sulawesi', 10, 2],
  'MALUKU UTARA': ['Maluku Utara', 'MALUT', 'Maluku dan Papua', 11, 0], 'MALUKU': ['Maluku', 'MALUKU', 'Maluku dan Papua', 11, 2],
  'PAPUA BARAT DAYA': ['Papua Barat Daya', 'PBD', 'Maluku dan Papua', 12, 1], 'PAPUA BARAT': ['Papua Barat', 'PABAR', 'Maluku dan Papua', 13, 1],
  'PAPUA': ['Papua', 'PAPUA', 'Maluku dan Papua', 14, 1], 'PAPUA TENGAH': ['Papua Tengah', 'PATENG', 'Maluku dan Papua', 13, 2],
  'PAPUA PEGUNUNGAN': ['Papua Pegunungan', 'PAPEG', 'Maluku dan Papua', 14, 2], 'PAPUA SELATAN': ['Papua Selatan', 'PASEL', 'Maluku dan Papua', 14, 3]
};
const REGIONS = ['Sumatera', 'Jawa', 'Bali dan Nusa Tenggara', 'Kalimantan', 'Sulawesi', 'Maluku dan Papua'];
const CATS = [
  { name: 'Sangat tinggi', range: '≥ 80', min: 80, color: '#0a5f8a', text: '#fff' },
  { name: 'Tinggi', range: '70–<80', min: 70, color: '#1fa9b5', text: '#10222e' },
  { name: 'Sedang', range: '60–<70', min: 60, color: '#ee9350', text: '#10222e' },
  { name: 'Rendah', range: '< 60', min: 0, color: '#b23a12', text: '#fff' }
];
const cat = v => CATS.find(c => v >= c.min);
const P = raw.map(r => { const [name, code, region, col, row] = META[r.name]; return { name, code, region, col, row, 2025: r.y2025, 2026: r.y2026, delta: r.delta }; });
const by = (k, dir = -1) => (a, b) => dir * (a[k] - b[k]) || a.name.localeCompare(b.name);
const rankOf = { 2025: [...P].sort(by(2025)), 2026: [...P].sort(by(2026)) };
const rank = (p, y) => rankOf[y].indexOf(p) + 1;
const NAT = national[2026] - national[2025];

const S = { year: 2026, region: '', sel: P.find(p => p.name === 'Papua Pegunungan'), sort: '2026', dir: -1 };
const scope = () => P.filter(p => !S.region || p.region === S.region);
const join = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (a.length > 2 ? ',' : '') + ' dan ' + a[a.length - 1];

/* ---------- teks tetap yang dihitung dari data ---------- */
const up = P.filter(p => p.delta > 0).length;
const low2 = [...P].sort(by(2025, 1)).slice(0, 2), least2 = [...P].sort(by('delta', 1)).slice(0, 2);
const same = low2.every(p => least2.includes(p));
$('lede').textContent = `IPM ${up === P.length ? `semua ${up}` : up} provinsi naik dari 2025 ke 2026. ` +
  (same ? `Namun, dua provinsi dengan IPM terendah, ${join(low2.map(p => p.name))}, juga mencatat kenaikan paling kecil.` : '');
const moved = P.filter(p => cat(p[2025]) !== cat(p[2026]));
$('legend').innerHTML = CATS.map(c => `<span><i style="background:${c.color}"></i>${c.name} (${c.range.replace('<', '&lt;')})</span>`).join('');
$('region').innerHTML = '<option value="">Seluruh Indonesia</option>' + REGIONS.map(r => `<option>${r}</option>`).join('');

/* ---------- Chart.js ---------- */
Chart.defaults.font.family = 'Jakarta, system-ui, sans-serif';
Chart.defaults.font.size = 12;
Chart.defaults.color = '#566874';
Object.assign(Chart.defaults.plugins.tooltip, { backgroundColor: '#10222e', padding: 10, cornerRadius: 6, boxPadding: 4 });
Chart.defaults.plugins.legend.display = false;
Chart.defaults.maintainAspectRatio = false;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) Chart.defaults.animation = false; else Chart.defaults.animation.duration = 450;
const GRID = { color: '#e6ebee', drawTicks: false }, NOB = { display: false };
const charts = {};
const draw = (id, cfg) => { charts[id]?.destroy(); charts[id] = new Chart($(id), cfg); };

const barLabels = { id: 'barLabels', afterDatasetsDraw(c, _, o) {
  const x = c.ctx; x.save(); x.font = '650 12px Jakarta, sans-serif'; x.fillStyle = '#10222e'; x.textBaseline = 'middle'; x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineJoin = 'round';
  c.getDatasetMeta(0).data.forEach((b, i) => { const t = o.f(c.data.datasets[0].data[i]); x.strokeText(t, b.x + 7, b.y); x.fillText(t, b.x + 7, b.y); }); x.restore(); } };
const refLine = { id: 'refLine', afterDatasetsDraw(c, _, o) {
  const x = c.ctx, px = c.scales.x.getPixelForValue(o.v), a = c.chartArea; x.save();
  x.strokeStyle = '#10222e'; x.setLineDash([4, 4]); x.lineWidth = 1.25; x.beginPath(); x.moveTo(px, a.top - 4); x.lineTo(px, a.bottom); x.stroke();
  x.font = '600 12px Jakarta, sans-serif'; x.fillStyle = '#10222e'; x.textAlign = 'center'; x.fillText(o.t, px, a.top - 10); x.restore(); } };

function bars(id, rows, field, max, color, f, ref) {
  $(id + '-wrap').style.height = rows.length * 29 + 62 + 'px';
  draw(id, { type: 'bar', plugins: [refLine, barLabels],
    data: { labels: rows.map(p => p.name), datasets: [{ data: rows.map(p => p[field]), backgroundColor: rows.map(color), borderRadius: { topRight: 4, bottomRight: 4 }, borderSkipped: 'left', barThickness: 17 }] },
    options: { indexAxis: 'y', layout: { padding: { top: 22, right: 8 } }, onClick: (_, e) => e[0] && select(rows[e[0].index]),
      interaction: { mode: 'nearest', axis: 'y', intersect: false },
      scales: { x: { min: 0, max, grid: GRID, border: NOB, ticks: { stepSize: max > 2 ? 20 : .4, callback: v => fmt(v, max > 2 ? 0 : 1) } }, y: { grid: NOB, border: NOB, ticks: { autoSkip: false, color: '#10222e' } } },
      plugins: { barLabels: { f }, refLine: ref, tooltip: { displayColors: false, callbacks: { label: c => { const p = rows[c.dataIndex]; return [`2025: ${fmt(p[2025])}`, `2026: ${fmt(p[2026])}`, `Kenaikan: ${sgn(p.delta)} poin`]; } } } } } });
}
const choose = (field, mode) => { const r = scope().sort(by(field, mode === 'bottom' ? 1 : -1)); return mode === 'all' ? r : r.slice(0, 10); };

function drawRank() {
  bars('rank', choose(S.year, $('rank-mode').value), S.year, 100, p => cat(p[S.year]).color, v => fmt(v), { v: national[S.year], t: `Indonesia ${fmt(national[S.year])}` });
}
function drawChange() {
  bars('change', choose('delta', $('change-mode').value), 'delta', 1.2, () => '#0a5f8a', sgn, { v: NAT, t: `Indonesia ${sgn(NAT)}` });
}

function drawLine() {
  const r = scope(), hi = [...r].sort(by(2026))[0], lo = [...r].sort(by(2026, 1))[0];
  const gap = y => Math.max(...r.map(p => p[y])) - Math.min(...r.map(p => p[y]));
  const d = gap(2026) - gap(2025), w = Math.abs(d) < .005 ? 'tetap' : d > 0 ? 'melebar' : 'menyempit';
  $('line-sub').textContent = `Selisih ${S.region ? `di ${S.region} ` : ''}${w} dari ${fmt(gap(2025))} menjadi ${fmt(gap(2026))} poin.`;
  const sets = [[hi.name, hi, '#0a5f8a'], ['Indonesia', national, '#10222e'], [lo.name, lo, '#b23a12']];
  const endLabels = { id: 'endLabels', afterDatasetsDraw(c) {
    const x = c.ctx; x.save(); x.textBaseline = 'middle';
    const pts = sets.map((s, i) => ({ s, a: c.getDatasetMeta(i).data[0], b: c.getDatasetMeta(i).data[1] }));
    const spread = k => { const o = pts.map(p => ({ p, y: p[k].y })).sort((m, n) => m.y - n.y); for (let i = 1; i < o.length; i++) o[i].y = Math.max(o[i].y, o[i - 1].y + (k === 'b' ? 32 : 17)); return o; };
    x.fillStyle = '#10222e';
    spread('a').forEach(({ p, y }) => { x.textAlign = 'right'; x.font = '650 12px Jakarta, sans-serif'; x.fillText(fmt(p.s[1][2025]), p.a.x - 11, y); });
    spread('b').forEach(({ p, y }) => { x.textAlign = 'left'; x.font = '650 12px Jakarta, sans-serif'; x.fillText(fmt(p.s[1][2026]), p.b.x + 11, y - 7); x.font = '500 12px Jakarta, sans-serif'; x.fillText(p.s[0], p.b.x + 11, y + 8); });
    x.restore(); } };
  draw('line', { type: 'line', plugins: [endLabels],
    data: { labels: ['2025', '2026'], datasets: sets.map(([label, o, c]) => ({ label, data: [o[2025], o[2026]], borderColor: c, backgroundColor: c, borderWidth: 2, pointRadius: 5, pointHoverRadius: 7 })) },
    options: { layout: { padding: { left: 46, right: 150, top: 6 } }, interaction: { mode: 'index', intersect: false },
      scales: { x: { grid: NOB, border: NOB, ticks: { color: '#10222e' } }, y: { min: 50, max: 90, grid: GRID, border: NOB, ticks: { display: false, stepSize: 10 } } },
      plugins: { tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${fmt(c.parsed.y)}` } } } } });
}

function drawCats() {
  const r = scope(), n = y => CATS.map(c => r.filter(p => cat(p[y]) === c).length), now = n(S.year), a = n(2025), b = n(2026);
  const on = y => y === S.year ? ' class="on"' : '';
  $('cat-sub').textContent = `Jumlah provinsi, dari ${r.length} ${S.region ? `di ${S.region}` : 'provinsi'}.`;
  $('cat-table').innerHTML = `<thead><tr><th>Kategori</th><th${on(2025)}>2025</th><th${on(2026)}>2026</th></tr></thead><tbody>` +
    CATS.map((c, i) => `<tr><th><i style="background:${c.color}"></i>${c.name}</th><td${on(2025)}>${a[i]}</td><td${on(2026)}>${b[i]}</td></tr>`).join('') + '</tbody>';
  const m = moved.filter(p => r.includes(p));
  $('moved').textContent = m.length ? `Naik kategori pada 2026: ${join(m.map(p => `${p.name} (ke ${cat(p[2026]).name.toLowerCase()})`))}.` : 'Tidak ada provinsi yang berpindah kategori pada 2026.';
  const center = { id: 'center', afterDraw(c) { const x = c.ctx, { left, right, top, bottom } = c.chartArea, cx = (left + right) / 2, cy = (top + bottom) / 2; x.save(); x.textAlign = 'center'; x.fillStyle = '#10222e'; x.font = '700 30px Jakarta, sans-serif'; x.fillText(r.length, cx, cy + 4); x.font = '500 12px Jakarta, sans-serif'; x.fillText('provinsi', cx, cy + 22); x.restore(); } };
  draw('cats', { type: 'doughnut', plugins: [center], data: { labels: CATS.map(c => c.name), datasets: [{ data: now, backgroundColor: CATS.map(c => c.color), borderColor: '#fff', borderWidth: 2 }] },
    options: { cutout: '66%', plugins: { tooltip: { callbacks: { label: c => ` ${c.raw} provinsi (${fmt(c.raw / r.length * 100, 1)}%)` } } } } });
}

function drawScatter() {
  const r = scope();
  $('scatter-sub').textContent = 'Setiap titik satu provinsi. Semakin ke kanan, IPM 2025 semakin tinggi; semakin ke atas, kenaikannya semakin besar.';
  const named = new Set(['Papua Pegunungan', 'Papua Tengah', 'DKI Jakarta', 'DI Yogyakarta', S.sel.name]);
  if ($('scatter').parentNode.clientWidth > 440) named.add('Sulawesi Tenggara');
  const tags = { id: 'tags', afterDatasetsDraw(c) {
    const x = c.ctx, a = c.chartArea, placed = c.getDatasetMeta(0).data.filter((_, i) => named.has(r[i].name)).map(e => [e.x - 7, e.y + 4, 14]); x.save(); x.font = '600 12px Jakarta, sans-serif'; x.fillStyle = '#10222e';
    c.getDatasetMeta(0).data.forEach((e, i) => { const p = r[i]; if (!named.has(p.name)) return;
      // pilih posisi pertama yang tidak menabrak label lain
      const w = x.measureText(p.name).width, hit = b => placed.some(q => b[0] < q[0] + q[2] + 4 && q[0] < b[0] + b[2] + 4 && Math.abs(b[1] - q[1]) < 15);
      const opts = [[e.x - w / 2, e.y - 13], [e.x - w / 2, e.y + 22], [e.x + 13, e.y + 4], [e.x - w - 13, e.y + 4], [e.x - w / 2, e.y - 28]].map(([m, n]) => [Math.max(a.left + 2, Math.min(m, a.right - w)), n, w]);
      const b = opts.find(o => !hit(o)) || opts[0]; placed.push(b);
      x.textAlign = 'left'; x.lineWidth = 3; x.strokeStyle = '#fff'; x.strokeText(p.name, b[0], b[1]); x.fillText(p.name, b[0], b[1]);
      if (p === S.sel) { x.strokeStyle = '#10222e'; x.lineWidth = 2; x.beginPath(); x.arc(e.x, e.y, 9, 0, 7); x.stroke(); } });
    x.restore(); } };
  draw('scatter', { type: 'scatter', plugins: [tags],
    data: { datasets: [{ data: r.map(p => ({ x: p[2025], y: p.delta })), backgroundColor: r.map(p => cat(p[2025]).color), borderColor: '#fff', borderWidth: 1.5, pointRadius: 6, pointHoverRadius: 8, hitRadius: 8 }] },
    options: { layout: { padding: { top: 8, right: 10 } }, onClick: (_, e) => e[0] && select(r[e[0].index]),
      scales: { x: { min: 50, max: 90, title: { display: true, text: 'IPM 2025' }, grid: GRID, border: NOB, ticks: { stepSize: 10 } }, y: { min: .2, max: 1.2, title: { display: true, text: 'Kenaikan (poin)' }, grid: GRID, border: NOB, ticks: { stepSize: .2, callback: v => fmt(v, 1) } } },
      plugins: { tooltip: { displayColors: false, callbacks: { title: c => r[c[0].dataIndex].name, label: c => { const p = r[c.dataIndex]; return [`IPM 2025: ${fmt(p[2025])}`, `Kenaikan: ${sgn(p.delta)} poin`]; } } } } } });
}

/* ---------- HTML ---------- */
function drawKpis() {
  const y = S.year, r = scope().sort(by(y)), hi = r[0], lo = r[r.length - 1];
  const other = y === 2026 ? `${sgn(NAT)} poin dari 2025` : `${fmt(national[2026])} pada 2026`;
  $('kpis').innerHTML = [
    [`IPM Indonesia ${y}`, fmt(national[y]), other],
    [`Tertinggi ${y}`, fmt(hi[y]), hi.name], [`Terendah ${y}`, fmt(lo[y]), lo.name],
    [`Di atas angka nasional ${y}`, r.filter(p => p[y] > national[y]).length, `dari ${r.length} provinsi`]
  ].map(([a, b, c]) => `<div class="kpi"><p>${a}</p><strong>${b}</strong><p>${c}</p></div>`).join('');
}
P.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tile'; b.style.gridArea = `${p.row + 1} / ${p.col + 1}`; b.addEventListener('click', () => select(p)); p.el = b; });
[...P].sort((a, b) => a.row - b.row || a.col - b.col).forEach(p => $('map').append(p.el));
function drawMap() {
  P.forEach(p => { const v = p[S.year], c = cat(v); p.el.style.background = c.color; p.el.style.color = c.text;
    p.el.innerHTML = `<b>${p.code}</b><span>${fmt(v, 1)}</span>`; p.el.title = `${p.name}: ${fmt(v)}`;
    p.el.setAttribute('aria-label', `${p.name}, IPM ${fmt(v)}, kategori ${c.name}`); p.el.setAttribute('aria-pressed', p === S.sel);
    p.el.classList.toggle('dim', !!S.region && p.region !== S.region); });
}
function drawDetail() {
  const p = S.sel, y = S.year, c = cat(p[y]), d = p[y] - national[y];
  $('detail').innerHTML = `<h2>${p.name}</h2><p class="badge"><i style="background:${c.color}"></i>Kategori ${c.name.toLowerCase()}</p><p class="sub">IPM ${y}</p><p class="big">${fmt(p[y])}</p><dl>` +
    [['Peringkat nasional', `${rank(p, y)} dari ${P.length}`], ['Terhadap angka nasional', `${sgn(d)} poin`], ['IPM 2025', fmt(p[2025])], ['IPM 2026', fmt(p[2026])], ['Kenaikan', `${sgn(p.delta)} poin`], ['Peringkat kenaikan', `${[...P].sort(by('delta')).indexOf(p) + 1} dari ${P.length}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') + '</dl>';
}
const COLS = [['rank', 'Peringkat'], ['name', 'Provinsi'], ['region', 'Wilayah'], ['2025', 'IPM 2025'], ['2026', 'IPM 2026'], ['delta', 'Kenaikan'], ['cat', 'Kategori']];
const val = (p, k) => k === 'rank' ? rank(p, S.year) : k === 'cat' ? p[S.year] : p[k];
function tableRows() {
  const q = $('search').value.trim().toLowerCase();
  return scope().filter(p => p.name.toLowerCase().includes(q)).sort((a, b) => { const x = val(a, S.sort), y = val(b, S.sort); return S.dir * (typeof x === 'string' ? x.localeCompare(y) : x - y) || a.name.localeCompare(b.name); });
}
function drawTable() {
  const r = tableRows();
  $('thead').innerHTML = COLS.map(([k, t]) => `<th aria-sort="${S.sort === k ? (S.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-k="${k}">${t}${k === 'rank' || k === 'cat' ? ' ' + S.year : ''}${S.sort === k ? (S.dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('');
  $('rows').innerHTML = r.map(p => { const c = cat(p[S.year]); return `<tr><td>${rank(p, S.year)}</td><td>${p.name}</td><td>${p.region}</td><td>${fmt(p[2025])}</td><td>${fmt(p[2026])}</td><td>${sgn(p.delta)}</td><td><i style="background:${c.color}"></i>${c.name}</td></tr>`; }).join('') || '<tr><td colspan="7" style="text-align:left">Tidak ada provinsi yang cocok. Ubah kata pencarian atau wilayah.</td></tr>';
  $('count').textContent = `${r.length} dari ${P.length} provinsi. Klik judul kolom untuk mengurutkan.`;
}

function select(p) { S.sel = p; drawMap(); drawDetail(); drawScatter(); }
function all() {
  document.querySelectorAll('[data-year]').forEach(n => n.textContent = S.year);
  $('scope').textContent = `${scope().length} provinsi ditampilkan`; $('reset').hidden = !S.region;
  drawKpis(); drawMap(); drawDetail(); drawLine(); drawCats(); drawRank(); drawChange(); drawScatter(); drawTable();
}
document.querySelectorAll('[name=year]').forEach(i => i.addEventListener('change', () => { S.year = +i.value; all(); }));
$('region').addEventListener('change', e => { S.region = e.target.value; if (S.region && S.sel.region !== S.region) S.sel = scope().sort(by(S.year))[0]; all(); });
$('reset').addEventListener('click', () => { S.region = $('region').value = ''; all(); });
$('rank-mode').addEventListener('change', drawRank);
$('change-mode').addEventListener('change', drawChange);
$('search').addEventListener('input', drawTable);
$('thead').addEventListener('click', e => { const k = e.target.dataset?.k; if (!k) return; S.dir = S.sort === k ? -S.dir : ['name', 'region', 'rank'].includes(k) ? 1 : -1; S.sort = k; drawTable(); $('thead').querySelector(`[data-k="${k}"]`).focus(); });
$('csv').addEventListener('click', () => {
  const csv = '\ufeffPeringkat,Provinsi,Wilayah,IPM 2025,IPM 2026,Kenaikan,Kategori\n' + tableRows().map(p => [rank(p, S.year), p.name, p.region, p[2025].toFixed(2), p[2026].toFixed(2), p.delta.toFixed(2), cat(p[S.year]).name].join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'ipm-provinsi-2025-2026.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
(document.fonts?.load ? Promise.race([document.fonts.load('600 12px Jakarta'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => {}).then(all);
