import { useMemo, useState } from "react";

const groups = [
  {
    key: "data_ai",
    title: "Data & AI",
    description: "Kompetensi pengolahan data dan kecerdasan buatan.",
    items: [
      ["algoritma_struktur_data", "Algoritma dan Struktur Data"],
      ["basis_data", "Basis Data"],
      ["kecerdasan_buatan", "Kecerdasan Buatan"],
      ["machine_learning", "Machine Learning"],
      ["computer_vision", "Computer Vision"],
    ],
  },
  {
    key: "rpl",
    title: "Rekayasa Perangkat Lunak (RPL)",
    description: "Kompetensi pengembangan dan kualitas perangkat lunak.",
    items: [
      ["pemrograman", "Pemrograman"],
      ["pengembangan_web", "Pengembangan Web"],
      ["pengembangan_mobile", "Pengembangan Mobile"],
      ["ui_ux", "UI/UX"],
      ["software_engineering", "Software Engineering"],
      ["game_development", "Game Development"],
    ],
  },
  {
    key: "infrastruktur",
    title: "Infrastruktur & Keamanan",
    description: "Kompetensi jaringan, infrastruktur, dan keamanan sistem.",
    items: [
      ["cyber_security", "Cyber Security"],
      ["jaringan_komputer", "Jaringan Komputer"],
      ["iot", "Internet of Things (IoT)"],
      ["cloud_computing", "Cloud Computing"],
    ],
  },
];

const initialScores = Object.fromEntries(
  groups.flatMap((group) =>
    group.items.map(([key]) => [key, 0])
  )
);

export default function CompetencyForm({ onSubmit }) {
  const [scores, setScores] = useState(initialScores);
  const [showErrors, setShowErrors] = useState(false);

  const completed = useMemo(
    () =>
      Object.values(scores).filter(
        (score) => score >= 1 && score <= 5
      ).length,
    [scores]
  );

  const progress = Math.round((completed / 15) * 100);

  function updateScore(key, value) {
    setScores((current) => ({
      ...current,
      [key]: Number(value),
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (completed !== 15) {
      setShowErrors(true);
      return;
    }

    onSubmit?.(scores);
  }

  return (
    <section className="competency-section" id="kuesioner">
      <div className="container competency-container">

        <div className="section-heading competency-heading">
          <span className="eyebrow">
            LANGKAH 1 DARI 3
          </span>

          <h2>Penilaian Kompetensi Teknis</h2>

          <p>
            Nilai kemampuanmu pada setiap sub-bidang
            berikut dengan skala 1 sampai 5.
          </p>
        </div>

        <div className="progress-wrap">
          <div className="progress-label">
            <span>Progres pengisian</span>
            <strong>{completed}/15 terisi</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-value"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {groups.map((group, groupIndex) => (
            <section
              className="competency-group"
              key={group.key}
            >
              <div className="competency-group-heading">
                <span className="group-index">
                  0{groupIndex + 1}
                </span>

                <div>
                  <h3>{group.title}</h3>
                  <p>{group.description}</p>
                </div>
              </div>

              <div className="competency-list">
                {group.items.map(([key, label]) => (
                  <div
                    className="competency-row"
                    key={key}
                  >
                    <div className="competency-name">
                      <span>{label}</span>

                      {showErrors && !scores[key] && (
                        <small>Wajib diisi</small>
                      )}
                    </div>

                    <div
                      className="rating-control"
                      role="radiogroup"
                      aria-label={`Skor ${label}`}
                    >
                      {[1, 2, 3, 4, 5].map((value) => (
                        <label
                          className={`rating-option ${
                            scores[key] === value
                              ? "selected"
                              : ""
                          }`}
                          key={value}
                        >
                          <input
                            type="radio"
                            name={key}
                            value={value}
                            checked={scores[key] === value}
                            onChange={() =>
                              updateScore(key, value)
                            }
                          />

                          <span>{value}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <div className="scale-guide">
            <b>Panduan skala:</b>
            <span>1 = Sangat Kurang</span>
            <span>2 = Kurang</span>
            <span>3 = Cukup</span>
            <span>4 = Baik</span>
            <span>5 = Sangat Baik</span>
          </div>

          {showErrors && completed !== 15 && (
            <p className="form-error">
              Masih ada {15 - completed} sub-bidang yang
              belum dinilai. Lengkapi seluruh penilaian
              terlebih dahulu.
            </p>
          )}

          <div className="form-submit-row">
            <p>
              Pastikan seluruh 15 sub-bidang sudah dinilai.
            </p>

            <button
              className="button button-primary button-large"
              type="submit"
            >
              Simpan & Lanjutkan <span>→</span>
            </button>
          </div>
        </form>

      </div>
    </section>
  );
}