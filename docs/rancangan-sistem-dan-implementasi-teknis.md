# Rancangan Sistem dan Implementasi Teknis

> Dokumen ini disusun oleh **Anggota 2 — Backend & Database Engineer** sebagai bahan sub-bab **Rancangan Sistem dan Implementasi Teknis** pada laporan proyek serta materi visualisasi diagram untuk slide presentasi.

---

## 1. Arsitektur Aplikasi

Sistem Pakar Rekomendasi Peminatan Mahasiswa dirancang menggunakan arsitektur **3-tier (Client–API–Database)** yang memisahkan lapisan antarmuka pengguna, lapisan logika bisnis/inferensi, dan lapisan penyimpanan data:

1. **Presentation Layer (`frontend/` — React + Vite):** Menyajikan formulir penilaian 15 sub-bidang kompetensi (skala 1–5), pilihan minat (maksimal 2), pilihan rencana karir, serta visualisasi hasil rekomendasi, daftar mata kuliah pilihan, dan *Rule Trace*.
2. **Application & Inference Layer (`backend/` — Python FastAPI + Forward Chaining Engine):** Menerima permintaan HTTP JSON dari frontend, memvalidasi struktur input melalui Pydantic (`schemas.py`), memanggil mesin inferensi *Forward Chaining* (`engine.py` & `rules.py`), serta mengelola komunikasi data ke Supabase (`database.py`).
3. **Data Layer (Supabase PostgreSQL):** Menyimpan data master (`peminatan`, `mata_kuliah`, `aturan`) serta log hasil konsultasi (`riwayat_konsultasi`) dengan perlindungan **Row Level Security (RLS)**.

```mermaid
flowchart LR
    U["Mahasiswa (Browser)"] --> FE["Frontend React + Vite\n(Anggota 1)"]
    FE -- "HTTP JSON (CORS)\nPOST /api/konsultasi\nGET /api/riwayat" --> API["Backend REST API\nPython FastAPI\n(Anggota 2)"]
    API -- "Validasi Input" --> SCH["Pydantic Schemas\n(schemas.py)"]
    API -- "Eksekusi Inferensi" --> ENG["Forward Chaining Engine\n(engine.py & rules.py)\n(Anggota 3)"]
    ENG -- "Hasil Rekomendasi,\nFakta & Rule Trace" --> API
    API -- "Insert & Query via\nsupabase-py (Secret Key)" --> DB[("Supabase PostgreSQL\n• peminatan\n• mata_kuliah\n• aturan\n• riwayat_konsultasi")]
```

---

## 2. Diagram Alur Sistem (Flowchart Konsultasi)

Diagram berikut menggambarkan alur lengkap proses konsultasi mulai dari pengisian kuesioner hingga penyimpanan riwayat dan tampilan hasil rekomendasi:

```mermaid
flowchart TD
    A(["Mulai"]) --> B["Mahasiswa mengisi 15 skor kompetensi (1-5),\nmaksimal 2 minat, dan 1 rencana karir"]
    B --> C["Frontend mengirim POST /api/konsultasi (JSON)"]
    C --> D{"Validasi Pydantic\n(schemas.py) valid?"}
    D -- "Tidak" --> E["Kembalikan HTTP 422\nPesan error validasi"]
    E --> B
    D -- "Ya" --> F["Jalankan jalankan_forward_chaining()\n(backend/engine.py)"]
    F --> G["Hitung rata-rata 3 kelompok kompetensi\n(Data & AI, RPL, Infrastruktur)"]
    G --> H["Ekstraksi Fakta Awal (F01-F09)\nAmbang batas kompetensi >= 3.8"]
    H --> I["Evaluasi Aturan Forward Chaining\nTingkat 1 (R01-R03) -> Tingkat 4 (R10-R12)"]
    I --> J{"Rekomendasi utama\nditemukan?"}
    J -- "Tidak" --> K["Fallback: pilih bidang dengan\nrata-rata kompetensi tertinggi"]
    J -- "Ya" --> L["Susun hasil: Rekomendasi Utama,\nAlternatif, Fakta, & Rule Trace"]
    K --> L
    L --> M["Simpan log ke tabel riwayat_konsultasi\ndi Supabase PostgreSQL"]
    M --> N["Kembalikan HTTP 201 JSON ke Frontend"]
    N --> O["Frontend menampilkan rekomendasi,\nmata kuliah pilihan, dan Rule Trace"]
    O --> P(["Selesai"])
```

