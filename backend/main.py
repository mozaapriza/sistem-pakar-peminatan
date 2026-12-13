import os
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware

# Pastikan folder backend selalu ada di sys.path agar import engine.py & rules.py
# tetap berjalan baik saat dijalankan dari folder backend/ maupun dari root repo.
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from database import (  # noqa: E402
    check_supabase_connection,
    delete_riwayat_by_id,
    fetch_aturan_aktif,
    fetch_peminatan_with_mata_kuliah,
    fetch_riwayat_by_id,
    fetch_riwayat_konsultasi,
    save_riwayat_konsultasi,
)
from engine import jalankan_forward_chaining  # noqa: E402
from rules import KATALOG_PEMINATAN, RULES  # noqa: E402
from schemas import KonsultasiRequest, KonsultasiResponse  # noqa: E402

load_dotenv(BACKEND_DIR / ".env")


def _parse_cors_origins() -> List[str]:
    raw = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000",
    )
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


app = FastAPI(
    title="API Sistem Pakar Rekomendasi Peminatan Mahasiswa",
    description=(
        "REST API berbasis FastAPI yang menghubungkan Frontend React (Anggota 1), "
        "Mesin Inferensi Forward Chaining (Anggota 3), dan Database Supabase (Anggota 2)."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_parse_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Sistem"])
def root() -> Dict[str, str]:
    return {
        "service": "Sistem Pakar Peminatan API",
        "docs": "/docs",
        "health": "/api/health",
    }


@app.get("/api/health", tags=["Sistem"])
def health_check() -> Dict[str, Any]:
    db_status = check_supabase_connection()
    return {
        "status": "ok",
        "engine": "forward-chaining-ready",
        "supabase": db_status,
    }


@app.get("/api/peminatan", tags=["Master Data"])
def list_peminatan() -> Dict[str, Any]:
    """
    Mengambil daftar peminatan beserta mata kuliah pilihan.
    Membaca dari Supabase jika terhubung, atau fallback ke katalog lokal `rules.py`.
    """
    try:
        rows = fetch_peminatan_with_mata_kuliah()
        if rows:
            return {"status": "success", "source": "supabase", "data": rows}
    except Exception:
        pass

    fallback = [
        {
            "kode": kode,
            "nama": info["nama"],
            "mata_kuliah": [{"nama": mk} for mk in info["mata_kuliah"]],
        }
        for kode, info in KATALOG_PEMINATAN.items()
    ]
    return {"status": "success", "source": "local_fallback", "data": fallback}


@app.get("/api/aturan", tags=["Master Data"])
def list_aturan() -> Dict[str, Any]:
    """
    Mengambil daftar basis aturan Forward Chaining (R01 - R12).
    """
    try:
        rows = fetch_aturan_aktif()
        if rows:
            return {"status": "success", "source": "supabase", "data": rows}
    except Exception:
        pass

    fallback = [
        {
            "kode_aturan": r["id"],
            "deskripsi": r["deskripsi"],
            "aktif": True,
        }
        for r in RULES
    ]
    return {"status": "success", "source": "local_fallback", "data": fallback}


@app.post(
    "/api/konsultasi",
    response_model=KonsultasiResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Konsultasi"],
)
def proses_konsultasi(payload: KonsultasiRequest) -> Dict[str, Any]:
    """
    Menerima input kuesioner (15 kompetensi skala 1-5, maksimal 2 minat, 1 rencana karir),
    menjalankan mesin inferensi Forward Chaining dari `engine.py` (Anggota 3),
    dan menyimpan hasilnya ke tabel `riwayat_konsultasi` di Supabase.
    """
    input_engine = {
        "kompetensi": payload.kompetensi,
        "minat": payload.minat,
        "karir": payload.karir,
    }

    # 1. Jalankan mesin inferensi AI (buatan Anggota 3)
    hasil = jalankan_forward_chaining(input_engine)

    # 2. Simpan hasil konsultasi ke Supabase (jika dikonfigurasi)
    konsultasi_id: Optional[str] = None
    tersimpan = False
    catatan_db: Optional[str] = None

    try:
        saved_row = save_riwayat_konsultasi(
            input_payload=input_engine,
            hasil_inferensi=hasil,
            nama_mahasiswa=payload.nama_mahasiswa,
            nim=payload.nim,
        )
        if saved_row:
            konsultasi_id = str(saved_row["id"])
            tersimpan = True
        else:
            catatan_db = "Supabase belum dikonfigurasi; hasil inferensi dikembalikan tanpa disimpan."
    except Exception as exc:
        catatan_db = f"Inferensi berhasil, tetapi gagal menyimpan ke Supabase: {exc}"

    return {
        **hasil,
        "konsultasi_id": konsultasi_id,
        "tersimpan_di_database": tersimpan,
        "catatan_database": catatan_db,
    }


@app.get("/api/riwayat", tags=["Riwayat"])
def list_riwayat(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    peminatan_kode: Optional[str] = Query(
        default=None,
        description="Filter berdasarkan kode peminatan utama (data_ai, rpl, infrastruktur)",
    ),
) -> Dict[str, Any]:
    """
    Mengambil daftar riwayat konsultasi terbaru dari Supabase.
    """
    try:
        rows = fetch_riwayat_konsultasi(
            limit=limit,
            offset=offset,
            peminatan_kode=peminatan_kode,
        )
        return {
            "status": "success",
            "count": len(rows),
            "limit": limit,
            "offset": offset,
            "data": rows,
        }
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Gagal mengambil riwayat konsultasi: {exc}",
        ) from exc


@app.get("/api/riwayat/{konsultasi_id}", tags=["Riwayat"])
def detail_riwayat(konsultasi_id: str) -> Dict[str, Any]:
    """
    Mengambil detail satu riwayat konsultasi berdasarkan UUID.
    """
    try:
        row = fetch_riwayat_by_id(konsultasi_id)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Gagal membaca riwayat konsultasi: {exc}",
        ) from exc

    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Riwayat konsultasi tidak ditemukan.",
        )

    return {"status": "success", "data": row}


@app.delete("/api/riwayat/{konsultasi_id}", tags=["Riwayat"])
def hapus_riwayat(konsultasi_id: str) -> Dict[str, Any]:
    """
    Menghapus satu data riwayat konsultasi berdasarkan UUID.
    """
    try:
        deleted = delete_riwayat_by_id(konsultasi_id)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Gagal menghapus riwayat konsultasi: {exc}",
        ) from exc

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Riwayat konsultasi tidak ditemukan.",
        )

    return {"status": "success", "deleted_id": konsultasi_id}
