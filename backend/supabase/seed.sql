-- ============================================================================
-- Data Awal (Seed): Sistem Pakar Rekomendasi Peminatan Mahasiswa
-- Sinkron dengan backend/rules.py (Anggota 3)
-- ============================================================================

-- 1. Seed Peminatan
insert into public.peminatan (kode, nama, deskripsi)
values
  (
    'data_ai',
    'Data & AI',
    'Berfokus pada pengolahan data, analitik, pembelajaran mesin, kecerdasan buatan, dan penelitian berbasis dataset.'
  ),
  (
    'rpl',
    'Rekayasa Perangkat Lunak (RPL)',
    'Berfokus pada perancangan, pembangunan, pengujian, dan penjaminan kualitas perangkat lunak aplikasi.'
  ),
  (
    'infrastruktur',
    'Infrastruktur & Keamanan',
    'Berfokus pada keamanan sistem, kriptografi, jaringan komputer, cloud computing, dan Internet of Things.'
  )
on conflict (kode) do update
set
  nama = excluded.nama,
  deskripsi = excluded.deskripsi;

-- 2. Seed Mata Kuliah Pilihan
insert into public.mata_kuliah (peminatan_id, kode_mk, nama, sks, deskripsi)
select p.id, v.kode_mk, v.nama, v.sks, v.deskripsi
from (
  values
    (
      'data_ai',
      'MK-AJS',
      'Analisis Jaringan Sosial (AJS)',
      3,
      'Mempelajari pemodelan graf, deteksi komunitas, dan analisis data pada jaringan sosial.'
    ),
    (
      'rpl',
      'MK-PKPL',
      'Pengujian & Kualitas Perangkat Lunak (PKPL)',
      3,
      'Mempelajari teknik pengujian perangkat lunak, otomatisasi tes, dan standar penjaminan mutu.'
    ),
    (
      'infrastruktur',
      'MK-KRIP',
      'Kriptografi',
      3,
      'Mempelajari algoritma penyandian modern, keamanan komunikasi, dan integritas data.'
    )
) as v(peminatan_kode, kode_mk, nama, sks, deskripsi)
join public.peminatan p on p.kode = v.peminatan_kode
on conflict (kode_mk) do update
set
  peminatan_id = excluded.peminatan_id,
  nama = excluded.nama,
  sks = excluded.sks,
  deskripsi = excluded.deskripsi;

-- 3. Seed Aturan Forward Chaining (R01 - R12)
insert into public.aturan (kode_aturan, tingkat, deskripsi, kondisi_fakta, aksi_deskripsi, peminatan_id, aktif)
select
  v.kode_aturan,
  v.tingkat,
  v.deskripsi,
  v.kondisi_fakta,
  v.aksi_deskripsi,
  p.id,
  true
