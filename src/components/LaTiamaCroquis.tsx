import { useEffect, useState } from 'react';
import { Check, Compass, Edit3, Layers, MapPin, RotateCcw } from 'lucide-react';

type LayerId = 'all' | 'encuentro' | 'transito' | 'mejora';

interface CroquisPoint {
  id: string;
  label: string;
  shortLabel: string;
  layer: Exclude<LayerId, 'all'>;
  xPercent: number;
  yPercent: number;
  defaultNote: string;
  coordinatesLabel: string;
}

const STORAGE_KEY = 'latiama_croquis_notes_v1';

const CROQUIS_POINTS: CroquisPoint[] = [
  {
    id: 'estadio-goajiro',
    label: 'Estadio "El Goajiro"',
    shortLabel: 'Estadio El Goajiro',
    layer: 'encuentro',
    xPercent: 49,
    yPercent: 46,
    coordinatesLabel: 'Centro del sector · Entre Carrera 14 y Carrera 11',
    defaultNote:
      'Referente deportivo histórico del municipio Peña (construido hacia 1939–1940). Punto clave de encuentro intergeneracional y sentido de pertenencia.',
  },
  {
    id: 'casa-comunal',
    label: 'Casa Comunal',
    shortLabel: 'Casa Comunal',
    layer: 'encuentro',
    xPercent: 78,
    yPercent: 19,
    coordinatesLabel: 'Sector I · Zona organizativa hacia Carrera 11',
    defaultNote:
      'Espacio de referencia formal para asambleas, articulación de vocerías comunitarias, Consejo Comunal, UBCh y encuentros vecinales.',
  },
  {
    id: 'el-paseo',
    label: 'Espacio "El Paseo"',
    shortLabel: 'El Paseo',
    layer: 'encuentro',
    xPercent: 35,
    yPercent: 72,
    coordinatesLabel: 'Área recuperada por iniciativa vecinal',
    defaultNote:
      'Terreno habilitado por los propios habitantes para áreas verdes y recreación cotidiana; evidencia la capacidad de autogestión del sector.',
  },
  {
    id: 'centros-educativos',
    label: 'Centros educativos locales',
    shortLabel: 'Centros educativos',
    layer: 'encuentro',
    xPercent: 86,
    yPercent: 41,
    coordinatesLabel: 'Eje Carrera 11 / Calle 23 · Av. Perimetral Sur',
    defaultNote:
      'Incluye el preescolar local, la Escuela Básica Matilde Lucía González y el Jardín de Infancia homónimo, donde laboran docentes residentes en la comunidad.',
  },
  {
    id: 'bodega-calle14',
    label: 'Bodega esquina Calle 14',
    shortLabel: 'Bodega Calle 14',
    layer: 'transito',
    xPercent: 14,
    yPercent: 35,
    coordinatesLabel: 'Eje Carrera 14 · Cruce C. 24',
    defaultNote:
      'Punto cotidiano de abastecimiento de proximidad e intercambio diario entre vecinos a lo largo de la Carrera 14.',
  },
  {
    id: 'feria-los-gochos',
    label: 'Feria "Los Gochos"',
    shortLabel: 'Feria Los Gochos',
    layer: 'transito',
    xPercent: 73,
    yPercent: 62,
    coordinatesLabel: 'Eje Carrera 11 · Comercio local',
    defaultNote:
      'Verdulería y frutería comunitaria activa tres días a la semana; punto de alta circulación e intercambio económico cercano.',
  },
  {
    id: 'sector-goajiro-miranda',
    label: 'Francisco de Miranda',
    shortLabel: 'Francisco de Miranda',
    layer: 'transito',
    xPercent: 13,
    yPercent: 80,
    coordinatesLabel: 'Casitas entre segundo tramo de Carrera 14 y sector Paintball',
    defaultNote:
      'Área residencial con trazado principalmente cuadriculado donde conviven zonas consolidadas y espacios con necesidades en servicios públicos.',
  },
  {
    id: 'av-perimetral',
    label: 'Avenida Perimetral',
    shortLabel: 'Av. Perimetral',
    layer: 'mejora',
    xPercent: 42,
    yPercent: 88,
    coordinatesLabel: 'Límite sur del Sector I',
    defaultNote:
      'Tránsito intenso de vehículos de carga pesada, desgaste del pavimento, contaminación acústica y ausencia de semáforos o reductores de velocidad.',
  },
  {
    id: 'zanjon-limoncito',
    label: 'Zanjón "El Limoncito"',
    shortLabel: 'Zanjón El Limoncito',
    layer: 'mejora',
    xPercent: 91,
    yPercent: 76,
    coordinatesLabel: 'Borde natural sureste del sector',
    defaultNote:
      'Cauce natural cercano que representa riesgo de anegación durante lluvias y demanda atención ambiental preventiva y manejo adecuado de desechos.',
  },
];

