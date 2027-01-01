// Dashboard IPM Indonesia 2025-2026

// provinsi di tiap wilayah, ini digunakan untuk filter
const wilayah = {
  'Sumatera': ['ACEH', 'SUMATERA UTARA', 'SUMATERA BARAT', 'RIAU', 'JAMBI', 'SUMATERA SELATAN', 'BENGKULU', 'LAMPUNG', 'KEP. BANGKA BELITUNG', 'KEP. RIAU'],
  'Jawa': ['DKI JAKARTA', 'JAWA BARAT', 'JAWA TENGAH', 'DI YOGYAKARTA', 'JAWA TIMUR', 'BANTEN'],
  'Bali dan Nusa Tenggara': ['BALI', 'NUSA TENGGARA BARAT', 'NUSA TENGGARA TIMUR'],
  'Kalimantan': ['KALIMANTAN BARAT', 'KALIMANTAN TENGAH', 'KALIMANTAN SELATAN', 'KALIMANTAN TIMUR', 'KALIMANTAN UTARA'],
  'Sulawesi': ['SULAWESI UTARA', 'SULAWESI TENGAH', 'SULAWESI SELATAN', 'SULAWESI TENGGARA', 'GORONTALO', 'SULAWESI BARAT'],
  'Maluku dan Papua': ['MALUKU', 'MALUKU UTARA', 'PAPUA BARAT', 'PAPUA BARAT DAYA', 'PAPUA', 'PAPUA SELATAN', 'PAPUA TENGAH', 'PAPUA PEGUNUNGAN']
};

// posisi kotak di peta: [singkatan, kolom, baris]
// posisi kotak provinsi disusun dengan bantuan AI berdasarkan letak geografis Indonesia
const posisiPeta = {
  'ACEH': ['ACEH', 1, 1],
  'SUMATERA UTARA': ['SUMUT', 2, 2],
  'RIAU': ['RIAU', 3, 2],
  'KEP. RIAU': ['KEPRI', 4, 2],
  'SUMATERA BARAT': ['SUMBAR', 2, 3],
  'JAMBI': ['JAMBI', 3, 3],
  'KEP. BANGKA BELITUNG': ['BABEL', 4, 4],
  'BENGKULU': ['BKL', 2, 4],
  'SUMATERA SELATAN': ['SUMSEL', 3, 4],
  'LAMPUNG': ['LPG', 3, 5],
  'BANTEN': ['BTN', 4, 6],
  'DKI JAKARTA': ['DKI', 5, 5],
  'JAWA BARAT': ['JABAR', 5, 6],
  'JAWA TENGAH': ['JATENG', 6, 6],
  'DI YOGYAKARTA': ['DIY', 6, 7],
  'JAWA TIMUR': ['JATIM', 7, 6],
  'BALI': ['BALI', 8, 6],
  'NUSA TENGGARA BARAT': ['NTB', 9, 6],
  'NUSA TENGGARA TIMUR': ['NTT', 10, 6],
  'KALIMANTAN BARAT': ['KALBAR', 6, 2],
  'KALIMANTAN TENGAH': ['KALTENG', 7, 3],
  'KALIMANTAN SELATAN': ['KALSEL', 8, 3],
  'KALIMANTAN TIMUR': ['KALTIM', 8, 2],
  'KALIMANTAN UTARA': ['KALTARA', 8, 1],
  'SULAWESI UTARA': ['SULUT', 11, 1],
  'GORONTALO': ['GTO', 10, 1],
  'SULAWESI TENGAH': ['SULTENG', 10, 2],
  'SULAWESI BARAT': ['SULBAR', 9, 3],
  'SULAWESI SELATAN': ['SULSEL', 10, 3],
  'SULAWESI TENGGARA': ['SULTRA', 11, 3],
  'MALUKU UTARA': ['MALUT', 12, 1],
  'MALUKU': ['MALUKU', 12, 3],
  'PAPUA BARAT DAYA': ['PBD', 13, 2],
  'PAPUA BARAT': ['PABAR', 14, 2],
  'PAPUA': ['PAPUA', 15, 2],
  'PAPUA TENGAH': ['PATENG', 14, 3],
  'PAPUA PEGUNUNGAN': ['PAPEG', 15, 3],
  'PAPUA SELATAN': ['PASEL', 15, 4]
};

