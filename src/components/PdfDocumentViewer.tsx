import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  forwardRef,
  type FormEvent,
} from 'react';
import {
  ChevronDown,
  Download,
  Eye,
  EyeOff,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  MoveHorizontal,
  Plus,
  ShieldAlert,
  X,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist/legacy/build/pdf.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';

const DOWNLOAD_ACCESS_KEY = '41401E28';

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
          // ignore non-fatal render interruptions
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
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className="relative mx-auto bg-white shadow-[0_2px_10px_rgba(15,23,42,0.08)] border border-[#E2E8F0] rounded-[4px] overflow-hidden shrink-0 select-none"
    >
      {renderedKey !== currentKey && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-white flex items-center justify-center text-xs text-slate-400 tabular-nums"
        >
          {pageNumber}
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="block select-none pointer-events-none"
        draggable={false}
      />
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

    // Password gate state for document download
    const [passwordModalOpen, setPasswordModalOpen] = useState<boolean>(false);
    const [passwordInput, setPasswordInput] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [passwordError, setPasswordError] = useState<string>('');

    // Capture / print / screenshot protection shield
    const [captureBlocked, setCaptureBlocked] = useState<boolean>(false);
    const [captureReason, setCaptureReason] = useState<string>(
      'Captura de pantalla o impresión no permitida sobre este documento.',
    );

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
        .catch(() => {
          if (!active) return;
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

    // Protección contra capturas de pantalla, copia, impresión y pérdida de foco
    useEffect(() => {
      const triggerShield = (reason: string) => {
        setCaptureReason(reason);
        setCaptureBlocked(true);
      };

      const handleKeyGuard = (e: KeyboardEvent) => {
        const key = e.key.toLowerCase();
        const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen';
        const isSaveOrPrint = (e.ctrlKey || e.metaKey) && (key === 'p' || key === 's');
        const isWinSnip = (e.metaKey || e.ctrlKey) && e.shiftKey && key === 's';
        const isMacShot =
          e.metaKey && e.shiftKey && (key === '3' || key === '4' || key === '5');

        if (isPrintScreen || isSaveOrPrint || isWinSnip || isMacShot) {
          e.preventDefault();
          e.stopPropagation();
          try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
              void navigator.clipboard.writeText('');
            }
          } catch {
            // ignore clipboard permissions
          }
          triggerShield(
            'Error: Captura de pantalla, guardado o impresión no permitida sobre el documento.',
          );
        }
      };

      const handleBeforePrint = () => {
        triggerShield('Error: La impresión del documento está bloqueada.');
      };

      const handleVisibilityChange = () => {
        if (document.visibilityState === 'hidden') {
          triggerShield(
            'Contenido oculto por seguridad al cambiar de pestaña o abrir herramientas externas.',
          );
        }
      };

      const handleWindowBlur = () => {
        triggerShield(
          'Contenido bloqueado por seguridad al perder el foco (posible captura de pantalla).',
        );
      };

      window.addEventListener('keydown', handleKeyGuard, true);
      window.addEventListener('keyup', handleKeyGuard, true);
      window.addEventListener('beforeprint', handleBeforePrint);
      window.addEventListener('blur', handleWindowBlur);
      document.addEventListener('visibilitychange', handleVisibilityChange);

      return () => {
        window.removeEventListener('keydown', handleKeyGuard, true);
        window.removeEventListener('keyup', handleKeyGuard, true);
        window.removeEventListener('beforeprint', handleBeforePrint);
        window.removeEventListener('blur', handleWindowBlur);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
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

    const openPasswordModal = () => {
      setExportMenuOpen(false);
      setPasswordInput('');
      setPasswordError('');
      setShowPassword(false);
      setPasswordModalOpen(true);
    };

    const handlePasswordSubmit = (e: FormEvent) => {
      e.preventDefault();
      if (passwordInput.trim() !== DOWNLOAD_ACCESS_KEY) {
        setPasswordError('Clave incorrecta. No es posible descargar el documento sin la clave.');
        return;
      }

      const link = document.createElement('a');
      link.href = url;
      link.download = downloadFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setPasswordModalOpen(false);
      setPasswordInput('');
      setPasswordError('');
    };

    return (
      <div
        onContextMenu={(e) => e.preventDefault()}
        onCopy={(e) => e.preventDefault()}
        onCut={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        className={
          isExpanded
            ? 'fixed inset-2 sm:inset-5 z-50 flex flex-col bg-white rounded-[16px] border border-[#E2E8F0] shadow-2xl overflow-hidden select-none'
            : 'relative flex flex-col bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_8px_28px_rgba(22,62,98,0.08)] overflow-hidden h-[1750px] sm:h-[2250px] lg:h-[2600px] select-none'
        }
      >
        {/* Escudo oscuro contra capturas de pantalla / impresión */}
        {captureBlocked && (
          <div className="absolute inset-0 z-40 bg-[#090F1A] text-white flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-sm space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 border border-red-400/40 flex items-center justify-center text-red-300">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-white">
                Error · Documento protegido
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {captureReason}
              </p>
              <button
                type="button"
                onClick={() => setCaptureBlocked(false)}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white text-[#090F1A] hover:bg-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                Volver al documento
              </button>
            </div>
          </div>
        )}

        {/* Modal de clave para descargar el documento */}
        {passwordModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-spaceAngel/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setPasswordModalOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="pdf-password-title"
              className="bg-white border border-tiffanyStone rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h4
                  id="pdf-password-title"
                  className="font-bold text-base text-spaceAngel flex items-center gap-2"
                >
                  <Lock className="w-4 h-4 text-breonneBlue" />
                  <span>Colocar clave para descargar</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  aria-label="Cerrar"
                  className="p-1 rounded-lg text-moradoOscuro hover:bg-bridalWhite cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-breonneBlue leading-relaxed">
                Ingresa la clave de autorización para descargar{' '}
                <strong className="text-spaceAngel">Trabajo</strong>.
              </p>

              <form onSubmit={handlePasswordSubmit} className="space-y-3">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError('');
                    }}
                    placeholder="Colocar clave..."
                    autoFocus
                    className="input-estilo text-sm pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar clave' : 'Ver clave'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-moradoOscuro hover:text-spaceAngel cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {passwordError && (
                  <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {passwordError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPasswordModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-tiffanyStone text-xs font-semibold text-breonneBlue hover:bg-bridalWhite cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-spaceAngel hover:bg-breonneBlue text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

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
                  <button
                    type="button"
                    onClick={openPasswordModal}
                    role="menuitem"
                    className="w-full text-left flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#416799]" />
                    <span>Descargar PDF</span>
                  </button>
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
              <button
                type="button"
                onClick={openPasswordModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#163E62] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Descargar PDF</span>
              </button>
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
            {/* Indicador de página actual / total dentro del PDF */}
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
