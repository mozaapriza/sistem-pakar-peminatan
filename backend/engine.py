import json
from rules import (
    RULES,
    DAFTAR_FAKTA,
    KATALOG_PEMINATAN,
    PEMETAAN_KOMPETENSI,
    PEMETAAN_MINAT,
    PEMETAAN_KARIR
)

def hitung_rata_kompetensi(skor_15_bidang):
    """
    Menghitung rata-rata nilai dari 15 sub-bidang kuesioner menjadi 3 skor peminatan utama.
    """
    rata_skor = {}
    for peminatan, daftar_sub in PEMETAAN_KOMPETENSI.items():
        nilai_sub = [skor_15_bidang.get(sub, 0) for sub in daftar_sub]
        rata_skor[peminatan] = round(sum(nilai_sub) / len(daftar_sub), 2)
    return rata_skor


def ekstraksi_fakta_awal(input_user):
    """
    Mengubah jawaban mentah kuesioner menjadi himpunan Fakta Awal (F01 - F09).
    """
    fakta_awal = set()
    rata_skor = hitung_rata_kompetensi(input_user.get("kompetensi", {}))

    # 1. Cek ambang batas kompetensi teknis (rata-rata >= 3.8)
    if rata_skor["data_ai"] >= 3.8:
        fakta_awal.add("F01")
    if rata_skor["rpl"] >= 3.8:
        fakta_awal.add("F02")
    if rata_skor["infrastruktur"] >= 3.8:
        fakta_awal.add("F03")


    for pilihan_minat in input_user.get("minat", [])[:2]:
        kode_fakta = PEMETAAN_MINAT.get(pilihan_minat)
        if kode_fakta:
            fakta_awal.add(kode_fakta)

    pilihan_karir = input_user.get("karir", "")
    kode_karir = PEMETAAN_KARIR.get(pilihan_karir)
    if kode_karir:
        fakta_awal.add(kode_karir)

    return fakta_awal, rata_skor


def jalankan_forward_chaining(input_user):
    """
    Mesin inferensi Forward Chaining dengan Working Memory dan Rule Trace.
    """
    fakta_awal, rata_skor = ekstraksi_fakta_awal(input_user)

    working_memory = {
        "fakta": set(fakta_awal),
        "utama": None,
        "alasan_utama": "",
        "alternatif": None
    }

    rule_trace = []
    aturan_terpakai = set()
    ada_perubahan = True

    while ada_perubahan:
        ada_perubahan = False
        for rule in RULES:
            if rule["id"] not in aturan_terpakai and rule["kondisi"](working_memory):
                rule["aksi"](working_memory)
                aturan_terpakai.add(rule["id"])
                rule_trace.append({
                    "rule_id": rule["id"],
                    "deskripsi": rule["deskripsi"]
                })
                ada_perubahan = True

    # Fallback jika pengguna memilih "belum_menentukan" karir & semua rata-rata kompetensi < 3.8
    if working_memory["utama"] is None:
        bidang_tertinggi = max(rata_skor, key=rata_skor.get, default="rpl")
        working_memory["utama"] = bidang_tertinggi
        working_memory["alasan_utama"] = (
            "Belum ditemukan kombinasi minat dan rencana karir yang spesifik; "
            "rekomendasi didasarkan pada rata-rata kompetensi teknis tertinggi Anda saat ini."
        )
        rule_trace.append({
            "rule_id": "FALLBACK",
            "deskripsi": f"Tidak ada aturan R04-R09 yang terpenuhi penuh -> Memilih rata-rata kompetensi tertinggi ({bidang_tertinggi}: {rata_skor[bidang_tertinggi]})"
        })

    kode_utama = working_memory["utama"]
    kode_alt = working_memory["alternatif"]

    return {
        "status": "success",
        "rata_rata_kompetensi": rata_skor,
        "rekomendasi_utama": {
            "kode": kode_utama,
            "peminatan": KATALOG_PEMINATAN[kode_utama]["nama"],
            "mata_kuliah": KATALOG_PEMINATAN[kode_utama]["mata_kuliah"],
            "alasan": working_memory["alasan_utama"]
        },
        "rekomendasi_alternatif": (
            {
                "kode": kode_alt,
                "peminatan": KATALOG_PEMINATAN[kode_alt]["nama"],
                "mata_kuliah": KATALOG_PEMINATAN[kode_alt]["mata_kuliah"]
            }
            if kode_alt else None
        ),
        "fakta_terdeteksi": [
            {"kode": f, "keterangan": DAFTAR_FAKTA[f]}
            for f in sorted(working_memory["fakta"])
            if f in DAFTAR_FAKTA
        ],
        "rule_trace": rule_trace
    }


# uji coba
if __name__ == "__main__":
    contoh_input_form = {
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

    hasil = jalankan_forward_chaining(contoh_input_form)
    print(json.dumps(hasil, indent=2, ensure_ascii=False))