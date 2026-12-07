export const dummyResult = {
  status: "success",
  rata_rata_kompetensi: {
    data_ai: 4.2,
    rpl: 3.33,
    infrastruktur: 2.5
  },
  rekomendasi_utama: {
    kode: "data_ai",
    peminatan: "Data & AI",
    mata_kuliah: [
      "Analisis Jaringan Sosial (AJS)"
    ],
    alasan: "Sangat selaras antara kompetensi teknis, minat, dan rencana karir di bidang Data & AI."
  },
  rekomendasi_alternatif: {
    kode: "rpl",
    peminatan: "Rekayasa Perangkat Lunak (RPL)",
    mata_kuliah: [
      "Pengujian & Kualitas Perangkat Lunak (PKPL)"
    ]
  },
  fakta_terdeteksi: [
    {
      kode: "F01",
      keterangan: "Rata-rata skor kompetensi teknis Data & AI >= 3.8"
    },
    {
      kode: "F04",
      keterangan: "Memiliki minat pada pengolahan data, riset dataset, dan algoritma AI"
    },
    {
      kode: "F05",
      keterangan: "Memiliki minat pada perancangan, pembangunan, dan pengujian kualitas aplikasi"
    },
    {
      kode: "F07",
      keterangan: "Memiliki rencana karir di bidang Data Scientist / AI / ML Engineer"
    },
    {
      kode: "F10",
      keterangan: "Potensi kompetensi kuat pada bidang Data & AI"
    }
  ],
  rule_trace: [
    {
      rule_id: "R01",
      deskripsi: "IF Kompetensi Data & AI tinggi (F01) THEN Potensi kuat di Data & AI (F10)"
    },
    {
      rule_id: "R04",
      deskripsi: "IF Potensi Data & AI (F10) AND Minat Data/AI (F04) AND Karir Data/AI (F07) THEN Rekomendasi Utama: Data & AI"
    },
    {
      rule_id: "R11",
      deskripsi: "IF terdapat indikator RPL (F11/F05/F08) AND Utama != RPL THEN Alternatif: RPL"
    }
  ]
};