---

## 3. Rancangan Skema Database (Supabase PostgreSQL)

Basis data dirancang menggunakan 4 tabel utama yang saling berelasi pada schema `public` (terdefinisi di `backend/supabase/schema.sql` dan data awal pada `backend/supabase/seed.sql`):

```mermaid
erDiagram
    peminatan ||--o{ mata_kuliah : "memiliki"
    peminatan ||--o{ aturan : "menjadi_target"
    peminatan ||--o{ riwayat_konsultasi : "rekomendasi_utama"
    peminatan ||--o{ riwayat_konsultasi : "rekomendasi_alternatif"

    peminatan {
        bigint id PK
        text kode UK "data_ai | rpl | infrastruktur"
        text nama
        text deskripsi
        timestamptz created_at
    }

    mata_kuliah {
        bigint id PK
        bigint peminatan_id FK
        text kode_mk UK
        text nama
        smallint sks
        text deskripsi
        timestamptz created_at
    }

    aturan {
        bigint id PK
        text kode_aturan UK "R01 - R12"
        smallint tingkat "1 - 4"
        text deskripsi
        text[] kondisi_fakta
        text aksi_deskripsi
        bigint peminatan_id FK
        boolean aktif
        timestamptz created_at
    }

    riwayat_konsultasi {
        uuid id PK
        text nama_mahasiswa
        text nim
        jsonb input_kompetensi
        text[] input_minat
        text input_karir
        jsonb rata_rata_kompetensi
        bigint rekomendasi_utama_id FK
        text rekomendasi_utama_kode
        text alasan_utama
        bigint rekomendasi_alternatif_id FK
        text rekomendasi_alternatif_kode
        jsonb fakta_terdeteksi
        jsonb rule_trace
        timestamptz created_at
    }
```

### Pertimbangan Desain Database & Keamanan
- **Tipe Data Optimal:** Menggunakan `bigint generated always as identity` untuk primary key master, `uuid` untuk `riwayat_konsultasi`, `timestamptz` untuk seluruh timestamp, dan `jsonb` untuk menyimpan payload kuesioner, fakta terdeteksi, serta *rule trace* secara fleksibel namun tetap dapat di-query.
- **Indeks Performa:** Seluruh kolom *foreign key* (`mata_kuliah.peminatan_id`, `aturan.peminatan_id`, `riwayat_konsultasi.rekomendasi_utama_id`, `riwayat_konsultasi.rekomendasi_alternatif_id`) serta kolom pengurutan (`riwayat_konsultasi.created_at DESC`) telah dilengkapi indeks B-Tree.
- **Row Level Security (RLS):** Diaktifkan pada seluruh tabel di schema `public`. Tabel master (`peminatan`, `mata_kuliah`, `aturan`) mengizinkan pembacaan (`SELECT`) publik, sedangkan penulisan dan pengelolaan `riwayat_konsultasi` dilakukan secara terpusat melalui backend FastAPI menggunakan kunci rahasia Supabase (`SUPABASE_SECRET_KEY`).

---

## 4. Spesifikasi REST API (Python FastAPI)

Backend diimplementasikan menggunakan **FastAPI** (`backend/main.py`) dengan dukungan CORS untuk aplikasi React (`http://localhost:5173`) dan dokumentasi otomatis OpenAPI (`/docs`).

