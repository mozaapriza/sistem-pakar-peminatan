PEMETAAN_KOMPETENSI = {
    "data_ai": [
        "algoritma_struktur_data",
        "basis_data",
        "kecerdasan_buatan",
        "machine_learning",
        "computer_vision"
    ],
    "rpl": [
        "pemrograman",
        "pengembangan_web",
        "pengembangan_mobile",
        "ui_ux",
        "software_engineering",
        "game_development"
    ],
    "infrastruktur": [
        "cyber_security",
        "jaringan_komputer",
        "iot",
        "cloud_computing"
    ]
}

# Pemetaan 5 pilihan checkbox Minat di Google Form ke kode Fakta (F04 - F06)
PEMETAAN_MINAT = {
    "olah_data_ai": "F04",              # Mengolah data, grafik statistik, algoritma AI
    "penelitian_dataset": "F04",        # Melakukan penelitian/eksperimen berbasis dataset
    "bangun_uji_aplikasi": "F05",       # Merancang/membangun aplikasi & mencari celah bug
    "keamanan_kriptografi": "F06",      # Memecahkan sandi/kriptografi & ethical hacking
    "kelola_server_arsitektur": "F06"   # Mengelola server dan arsitektur pengembangan aplikasi
}

# Pemetaan 4 pilihan radio button Karir di Google Form ke kode Fakta (F07 - F09)
PEMETAAN_KARIR = {
    "data_scientist_ai": "F07",         # Data Scientist / AI Engineer / ML Engineer
    "software_engineer_dev": "F08",     # Software Engineer / Web & Mobile Dev / UI/UX Designer
    "cyber_security_network": "F09",    # Cyber Security Analyst / Penetration Tester / Network Security
    "belum_menentukan": None            # Masih mengeksplorasi / Belum menentukan pilihan spesifik
}

DAFTAR_FAKTA = {
    "F01": "Rata-rata skor kompetensi teknis Data & AI >= 3.8",
    "F02": "Rata-rata skor kompetensi teknis RPL >= 3.8",
    "F03": "Rata-rata skor kompetensi teknis Infrastruktur & Keamanan >= 3.8",
    "F04": "Memiliki minat pada pengolahan data, riset dataset, dan algoritma AI",
    "F05": "Memiliki minat pada perancangan, pembangunan, dan pengujian kualitas aplikasi",
    "F06": "Memiliki minat pada kriptografi, keamanan sistem, jaringan, dan pengelolaan server",
    "F07": "Memiliki rencana karir di bidang Data Scientist / AI / ML Engineer",
    "F08": "Memiliki rencana karir di bidang Software Engineer / Developer / UI/UX",
    "F09": "Memiliki rencana karir di bidang Cyber Security / Penetration Tester / Network Security",
    "F10": "Potensi kompetensi kuat pada bidang Data & AI",
    "F11": "Potensi kompetensi kuat pada bidang Rekayasa Perangkat Lunak (RPL)",
    "F12": "Potensi kompetensi kuat pada bidang Infrastruktur & Keamanan"
}

KATALOG_PEMINATAN = {
    "data_ai": {
        "nama": "Data & AI",
        "mata_kuliah": [
            "Analisis Jaringan Sosial (AJS)"
        ]
    },
    "rpl": {
        "nama": "Rekayasa Perangkat Lunak (RPL)",
        "mata_kuliah": [
            "Pengujian & Kualitas Perangkat Lunak (PKPL)"
        ]
    },
    "infrastruktur": {
        "nama": "Infrastruktur & Keamanan",
        "mata_kuliah": [
            "Kriptografi"
        ]
    }
}