const LAYER_META: Record<
  Exclude<LayerId, 'all'>,
  { label: string; badgeText: string; fill: string; ring: string }
> = {
  encuentro: {
    label: 'Encuentro comunitario',
    badgeText: 'Encuentro comunitario',
    fill: '#163A5F',
    ring: '#3478A8',
  },
  transito: {
    label: 'Tránsito o atención',
    badgeText: 'Punto de tránsito o atención',
    fill: '#3478A8',
    ring: '#72A7D6',
  },
  mejora: {
    label: 'Susceptible de mejora',
    badgeText: 'Espacio susceptible de mejora',
    fill: '#62577F',
    ring: '#A5A2DA',
  },
};

export function LaTiamaCroquis() {
  const [layerFilter, setLayerFilter] = useState<LayerId>('all');
  const [selectedId, setSelectedId] = useState<string>('estadio-goajiro');
  const [customNotes, setCustomNotes] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [isEditing, setIsEditing] = useState(false);
  const [draftNote, setDraftNote] = useState('');

  const visiblePoints =
    layerFilter === 'all'
      ? CROQUIS_POINTS
      : CROQUIS_POINTS.filter((p) => p.layer === layerFilter);

  const activePoint =
    visiblePoints.find((p) => p.id === selectedId) || visiblePoints[0] || CROQUIS_POINTS[0];

  const activeNote = customNotes[activePoint.id] ?? activePoint.defaultNote;

  useEffect(() => {
    setIsEditing(false);
    setDraftNote(customNotes[activePoint.id] ?? activePoint.defaultNote);
  }, [activePoint.id, activePoint.defaultNote, customNotes]);

  const persistNotes = (next: Record<string, string>) => {
    setCustomNotes(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleSaveNote = () => {
    const trimmed = draftNote.trim();
    if (!trimmed) return;
    persistNotes({ ...customNotes, [activePoint.id]: trimmed });
    setIsEditing(false);
  };

  const handleResetNote = () => {
    const next = { ...customNotes };
    delete next[activePoint.id];
    persistNotes(next);
    setDraftNote(activePoint.defaultNote);
    setIsEditing(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-tiffanyStone/80 shadow-md p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-yorkPlum/70">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-breonneBlue mb-1">
            Vista satelital interactiva · Yaritagua, municipio Peña, estado Yaracuy
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-spaceAngel">
            Croquis del Sector I · La Tiama
          </h3>
        </div>

        {/* Filtro por capas */}
        <div
          role="tablist"
          aria-label="Capas del croquis"
          className="flex flex-wrap items-center gap-1.5 bg-[#F5FAFF] p-1 rounded-xl border border-[#DCEEFF]"
        >
          {(
            [
              { id: 'all', label: 'Todas las capas' },
              { id: 'encuentro', label: 'Encuentro' },
              { id: 'transito', label: 'Tránsito' },
              { id: 'mejora', label: 'Mejora' },
            ] as const
          ).map((tab) => {
            const active = layerFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLayerFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#163A5F] text-white shadow-xs'
                    : 'text-[#163A5F] hover:bg-[#DCEEFF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Imagen satelital exacta sin modificar con pines interactivos superpuestos */}
        <div className="lg:col-span-6 rounded-xl border border-[#3478A8]/30 bg-[#F5FAFF] p-3">
          <div className="relative w-full max-w-md mx-auto rounded-lg overflow-hidden shadow-sm">
            <img
              src="/assets/croquis-tiama-satelital.jpg"
              alt="Mapa satelital exacto del Sector I de La Tiama en Yaritagua con Estadio El Goajiro, Carrera 14, Carrera 11 y C. 24"
              className="w-full h-auto block select-none"
            />

            {visiblePoints.map((pt) => {
              const meta = LAYER_META[pt.layer];
              const isSelected = pt.id === activePoint.id;
              const isNearLeftEdge = pt.xPercent <= 18;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setSelectedId(pt.id)}
                  onMouseEnter={() => setSelectedId(pt.id)}
                  aria-label={`Ver referencia: ${pt.label}`}
                  aria-pressed={isSelected}
                  style={{
                    left: `${pt.xPercent}%`,
                    top: `${pt.yPercent}%`,
                  }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none ${
                    isSelected ? 'z-30' : 'z-20 hover:z-30'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full border-2 border-white shadow-md flex items-center justify-center transition-transform ${
                      isSelected ? 'scale-120 ring-4 ring-white/75' : 'group-hover:scale-110'
                    }`}
                    style={{ backgroundColor: meta.fill }}
                  >
                    <MapPin className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span
                    className={`mt-1 px-1.5 py-0.5 rounded text-[10px] leading-tight whitespace-nowrap shadow-sm border transition-colors ${
                      isNearLeftEdge ? 'translate-x-7' : ''
                    } ${
                      isSelected
                        ? 'bg-[#163A5F] text-white border-white font-bold'
                        : 'bg-white/95 text-[#163A5F] border-[#163A5F]/25 font-semibold'
                    }`}
                  >
                    {pt.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Leyenda de capas */}
          <div className="mt-3 pt-2.5 border-t border-[#DCEEFF] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#163A5F]">
            <div className="flex flex-wrap items-center gap-3.5">
              {(['encuentro', 'transito', 'mejora'] as const).map((k) => (
                <span key={k} className="inline-flex items-center gap-1.5 font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: LAYER_META[k].fill }}
                    aria-hidden="true"
                  />
                  <span>{LAYER_META[k].label}</span>
                </span>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[#3478A8] font-medium">
              <Layers className="w-3.5 h-3.5" />
              <span>Toca un pin del mapa</span>
            </span>
          </div>
        </div>

        {/* Panel de detalle y nota editable del marcador seleccionado */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="rounded-xl bg-[#DCEEFF]/55 border border-[#3478A8]/30 p-5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#3478A8] mb-1.5">
              <span>{LAYER_META[activePoint.layer].badgeText}</span>
              <Compass className="w-4 h-4 text-[#163A5F] shrink-0" />
            </div>

            <h4 className="text-lg sm:text-xl font-bold text-[#163A5F] mb-1">
              {activePoint.label}
            </h4>
            <p className="text-xs text-[#3478A8] font-medium mb-4">
              {activePoint.coordinatesLabel}
            </p>

            {isEditing ? (
              <div className="space-y-3">
                <label htmlFor="croquis-note-edit" className="sr-only">
                  Editar nota del punto
                </label>
                <textarea
                  id="croquis-note-edit"
                  rows={4}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  className="input-estilo text-xs sm:text-sm"
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleResetNote}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-tiffanyStone bg-white text-xs font-semibold text-breonneBlue hover:text-spaceAngel cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restaurar</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#163A5F] hover:bg-[#3478A8] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Guardar nota</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-[#163A5F]/95 leading-relaxed mb-4">{activeNote}</p>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#3478A8]/20">
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#163A5F] hover:text-[#3478A8] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar nota de este punto</span>
                  </button>
                  {customNotes[activePoint.id] && (
                    <button
                      type="button"
                      onClick={handleResetNote}
                      className="text-[11px] font-medium text-breonneBlue hover:underline cursor-pointer"
                    >
                      Nota original
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Índice rápido de los puntos visibles */}
          <div className="rounded-xl border border-tiffanyStone/70 bg-white p-4">
            <p className="text-xs font-bold text-spaceAngel mb-2.5">
              Referencias del recorrido ({visiblePoints.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1">
              {visiblePoints.map((pt) => {
                const selected = pt.id === activePoint.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedId(pt.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#163A5F] text-white'
                        : 'bg-[#F5FAFF] text-[#163A5F] hover:bg-[#DCEEFF]'
                    }`}
                  >
                    <span className="truncate">{pt.label}</span>
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: selected ? '#DCEEFF' : LAYER_META[pt.layer].fill,
                      }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