from (
  values
    -- Tingkat 1: Pemetaan Potensi Kompetensi
    (
      'R01', 1,
      'IF Kompetensi Data & AI tinggi (F01) THEN Potensi kuat di Data & AI (F10)',
      array['F01'],
      'Menambahkan fakta F10 (Potensi kompetensi kuat pada bidang Data & AI)',
      'data_ai'
    ),
    (
      'R02', 1,
      'IF Kompetensi RPL tinggi (F02) THEN Potensi kuat di RPL (F11)',
      array['F02'],
      'Menambahkan fakta F11 (Potensi kompetensi kuat pada bidang RPL)',
      'rpl'
    ),
    (
      'R03', 1,
      'IF Kompetensi Infrastruktur tinggi (F03) THEN Potensi kuat di Infrastruktur & Keamanan (F12)',
      array['F03'],
      'Menambahkan fakta F12 (Potensi kompetensi kuat pada bidang Infrastruktur & Keamanan)',
      'infrastruktur'
    ),

    -- Tingkat 2: Rekomendasi Utama Ideal (Potensi + Minat + Karir Selaras)
    (
      'R04', 2,
      'IF Potensi Data & AI (F10) AND Minat Data/AI (F04) AND Karir Data/AI (F07) THEN Rekomendasi Utama: Data & AI',
      array['F10', 'F04', 'F07'],
      'Menetapkan rekomendasi utama: data_ai (selaras kompetensi, minat, dan karir)',
      'data_ai'
    ),
    (
      'R05', 2,
      'IF Potensi RPL (F11) AND Minat RPL/QA (F05) AND Karir Software/Dev (F08) THEN Rekomendasi Utama: RPL',
      array['F11', 'F05', 'F08'],
      'Menetapkan rekomendasi utama: rpl (selaras kompetensi, minat, dan karir)',
      'rpl'
    ),
    (
      'R06', 2,
      'IF Potensi Infrastruktur (F12) AND Minat Keamanan/Kriptografi (F06) AND Karir Security/Network (F09) THEN Rekomendasi Utama: Infrastruktur & Keamanan',
      array['F12', 'F06', 'F09'],
      'Menetapkan rekomendasi utama: infrastruktur (selaras kompetensi, minat, dan karir)',
      'infrastruktur'
    ),

    -- Tingkat 3: Rekomendasi Utama Parsial
    (
      'R07', 3,
      'IF (Minat F04 AND Karir F07) OR (Potensi F10 AND [Minat F04 OR Karir F07]) THEN Rekomendasi Utama: Data & AI',
      array['F10', 'F04', 'F07'],
      'Menetapkan rekomendasi utama: data_ai (kecenderungan kuat minat/tujuan)',
      'data_ai'
    ),
    (
      'R08', 3,
      'IF (Minat F05 AND Karir F08) OR (Potensi F11 AND [Minat F05 OR Karir F08]) THEN Rekomendasi Utama: RPL',
      array['F11', 'F05', 'F08'],
      'Menetapkan rekomendasi utama: rpl (kecenderungan kuat minat/tujuan)',
      'rpl'
    ),
    (
      'R09', 3,
      'IF (Minat F06 AND Karir F09) OR (Potensi F12 AND [Minat F06 OR Karir F09]) THEN Rekomendasi Utama: Infrastruktur & Keamanan',
      array['F12', 'F06', 'F09'],
      'Menetapkan rekomendasi utama: infrastruktur (kecenderungan kuat minat/tujuan)',
      'infrastruktur'
    ),

    -- Tingkat 4: Penentuan Rekomendasi Alternatif
    (
      'R10', 4,
      'IF terdapat indikator Data & AI (F10/F04/F07) AND Utama != Data & AI THEN Alternatif: Data & AI',
      array['F10', 'F04', 'F07'],
      'Menetapkan rekomendasi alternatif: data_ai',
      'data_ai'
    ),
    (
      'R11', 4,
      'IF terdapat indikator RPL (F11/F05/F08) AND Utama != RPL THEN Alternatif: RPL',
      array['F11', 'F05', 'F08'],
      'Menetapkan rekomendasi alternatif: rpl',
      'rpl'
    ),
    (
      'R12', 4,
      'IF terdapat indikator Infrastruktur (F12/F06/F09) AND Utama != Infrastruktur THEN Alternatif: Infrastruktur & Keamanan',
      array['F12', 'F06', 'F09'],
      'Menetapkan rekomendasi alternatif: infrastruktur',
      'infrastruktur'
    )
) as v(kode_aturan, tingkat, deskripsi, kondisi_fakta, aksi_deskripsi, peminatan_kode)
left join public.peminatan p on p.kode = v.peminatan_kode
on conflict (kode_aturan) do update
set
  tingkat = excluded.tingkat,
  deskripsi = excluded.deskripsi,
  kondisi_fakta = excluded.kondisi_fakta,
  aksi_deskripsi = excluded.aksi_deskripsi,
  peminatan_id = excluded.peminatan_id,
  aktif = excluded.aktif;