RULES = [
    # TINGKAT 1: PEMETAAN POTENSI KOMPETENSI
    {
        "id": "R01",
        "deskripsi": "IF Kompetensi Data & AI tinggi (F01) THEN Potensi kuat di Data & AI (F10)",
        "kondisi": lambda wm: "F01" in wm["fakta"],
        "aksi": lambda wm: wm["fakta"].add("F10")
    },
    {
        "id": "R02",
        "deskripsi": "IF Kompetensi RPL tinggi (F02) THEN Potensi kuat di RPL (F11)",
        "kondisi": lambda wm: "F02" in wm["fakta"],
        "aksi": lambda wm: wm["fakta"].add("F11")
    },
    {
        "id": "R03",
        "deskripsi": "IF Kompetensi Infrastruktur tinggi (F03) THEN Potensi kuat di Infrastruktur & Keamanan (F12)",
        "kondisi": lambda wm: "F03" in wm["fakta"],
        "aksi": lambda wm: wm["fakta"].add("F12")
    },

    # TINGKAT 2: REKOMENDASI UTAMA IDEAL (POTENSI + MINAT + KARIR SELARAS)
    {
        "id": "R04",
        "deskripsi": "IF Potensi Data & AI (F10) AND Minat Data/AI (F04) AND Karir Data/AI (F07) THEN Rekomendasi Utama: Data & AI",
        "kondisi": lambda wm: wm["utama"] is None and all(f in wm["fakta"] for f in ["F10", "F04", "F07"]),
        "aksi": lambda wm: wm.update({"utama": "data_ai", "alasan_utama": "Sangat selaras antara kompetensi teknis, minat, dan rencana karir di bidang Data & AI."})
    },
    {
        "id": "R05",
        "deskripsi": "IF Potensi RPL (F11) AND Minat RPL/QA (F05) AND Karir Software/Dev (F08) THEN Rekomendasi Utama: RPL",
        "kondisi": lambda wm: wm["utama"] is None and all(f in wm["fakta"] for f in ["F11", "F05", "F08"]),
        "aksi": lambda wm: wm.update({"utama": "rpl", "alasan_utama": "Sangat selaras antara kompetensi teknis, minat, dan rencana karir di bidang Rekayasa Perangkat Lunak."})
    },
    {
        "id": "R06",
        "deskripsi": "IF Potensi Infrastruktur (F12) AND Minat Keamanan/Kriptografi (F06) AND Karir Security/Network (F09) THEN Rekomendasi Utama: Infrastruktur & Keamanan",
        "kondisi": lambda wm: wm["utama"] is None and all(f in wm["fakta"] for f in ["F12", "F06", "F09"]),
        "aksi": lambda wm: wm.update({"utama": "infrastruktur", "alasan_utama": "Sangat selaras antara kompetensi teknis, minat, dan rencana karir di bidang Infrastruktur & Keamanan."})
    },

    # TINGKAT 3: REKOMENDASI UTAMA PARSIAL (MINAT + KARIR ATAU POTENSI DOMINAN)
    {
        "id": "R07",
        "deskripsi": "IF (Minat F04 AND Karir F07) OR (Potensi F10 AND [Minat F04 OR Karir F07]) THEN Rekomendasi Utama: Data & AI",
        "kondisi": lambda wm: wm["utama"] is None and (
            ("F04" in wm["fakta"] and "F07" in wm["fakta"]) or
            ("F10" in wm["fakta"] and ("F04" in wm["fakta"] or "F07" in wm["fakta"]))
        ),
        "aksi": lambda wm: wm.update({"utama": "data_ai", "alasan_utama": "Memiliki kecenderungan kuat pada minat dan arah tujuan di bidang Data & AI."})
    },
    {
        "id": "R08",
        "deskripsi": "IF (Minat F05 AND Karir F08) OR (Potensi F11 AND [Minat F05 OR Karir F08]) THEN Rekomendasi Utama: RPL",
        "kondisi": lambda wm: wm["utama"] is None and (
            ("F05" in wm["fakta"] and "F08" in wm["fakta"]) or
            ("F11" in wm["fakta"] and ("F05" in wm["fakta"] or "F08" in wm["fakta"]))
        ),
        "aksi": lambda wm: wm.update({"utama": "rpl", "alasan_utama": "Memiliki kecenderungan kuat pada minat dan arah tujuan di bidang Rekayasa Perangkat Lunak."})
    },
    {
        "id": "R09",
        "deskripsi": "IF (Minat F06 AND Karir F09) OR (Potensi F12 AND [Minat F06 OR Karir F09]) THEN Rekomendasi Utama: Infrastruktur & Keamanan",
        "kondisi": lambda wm: wm["utama"] is None and (
            ("F06" in wm["fakta"] and "F09" in wm["fakta"]) or
            ("F12" in wm["fakta"] and ("F06" in wm["fakta"] or "F09" in wm["fakta"]))
        ),
        "aksi": lambda wm: wm.update({"utama": "infrastruktur", "alasan_utama": "Memiliki kecenderungan kuat pada minat dan arah tujuan di bidang Infrastruktur & Keamanan."})
    },

    # TINGKAT 4: PENENTUAN REKOMENDASI ALTERNATIF
    {
        "id": "R10",
        "deskripsi": "IF terdapat indikator Data & AI (F10/F04/F07) AND Utama != Data & AI THEN Alternatif: Data & AI",
        "kondisi": lambda wm: wm["utama"] is not None and wm["utama"] != "data_ai" and wm["alternatif"] is None and any(f in wm["fakta"] for f in ["F10", "F04", "F07"]),
        "aksi": lambda wm: wm.update({"alternatif": "data_ai"})
    },
    {
        "id": "R11",
        "deskripsi": "IF terdapat indikator RPL (F11/F05/F08) AND Utama != RPL THEN Alternatif: RPL",
        "kondisi": lambda wm: wm["utama"] is not None and wm["utama"] != "rpl" and wm["alternatif"] is None and any(f in wm["fakta"] for f in ["F11", "F05", "F08"]),
        "aksi": lambda wm: wm.update({"alternatif": "rpl"})
    },
    {
        "id": "R12",
        "deskripsi": "IF terdapat indikator Infrastruktur (F12/F06/F09) AND Utama != Infrastruktur THEN Alternatif: Infrastruktur & Keamanan",
        "kondisi": lambda wm: wm["utama"] is not None and wm["utama"] != "infrastruktur" and wm["alternatif"] is None and any(f in wm["fakta"] for f in ["F12", "F06", "F09"]),
        "aksi": lambda wm: wm.update({"alternatif": "infrastruktur"})
    }
]