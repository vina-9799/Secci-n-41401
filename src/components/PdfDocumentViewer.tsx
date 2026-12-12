import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  forwardRef,
} from 'react';
import {
  ChevronDown,
  Download,
  Maximize2,
  Minimize2,
  Minus,
  MoveHorizontal,
  Plus,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist/legacy/build/pdf.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';

export interface PdfDocumentViewerHandle {
  scrollToPage: (pageNumber: number) => void;
}

interface PdfDocumentViewerProps {
  url: string;
  title: string;
  downloadFilename?: string;
  onPageChange?: (page: number, total: number) => void;
}

interface PdfPageCanvasProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  baseWidth: number;
  aspectRatio: number;
  zoom: number;
  scrollRoot: HTMLDivElement | null;
}

function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  baseWidth,
  aspectRatio,
  zoom,
  scrollRoot,
}: PdfPageCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const [isNearViewport, setIsNearViewport] = useState(pageNumber <= 5);
  const [renderedKey, setRenderedKey] = useState<string>('');

  const targetWidth = Math.max(240, Math.round(baseWidth * zoom));
  const targetHeight = Math.max(300, Math.round(targetWidth * aspectRatio));
  const currentKey = `${pageNumber}:${targetWidth}`;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !scrollRoot) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsNearViewport(true);
          }
        }
      },
      {
        root: scrollRoot,
        rootMargin: '1500px 0px',
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [scrollRoot]);

  useEffect(() => {
    if (!isNearViewport || !canvasRef.current) return;

    let cancelled = false;

    const renderPage = async () => {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore cancellation
        }
        renderTaskRef.current = null;
      }

      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseVp = page.getViewport({ scale: 1 });
        const cssScale = targetWidth / baseVp.width;
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: cssScale });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const transform =
          outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;

        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
          transform,
        });
        renderTaskRef.current = task;
        await task.promise;
        if (!cancelled) {
          setRenderedKey(currentKey);
        }
      } catch (err: unknown) {
        const name =
          typeof err === 'object' && err !== null && 'name' in err
            ? String((err as { name?: unknown }).name)
            : '';
        if (name !== 'RenderingCancelledException') {
          console.error('Error rendering PDF page:', err);
        }
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [pdfDoc, pageNumber, targetWidth, isNearViewport, currentKey]);

  return (
    <div
      ref={containerRef}
      data-page-number={pageNumber}
      style={{ width: `${targetWidth}px`, minHeight: `${targetHeight}px` }}
      className="relative mx-auto bg-white shadow-[0_2px_10px_rgba(15,23,42,0.08)] border border-[#E2E8F0] rounded-[4px] overflow-hidden shrink-0"
    >
      {renderedKey !== currentKey && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-white flex items-center justify-center text-xs text-slate-400 tabular-nums"
        >
          Página {pageNumber}
        </div>
      )}
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}

