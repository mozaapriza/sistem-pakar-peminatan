import os
from functools import lru_cache
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv

load_dotenv()

try:
    from supabase import Client, create_client
except ImportError:  # pragma: no cover - memudahkan pengecekan sebelum pip install
    Client = Any  # type: ignore
    create_client = None  # type: ignore


def get_supabase_config() -> tuple[str, str]:
    """
    Membaca konfigurasi Supabase dari environment variable.
    Mendukung SUPABASE_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY, atau SUPABASE_KEY.
    """
    url = os.getenv("SUPABASE_URL", "").strip()
    key = (
        os.getenv("SUPABASE_SECRET_KEY")
        or os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        or os.getenv("SUPABASE_KEY")
        or ""
    ).strip()
    return url, key


def is_supabase_configured() -> bool:
    url, key = get_supabase_config()
    return bool(url and key and create_client is not None)


@lru_cache(maxsize=1)
def get_supabase_client() -> Optional[Client]:
    """
    Mengembalikan instance Supabase Client (singleton).
    Mengembalikan None jika kredensial belum dikonfigurasi.
    """
    if not is_supabase_configured():
        return None
    url, key = get_supabase_config()
    return create_client(url, key)


def check_supabase_connection() -> Dict[str, Any]:
    client = get_supabase_client()
    if client is None:
        return {
            "connected": False,
            "configured": False,
            "message": "SUPABASE_URL atau SUPABASE_KEY belum dikonfigurasi di backend/.env",
        }
    try:
        response = client.table("peminatan").select("id, kode").limit(1).execute()
        return {
            "connected": True,
            "configured": True,
            "sample_count": len(response.data or []),
            "message": "Terhubung ke Supabase",
        }
    except Exception as exc:
        return {
            "connected": False,
            "configured": True,
            "message": f"Gagal terhubung ke Supabase: {exc}",
        }


def fetch_peminatan_with_mata_kuliah() -> Optional[List[Dict[str, Any]]]:
    client = get_supabase_client()
    if client is None:
        return None
    response = (
        client.table("peminatan")
        .select("id, kode, nama, deskripsi, mata_kuliah(id, kode_mk, nama, sks, deskripsi)")
        .order("id")
        .execute()
    )
    return response.data or []


def fetch_aturan_aktif() -> Optional[List[Dict[str, Any]]]:
    client = get_supabase_client()
    if client is None:
        return None
    response = (
        client.table("aturan")
        .select("id, kode_aturan, tingkat, deskripsi, kondisi_fakta, aksi_deskripsi, aktif")
        .eq("aktif", True)
        .order("kode_aturan")
        .execute()
    )
    return response.data or []


def _get_peminatan_id_map(client: Client) -> Dict[str, int]:
    response = client.table("peminatan").select("id, kode").execute()
    return {row["kode"]: row["id"] for row in (response.data or [])}


def save_riwayat_konsultasi(
    input_payload: Dict[str, Any],
    hasil_inferensi: Dict[str, Any],
    nama_mahasiswa: Optional[str] = None,
    nim: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    """
    Menyimpan hasil konsultasi ke tabel `riwayat_konsultasi` di Supabase.
    """
    client = get_supabase_client()
    if client is None:
        return None

    peminatan_map = _get_peminatan_id_map(client)
    utama = hasil_inferensi["rekomendasi_utama"]
    alternatif = hasil_inferensi.get("rekomendasi_alternatif")

    utama_kode = utama["kode"]
    alt_kode = alternatif["kode"] if alternatif else None

    record = {
        "nama_mahasiswa": nama_mahasiswa,
        "nim": nim,
        "input_kompetensi": input_payload["kompetensi"],
        "input_minat": input_payload.get("minat", []),
        "input_karir": input_payload["karir"],
        "rata_rata_kompetensi": hasil_inferensi["rata_rata_kompetensi"],
        "rekomendasi_utama_id": peminatan_map.get(utama_kode),
        "rekomendasi_utama_kode": utama_kode,
        "alasan_utama": utama["alasan"],
        "rekomendasi_alternatif_id": peminatan_map.get(alt_kode) if alt_kode else None,
        "rekomendasi_alternatif_kode": alt_kode,
        "fakta_terdeteksi": hasil_inferensi["fakta_terdeteksi"],
        "rule_trace": hasil_inferensi["rule_trace"],
    }

    response = client.table("riwayat_konsultasi").insert(record).execute()
    if response.data:
        return response.data[0]
    return None


def fetch_riwayat_konsultasi(
    limit: int = 20,
    offset: int = 0,
    peminatan_kode: Optional[str] = None,
) -> List[Dict[str, Any]]:
    client = get_supabase_client()
    if client is None:
        raise RuntimeError(
            "Supabase belum dikonfigurasi. Lengkapi SUPABASE_URL dan SUPABASE_KEY di backend/.env."
        )

    query = (
        client.table("riwayat_konsultasi")
        .select(
            "id, nama_mahasiswa, nim, input_kompetensi, input_minat, input_karir, "
            "rata_rata_kompetensi, rekomendasi_utama_kode, alasan_utama, "
            "rekomendasi_alternatif_kode, fakta_terdeteksi, rule_trace, created_at"
        )
        .order("created_at", desc=True)
    )

    if peminatan_kode:
        query = query.eq("rekomendasi_utama_kode", peminatan_kode)

    response = query.range(offset, offset + limit - 1).execute()
    return response.data or []


def fetch_riwayat_by_id(konsultasi_id: str) -> Optional[Dict[str, Any]]:
    client = get_supabase_client()
    if client is None:
        raise RuntimeError(
            "Supabase belum dikonfigurasi. Lengkapi SUPABASE_URL dan SUPABASE_KEY di backend/.env."
        )

    response = (
        client.table("riwayat_konsultasi")
        .select("*")
        .eq("id", konsultasi_id)
        .limit(1)
        .execute()
    )
    if response.data:
        return response.data[0]
    return None


def delete_riwayat_by_id(konsultasi_id: str) -> bool:
    client = get_supabase_client()
    if client is None:
        raise RuntimeError(
            "Supabase belum dikonfigurasi. Lengkapi SUPABASE_URL dan SUPABASE_KEY di backend/.env."
        )

    response = (
        client.table("riwayat_konsultasi")
        .delete()
        .eq("id", konsultasi_id)
        .execute()
    )
    return bool(response.data)
