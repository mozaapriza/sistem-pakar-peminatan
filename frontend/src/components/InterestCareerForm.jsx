import { useState } from "react";

const minatOptions = [
  {
    key: "olah_data_ai",
    label: "Mengolah data, grafik statistik, dan algoritma AI",
    detail: "Analisis pola data, visualisasi statistik, serta pemodelan kecerdasan buatan.",
  },
  {
    key: "penelitian_dataset",
    label: "Melakukan penelitian atau eksperimen berbasis dataset",
    detail: "Eksplorasi dataset, evaluasi model, dan pengujian hipotesis berbasis data.",
  },
  {
    key: "bangun_uji_aplikasi",
    label: "Merancang/membangun aplikasi & mencari celah bug",
    detail: "Pengembangan fitur perangkat lunak, pengujian kualitas, dan debugging sistem.",
  },
  {
    key: "keamanan_kriptografi",
    label: "Memecahkan sandi/kriptografi & ethical hacking",
    detail: "Penyandian informasi, pengujian kerentanan, dan perlindungan keamanan aplikasi.",
  },
  {
    key: "kelola_server_arsitektur",
    label: "Mengelola server dan arsitektur pengembangan aplikasi",
    detail: "Konfigurasi jaringan, cloud computing, deployment, dan infrastruktur sistem.",
  },
];

const karirOptions = [
  {
    key: "data_scientist_ai",
    label: "Data Scientist / AI Engineer / ML Engineer",
    detail: "Fokus pada pengolahan big data, analitik prediktif, dan pengembangan model AI.",
  },
  {
    key: "software_engineer_dev",
    label: "Software Engineer / Web & Mobile Dev / UI/UX Designer",
    detail: "Fokus pada rekayasa aplikasi, arsitektur perangkat lunak, dan antarmuka pengguna.",
  },
  {
    key: "cyber_security_network",
    label: "Cyber Security Analyst / Penetration Tester / Network Security",
    detail: "Fokus pada keamanan jaringan, pertahanan siber, kriptografi, dan infrastruktur.",
  },
  {
    key: "belum_menentukan",
    label: "Masih mengeksplorasi / Belum menentukan pilihan spesifik",
    detail: "Masih mempertimbangkan berbagai jalur karir sesuai potensi teknis yang dimiliki.",
  },
];

