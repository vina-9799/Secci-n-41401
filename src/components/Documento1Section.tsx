import { useState } from 'react';
import { PageNavFooter } from './PageNavFooter';
import { PdfDocumentViewer } from './PdfDocumentViewer';

const PDF_URL = '/assets/tiama-final-documento1.pdf';

interface Documento1SectionProps {
  onBack: () => void;
  onContinue: () => void;
}

export function Documento1Section({ onBack, onContinue }: Documento1SectionProps) {
  const [totalPages, setTotalPages] = useState<number>(33);

  return (
    <section
      id="documento1"
      className="pagina-animada pt-24 pb-16 px-4 md:px-8 relative z-10"
      aria-labelledby="documento1-heading"
    >
      <div className="max-w-5xl mx-auto">
        <header className="text-center max-w-3xl mx-auto mb-7">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-breonneBlue uppercase mb-1.5">
            UNELMLK · PNF Psicología Social · Trayecto IV · Sección 41401
          </p>
          <h2
            id="documento1-heading"
            className="text-3xl sm:text-4xl text-spaceAngel mb-2"
            style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
          >
            Trabajo
          </h2>
          <p className="text-sm sm:text-base text-breonneBlue leading-relaxed">
            Documento íntegro en su formato original ({totalPages} páginas), tal como fue
            entregado para su revisión académica.
          </p>
        </header>

        {/* Visor de Documentos / PDF embebido */}
        <div className="mb-8">
          <PdfDocumentViewer
            url={PDF_URL}
            title="La Tiama (Sector 1) — Trabajo"
            downloadFilename="Tiama-final-Trabajo.pdf"
            onPageChange={(_page, total) => {
              setTotalPages(total);
            }}
          />
        </div>

        <PageNavFooter
          prevLabel="Anterior"
          onPrev={onBack}
          nextLabel="Siguiente"
          onNext={onContinue}
        />
      </div>
    </section>
  );
}
