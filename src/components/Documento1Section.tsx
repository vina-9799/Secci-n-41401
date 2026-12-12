import { useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PageNavFooter } from './PageNavFooter';
import {
  PdfDocumentViewer,
  type PdfDocumentViewerHandle,
} from './PdfDocumentViewer';

const PDF_URL = '/assets/tiama-final-documento1.pdf';

interface Documento1SectionProps {
  onBack: () => void;
  onContinue: () => void;
}

const CHAPTER_SHORTCUTS: { label: string; page: number }[] = [
  { label: 'Portada', page: 1 },
  { label: 'I. Diagnóstico', page: 2 },
  { label: 'Historia de vida', page: 8 },
  { label: '1.2 Necesidades', page: 11 },
  { label: 'Cuadro N° 1', page: 14 },
  { label: '2. Propósitos', page: 17 },
  { label: 'Cuadro N° 2 · Plan', page: 20 },
  { label: 'Sustento Referencial', page: 22 },
  { label: 'Sustento Legal', page: 26 },
  { label: 'Recomendaciones', page: 30 },
  { label: 'Correcciones', page: 32 },
];

export function Documento1Section({ onBack, onContinue }: Documento1SectionProps) {
  const viewerRef = useRef<PdfDocumentViewerHandle | null>(null);
  const [activePage, setActivePage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(33);

  return (
    <section
      id="documento1"
      className="pagina-animada pt-24 pb-16 px-4 md:px-8 relative z-10"
      aria-labelledby="documento1-heading"
    >
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-breonneBlue hover:text-spaceAngel transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Información</span>
          </button>
          <span className="text-xs font-semibold text-breonneBlue tabular-nums">
            Página 4 de 7
          </span>
        </div>

        <header className="text-center max-w-3xl mx-auto mb-7">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-breonneBlue uppercase mb-1.5">
            UNELMLK · PNF Psicología Social · Trayecto IV · Sección 41401
          </p>
          <h2
            id="documento1-heading"
            className="text-3xl sm:text-4xl text-spaceAngel mb-2"
            style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
          >
            Documento 1
          </h2>
          <p className="text-sm sm:text-base text-breonneBlue leading-relaxed">
            Documento íntegro en su formato original ({totalPages} páginas), tal como fue
            entregado para su revisión académica.
          </p>
        </header>

        {/* Accesos rápidos a capítulos del documento */}
        <div className="mb-5 flex flex-wrap justify-center gap-1.5">
          {CHAPTER_SHORTCUTS.filter((c) => c.page <= totalPages).map((chapter) => {
            const active = activePage === chapter.page;
            return (
              <button
                key={chapter.label}
                type="button"
                onClick={() => viewerRef.current?.scrollToPage(chapter.page)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-spaceAngel text-white'
                    : 'bg-white border border-tiffanyStone/70 text-spaceAngel hover:bg-[#DCEAF7]'
                }`}
              >
                {chapter.label}{' '}
                <span className={active ? 'text-white/80' : 'text-breonneBlue'}>
                  (p. {chapter.page})
                </span>
              </button>
            );
          })}
        </div>

        {/* Visor de Documentos / PDF embebido */}
        <div className="mb-8">
          <PdfDocumentViewer
            ref={viewerRef}
            url={PDF_URL}
            title="La Tiama (Sector 1) — Documento 1"
            downloadFilename="Tiama-final-Documento-1.pdf"
            onPageChange={(page, total) => {
              setActivePage(page);
              setTotalPages(total);
            }}
          />
        </div>

        <PageNavFooter
          prevLabel="Anterior: Información"
          onPrev={onBack}
          nextLabel="Continuar: Plan de Intervención"
          onNext={onContinue}
        />
      </div>
    </section>
  );
}
