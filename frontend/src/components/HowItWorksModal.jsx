const rules = [
  {
    id: "R01–R03",
    condition:
      "IF rata-rata kompetensi pada suatu bidang ≥ 3,8",
    result:
      "THEN sistem mendeteksi potensi kuat pada bidang tersebut.",
  },
  {
    id: "R04–R06",
    condition:
      "IF potensi kompetensi, minat, dan pilihan karir selaras",
    result:
      "THEN bidang tersebut menjadi rekomendasi utama.",
  },
  {
    id: "R07–R09",
    condition:
      "IF minat dan karir selaras, atau potensi didukung minat/karir",
    result:
      "THEN sistem dapat menentukan rekomendasi utama secara parsial.",
  },
  {
    id: "R10–R12",
    condition:
      "IF terdapat indikator pada bidang lain selain rekomendasi utama",
    result:
      "THEN sistem menetapkan bidang tersebut sebagai rekomendasi alternatif.",
  },
];

export default function HowItWorksModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-header">
          <div>
            <span className="eyebrow">
              PENJELASAN SISTEM
            </span>

            <h2 id="modal-title">
              Bagaimana sistem bekerja?
            </h2>
          </div>

          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Tutup"
          >
            ×
          </button>
        </div>

        <p className="modal-intro">
          Sistem menggunakan metode{" "}
          <strong>Forward Chaining</strong>, yaitu proses
          penalaran yang dimulai dari fakta atau jawaban
          pengguna, lalu mencocokkannya dengan aturan
          IF–THEN untuk menghasilkan rekomendasi peminatan.
        </p>

        <div className="process-steps">
          <div className="process-step">
            <span>1</span>
            <div>
              <b>Input jawaban</b>
              <p>
                Mahasiswa mengisi penilaian kompetensi,
                minat, dan rencana karir.
              </p>
            </div>
          </div>

          <div className="process-step">
            <span>2</span>
            <div>
              <b>Ekstraksi fakta</b>
              <p>
                Sistem mengolah jawaban menjadi fakta awal
                yang akan diperiksa.
              </p>
            </div>
          </div>

          <div className="process-step">
            <span>3</span>
            <div>
              <b>Pencocokan aturan</b>
              <p>
                Mesin inferensi memeriksa aturan IF–THEN
                secara bertahap.
              </p>
            </div>
          </div>

          <div className="process-step">
            <span>4</span>
            <div>
              <b>Hasil rekomendasi</b>
              <p>
                Sistem menampilkan peminatan utama dan
                alternatif beserta alasan.
              </p>
            </div>
          </div>
        </div>

        <h3 className="rules-title">
          Contoh aturan IF–THEN
        </h3>

        <div className="rule-list">
          {rules.map((rule) => (
            <article className="rule-item" key={rule.id}>
              <span className="rule-id">{rule.id}</span>

              <div>
                <p>
                  <strong>{rule.condition}</strong>
                </p>

                <p className="rule-result">
                  {rule.result}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="modal-footnote">
          Ambang kompetensi tinggi pada sistem ini adalah
          rata-rata skor ≥ 3,8.
        </p>

        <button
          className="button button-primary modal-done"
          onClick={onClose}
        >
          Mengerti
        </button>
      </section>
    </div>
  );
}