const daftarKategori = ['Sangat tinggi', 'Tinggi', 'Sedang', 'Rendah'];
const keteranganKategori = { 'Sangat tinggi': '≥ 80', 'Tinggi': '70–&lt;80', 'Sedang': '60–&lt;70', 'Rendah': '&lt; 60' };
const warnaKategori = { 'Sangat tinggi': '#0a5f8a', 'Tinggi': '#1fa9b5', 'Sedang': '#ee9350', 'Rendah': '#b23a12' };
const warnaTeks = { 'Sangat tinggi': '#fff', 'Tinggi': '#10222e', 'Sedang': '#10222e', 'Rendah': '#fff' };

// variabel global

let dataProvinsi = [];
let dataNasional = {};
let tahunDipilih = 2026;
let wilayahDipilih = '';
let provinsiDipilih;
let kolomUrut = '2026';
let arahUrut = -1; // 1 = naik, -1 = turun
let grafik = {};

//  fungsi bantu 

function ambilElemen(id) {
  return document.getElementById(id);
}

// format angka 76.59 jadi 76,59
function formatAngka(angka, digit = 2) {
  return angka.toLocaleString('id-ID', { minimumFractionDigits: digit, maximumFractionDigits: digit });
}

function formatSelisih(angka) {
  const tanda = angka >= 0 ? '+' : '−';
  return tanda + formatAngka(Math.abs(angka));
}

// kategori IPM menurut BPS
function cariKategori(ipm) {
  if (ipm >= 80) return 'Sangat tinggi';
  if (ipm >= 70) return 'Tinggi';
  if (ipm >= 60) return 'Sedang';
  return 'Rendah';
}

// "DKI JAKARTA" jadi "DKI Jakarta"
function rapikanNama(nama) {
  const kata = nama.split(' ');
  for (let i = 0; i < kata.length; i++) {
    if (kata[i] !== 'DKI' && kata[i] !== 'DI') {
      kata[i] = kata[i][0] + kata[i].slice(1).toLowerCase();
    }
  }
  return kata.join(' ');
}

function cariWilayah(nama) {
  for (const w in wilayah) {
    if (wilayah[w].includes(nama)) return w;
  }
}

// gabungkan nama, misal "A, B, dan C"
function gabungNama(daftar) {
  if (daftar.length <= 1) return daftar.join('');
  if (daftar.length === 2) return daftar[0] + ' dan ' + daftar[1];
  return daftar.slice(0, -1).join(', ') + ', dan ' + daftar[daftar.length - 1];
}

// urutkan salinan data berdasarkan angka, arah 1 = kecil ke besar
function urutkan(data, kolom, arah) {
  return data.slice().sort(function (a, b) {
    if (a[kolom] === b[kolom]) return a.nama.localeCompare(b.nama);
    return (a[kolom] - b[kolom]) * arah;
  });
}

// data dapat dimunculkan sesuai filter wilayah
function dataTampil() {
  if (wilayahDipilih === '') return dataProvinsi;
  return dataProvinsi.filter(p => p.wilayah === wilayahDipilih);
}

function cariPeringkat(provinsi, kolom) {
  return urutkan(dataProvinsi, kolom, -1).indexOf(provinsi) + 1;
}

// hapus grafik lama dulu sebelum membuat yang baru
function buatGrafik(id, pengaturan) {
  if (grafik[id]) grafik[id].destroy();
  grafik[id] = new Chart(ambilElemen(id), pengaturan);
}

// saat nya membaca csv :)

// isi CSV: baris 1-3 judul, baris 4 dst = NAMA PROVINSI,nilai
function bacaCSV(teks) {
  const hasil = {};
  const baris = teks.trim().split('\n');

  // mulai dari 3, karena hitungan dimulai dari 0
  for (let i = 3; i < baris.length; i++) {
    const kolom = baris[i].split(',');        // "ACEH,76.87" jadi ['ACEH', '76.87']
    const nama = kolom[0].trim().toUpperCase();
    const nilai = parseFloat(kolom[1]);       // teks '76.87' jadi angka 76.87
    if (nama !== '' && !isNaN(nilai)) hasil[nama] = nilai;
  }

  return hasil;
}

