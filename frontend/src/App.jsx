import { useState } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import CompetencyForm from "./components/CompetencyForm";
import InterestCareerForm from "./components/InterestCareerForm";
import RecommendationResult from "./components/RecommendationResult";
import ScoreBreakdown from "./components/ScoreBreakdown";
import RuleTracePanel from "./components/RuleTracePanel";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const PEMETAAN_KOMPETENSI = {
  data_ai: [
    "algoritma_struktur_data",
    "basis_data",
    "kecerdasan_buatan",
    "machine_learning",
    "computer_vision",
  ],
  rpl: [
    "pemrograman",
    "pengembangan_web",
    "pengembangan_mobile",
    "ui_ux",
    "software_engineering",
    "game_development",
  ],
  infrastruktur: [
    "cyber_security",
    "jaringan_komputer",
    "iot",
    "cloud_computing",
  ],
};

const PEMETAAN_MINAT = {
  olah_data_ai: "F04",
  penelitian_dataset: "F04",
  bangun_uji_aplikasi: "F05",
  keamanan_kriptografi: "F06",
  kelola_server_arsitektur: "F06",
};

const PEMETAAN_KARIR = {
  data_scientist_ai: "F07",
  software_engineer_dev: "F08",
  cyber_security_network: "F09",
  belum_menentukan: null,
};

const DAFTAR_FAKTA = {
  F01: "Rata-rata skor kompetensi teknis Data & AI >= 3.8",
  F02: "Rata-rata skor kompetensi teknis RPL >= 3.8",
  F03: "Rata-rata skor kompetensi teknis Infrastruktur & Keamanan >= 3.8",
  F04: "Memiliki minat pada pengolahan data, riset dataset, dan algoritma AI",
  F05: "Memiliki minat pada perancangan, pembangunan, dan pengujian kualitas aplikasi",
  F06: "Memiliki minat pada kriptografi, keamanan sistem, jaringan, dan pengelolaan server",
  F07: "Memiliki rencana karir di bidang Data Scientist / AI / ML Engineer",
  F08: "Memiliki rencana karir di bidang Software Engineer / Developer / UI/UX",
  F09: "Memiliki rencana karir di bidang Cyber Security / Penetration Tester / Network Security",
  F10: "Potensi kompetensi kuat pada bidang Data & AI",
  F11: "Potensi kompetensi kuat pada bidang Rekayasa Perangkat Lunak (RPL)",
  F12: "Potensi kompetensi kuat pada bidang Infrastruktur & Keamanan",
};

const KATALOG_PEMINATAN = {
  data_ai: {
    nama: "Data & AI",
    mata_kuliah: ["Analisis Jaringan Sosial (AJS)"],
  },
  rpl: {
    nama: "Rekayasa Perangkat Lunak (RPL)",
    mata_kuliah: ["Pengujian & Kualitas Perangkat Lunak (PKPL)"],
  },
  infrastruktur: {
    nama: "Infrastruktur & Keamanan",
    mata_kuliah: ["Kriptografi"],
  },
};

