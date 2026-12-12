export default function RuleTracePanel({
  faktaTerdeteksi = [],
  ruleTrace = [],
}) {
  return (
    <section className="result-card rule-trace-card" aria-labelledby="trace-title">
      <div className="panel-header">
        <span className="eyebrow">TRANSPARANSI KEPUTUSAN</span>
        <h3 id="trace-title">Fakta Terdeteksi & Jejak Aturan</h3>
        <p>
          Rincian fakta yang diekstraksi dari jawabanmu beserta urutan aturan
          IF–THEN yang aktif selama penalaran Forward Chaining.
        </p>
      </div>

      <div className="trace-columns">
        <div className="trace-column">
          <div className="trace-column-header">
            <h4>Fakta Terdeteksi</h4>
            <span className="trace-count">{faktaTerdeteksi.length} fakta</span>
          </div>

          {faktaTerdeteksi.length === 0 ? (
            <p className="trace-empty">
              Tidak ada fakta ambang khusus yang terdeteksi dari input.
            </p>
          ) : (
            <ul className="fact-list">
              {faktaTerdeteksi.map((fact) => {
                const isDerived = ["F10", "F11", "F12"].includes(fact.kode);
                return (
                  <li className="fact-item" key={fact.kode}>
                    <span
                      className={`fact-code ${
                        isDerived ? "fact-derived" : "fact-initial"
                      }`}
                    >
                      {fact.kode}
                    </span>
                    <span className="fact-text">{fact.keterangan}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="trace-column">
          <div className="trace-column-header">
            <h4>Urutan Jejak Aturan</h4>
            <span className="trace-count">{ruleTrace.length} aturan</span>
          </div>

          {ruleTrace.length === 0 ? (
            <p className="trace-empty">Belum ada jejak aturan yang tercatat.</p>
          ) : (
            <ol className="trace-rule-list">
              {ruleTrace.map((item, index) => (
                <li className="trace-rule-item" key={`${item.rule_id}-${index}`}>
                  <div className="trace-rule-badge-wrap">
                    <span className="trace-step-num">{index + 1}</span>
                    <span className="trace-rule-id">{item.rule_id}</span>
                  </div>
                  <p className="trace-rule-desc">{item.deskripsi}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}