export default function InterestCareerForm({
  onSubmit,
  onBack,
  isSubmitting = false,
}) {
  const [namaMahasiswa, setNamaMahasiswa] = useState("");
  const [nim, setNim] = useState("");
  const [selectedMinat, setSelectedMinat] = useState([]);
  const [selectedKarir, setSelectedKarir] = useState("");
  const [limitWarning, setLimitWarning] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function toggleMinat(key) {
    setErrorMessage("");

    if (selectedMinat.includes(key)) {
      setSelectedMinat((current) => current.filter((item) => item !== key));
      setLimitWarning(false);
      return;
    }

    if (selectedMinat.length >= 2) {
      setLimitWarning(true);
      return;
    }

    const updated = [...selectedMinat, key];
    setSelectedMinat(updated);
    setLimitWarning(updated.length === 2);
  }

  function handleKarirChange(key) {
    setSelectedKarir(key);
    setErrorMessage("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (selectedMinat.length === 0) {
      setErrorMessage("Pilih minimal 1 dan maksimal 2 minat aktivitas teknis terlebih dahulu.");
      return;
    }

    if (selectedMinat.length > 2) {
      setErrorMessage("Pilihan minat aktivitas teknis maksimal 2 opsi.");
      return;
    }

    if (!selectedKarir) {
      setErrorMessage("Pilih salah satu rencana karir terlebih dahulu.");
      return;
    }

    setErrorMessage("");
    onSubmit?.({
      nama_mahasiswa: namaMahasiswa.trim() || null,
      nim: nim.trim() || null,
      minat: selectedMinat,
      karir: selectedKarir,
    });
  }

  const isMaxMinat = selectedMinat.length >= 2;

  return (
    <section className="interest-section" id="minat-karir">
      <div className="container competency-container">
        <div className="section-heading interest-heading">
          <span className="eyebrow">LANGKAH 2 DARI 3</span>
          <h2>Minat Aktivitas & Rencana Karir</h2>
          <p>
            Pilih maksimal 2 aktivitas teknis yang paling kamu minati dan
            tentukan rencana karirmu setelah lulus.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <section className="competency-group">
            <div className="competency-group-heading">
              <span className="group-index">ID</span>
              <div>
                <h3>Identitas Mahasiswa (Opsional)</h3>
                <p>Dapat dikosongkan atau diisi untuk pencatatan riwayat konsultasi.</p>
              </div>
            </div>

            <div className="identity-grid">
              <label className="text-field">
                <span>Nama Mahasiswa</span>
                <input
                  type="text"
                  placeholder="Contoh: Budi Santoso"
                  value={namaMahasiswa}
                  maxLength={120}
                  onChange={(e) => setNamaMahasiswa(e.target.value)}
                />
              </label>

              <label className="text-field">
                <span>NIM</span>
                <input
                  type="text"
                  placeholder="Contoh: 251401001"
                  value={nim}
                  maxLength={32}
                  onChange={(e) => setNim(e.target.value)}
                />
              </label>
            </div>
          </section>

          <section className="competency-group">
            <div className="competency-group-heading group-heading-between">
              <div className="group-heading-left">
                <span className="group-index">01</span>
                <div>
                  <h3>Minat Aktivitas Teknis</h3>
                  <p>Centang paling banyak 2 aktivitas yang paling menarik bagimu.</p>
                </div>
              </div>

              <span className={`selection-counter ${isMaxMinat ? "is-full" : ""}`}>
                {selectedMinat.length}/2 dipilih
              </span>
            </div>

            <div className="option-list">
              {minatOptions.map((option) => {
                const checked = selectedMinat.includes(option.key);
                const disabled = isMaxMinat && !checked;

                return (
                  <label
                    key={option.key}
                    className={`choice-card ${checked ? "selected" : ""} ${
                      disabled ? "disabled" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleMinat(option.key)}
                    />

                    <span className="choice-indicator checkbox-indicator" aria-hidden="true">
                      {checked ? "✓" : ""}
                    </span>

                    <div className="choice-body">
                      <strong>{option.label}</strong>
                      <p>{option.detail}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            {limitWarning && (
              <p className="limit-hint">
                Batas maksimal 2 pilihan minat tercapai. Hapus salah satu centang
                jika ingin mengganti pilihan.
              </p>
            )}
          </section>

          <section className="competency-group">
            <div className="competency-group-heading">
              <span className="group-index">02</span>
              <div>
                <h3>Rencana Karir</h3>
                <p>Pilih satu arah karir yang paling sesuai dengan tujuanmu.</p>
              </div>
            </div>

            <div className="option-list" role="radiogroup" aria-label="Rencana Karir">
              {karirOptions.map((option) => {
                const checked = selectedKarir === option.key;

                return (
                  <label
                    key={option.key}
                    className={`choice-card ${checked ? "selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="rencana_karir"
                      value={option.key}
                      checked={checked}
                      onChange={() => handleKarirChange(option.key)}
                    />

                    <span className="choice-indicator radio-indicator" aria-hidden="true">
                      {checked ? <i /> : null}
                    </span>

                    <div className="choice-body">
                      <strong>{option.label}</strong>
                      <p>{option.detail}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {errorMessage && <p className="form-error">{errorMessage}</p>}

          <div className="form-submit-row">
            {onBack ? (
              <button
                type="button"
                className="button button-outline"
                onClick={onBack}
                disabled={isSubmitting}
              >
                ← Ubah Skor Kompetensi
              </button>
            ) : (
              <p>Pastikan pilihan minat dan karir sudah sesuai.</p>
            )}

            <button
              className="button button-primary button-large"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Memproses..." : "Proses Rekomendasi"} <span>→</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}