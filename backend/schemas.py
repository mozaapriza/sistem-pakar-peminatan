from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


KompetensiKey = Literal[
    "algoritma_struktur_data",
    "basis_data",
    "kecerdasan_buatan",
    "machine_learning",
    "computer_vision",
    "pemrograman",
    "pengembangan_web",
    "pengembangan_mobile",
    "ui_ux",
    "software_engineering",
    "game_development",
    "cyber_security",
    "jaringan_komputer",
    "iot",
    "cloud_computing",
]

MinatKey = Literal[
    "olah_data_ai",
    "penelitian_dataset",
    "bangun_uji_aplikasi",
    "keamanan_kriptografi",
    "kelola_server_arsitektur",
]

KarirKey = Literal[
    "data_scientist_ai",
    "software_engineer_dev",
    "cyber_security_network",
    "belum_menentukan",
]

REQUIRED_KOMPETENSI_KEYS = {
    "algoritma_struktur_data",
    "basis_data",
    "kecerdasan_buatan",
    "machine_learning",
    "computer_vision",
    "pemrograman",
    "pengembangan_web",
    "pengembangan_mobile",
    "ui_ux",
    "software_engineering",
    "game_development",
    "cyber_security",
    "jaringan_komputer",
    "iot",
    "cloud_computing",
}


class KonsultasiRequest(BaseModel):
    nama_mahasiswa: Optional[str] = Field(
        default=None,
        max_length=120,
        description="Nama mahasiswa (opsional)",
        examples=["Budi Santoso"],
    )
    nim: Optional[str] = Field(
        default=None,
        max_length=32,
        description="Nomor Induk Mahasiswa (opsional)",
        examples=["2201234567"],
    )
    kompetensi: Dict[KompetensiKey, int] = Field(
        ...,
        description="Skor 15 sub-bidang kompetensi teknis dengan skala 1 sampai 5.",
    )
    minat: List[MinatKey] = Field(
        default_factory=list,
        max_length=2,
        description="Maksimal 2 pilihan minat utama dari kuesioner.",
    )
    karir: KarirKey = Field(
        ...,
        description="Pilihan rencana karir setelah lulus.",
    )

    @field_validator("kompetensi")
    @classmethod
    def validate_kompetensi(cls, value: Dict[str, int]) -> Dict[str, int]:
        missing = REQUIRED_KOMPETENSI_KEYS - set(value.keys())
        if missing:
            missing_str = ", ".join(sorted(missing))
            raise ValueError(
                f"Seluruh 15 sub-bidang kompetensi wajib diisi. Belum diisi: {missing_str}"
            )
        for key, score in value.items():
            if not (1 <= score <= 5):
                raise ValueError(
                    f"Skor untuk '{key}' harus berada pada skala 1 sampai 5 (diterima: {score})."
                )
        return value

    @field_validator("minat")
    @classmethod
    def validate_unique_minat(cls, value: List[str]) -> List[str]:
        # Pertahankan urutan dan hilangkan duplikat jika ada
        return list(dict.fromkeys(value))


class RekomendasiUtama(BaseModel):
    kode: str
    peminatan: str
    mata_kuliah: List[str]
    alasan: str


class RekomendasiAlternatif(BaseModel):
    kode: str
    peminatan: str
    mata_kuliah: List[str]


class FaktaTerdeteksi(BaseModel):
    kode: str
    keterangan: str


class RuleTraceItem(BaseModel):
    rule_id: str
    deskripsi: str


class KonsultasiResponse(BaseModel):
    status: str
    konsultasi_id: Optional[str] = None
    tersimpan_di_database: bool = False
    catatan_database: Optional[str] = None
    rata_rata_kompetensi: Dict[str, float]
    rekomendasi_utama: RekomendasiUtama
    rekomendasi_alternatif: Optional[RekomendasiAlternatif] = None
    fakta_terdeteksi: List[FaktaTerdeteksi]
    rule_trace: List[RuleTraceItem]
