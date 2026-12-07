import { useState } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import CompetencyForm from "./components/CompetencyForm";
import "./App.css";

function App() {
  const [showForm, setShowForm] = useState(false);
  const [competencyScores, setCompetencyScores] = useState(null);

  function startConsultation() {
    setShowForm(true);
    window.setTimeout(() => {
      document.getElementById("kuesioner")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 50);
  }

  function saveCompetencies(scores) {
    setCompetencyScores(scores);
    window.alert(
      "Penilaian kompetensi berhasil disimpan. Tahap berikutnya dapat dihubungkan dengan formulir minat dan karir."
    );
  }

  return (
    <>
      <Navbar />
      <HeroSection onStart={startConsultation} />

      {showForm && (
        <CompetencyForm onSubmit={saveCompetencies} />
      )}

      {competencyScores && (
        <div className="saved-note container" role="status">
          <strong>Penilaian kompetensi tersimpan.</strong>
          {" "}Total 15 sub-bidang telah diisi dan siap diteruskan ke tahap berikutnya.
        </div>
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