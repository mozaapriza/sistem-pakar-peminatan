import { useState } from "react";
import HowItWorksModal from "./HowItWorksModal";

export default function Navbar() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <nav className="navbar container" aria-label="Navigasi utama">

          <a className="brand" href="#beranda">
            <span className="brand-mark">P</span>
            <span>
              Peminatan<span className="brand-accent">Ku</span>
            </span>
          </a>

          <div className="nav-actions">
            <a className="nav-home" href="#beranda">
              Beranda
            </a>

            <button
              className="button button-outline nav-help"
              onClick={() => setIsModalOpen(true)}
            >
              Cara Kerja Sistem
            </button>
          </div>

        </nav>
      </header>

      <HowItWorksModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}