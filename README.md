# Sistem Pakar Rekomendasi Peminatan Mahasiswa (PeminatanKu)

Repositori kolaborasi tim untuk membangun aplikasi **Sistem Pakar Rekomendasi Peminatan Mahasiswa** berbasis **Forward Chaining**, menggunakan **React (Vite)** pada frontend, **Python FastAPI** pada backend, dan **Supabase (PostgreSQL)** sebagai basis data.

## Struktur Repositori

```text
sistem-pakar-peminatan/
├── backend/
│   ├── main.py                 # Entrypoint REST API FastAPI (Anggota 2)
│   ├── database.py             # Koneksi & query Supabase client (Anggota 2)
│   ├── schemas.py              # Validasi request & response Pydantic (Anggota 2)
│   ├── engine.py               # Mesin inferensi Forward Chaining (Anggota 3)
│   ├── rules.py                # Basis pengetahuan fakta & aturan R01-R12 (Anggota 3)
│   ├── requirements.txt        # Dependensi Python backend (Anggota 2)
│   ├── .env.example            # Template variabel lingkungan Supabase (Anggota 2)
│   └── supabase/
│       ├── schema.sql          # Skema tabel & RLS di Supabase (Anggota 2)
│       └── seed.sql            # Data awal peminatan, mata kuliah, aturan (Anggota 2)
├── frontend/                   # Aplikasi React + Vite (Anggota 1)
├── docs/
│   └── rancangan-sistem-dan-implementasi-teknis.md  # Flowchart, ERD, & laporan Anggota 2
└── README.md
```

## Setup Database Supabase (Anggota 2)

1. Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka menu **SQL Editor**, lalu jalankan isi file:
   - `backend/supabase/schema.sql` (membuat tabel `peminatan`, `mata_kuliah`, `aturan`, `riwayat_konsultasi`, index, dan RLS).
   - `backend/supabase/seed.sql` (mengisi data awal peminatan, mata kuliah pilihan, dan aturan `R01`–`R12`).
3. Buka **Project Settings → API**, lalu salin **Project URL** dan **Secret Key** (`sb_secret_...` atau `service_role` key).

## Menjalankan Backend FastAPI

```bash
cd backend
python -m venv .venv

# Windows (PowerShell)
.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
copy .env.example .env
# Edit backend/.env lalu isi SUPABASE_URL dan SUPABASE_SECRET_KEY

uvicorn main:app --reload --port 8000
```

Dokumentasi interaktif Swagger UI tersedia di: `http://127.0.0.1:8000/docs`

## Daftar Endpoint REST API

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Cek status server API dan koneksi Supabase |
| `GET` | `/api/peminatan` | Ambil daftar peminatan dan mata kuliah pilihan |
| `GET` | `/api/aturan` | Ambil daftar basis aturan Forward Chaining (`R01`–`R12`) |
| `POST` | `/api/konsultasi` | Jalankan mesin inferensi (`engine.py`) & simpan ke `riwayat_konsultasi` |
| `GET` | `/api/riwayat` | Ambil daftar riwayat konsultasi terbaru (`limit`, `offset`, `peminatan_kode`) |
| `GET` | `/api/riwayat/{id}` | Ambil detail satu riwayat konsultasi berdasarkan UUID |
| `DELETE` | `/api/riwayat/{id}` | Hapus satu riwayat konsultasi berdasarkan UUID |

## Menjalankan Frontend React

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173` dan sudah diizinkan melalui CORS di `backend/main.py`.

## Link Video
https://youtu.be/iLoPHuASeik?si=GZjz2RJmkNHZ4CEB