| Method | Endpoint | Fungsi Utama |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Memeriksa kesiapan server FastAPI, engine inferensi, dan status koneksi Supabase. |
| `GET` | `/api/peminatan` | Mengambil daftar bidang peminatan beserta mata kuliah pilihan dari Supabase. |
| `GET` | `/api/aturan` | Mengambil daftar aturan aktif (`R01`–`R12`) dari tabel `aturan`. |
| `POST` | `/api/konsultasi` | Memvalidasi kuesioner, memanggil `jalankan_forward_chaining()`, menyimpan hasil ke `riwayat_konsultasi`, dan mengembalikan hasil rekomendasi lengkap. |
| `GET` | `/api/riwayat` | Mengambil daftar riwayat konsultasi terbaru dengan dukungan paginasi (`limit`, `offset`) dan filter `peminatan_kode`. |
| `GET` | `/api/riwayat/{konsultasi_id}` | Mengambil detail lengkap satu riwayat konsultasi berdasarkan UUID. |
| `DELETE` | `/api/riwayat/{konsultasi_id}` | Menghapus satu data riwayat konsultasi berdasarkan UUID. |

### Contoh Request `POST /api/konsultasi`

```json
{
  "nama_mahasiswa": "Budi Santoso",
  "nim": "2201234567",
  "kompetensi": {
    "pemrograman": 4,
    "algoritma_struktur_data": 4,
    "pengembangan_web": 3,
    "pengembangan_mobile": 3,
    "basis_data": 4,
    "kecerdasan_buatan": 4,
    "machine_learning": 5,
    "computer_vision": 4,
    "cyber_security": 2,
    "jaringan_komputer": 3,
    "iot": 2,
    "cloud_computing": 3,
    "ui_ux": 3,
    "software_engineering": 4,
    "game_development": 3
  },
  "minat": ["olah_data_ai", "bangun_uji_aplikasi"],
  "karir": "data_scientist_ai"
}
```

### Contoh Response `201 Created`

```json
{
  "status": "success",
  "konsultasi_id": "a7f2c1b0-...",
  "tersimpan_di_database": true,
  "catatan_database": null,
  "rata_rata_kompetensi": {
    "data_ai": 4.2,
    "rpl": 3.33,
    "infrastruktur": 2.5
  },
  "rekomendasi_utama": {
    "kode": "data_ai",
    "peminatan": "Data & AI",
    "mata_kuliah": ["Analisis Jaringan Sosial (AJS)"],
    "alasan": "Sangat selaras antara kompetensi teknis, minat, dan rencana karir di bidang Data & AI."
  },
  "rekomendasi_alternatif": {
    "kode": "rpl",
    "peminatan": "Rekayasa Perangkat Lunak (RPL)",
    "mata_kuliah": ["Pengujian & Kualitas Perangkat Lunak (PKPL)"]
  },
  "fakta_terdeteksi": [
    { "kode": "F01", "keterangan": "Rata-rata skor kompetensi teknis Data & AI >= 3.8" },
    { "kode": "F04", "keterangan": "Memiliki minat pada pengolahan data, riset dataset, dan algoritma AI" },
    { "kode": "F05", "keterangan": "Memiliki minat pada perancangan, pembangunan, dan pengujian kualitas aplikasi" },
    { "kode": "F07", "keterangan": "Memiliki rencana karir di bidang Data Scientist / AI / ML Engineer" },
    { "kode": "F10", "keterangan": "Potensi kompetensi kuat pada bidang Data & AI" }
  ],
  "rule_trace": [
    { "rule_id": "R01", "deskripsi": "IF Kompetensi Data & AI tinggi (F01) THEN Potensi kuat di Data & AI (F10)" },
    { "rule_id": "R04", "deskripsi": "IF Potensi Data & AI (F10) AND Minat Data/AI (F04) AND Karir Data/AI (F07) THEN Rekomendasi Utama: Data & AI" },
    { "rule_id": "R11", "deskripsi": "IF terdapat indikator RPL (F11/F05/F08) AND Utama != RPL THEN Alternatif: RPL" }
  ]
}
```