async function ambilCSV(file) {
  const respon = await fetch(file);
  if (!respon.ok) throw new Error('file ' + file + ' tidak ditemukan');
  return bacaCSV(await respon.text());
}

async function ambilData() {
  const data2025 = await ambilCSV('data/ipm-provinsi-2025-bps-lf2020.csv');
  const data2026 = await ambilCSV('data/ipm-provinsi-2026-bps-lf2020.csv');
  dataNasional = { 2025: data2025['INDONESIA'], 2026: data2026['INDONESIA'] };

  for (const nama in data2026) {
    if (nama === 'INDONESIA') continue;
    if (data2025[nama] === undefined) throw new Error('data 2025 untuk ' + nama + ' kosong');

    dataProvinsi.push({
      nama: rapikanNama(nama),
      kunci: nama,
      wilayah: cariWilayah(nama),
      2025: data2025[nama],
      2026: data2026[nama],
      // dibulatkan 2 angka supaya tidak muncul 0.6399999
      kenaikan: Math.round((data2026[nama] - data2025[nama]) * 100) / 100
    });
  }

  if (dataProvinsi.length !== 38) throw new Error('jumlah provinsi bukan 38');
}

// nulis ringkasan

function tulisRingkasan() {
  const jumlahNaik = dataProvinsi.filter(p => p.kenaikan > 0).length;
  let teks = 'Dari 2025 ke 2026, IPM di ' + (jumlahNaik === dataProvinsi.length ? 'seluruh ' : '') + jumlahNaik + ' provinsi naik. ';

  const terendah = urutkan(dataProvinsi, 2025, 1).slice(0, 2);
  const palingLambat = urutkan(dataProvinsi, 'kenaikan', 1).slice(0, 2);
  if (terendah.every(p => palingLambat.includes(p))) {
    teks += 'Namun, ' + gabungNama(terendah.map(p => p.nama)) + ' yang IPM-nya paling rendah justru naiknya paling sedikit.';
  }
  ambilElemen('lede').textContent = teks;
}

function kotakKPI(judul, angka, keterangan) {
  return '<div class="kpi"><p>' + judul + '</p><strong>' + angka + '</strong><p>' + keterangan + '</p></div>';
}

function tampilkanKPI() {
  const tahun = tahunDipilih;
  const urut = urutkan(dataTampil(), tahun, -1);
  const tertinggi = urut[0];
  const terendah = urut[urut.length - 1];
  const diAtasNasional = urut.filter(p => p[tahun] > dataNasional[tahun]).length;

  let keterangan;
  if (tahun === 2026) {
    keterangan = formatSelisih(dataNasional[2026] - dataNasional[2025]) + ' poin dari 2025';
  } else {
    keterangan = formatAngka(dataNasional[2026]) + ' pada 2026';
  }

  ambilElemen('kpis').innerHTML =
    kotakKPI('IPM Indonesia ' + tahun, formatAngka(dataNasional[tahun]), keterangan) +
    kotakKPI('Tertinggi ' + tahun, formatAngka(tertinggi[tahun]), tertinggi.nama) +
    kotakKPI('Terendah ' + tahun, formatAngka(terendah[tahun]), terendah.nama) +
    kotakKPI('Di atas angka nasional ' + tahun, diAtasNasional, 'dari ' + urut.length + ' provinsi');
}

// peta kotak nya sama rincian nya

