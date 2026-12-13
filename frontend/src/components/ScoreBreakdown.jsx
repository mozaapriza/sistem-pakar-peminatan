const bidangMeta = [
  {
    key: "data_ai",
    label: "Data & AI",
    subCount: "5 sub-bidang",
    accent: "pink",
  },
  {
    key: "rpl",
    label: "Rekayasa Perangkat Lunak (RPL)",
    subCount: "6 sub-bidang",
    accent: "blue",
  },
  {
    key: "infrastruktur",
    label: "Infrastruktur & Keamanan",
    subCount: "4 sub-bidang",
    accent: "pink",
  },
];

export default function ScoreBreakdown({ scores }) {
  if (!scores) return null;

  const entries = bidangMeta.map((item) => ({
    ...item,
    value: Number(scores[item.key] ?? 0),
  }));

  const maxScore = Math.max(...entries.map((e) => e.value));
  const topFields = entries.filter((e) => e.value === maxScore && maxScore > 0);

  return (
    <section className="result-card score-breakdown-card" aria-labelledby="score-title">
      <div className="panel-header">
        <span className="eyebrow">PERBANDINGAN SKOR KOMPETENSI</span>
        <h3 id="score-title">Rata-Rata Kompetensi per Bidang</h3>
        <p>
          Perbandingan rata-rata nilai dari 15 sub-bidang teknis (skala 1,00–5,00)
          dengan garis batas potensi kuat di angka <strong>3,80</strong>.
        </p>
      </div>

      <div className="score-bars-list">
        {entries.map((item) => {
          const percentage = Math.min(100, Math.max(0, (item.value / 5) * 100));
          const isHighest = item.value === maxScore && maxScore > 0;
          const isStrong = item.value >= 3.8;

          return (
            <div
              className={`score-bar-item ${isHighest ? "is-highest" : ""}`}
              key={item.key}
            >
              <div className="score-bar-header">
                <div className="score-bar-label">
                  <strong>{item.label}</strong>
                  <span>{item.subCount}</span>
                </div>

                <div className="score-bar-badges">
                  {isHighest && (
                    <span className="score-tag tag-highest">Tertinggi</span>
                  )}
                  {isStrong && (
                    <span className="score-tag tag-strong">Potensi Kuat</span>
                  )}
                  <span className="score-numeric">
                    {item.value.toFixed(2)} <small>/ 5.00</small>
                  </span>
                </div>
              </div>

              <div className="score-track-wrap">
                <div className="score-track">
                  <div
                    className={`score-fill accent-${item.accent}`}
                    style={{ width: `${percentage}%` }}
                  />
                  <div
                    className="score-threshold-marker"
                    style={{ left: "76%" }}
                    title="Ambang potensi kuat: 3.80"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="score-legend-row">
        <div className="threshold-legend">
          <span className="threshold-dot" />
          <span>Garis batas 3,80 = ambang deteksi potensi kuat (F01–F03)</span>
        </div>

        {topFields.length > 0 && (
          <p className="score-highlight-note">
            Bidang paling menonjol secara angka:{" "}
            <strong>{topFields.map((f) => f.label).join(" & ")}</strong> (
            {maxScore.toFixed(2)})
          </p>
        )}
      </div>
    </section>
  );
}