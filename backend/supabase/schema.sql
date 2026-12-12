-- ============================================================================
-- Skema Database Supabase: Sistem Pakar Rekomendasi Peminatan Mahasiswa
-- Disusun oleh: Anggota 2 (Backend & Database Engineer)
-- Tabel: peminatan, mata_kuliah, aturan, riwayat_konsultasi
-- ============================================================================

-- 1. Tabel Master Peminatan
create table if not exists public.peminatan (
  id bigint generated always as identity primary key,
  kode text not null unique,
  nama text not null,
  deskripsi text,
  created_at timestamptz not null default now()
);

comment on table public.peminatan is 'Master bidang peminatan mahasiswa (Data & AI, RPL, Infrastruktur & Keamanan).';

-- 2. Tabel Master Mata Kuliah Pilihan per Peminatan
create table if not exists public.mata_kuliah (
  id bigint generated always as identity primary key,
  peminatan_id bigint not null references public.peminatan(id) on delete cascade,
  kode_mk text not null unique,
  nama text not null,
  sks smallint not null default 3 check (sks > 0 and sks <= 6),
  deskripsi text,
  created_at timestamptz not null default now()
);

comment on table public.mata_kuliah is 'Daftar mata kuliah pilihan yang direkomendasikan untuk setiap peminatan.';

create index if not exists mata_kuliah_peminatan_id_idx
  on public.mata_kuliah (peminatan_id);

-- 3. Tabel Basis Pengetahuan Aturan (Forward Chaining R01 - R12)
create table if not exists public.aturan (
  id bigint generated always as identity primary key,
  kode_aturan text not null unique,
  tingkat smallint not null check (tingkat between 1 and 4),
  deskripsi text not null,
  kondisi_fakta text[] not null default '{}',
  aksi_deskripsi text not null,
  peminatan_id bigint references public.peminatan(id) on delete set null,
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.aturan is 'Basis aturan (rule base) Forward Chaining untuk penelusuran rekomendasi peminatan.';

create index if not exists aturan_peminatan_id_idx
  on public.aturan (peminatan_id);

create index if not exists aturan_tingkat_idx
  on public.aturan (tingkat);

-- 4. Tabel Riwayat Konsultasi Mahasiswa
create table if not exists public.riwayat_konsultasi (
  id uuid primary key default gen_random_uuid(),
  nama_mahasiswa text,
  nim text,
  input_kompetensi jsonb not null,
  input_minat text[] not null default '{}',
  input_karir text not null,
  rata_rata_kompetensi jsonb not null,
  rekomendasi_utama_id bigint references public.peminatan(id) on delete set null,
  rekomendasi_utama_kode text not null,
  alasan_utama text not null,
  rekomendasi_alternatif_id bigint references public.peminatan(id) on delete set null,
  rekomendasi_alternatif_kode text,
  fakta_terdeteksi jsonb not null default '[]'::jsonb,
  rule_trace jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

comment on table public.riwayat_konsultasi is 'Log hasil konsultasi mahasiswa beserta input kuesioner, fakta terdeteksi, dan rule trace.';

create index if not exists riwayat_konsultasi_utama_id_idx
  on public.riwayat_konsultasi (rekomendasi_utama_id);

create index if not exists riwayat_konsultasi_alternatif_id_idx
  on public.riwayat_konsultasi (rekomendasi_alternatif_id);

create index if not exists riwayat_konsultasi_created_at_idx
  on public.riwayat_konsultasi (created_at desc);

create index if not exists riwayat_konsultasi_utama_kode_idx
  on public.riwayat_konsultasi (rekomendasi_utama_kode);

-- ============================================================================
-- Row Level Security (RLS)
-- Sesuai praktik keamanan Supabase: aktifkan RLS pada semua tabel di schema public.
-- Backend FastAPI menggunakan secret/service_role key (bypass RLS untuk write),
-- sedangkan klien anon/authenticated hanya boleh membaca tabel master.
-- ============================================================================

alter table public.peminatan enable row level security;
alter table public.mata_kuliah enable row level security;
alter table public.aturan enable row level security;
alter table public.riwayat_konsultasi enable row level security;

-- Kebijakan baca publik untuk data master (peminatan, mata_kuliah, aturan)
drop policy if exists "Peminatan dapat dibaca publik" on public.peminatan;
create policy "Peminatan dapat dibaca publik"
  on public.peminatan
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Mata kuliah dapat dibaca publik" on public.mata_kuliah;
create policy "Mata kuliah dapat dibaca publik"
  on public.mata_kuliah
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Aturan aktif dapat dibaca publik" on public.aturan;
create policy "Aturan aktif dapat dibaca publik"
  on public.aturan
  for select
  to anon, authenticated
  using (aktif = true);

-- Kebijakan riwayat_konsultasi:
-- Secara default hanya diakses melalui server FastAPI (service_role / secret key).
-- Jika suatu saat ingin menggunakan publishable/anon key di server development,
-- Anda dapat mengaktifkan policy di bawah ini sesuai kebutuhan.
drop policy if exists "Riwayat konsultasi hanya via backend" on public.riwayat_konsultasi;
create policy "Riwayat konsultasi hanya via backend"
  on public.riwayat_konsultasi
  for select
  to authenticated
  using (false);