function tampilkanPeta() {
  const peta = ambilElemen('map');
  peta.innerHTML = '';

  // ini diurutkan per baris lalu kolom supaya urutan tombolnya tuh rapi
  const urut = dataProvinsi.slice().sort(function (a, b) {
    const posA = posisiPeta[a.kunci];
    const posB = posisiPeta[b.kunci];
    return posA[2] - posB[2] || posA[1] - posB[1];
  });

  for (const p of urut) {
    const [singkatan, kolom, baris] = posisiPeta[p.kunci];
    const nilai = p[tahunDipilih];
    const kategori = cariKategori(nilai);

    const tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'tile';
    tombol.style.gridArea = baris + ' / ' + kolom;
    tombol.style.background = warnaKategori[kategori];
    tombol.style.color = warnaTeks[kategori];
    tombol.innerHTML = '<b>' + singkatan + '</b><span>' + formatAngka(nilai, 1) + '</span>';
    tombol.title = p.nama + ': ' + formatAngka(nilai);
    tombol.setAttribute('aria-label', p.nama + ', IPM ' + formatAngka(nilai) + ', kategori ' + kategori);
    tombol.setAttribute('aria-pressed', p === provinsiDipilih);
    if (wilayahDipilih !== '' && p.wilayah !== wilayahDipilih) tombol.classList.add('dim');
    tombol.addEventListener('click', () => pilihProvinsi(p));
    peta.appendChild(tombol);
  }
}

function barisRincian(judul, isi) {
  return '<div><dt>' + judul + '</dt><dd>' + isi + '</dd></div>';
}

function tampilkanRincian() {
  const p = provinsiDipilih;
  const nilai = p[tahunDipilih];
  const kategori = cariKategori(nilai);

  ambilElemen('detail').innerHTML =
    '<h2>' + p.nama + '</h2>' +
    '<p class="badge"><i style="background:' + warnaKategori[kategori] + '"></i>Kategori ' + kategori.toLowerCase() + '</p>' +
    '<p class="sub">IPM ' + tahunDipilih + '</p>' +
    '<p class="big">' + formatAngka(nilai) + '</p><dl>' +
    barisRincian('Peringkat nasional', cariPeringkat(p, tahunDipilih) + ' dari ' + dataProvinsi.length) +
    barisRincian('Terhadap angka nasional', formatSelisih(nilai - dataNasional[tahunDipilih]) + ' poin') +
    barisRincian('IPM 2025', formatAngka(p[2025])) +
    barisRincian('IPM 2026', formatAngka(p[2026])) +
    barisRincian('Kenaikan', formatSelisih(p.kenaikan) + ' poin') +
    barisRincian('Peringkat kenaikan', cariPeringkat(p, 'kenaikan') + ' dari ' + dataProvinsi.length) +
    '</dl>';
}

function pilihProvinsi(p) {
  provinsiDipilih = p;
  tampilkanPeta();
  tampilkanRincian();
  grafikSebar();
}

// grafik garis

function grafikGaris() {
  const data = dataTampil();
  const urut = urutkan(data, 2026, -1);
  const tertinggi = urut[0];
  const terendah = urut[urut.length - 1];

  // jarak antara nilai tertinggi dan terendah
  function jarak(tahun) {
    const nilai = data.map(p => p[tahun]);
    return Math.max(...nilai) - Math.min(...nilai);
  }
  const selisih = jarak(2026) - jarak(2025);
  let arah = 'tetap';
  if (selisih > 0.005) arah = 'melebar';
  if (selisih < -0.005) arah = 'menyempit';

  const diWilayah = wilayahDipilih ? 'di ' + wilayahDipilih + ' ' : '';
  ambilElemen('line-sub').textContent = 'Selisih ' + diWilayah + arah + ' dari ' + formatAngka(jarak(2025)) + ' menjadi ' + formatAngka(jarak(2026)) + ' poin.';

  function garis(label, sumber, warna) {
    return { label: label, data: [sumber[2025], sumber[2026]], borderColor: warna, backgroundColor: warna };
  }

  buatGrafik('line', {
    type: 'line',
    data: {
      labels: ['2025', '2026'],
      datasets: [
        garis(tertinggi.nama, tertinggi, '#0a5f8a'),
        garis('Indonesia', dataNasional, '#10222e'),
        garis(terendah.nama, terendah, '#b23a12')
      ]
    },
    options: {
      scales: { y: { min: 50, max: 90 } },
      plugins: {
        legend: { display: true, position: 'bottom' },
        tooltip: { callbacks: { label: c => c.dataset.label + ': ' + formatAngka(c.parsed.y) } }
      }
    }
  });
}

// grafik donat

function hitungKategori(data, tahun) {
  return daftarKategori.map(k => data.filter(p => cariKategori(p[tahun]) === k).length);
}