function runLocalForwardChaining(payload) {
  const rataSkor = {};
  for (const [bidang, subList] of Object.entries(PEMETAAN_KOMPETENSI)) {
    const total = subList.reduce(
      (acc, key) => acc + (payload.kompetensi[key] || 0),
      0
    );
    rataSkor[bidang] = Math.round((total / subList.length) * 100) / 100;
  }

  const faktaAwal = new Set();
  if (rataSkor.data_ai >= 3.8) faktaAwal.add("F01");
  if (rataSkor.rpl >= 3.8) faktaAwal.add("F02");
  if (rataSkor.infrastruktur >= 3.8) faktaAwal.add("F03");

  for (const itemMinat of (payload.minat || []).slice(0, 2)) {
    const kode = PEMETAAN_MINAT[itemMinat];
    if (kode) faktaAwal.add(kode);
  }

  const kodeKarir = PEMETAAN_KARIR[payload.karir];
  if (kodeKarir) faktaAwal.add(kodeKarir);

  const wm = {
    fakta: new Set(faktaAwal),
    utama: null,
    alasan_utama: "",
    alternatif: null,
  };

  const rules = [
    {
      id: "R01",
      deskripsi: "IF Kompetensi Data & AI tinggi (F01) THEN Potensi kuat di Data & AI (F10)",
      kondisi: (state) => state.fakta.has("F01"),
      aksi: (state) => state.fakta.add("F10"),
    },
    {
      id: "R02",
      deskripsi: "IF Kompetensi RPL tinggi (F02) THEN Potensi kuat di RPL (F11)",
      kondisi: (state) => state.fakta.has("F02"),
      aksi: (state) => state.fakta.add("F11"),
    },
    {
      id: "R03",
      deskripsi: "IF Kompetensi Infrastruktur tinggi (F03) THEN Potensi kuat di Infrastruktur & Keamanan (F12)",
      kondisi: (state) => state.fakta.has("F03"),
      aksi: (state) => state.fakta.add("F12"),
    },
    {
      id: "R04",
      deskripsi: "IF Potensi Data & AI (F10) AND Minat Data/AI (F04) AND Karir Data/AI (F07) THEN Rekomendasi Utama: Data & AI",
      kondisi: (state) =>
        state.utama === null &&
        ["F10", "F04", "F07"].every((f) => state.fakta.has(f)),
      aksi: (state) => {
        state.utama = "data_ai";
        state.alasan_utama =
          "Sangat selaras antara kompetensi teknis, minat, dan rencana karir di bidang Data & AI.";
      },
    },
    {
      id: "R05",
      deskripsi: "IF Potensi RPL (F11) AND Minat RPL/QA (F05) AND Karir Software/Dev (F08) THEN Rekomendasi Utama: RPL",
      kondisi: (state) =>
        state.utama === null &&
        ["F11", "F05", "F08"].every((f) => state.fakta.has(f)),
      aksi: (state) => {
        state.utama = "rpl";
        state.alasan_utama =
          "Sangat selaras antara kompetensi teknis, minat, dan rencana karir di bidang Rekayasa Perangkat Lunak.";
      },
    },
    {
      id: "R06",
      deskripsi: "IF Potensi Infrastruktur (F12) AND Minat Keamanan/Kriptografi (F06) AND Karir Security/Network (F09) THEN Rekomendasi Utama: Infrastruktur & Keamanan",
      kondisi: (state) =>
        state.utama === null &&
        ["F12", "F06", "F09"].every((f) => state.fakta.has(f)),
      aksi: (state) => {
        state.utama = "infrastruktur";
        state.alasan_utama =
          "Sangat selaras antara kompetensi teknis, minat, dan rencana karir di bidang Infrastruktur & Keamanan.";
      },
    },
    {
      id: "R07",
      deskripsi: "IF (Minat F04 AND Karir F07) OR (Potensi F10 AND [Minat F04 OR Karir F07]) THEN Rekomendasi Utama: Data & AI",
      kondisi: (state) =>
        state.utama === null &&
        ((state.fakta.has("F04") && state.fakta.has("F07")) ||
          (state.fakta.has("F10") &&
            (state.fakta.has("F04") || state.fakta.has("F07")))),
      aksi: (state) => {
        state.utama = "data_ai";
        state.alasan_utama =
          "Memiliki kecenderungan kuat pada minat dan arah tujuan di bidang Data & AI.";
      },
    },
    {
      id: "R08",
      deskripsi: "IF (Minat F05 AND Karir F08) OR (Potensi F11 AND [Minat F05 OR Karir F08]) THEN Rekomendasi Utama: RPL",
      kondisi: (state) =>
        state.utama === null &&
        ((state.fakta.has("F05") && state.fakta.has("F08")) ||
          (state.fakta.has("F11") &&
            (state.fakta.has("F05") || state.fakta.has("F08")))),
      aksi: (state) => {
        state.utama = "rpl";
        state.alasan_utama =
          "Memiliki kecenderungan kuat pada minat dan arah tujuan di bidang Rekayasa Perangkat Lunak.";
      },
    },
    {
      id: "R09",
      deskripsi: "IF (Minat F06 AND Karir F09) OR (Potensi F12 AND [Minat F06 OR Karir F09]) THEN Rekomendasi Utama: Infrastruktur & Keamanan",
      kondisi: (state) =>
        state.utama === null &&
        ((state.fakta.has("F06") && state.fakta.has("F09")) ||
          (state.fakta.has("F12") &&
            (state.fakta.has("F06") || state.fakta.has("F09")))),
      aksi: (state) => {
        state.utama = "infrastruktur";
        state.alasan_utama =
          "Memiliki kecenderungan kuat pada minat dan arah tujuan di bidang Infrastruktur & Keamanan.";
      },
    },
    {
      id: "R10",
      deskripsi: "IF terdapat indikator Data & AI (F10/F04/F07) AND Utama != Data & AI THEN Alternatif: Data & AI",
      kondisi: (state) =>
        state.utama !== null &&
        state.utama !== "data_ai" &&
        state.alternatif === null &&
        ["F10", "F04", "F07"].some((f) => state.fakta.has(f)),
      aksi: (state) => {
        state.alternatif = "data_ai";
      },
    },
    {
      id: "R11",
      deskripsi: "IF terdapat indikator RPL (F11/F05/F08) AND Utama != RPL THEN Alternatif: RPL",
      kondisi: (state) =>
        state.utama !== null &&
        state.utama !== "rpl" &&
        state.alternatif === null &&
        ["F11", "F05", "F08"].some((f) => state.fakta.has(f)),
      aksi: (state) => {
        state.alternatif = "rpl";
      },
    },
    {
      id: "R12",
      deskripsi: "IF terdapat indikator Infrastruktur (F12/F06/F09) AND Utama != Infrastruktur THEN Alternatif: Infrastruktur & Keamanan",
      kondisi: (state) =>
        state.utama !== null &&
        state.utama !== "infrastruktur" &&
        state.alternatif === null &&
        ["F12", "F06", "F09"].some((f) => state.fakta.has(f)),
      aksi: (state) => {
        state.alternatif = "infrastruktur";
      },
    },
  ];

  const ruleTrace = [];
  const aturanTerpakai = new Set();
  let adaPerubahan = true;

  while (adaPerubahan) {
    adaPerubahan = false;
    for (const rule of rules) {
      if (!aturanTerpakai.has(rule.id) && rule.kondisi(wm)) {
        rule.aksi(wm);
        aturanTerpakai.add(rule.id);
        ruleTrace.push({
          rule_id: rule.id,
          deskripsi: rule.deskripsi,
        });
        adaPerubahan = true;
      }
    }
  }

  if (wm.utama === null) {
    const bidangTertinggi = Object.keys(rataSkor).reduce((best, curr) =>
      rataSkor[curr] > rataSkor[best] ? curr : best
    );
    wm.utama = bidangTertinggi;
    wm.alasan_utama =
      "Belum ditemukan kombinasi minat dan rencana karir yang spesifik; rekomendasi didasarkan pada rata-rata kompetensi teknis tertinggi Anda saat ini.";
    ruleTrace.push({
      rule_id: "FALLBACK",
      deskripsi: `Tidak ada aturan R04-R09 yang terpenuhi penuh -> Memilih rata-rata kompetensi tertinggi (${bidangTertinggi}: ${rataSkor[bidangTertinggi]})`,
    });
  }

  return {
    status: "success",
    rata_rata_kompetensi: rataSkor,
    rekomendasi_utama: {
      kode: wm.utama,
      peminatan: KATALOG_PEMINATAN[wm.utama].nama,
      mata_kuliah: KATALOG_PEMINATAN[wm.utama].mata_kuliah,
      alasan: wm.alasan_utama,
    },
    rekomendasi_alternatif: wm.alternatif
      ? {
          kode: wm.alternatif,
          peminatan: KATALOG_PEMINATAN[wm.alternatif].nama,
          mata_kuliah: KATALOG_PEMINATAN[wm.alternatif].mata_kuliah,
        }
      : null,
    fakta_terdeteksi: Array.from(wm.fakta)
      .sort()
      .filter((f) => f in DAFTAR_FAKTA)
      .map((f) => ({
        kode: f,
        keterangan: DAFTAR_FAKTA[f],
      })),
    rule_trace: ruleTrace,
  };
}