export const PdfDocumentViewer = forwardRef<PdfDocumentViewerHandle, PdfDocumentViewerProps>(
  function PdfDocumentViewer(
    { url, title, downloadFilename = 'documento.pdf', onPageChange },
    ref,
  ) {
    const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [zoom, setZoom] = useState<number>(1);
    const [aspectRatio, setAspectRatio] = useState<number>(11 / 8.5);
    const [containerWidth, setContainerWidth] = useState<number>(740);
    const [loading, setLoading] = useState<boolean>(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [exportMenuOpen, setExportMenuOpen] = useState<boolean>(false);
    const [isExpanded, setIsExpanded] = useState<boolean>(false);
    const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);

    const exportMenuRef = useRef<HTMLDivElement | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);

    const handleScrollContainerRef = useCallback((node: HTMLDivElement | null) => {
      scrollContainerRef.current = node;
      setScrollRoot(node);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        scrollToPage: (pageNumber: number) => {
          const container = scrollContainerRef.current;
          if (!container) return;
          const clamped = Math.max(1, Math.min(totalPages || pageNumber, pageNumber));
          const target = container.querySelector<HTMLElement>(
            `[data-page-number="${clamped}"]`,
          );
          if (target) {
            container.scrollTo({
              top: Math.max(0, target.offsetTop - 20),
              behavior: 'smooth',
            });
            setCurrentPage(clamped);
            onPageChange?.(clamped, totalPages);
          }
        },
      }),
      [totalPages, onPageChange],
    );

    // Cargar PDF completo con pdfjs-dist legacy
    useEffect(() => {
      let active = true;
      setLoading(true);
      setErrorMsg(null);

      const loadingTask = pdfjsLib.getDocument({
        url,
        standardFontDataUrl: '/pdfjs/standard_fonts/',
        cMapUrl: '/pdfjs/cmaps/',
        cMapPacked: true,
        verbosity: pdfjsLib.VerbosityLevel.ERRORS,
      });

      loadingTask.promise
        .then(async (doc) => {
          if (!active) {
            void doc.cleanup();
            return;
          }
          try {
            const firstPage = await doc.getPage(1);
            const vp = firstPage.getViewport({ scale: 1 });
            if (active && vp.width > 0) {
              setAspectRatio(vp.height / vp.width);
            }
          } catch {
            // fallback Carta 11/8.5
          }
          if (!active) return;
          setPdfDoc(doc);
          setTotalPages(doc.numPages);
          setCurrentPage(1);
          setLoading(false);
          onPageChange?.(1, doc.numPages);
        })
        .catch((err) => {
          if (!active) return;
          console.error('Error loading PDF:', err);
          setErrorMsg('No se pudo cargar el documento PDF en este momento.');
          setLoading(false);
        });

      return () => {
        active = false;
        void loadingTask.destroy();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [url]);

    // Medir ancho del área de lectura para ajustar al ancho
    useEffect(() => {
      const el = scrollContainerRef.current;
      if (!el) return;

      const updateSize = () => {
        const horizontalPadding = window.innerWidth < 640 ? 28 : 64;
        const available = Math.max(260, el.clientWidth - horizontalPadding);
        setContainerWidth(Math.min(available, 840));
      };

      updateSize();
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }, [isExpanded]);

    // Cerrar menú Exportar al hacer clic fuera
    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
          setExportMenuOpen(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Permitir salir de pantalla completa con Escape y bloquear scroll del fondo en modo expandido
    useEffect(() => {
      if (!isExpanded) return;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsExpanded(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, [isExpanded]);

    // Detectar qué página está visible al hacer scroll interno
    const handleScroll = () => {
      const container = scrollContainerRef.current;
      if (!container || !totalPages) return;

      const viewportMid = container.scrollTop + container.clientHeight * 0.35;
      const pageNodes = container.querySelectorAll<HTMLElement>('[data-page-number]');
      let detected = currentPage;

      for (const node of pageNodes) {
        const top = node.offsetTop;
        const bottom = top + node.offsetHeight;
        const num = Number(node.dataset.pageNumber);
        if (viewportMid >= top && viewportMid <= bottom + 24) {
          detected = num;
          break;
        }
        if (top <= viewportMid) {
          detected = num;
        }
      }

      if (detected !== currentPage) {
        setCurrentPage(detected);
        onPageChange?.(detected, totalPages);
      }
    };

    const handleZoomOut = () => {
      setZoom((prev) => Math.max(0.5, Number((prev - 0.1).toFixed(2))));
    };

    const handleZoomIn = () => {
      setZoom((prev) => Math.min(2, Number((prev + 0.1).toFixed(2))));
    };

    const handleFitWidth = () => {
      setZoom(1);
    };

    return (
      <div
        className={
          isExpanded
            ? 'fixed inset-2 sm:inset-5 z-50 flex flex-col bg-white rounded-[16px] border border-[#E2E8F0] shadow-2xl overflow-hidden'
            : 'relative flex flex-col bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_8px_28px_rgba(22,62,98,0.08)] overflow-hidden h-[1750px] sm:h-[2250px] lg:h-[2600px]'
        }
      >
        {/* Barra superior en fondo blanco */}
        <div className="bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <h3 className="text-sm sm:text-base font-bold text-[#0F172A] truncate">{title}</h3>

          <div className="flex items-center gap-2 shrink-0">
            {/* Botón desplegable Exportar */}
            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setExportMenuOpen((prev) => !prev)}
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Exportar</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {exportMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-48 bg-white border border-[#E2E8F0] rounded-xl shadow-lg py-1.5 z-30"
                >
                  <a
                    href={url}
                    download={downloadFilename}
                    onClick={() => setExportMenuOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#416799]" />
                    <span>Descargar PDF</span>
                  </a>
                </div>
              )}
            </div>

            {/* Botón Pantalla completa / Expandir */}
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-label={isExpanded ? 'Salir de pantalla completa' : 'Expandir visor'}
              title={isExpanded ? 'Volver a vista normal' : 'Pantalla completa'}
              className="p-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] transition-colors cursor-pointer"
            >
              {isExpanded ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Área de lectura con hojas blancas apiladas verticalmente */}
        <div
          ref={handleScrollContainerRef}
          onScroll={handleScroll}
          className="relative flex-1 bg-[#F8FAFC] overflow-y-auto overflow-x-auto px-3 sm:px-6 pt-6 pb-24"
        >
          {loading ? (
            <div className="h-full min-h-[400px] flex items-center justify-center text-sm font-medium text-slate-500">
              Cargando páginas del documento...
            </div>
          ) : errorMsg ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center gap-3 text-center px-4">
              <p className="text-sm font-semibold text-[#0F172A]">{errorMsg}</p>
              <a
                href={url}
                download={downloadFilename}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#163E62] text-white text-xs font-semibold"
              >
                <Download className="w-4 h-4" />
                <span>Descargar PDF</span>
              </a>
            </div>
          ) : (
            pdfDoc && (
              <div className="flex flex-col items-center gap-6 min-w-max mx-auto">
                {Array.from({ length: totalPages }, (_, idx) => (
                  <PdfPageCanvas
                    key={idx + 1}
                    pdfDoc={pdfDoc}
                    pageNumber={idx + 1}
                    baseWidth={containerWidth}
                    aspectRatio={aspectRatio}
                    zoom={zoom}
                    scrollRoot={scrollRoot}
                  />
                ))}
              </div>
            )
          )}
        </div>

        {/* Barra flotante inferior estilo píldora clara */}
        <div className="pointer-events-none absolute bottom-4 inset-x-0 flex justify-center px-3 z-20">
          <div
            className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2.5 px-3.5 py-1.5 rounded-full border border-[#E2E8F0] shadow-[0_6px_24px_rgba(15,23,42,0.12)] text-[#0F172A]"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)' }}
          >
            {/* Indicador de página actual / total */}
            <span className="text-xs sm:text-sm font-semibold tabular-nums px-1.5 whitespace-nowrap">
              {totalPages > 0 ? `${currentPage} / ${totalPages}` : '—'}
            </span>

            <span className="h-4 w-px bg-[#E2E8F0]" aria-hidden="true" />

            {/* Controles de zoom */}
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 0.5}
                aria-label="Alejar página"
                title="Alejar"
                className="p-1.5 rounded-full hover:bg-slate-100 disabled:opacity-40 text-[#0F172A] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <span className="min-w-[44px] text-center text-xs sm:text-sm font-semibold tabular-nums">
                {Math.round(zoom * 100)}%
              </span>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 2}
                aria-label="Acercar página"
                title="Acercar"
                className="p-1.5 rounded-full hover:bg-slate-100 disabled:opacity-40 text-[#0F172A] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="h-4 w-px bg-[#E2E8F0]" aria-hidden="true" />

            {/* Botón ajustar al ancho de página */}
            <button
              type="button"
              onClick={handleFitWidth}
              aria-label="Ajustar al ancho de página"
              title="Ajustar al ancho de página"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-slate-100 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <MoveHorizontal className="w-3.5 h-3.5 text-[#416799]" />
              <span className="hidden sm:inline">Ajustar al ancho</span>
            </button>
          </div>
        </div>
      </div>
    );
  },
);