function grafikKategori() {
  const data = dataTampil();
  const jumlah2025 = hitungKategori(data, 2025);
  const jumlah2026 = hitungKategori(data, 2026);
  const kelas2025 = tahunDipilih === 2025 ? ' class="on"' : '';
  const kelas2026 = tahunDipilih === 2026 ? ' class="on"' : '';

  ambilElemen('cat-sub').textContent = 'Jumlah provinsi, dari ' + data.length + (wilayahDipilih ? ' di ' + wilayahDipilih : ' provinsi') + '.';

  let isi = '<thead><tr><th>Kategori</th><th' + kelas2025 + '>2025</th><th' + kelas2026 + '>2026</th></tr></thead><tbody>';
  for (let i = 0; i < daftarKategori.length; i++) {
    const k = daftarKategori[i];
    isi += '<tr><th><i style="background:' + warnaKategori[k] + '"></i>' + k + '</th><td' + kelas2025 + '>' + jumlah2025[i] + '</td><td' + kelas2026 + '>' + jumlah2026[i] + '</td></tr>';
  }
  ambilElemen('cat-table').innerHTML = isi + '</tbody>';

  // provinsi yang berpindah kategori
  const pindah = data.filter(p => cariKategori(p[2025]) !== cariKategori(p[2026]));
  if (pindah.length > 0) {
    const nama = pindah.map(p => p.nama + ' (ke ' + cariKategori(p[2026]).toLowerCase() + ')');
    ambilElemen('moved').textContent = 'Naik kategori pada 2026: ' + gabungNama(nama) + '.';
  } else {
    ambilElemen('moved').textContent = 'Tidak ada provinsi yang berpindah kategori pada 2026.';
  }

  const jumlah = tahunDipilih === 2025 ? jumlah2025 : jumlah2026;
  buatGrafik('cats', {
    type: 'doughnut',
    data: {
      labels: daftarKategori,
      datasets: [{ data: jumlah, backgroundColor: daftarKategori.map(k => warnaKategori[k]) }]
    },
    options: {
      cutout: '66%',
      plugins: { tooltip: { callbacks: { label: c => c.raw + ' provinsi (' + formatAngka(c.raw / data.length * 100, 1) + '%)' } } }
    }
  });
}

// grafik batang 

// plugin kecil untuk menggambar garis putus-putus angka nasional
const garisNasional = {
  id: 'garisNasional',
  afterDatasetsDraw(chart, args, opsi) {
    const ctx = chart.ctx;
    const x = chart.scales.x.getPixelForValue(opsi.nilai);
    const area = chart.chartArea;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, area.top);
    ctx.lineTo(x, area.bottom);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillText(opsi.teks, x, area.top - 8);
    ctx.restore();
  }
};

// pilih 10 teratas, 10 terbawah, atau semua
function pilihData(kolom, mode) {
  const urut = urutkan(dataTampil(), kolom, mode === 'bottom' ? 1 : -1);
  if (mode === 'all') return urut;
  return urut.slice(0, 10);
}

function grafikBatang(id, data, kolom, maksimum, warna, nasional, teksNasional) {
  ambilElemen(id + '-wrap').style.height = (data.length * 29 + 62) + 'px';

  buatGrafik(id, {
    type: 'bar',
    plugins: [garisNasional],
    data: {
      labels: data.map(p => p.nama),
      datasets: [{ data: data.map(p => p[kolom]), backgroundColor: warna }]
    },
    options: {
      indexAxis: 'y',
      layout: { padding: { top: 22 } },
      onClick: (event, elemen) => { if (elemen.length) pilihProvinsi(data[elemen[0].index]); },
      scales: { x: { min: 0, max: maksimum }, y: { ticks: { autoSkip: false } } },
      plugins: {
        garisNasional: { nilai: nasional, teks: teksNasional },
        tooltip: {
          callbacks: {
            label: c => {
              const p = data[c.dataIndex];
              return ['2025: ' + formatAngka(p[2025]), '2026: ' + formatAngka(p[2026]), 'Kenaikan: ' + formatSelisih(p.kenaikan) + ' poin'];
            }
          }
        }
      }
    }
  });
}

