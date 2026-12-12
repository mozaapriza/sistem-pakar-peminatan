const courseDetails = {
  "Analisis Jaringan Sosial (AJS)": {
    kodeMk: "MK-AJS",
    sks: 3,
    fokus: "Pemodelan graf, deteksi komunitas, dan analisis data pada jaringan sosial.",
  },
  "Pengujian & Kualitas Perangkat Lunak (PKPL)": {
    kodeMk: "MK-PKPL",
    sks: 3,
    fokus: "Teknik pengujian perangkat lunak, otomatisasi tes, dan standar penjaminan mutu.",
  },
  Kriptografi: {
    kodeMk: "MK-KRIP",
    sks: 3,
    fokus: "Algoritma penyandian modern, keamanan komunikasi, dan integritas data.",
  },
};

const fieldDescriptions = {
  data_ai:
    "Berfokus pada pengolahan data, analitik statistik, pembelajaran mesin, kecerdasan buatan, dan riset berbasis dataset.",
  rpl:
    "Berfokus pada perancangan, pembangunan, pengujian, dan penjaminan kualitas perangkat lunak aplikasi.",
  infrastruktur:
    "Berfokus pada keamanan sistem, kriptografi, jaringan komputer, cloud computing, dan Internet of Things.",
};

export default function RecommendationResult({ result }) {
  if (!result || !result.rekomendasi_utama) return null;

  const {
    rekomendasi_utama: utama,
    rekomendasi_alternatif: alternatif,
    rata_rata_kompetensi: rataSkor,
  } = result;

  const skorUtama = rataSkor?.[utama.kode];
  const skorAlternatif = alternatif ? rataSkor?.[alternatif.kode] : null;

  return (
    <div className="recommendation-stack">
      <article className="result-card result-main-card">
        <div className="result-card-top">
          <span className="result-badge result-badge-primary">
            REKOMENDASI UTAMA
          </span>

          {typeof skorUtama === "number" && (
            <span className="result-score-pill">
              Rata-rata Kompetensi: <strong>{skorUtama.toFixed(2)} / 5.00</strong>
            </span>
          )}
        </div>

        <h3 className="result-field-title">{utama.peminatan}</h3>

        {fieldDescriptions[utama.kode] && (
          <p className="result-field-summary">{fieldDescriptions[utama.kode]}</p>
        )}

        <div className="result-reason-box">
          <span className="result-sub-label">Alasan Kesesuaian</span>
          <p>{utama.alasan}</p>
        </div>

        <div className="result-courses-section">
          <span className="result-sub-label">
            Mata Kuliah Pilihan yang Disarankan
          </span>

          <div className="course-list">
            {(utama.mata_kuliah || []).map((mk) => {
              const info = courseDetails[mk];
              return (
                <div className="course-item" key={mk}>
                  <div className="course-item-header">
                    <strong>{mk}</strong>
                    {info && (
                      <span className="course-meta">
                        {info.kodeMk} • {info.sks} SKS
                      </span>
                    )}
                  </div>
                  {info && <p>{info.fokus}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </article>

      {alternatif ? (
        <article className="result-card result-alt-card">
          <div className="result-card-top">
            <span className="result-badge result-badge-alt">
              REKOMENDASI ALTERNATIF
            </span>

            {typeof skorAlternatif === "number" && (
              <span className="result-score-pill alt-pill">
                Rata-rata Kompetensi: <strong>{skorAlternatif.toFixed(2)} / 5.00</strong>
              </span>
            )}
          </div>

          <h4 className="result-alt-title">{alternatif.peminatan}</h4>

          <p className="result-alt-desc">
            Bidang ini memiliki indikator pendukung pada profil kompetensi, minat,
            atau arah karirmu sebagai opsi kedua yang relevan.
          </p>

          <div className="result-courses-section">
            <span className="result-sub-label">Mata Kuliah Pilihan Terkait</span>
            <div className="course-list">
              {(alternatif.mata_kuliah || []).map((mk) => {
                const info = courseDetails[mk];
                return (
                  <div className="course-item alt-course" key={mk}>
                    <div className="course-item-header">
                      <strong>{mk}</strong>
                      {info && (
                        <span className="course-meta">
                          {info.kodeMk} • {info.sks} SKS
                        </span>
                      )}
                    </div>
                    {info && <p>{info.fokus}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      ) : (
        <article className="result-card result-alt-empty">
          <span className="result-badge result-badge-alt">
            REKOMENDASI ALTERNATIF
          </span>
          <p>
            Tidak ada bidang alternatif tambahan karena profil kompetensi, minat,
            dan karirmu terfokus pada rekomendasi utama di atas.
          </p>
        </article>
      )}
    </div>
  );
}