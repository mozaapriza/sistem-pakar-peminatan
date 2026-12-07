export default function HeroSection({ onStart }) {
  const bidang = [
    {
      number: "01",
      title: "Data & AI",
      detail:
        "Mengolah data dan mengembangkan solusi berbasis kecerdasan buatan.",
      icon: "⌘",
    },
    {
      number: "02",
      title: "Rekayasa Perangkat Lunak",
      detail:
        "Merancang, membangun, dan menguji aplikasi.",
      icon: "〈〉",
    },
    {
      number: "03",
      title: "Infrastruktur & Keamanan",
      detail:
        "Membangun jaringan serta menjaga keamanan sistem.",
      icon: "◇",
    },
  ];

  return (
    <main>
      <section className="hero-section" id="beranda">
        <div className="container hero-content">

          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              SISTEM PAKAR PEMINATAN
            </span>

            <h1>
              Temukan bidang teknologi yang{" "}
              <span className="text-gradient">
                paling sesuai
              </span>{" "}
              dengan dirimu.
            </h1>

            <p className="hero-description">
              Kenali potensi kompetensi dan temukan rekomendasi
              peminatan berdasarkan kemampuan, minat, serta
              rencana karirmu.
            </p>

            <button
              className="button button-primary button-large"
              onClick={onStart}
            >
              Mulai Konsultasi <span>→</span>
            </button>

            <div className="hero-note">
              <span>✓</span> Penilaian kompetensi dengan skala 1–5
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="visual-center">
              <span className="visual-symbol">✳</span>
              <strong>
                Kenali
                <br />
                Potensimu
              </strong>
              <small>Mulai dari dirimu</small>
            </div>

            <div className="floating-card card-data">
              <span>⌘</span>
              <b>Data & AI</b>
            </div>

            <div className="floating-card card-rpl">
              <span>〈〉</span>
              <b>RPL</b>
            </div>

            <div className="floating-card card-security">
              <span>◇</span>
              <b>Keamanan</b>
            </div>
          </div>

        </div>
      </section>

      <section className="fields-section">
        <div className="container">

          <div className="section-heading">
            <span className="eyebrow">
              PILIHAN PEMINATAN
            </span>

            <h2>Jelajahi tiga bidang utama</h2>

            <p>
              Setiap bidang memiliki fokus kompetensi dan
              peluang karir yang berbeda.
            </p>
          </div>

          <div className="field-grid">
            {bidang.map((item) => (
              <article
                className="field-card"
                key={item.number}
              >
                <div className="field-card-top">
                  <span className="field-icon">
                    {item.icon}
                  </span>

                  <span className="field-number">
                    {item.number}
                  </span>
                </div>

                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>

        </div>
      </section>
    </main>
  );
}