function grafikPeringkat() {
  const data = pilihData(tahunDipilih, ambilElemen('rank-mode').value);
  const warna = data.map(p => warnaKategori[cariKategori(p[tahunDipilih])]);
  const nasional = dataNasional[tahunDipilih];
  grafikBatang('rank', data, tahunDipilih, 100, warna, nasional, 'Indonesia ' + formatAngka(nasional));
}

function grafikKenaikan() {
  const data = pilihData('kenaikan', ambilElemen('change-mode').value);
  const nasional = dataNasional[2026] - dataNasional[2025];
  grafikBatang('change', data, 'kenaikan', 1.2, '#0a5f8a', nasional, 'Indonesia ' + formatSelisih(nasional));
}

// grafik sebar

function grafikSebar() {
  const data = dataTampil();
  ambilElemen('scatter-sub').textContent = 'Setiap titik satu provinsi. Semakin ke kanan, IPM 2025 semakin tinggi; semakin ke atas, kenaikannya semakin besar.';

  buatGrafik('scatter', {
    type: 'scatter',
    data: {
      datasets: [{
        data: data.map(p => ({ x: p[2025], y: p.kenaikan })),
        backgroundColor: data.map(p => warnaKategori[cariKategori(p[2025])]),
        // titik provinsi yang dipilih dibuat lebih besar
        pointRadius: data.map(p => p === provinsiDipilih ? 10 : 6)
      }]
    },
    options: {
      onClick: (event, elemen) => { if (elemen.length) pilihProvinsi(data[elemen[0].index]); },
      scales: {
        x: { min: 50, max: 90, title: { display: true, text: 'IPM 2025' } },
        y: { min: 0.2, max: 1.2, title: { display: true, text: 'Kenaikan (poin)' } }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: c => {
              const p = data[c.dataIndex];
              return [p.nama, 'IPM 2025: ' + formatAngka(p[2025]), 'Kenaikan: ' + formatSelisih(p.kenaikan) + ' poin'];
            }
          }
        }
      }
    }
  });
}

// tabel 

const daftarKolom = [
  ['rank', 'Peringkat'], ['nama', 'Provinsi'], ['wilayah', 'Wilayah'], ['2025', 'IPM 2025'],
  ['2026', 'IPM 2026'], ['kenaikan', 'Kenaikan'], ['kategori', 'Kategori']
];

// nilai yang digunakan untuk mengurutkan tabel
function nilaiKolom(p, kolom) {
  if (kolom === 'rank') return cariPeringkat(p, tahunDipilih);
  if (kolom === 'kategori') return p[tahunDipilih];
  return p[kolom];
}

function barisTabel() {
  const cari = ambilElemen('search').value.trim().toLowerCase();
  const data = dataTampil().filter(p => p.nama.toLowerCase().includes(cari));

  return data.sort(function (a, b) {
    const x = nilaiKolom(a, kolomUrut);
    const y = nilaiKolom(b, kolomUrut);
    const hasil = typeof x === 'string' ? x.localeCompare(y) : x - y;
    return hasil * arahUrut || a.nama.localeCompare(b.nama);
  });
}

function tampilkanTabel() {
  let judul = '';
  for (const [kolom, teks] of daftarKolom) {
    let label = teks;
    if (kolom === 'rank' || kolom === 'kategori') label += ' ' + tahunDipilih;
    let urutan = 'none';
    if (kolom === kolomUrut) {
      label += arahUrut > 0 ? ' ↑' : ' ↓';
      urutan = arahUrut > 0 ? 'ascending' : 'descending';
    }
    judul += '<th aria-sort="' + urutan + '"><button type="button" data-k="' + kolom + '">' + label + '</button></th>';
  }
  ambilElemen('thead').innerHTML = judul;

  const data = barisTabel();
  let isi = '';
  for (const p of data) {
    const kategori = cariKategori(p[tahunDipilih]);
    isi += '<tr><td>' + cariPeringkat(p, tahunDipilih) + '</td><td>' + p.nama + '</td><td>' + p.wilayah + '</td>' +
      '<td>' + formatAngka(p[2025]) + '</td><td>' + formatAngka(p[2026]) + '</td><td>' + formatSelisih(p.kenaikan) + '</td>' +
      '<td><i style="background:' + warnaKategori[kategori] + '"></i>' + kategori + '</td></tr>';
  }
  if (data.length === 0) {
    isi = '<tr><td colspan="7" style="text-align:left">Tidak ada provinsi yang cocok. Ubah kata pencarian atau wilayah.</td></tr>';
  }
  ambilElemen('rows').innerHTML = isi;
  ambilElemen('count').textContent = data.length + ' dari ' + dataProvinsi.length + ' provinsi. Klik judul kolom untuk mengurutkan.';
}