function App() {
  const [showForm, setShowForm] = useState(false);
  const [competencyScores, setCompetencyScores] = useState(null);
  const [resultData, setResultData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function scrollToSection(id) {
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
      });
    }, 60);
  }

  function startConsultation() {
    setShowForm(true);
    scrollToSection("kuesioner");
  }

  function saveCompetencies(scores) {
    setCompetencyScores(scores);
    scrollToSection("minat-karir");
  }

  async function handleProcessRecommendation(interestCareerPayload) {
    if (!competencyScores) return;

    setIsSubmitting(true);
    const requestBody = {
      nama_mahasiswa: interestCareerPayload.nama_mahasiswa,
      nim: interestCareerPayload.nim,
      kompetensi: competencyScores,
      minat: interestCareerPayload.minat,
      karir: interestCareerPayload.karir,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/konsultasi`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      setResultData(data);
    } catch {
      const localResult = runLocalForwardChaining(requestBody);
      setResultData(localResult);
    } finally {
      setIsSubmitting(false);
      scrollToSection("hasil-rekomendasi");
    }
  }

  function handleResetConsultation() {
    setResultData(null);
    setCompetencyScores(null);
    scrollToSection("kuesioner");
  }

  return (
    <>
      <Navbar />
      <HeroSection onStart={startConsultation} />

      {showForm && (
        <CompetencyForm onSubmit={saveCompetencies} />
      )}

      {competencyScores && (
        <InterestCareerForm
          onSubmit={handleProcessRecommendation}
          onBack={() => scrollToSection("kuesioner")}
          isSubmitting={isSubmitting}
        />
      )}

      {resultData && (
        <section className="result-section" id="hasil-rekomendasi">
          <div className="container result-container">
            <div className="section-heading result-heading">
              <span className="eyebrow">LANGKAH 3 DARI 3</span>
              <h2>Hasil Rekomendasi Peminatan</h2>
              <p>
                Berikut analisis kecocokan bidang peminatan berdasarkan nilai
                kompetensi teknis, minat aktivitas, dan rencana karirmu.
              </p>
            </div>

            <div className="result-grid">
              <RecommendationResult result={resultData} />
              <ScoreBreakdown scores={resultData.rata_rata_kompetensi} />
              <RuleTracePanel
                faktaTerdeteksi={resultData.fakta_terdeteksi}
                ruleTrace={resultData.rule_trace}
              />
            </div>

            <div className="result-actions">
              <button
                type="button"
                className="button button-outline"
                onClick={() => scrollToSection("minat-karir")}
              >
                ← Ubah Minat & Karir
              </button>

              <button
                type="button"
                className="button button-primary button-large"
                onClick={handleResetConsultation}
              >
                Konsultasi Ulang
              </button>
            </div>
          </div>
        </section>
      )}

      <footer className="site-footer">
        <div className="container footer-inner">
          <a className="brand footer-brand" href="#beranda">
            <span className="brand-mark">P</span>
            <span>
              Peminatan<span className="brand-accent">Ku</span>
            </span>
          </a>
          <p>Sistem Pakar Rekomendasi Peminatan Mahasiswa</p>
        </div>
      </footer>
    </>
  );
}

export default App;