function unduhCSV() {
  let csv = '\ufeffPeringkat,Provinsi,Wilayah,IPM 2025,IPM 2026,Kenaikan,Kategori';
  for (const p of barisTabel()) {
    csv += '\n' + [cariPeringkat(p, tahunDipilih), p.nama, p.wilayah, p[2025].toFixed(2), p[2026].toFixed(2),
      p.kenaikan.toFixed(2), cariKategori(p[tahunDipilih])].join(',');
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'ipm-provinsi-2025-2026.csv';
  link.click();
}

// Run
function tampilkanSemua() {
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = tahunDipilih);
  ambilElemen('scope').textContent = dataTampil().length + ' provinsi ditampilkan';
  ambilElemen('reset').hidden = wilayahDipilih === '';

  tampilkanKPI();
  tampilkanPeta();
  tampilkanRincian();
  grafikGaris();
  grafikKategori();
  grafikPeringkat();
  grafikKenaikan();
  grafikSebar();
  tampilkanTabel();
}

function pasangFilter() {
  document.querySelectorAll('[name=year]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      tahunDipilih = Number(radio.value);
      tampilkanSemua();
    });
  });

  ambilElemen('region').addEventListener('change', function (e) {
    wilayahDipilih = e.target.value;
    // kalau provinsi yang dipilih di luar wilayah, ganti ke yang tertinggi
    if (wilayahDipilih && provinsiDipilih.wilayah !== wilayahDipilih) {
      provinsiDipilih = urutkan(dataTampil(), tahunDipilih, -1)[0];
    }
    tampilkanSemua();
  });

  ambilElemen('reset').addEventListener('click', function () {
    wilayahDipilih = '';
    ambilElemen('region').value = '';
    tampilkanSemua();
  });

  ambilElemen('rank-mode').addEventListener('change', grafikPeringkat);
  ambilElemen('change-mode').addEventListener('change', grafikKenaikan);
  ambilElemen('search').addEventListener('input', tampilkanTabel);
  ambilElemen('csv').addEventListener('click', unduhCSV);

  ambilElemen('thead').addEventListener('click', function (e) {
    const kolom = e.target.dataset.k;
    if (!kolom) return;
    if (kolom === kolomUrut) {
      arahUrut = -arahUrut;
    } else {
      kolomUrut = kolom;
      arahUrut = ['nama', 'wilayah', 'rank'].includes(kolom) ? 1 : -1;
    }
    tampilkanTabel();
  });
}

async function mulai() {
  try {
    await ambilData();
  } catch (err) {
    console.error(err);
    ambilElemen('lede').textContent = 'Data gagal dimuat: ' + err.message + '. Jalankan lewat Live Server (Go Live).';
    return;
  }

  // pengaturan umum semua grafik
  Chart.defaults.font.family = 'Jakarta, system-ui, sans-serif';
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.plugins.legend.display = false;

  provinsiDipilih = dataProvinsi.find(p => p.nama === 'Papua Pegunungan');

  // isi legend peta dan pilihan wilayah
  ambilElemen('legend').innerHTML = daftarKategori.map(k =>
    '<span><i style="background:' + warnaKategori[k] + '"></i>' + k + ' (' + keteranganKategori[k] + ')</span>').join('');
  ambilElemen('region').innerHTML = '<option value="">Seluruh Indonesia</option>' +
    Object.keys(wilayah).map(w => '<option>' + w + '</option>').join('');

  tulisRingkasan();
  pasangFilter();
  tampilkanSemua();
}

mulai();
