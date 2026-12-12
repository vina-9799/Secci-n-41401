import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  Target,
} from 'lucide-react';
import { PageNavFooter } from './PageNavFooter';

interface PlanIntervencionSectionProps {
  onBack: () => void;
  onContinue: () => void;
}

interface InterventionSession {
  sessionNumber: number;
  shortTitle: string;
  objetivos: string;
  contenido: string;
  estrategias: string;
  recursos: string;
  tiempo: string;
  evaluacion: string;
}

interface InterventionStage {
  id: 'etapa1' | 'etapa2' | 'etapa3';
  stageNumberLabel: string;
  stageTitle: string;
  specificObjectiveTitle: string;
  specificObjective: string;
  sessions: InterventionSession[];
}

const INTERVENTION_STAGES: InterventionStage[] = [
  {
    id: 'etapa1',
    stageNumberLabel: 'Etapa 01',
    stageTitle: 'Primera Etapa',
    specificObjectiveTitle: 'Objetivo Específico N° 1',
    specificObjective:
      'Sensibilizar a los habitantes de La Tiama sobre la importancia de la cohesión social y la corresponsabilidad vecinal.',
    sessions: [
      {
        sessionNumber: 1,
        shortTitle: 'Jornada de integración comunitaria',
        objetivos:
          'Brindar un espacio de encuentro e integración familiar para reconocer las fortalezas y debilidades de la convivencia en la comunidad.',
        contenido:
          'Cohesión social, convivencia y reconocimiento del entorno. Teoría: Ética de la Liberación de Enrique Dussel (1998).',
        estrategias:
          'Jornada de integración comunitaria con estaciones de juegos tradicionales (adultos y jóvenes), dinámicas de rompehielos y compartir.',
        recursos: 'Balones, sogas, folletos, refrigerios, sonido, pinturas.',
        tiempo: '160 min (2h 40min)',
        evaluacion:
          'Observación participativa de la asistencia, receptividad y dinámica grupal.',
      },
      {
        sessionNumber: 2,
        shortTitle: 'El Árbol de la Corresponsabilidad',
        objetivos:
          'Fomentar la corresponsabilidad entre familias y vecinos, demostrando que el bienestar comunitario es una tarea compartida.',
        contenido:
          'Comunicación familiar, redes de apoyo vecinal y cuidado compartido. Teoría: Pensamiento Complejo de Edgar Morín (1990).',
        estrategias:
          'Dinámica «El Árbol de la Corresponsabilidad». Se dibuja un árbol (raíces: valores; tronco: comunicación; ramas: redes de apoyo). Los participantes escriben compromisos de convivencia.',
        recursos: 'Papel bond, tarjetas, marcadores, pega.',
        tiempo: '45 minutos',
        evaluacion:
          'Análisis del producto (el árbol) y lluvia de ideas para verificar compromisos.',
      },
      {
        sessionNumber: 3,
        shortTitle: 'La Brújula Humana y croquis',
        objetivos:
          'Fomentar el reconocimiento del entorno comunitario mediante la elaboración colectiva de un croquis, identificando zonas seguras y puntos de riesgo.',
        contenido:
          'Cartografía social, sistema visual «Semáforo Territorial» y propuestas de mejora. Teoría: Microfísica del Poder de Michel Foucault (1975).',
        estrategias:
          'Dinámica «La Brújula Humana». Trabajo en equipos mixtos para construir el croquis con notas adhesivas (verde: seguro, amarillo: deteriorado, rojo: riesgo).',
        recursos: 'Papel bond, cartulinas, marcadores, notas adhesivas, tijeras, pega.',
        tiempo: '90 minutos',
        evaluacion:
          'Porcentaje de participación activa, cantidad de mapas instalados y calidad de reflexión.',
      },
      {
        sessionNumber: 4,
        shortTitle: 'Juicio simulado y Muro de acuerdos',
        objetivos:
          'Cuestionar las prácticas normalizadas que afectan la convivencia y promover acuerdos comunitarios para el respeto mutuo.',
        contenido:
          'Presión social, convivencia y corresponsabilidad frente a entornos hostiles. Teoría: Gubernamentalidad y Tecnologías del Yo de Michel Foucault (1988).',
        estrategias:
          '1. Juicio simulado (Fiscalía, Defensa, Jurado) analizando casos de la comunidad. 2. Construcción del «Muro de acuerdos» con reglas de convivencia.',
        recursos: 'Casos impresos, tarjetas de roles, cronómetro, papel continuo, marcadores.',
        tiempo: '120–150 minutos',
        evaluacion:
          'Rúbrica formativa (argumentación, empatía) y entrega del producto final (mural).',
      },
    ],
  },
  {
    id: 'etapa2',
    stageNumberLabel: 'Etapa 02',
    stageTitle: 'Segunda Etapa',
    specificObjectiveTitle: 'Objetivo Específico N° 2',
    specificObjective:
      'Fortalecer las habilidades de comunicación asertiva y la integración entre familias y vecinos.',
    sessions: [
      {
        sessionNumber: 1,
        shortTitle: 'Mito, Costumbre o Derecho',
        objetivos:
          'Desnaturalizar prácticas de riesgo y sensibilizar a las familias sobre su rol protector y de convivencia.',
        contenido:
          'Diferencia entre mito, costumbre y derecho; convivencia comunitaria. Teoría: Filosofía de la Liberación de Enrique Dussel (1977).',
        estrategias:
          'Circuito de relevos «Mito, Costumbre o Derecho». Equipos mixtos clasifican tarjetas con situaciones del barrio y debaten cuáles afectan la convivencia.',
        recursos: 'Tarjetas con situaciones, conos, petos, silbato, cartulinas, marcadores.',
        tiempo: '100 minutos',
        evaluacion:
          'Clasificación argumentada de tarjetas, nivel de participación y acuerdos asentados en acta.',
      },
      {
        sessionNumber: 2,
        shortTitle: 'Gymkhana «Balón Puente»',
        objetivos:
          'Fortalecer la integración entre familias y vecinos mediante la consecución de metas colectivas.',
        contenido:
          'Confianza mutua, sentido de pertenencia y solidaridad vecinal. Teoría: El Bucle Humano y la Religazón Social de Edgar Morín (2001).',
        estrategias:
          'Gymkhana cooperativa «Balón Puente». Juegos deportivos modificados donde los puntos solo se obtienen con la participación simultánea de todos.',
        recursos: 'Balones, conos, cuerdas, aros, tarjetas de retos, petos.',
        tiempo: '100 minutos',
        evaluacion:
          'Nivel de cooperación mostrado, integración efectiva y compromisos de colaboración registrados.',
      },
      {
        sessionNumber: 3,
        shortTitle: 'Dinámica «Relevo de Voces»',
        objetivos:
          'Validar la voz y participación protagónica de los habitantes junto a los líderes comunitarios.',
        contenido:
          'Liderazgo compartido, toma de decisiones horizontales y mediación pacífica. Teoría: Arqueología del Saber de Michel Foucault (1969).',
        estrategias:
          'Dinámica «Relevo de Voces». Torneo deportivo estructurado bajo capitanías compartidas encargadas de resolver discrepancias mediante el diálogo.',
        recursos: 'Balones, petos, silbato, tarjetas verdes, tablero, cartulinas.',
        tiempo: '100 minutos',
        evaluacion:
          'Observación de la toma conjunta de decisiones y uso de mediaciones dialogadas.',
      },
      {
        sessionNumber: 4,
        shortTitle: 'Estaciones «Red de Apoyo»',
        objetivos:
          'Consolidar compromisos vecinales de corresponsabilidad y cuidado del entorno.',
        contenido:
          'Redes de apoyo comunitario, rutas de convivencia y crianza positiva. Teoría: Ética de la Comunidad de Vida de Enrique Dussel (2006).',
        estrategias:
          'Estaciones psicoeducativas «Red de Apoyo». Construcción de un «Escudo Comunitario» con rutas de protección y compromisos de convivencia.',
        recursos:
          'Mesas, papelógrafos, marcadores, plantillas de escudo, fichas, material reciclable.',
        tiempo: '100 minutos',
        evaluacion:
          'Presentación del «Escudo Comunitario», claridad de rutas y compromisos firmados.',
      },
      {
        sessionNumber: 5,
        shortTitle: 'Encuentro deportivo y feria',
        objetivos:
          'Sistematizar públicamente los aprendizajes, reconocer liderazgos y realizar evaluación participativa.',
        contenido:
          'Integración de aprendizajes sobre cohesión social y acuerdos de convivencia. Teoría: Conocimiento Pertinente y Visión Sistémica de Edgar Morín (1999).',
        estrategias:
          'Encuentro deportivo y feria comunitaria. Presentación de carteleras, acuerdos alcanzados y plenaria evaluativa.',
        recursos:
          'Carteleras, megáfono, mesas, balones, juegos tradicionales, encuestas cortas.',
        tiempo: '120 minutos',
        evaluacion:
          'Asistencia registrada, presentación pública de resultados y evaluación participativa.',
      },
    ],
  },
  {
    id: 'etapa3',
    stageNumberLabel: 'Etapa 03',
    stageTitle: 'Tercera Etapa',
    specificObjectiveTitle: 'Objetivo Específico N° 3',
    specificObjective:
      'Potenciar las capacidades de liderazgo y autogestión comunitaria para superar la desesperanza aprendida.',
    sessions: [
      {
        sessionNumber: 1,
        shortTitle: 'La Manta de los Líderes',
        objetivos:
          'Diferenciar los tipos de liderazgo presentes en la comunidad y reconocer la capacidad transformadora.',
        contenido:
          'Estilos de liderazgo, poder formal vs. informal. Teoría: Dispositivo de Poder de Michel Foucault (1976).',
        estrategias:
          'Dinámica «La Manta de los Líderes». Sociodramas donde se actúan estilos de liderazgo ante un problema comunitario y se debate cuál es más constructivo.',
        recursos: 'Tarjetas con roles, situaciones impresas, salón amplio.',
        tiempo: '50 minutos',
        evaluacion:
          'Observación directa y debate grupal sobre la imposición vs. el liderazgo integrador.',
      },
      {
        sessionNumber: 2,
        shortTitle: 'El Naufragio de la Apatía',
        objetivos:
          'Fomentar la autogestión comunitaria y superar la desesperanza aprendida demostrando que la organización permite resolver problemas.',
        contenido:
          'Apatía vs. acción colectiva, resiliencia y optimización de recursos. Teoría: Praxis Liberadora de Enrique Dussel (1973).',
        estrategias:
          'Dinámica «El Naufragio de la Apatía». Fase 1: espera pasiva ante fallas. Fase 2: organización grupal con materiales reciclados para resolver las fallas.',
        recursos: 'Cinta adhesiva, cartones, tijeras, pega, cuerdas, refrigerio.',
        tiempo: '45 minutos',
        evaluacion:
          'Observación participante del tránsito de la desmotivación inicial a la asunción de roles.',
      },
      {
        sessionNumber: 3,
        shortTitle: 'El Consejo de Sabios',
        objetivos:
          'Promover la inclusión activa de los adultos mayores en la vida pública, valorando su trayectoria e historia.',
        contenido:
          'Inclusión etaria, memoria histórica y diálogo intergeneracional. Teoría: La Memoria Histórica de Edgar Morín (2002).',
        estrategias:
          'Dinámica «El Consejo de Sabios». Panel con adultos mayores que comparten cómo se organizaba el sector antes y cómo resolvían carencias.',
        recursos: 'Sillas para el panel, micrófono, refrigerio.',
        tiempo: '50 minutos',
        evaluacion:
          'Plenaria. Se evalúa el nivel de escucha y reconocimiento otorgado a la experiencia.',
      },
      {
        sessionNumber: 4,
        shortTitle: 'Taller «El Pitch del Líder»',
        objetivos:
          'Desarrollar habilidades de oratoria y liderazgo comunicacional para exponer ideas en asambleas.',
        contenido:
          'Expresión corporal, argumentación pública y manejo de la ansiedad. Teoría: El Orden del Discurso de Michel Foucault (1970).',
        estrategias:
          'Taller «El Pitch del Líder». Cada participante estructura una intervención de 1 minuto sobre una problemática real y recibe retroalimentación.',
        recursos: 'Tarjetas con problemáticas, cronómetro, teléfonos celulares, pizarra.',
        tiempo: '50 minutos',
        evaluacion:
          'Rúbrica de exposición oral (claridad, seguridad, capacidad persuasiva).',
      },
      {
        sessionNumber: 5,
        shortTitle: 'Banco del Tiempo y Talentos',
        objetivos:
          'Identificar los talentos y recursos que poseen los vecinos para articularlos en función de la autogestión.',
        contenido:
          'Diagnóstico participativo de capacidades, banco de talentos y comisiones. Teoría: El Bucle Humano de Edgar Morín (2001).',
        estrategias:
          'Dinámica «El Banco del Tiempo y los Talentos». Registro de oficios y organización de comisiones de trabajo según las necesidades.',
        recursos: 'Tarjetas de cartulina, pega, tablero, marcadores, listas de registro.',
        tiempo: '45 minutos',
        evaluacion:
          'Revisión del tablero de talentos y verificación de la integración en comisiones.',
      },
      {
        sessionNumber: 6,
        shortTitle: 'Técnica «El Mapa de Ruta»',
        objetivos:
          'Diseñar un plan de acción comunitario realista, asignando tareas y corresponsabilidades.',
        contenido:
          'Construcción de planes, metas, cronogramas y asignación de responsables. Teoría: Política de la Liberación de Enrique Dussel (2007).',
        estrategias:
          'Técnica «El Mapa de Ruta». Cada comisión traza un camino desde «El Problema» hasta «La Solución» con pasos, fechas y responsables.',
        recursos: 'Pliegos de papel bond, marcadores, reglas, cinta adhesiva, planillas de registro.',
        tiempo: '50 minutos',
        evaluacion:
          'Análisis del producto final (mapa de ruta), verificando factibilidad y responsables.',
      },
      {
        sessionNumber: 7,
        shortTitle: 'Gala de Reconocimiento',
        objetivos:
          'Reconocer públicamente el esfuerzo, la participación y el liderazgo de todos los habitantes.',
        contenido:
          'Reconocimiento comunitario, motivación y continuidad de acciones. Teoría: Gubernamentalidad de Michel Foucault (1988).',
        estrategias:
          'Dinámica «Gala de Reconocimiento». Entrega de diplomas simbólicos, palabras de cierre, mural de compromisos y foto grupal.',
        recursos: 'Diplomas de material reciclado, equipo de sonido, refrigerio, cámara.',
        tiempo: '50 minutos',
        evaluacion:
          'Evaluación participativa mediante el mural «Mi compromiso con la comunidad» y asistencia.',
      },
    ],
  },
];

function StageFlipCard({ stage }: { stage: InterventionStage }) {
  const [flipped, setFlipped] = useState(false);
  const [selectedSessionNumber, setSelectedSessionNumber] = useState<number | null>(null);

  const selectedSession =
    selectedSessionNumber !== null
      ? stage.sessions.find((s) => s.sessionNumber === selectedSessionNumber) || null
      : null;

  const handleFlipToBack = () => {
    setFlipped(true);
  };

  const handleFlipToFront = () => {
    setFlipped(false);
    setSelectedSessionNumber(null);
  };

  return (
    <article className="polaroid-scene w-full">
      <div className={`polaroid-card-3d ${flipped ? 'is-flipped' : ''}`}>
        {/* ================= CARA FRONTAL: ETAPA Y OBJETIVO ESPECÍFICO ================= */}
        <div
          aria-hidden={flipped}
          className={`polaroid-face bg-white rounded-2xl border border-tiffanyStone/80 shadow-md p-6 flex flex-col justify-between min-h-[340px] ${
            flipped ? 'pointer-events-none' : ''
          }`}
        >
          <div>
            <p className="text-xs font-semibold text-breonneBlue tabular-nums mb-1.5">
              {stage.stageNumberLabel} · {stage.sessions.length} sesiones
            </p>
            <h3
              className="text-2xl font-bold text-spaceAngel mb-4"
              style={{ textWrap: 'balance' }}
            >
              {stage.stageTitle}
            </h3>

            <div className="pt-4 border-t border-yorkPlum/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-breonneBlue mb-1.5">
                {stage.specificObjectiveTitle}
              </p>
              <p className="text-sm sm:text-[15px] text-spaceAngel/95 leading-relaxed">
                {stage.specificObjective}
              </p>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-yorkPlum/70 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-breonneBlue">
              Ver lista de sesiones
            </span>

            <button
              type="button"
              onClick={handleFlipToBack}
              aria-label={`Voltear tarjeta de ${stage.stageTitle} para ver sus sesiones`}
              title="Ver sesiones"
              className="w-10 h-10 rounded-full bg-[#DCEAF7] hover:bg-spaceAngel text-spaceAngel hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ================= CARA TRASERA: LISTA DE SESIONES / DETALLE DE LA SESIÓN SELECCIONADA ================= */}
        <div
          aria-hidden={!flipped}
          className={`polaroid-face polaroid-face-back bg-white rounded-2xl border border-tiffanyStone/80 shadow-md p-6 flex flex-col justify-between min-h-[340px] ${
            !flipped ? 'pointer-events-none' : ''
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-yorkPlum/70">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-breonneBlue">
                  {stage.stageTitle}
                </p>
                <h4 className="text-base font-bold text-spaceAngel tabular-nums">
                  {selectedSession
                    ? `Sesión ${selectedSession.sessionNumber}`
                    : `Sesiones (${stage.sessions.length})`}
                </h4>
              </div>

              {selectedSession && (
                <button
                  type="button"
                  onClick={() => setSelectedSessionNumber(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#DCEAF7]/80 hover:bg-[#DCEAF7] text-xs font-semibold text-spaceAngel transition-colors cursor-pointer shrink-0"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Sesiones</span>
                </button>
              )}
            </div>

            {!selectedSession ? (
              <div className="space-y-2">
                {stage.sessions.map((session) => (
                  <button
                    key={session.sessionNumber}
                    type="button"
                    onClick={() => setSelectedSessionNumber(session.sessionNumber)}
                    className="w-full text-left rounded-xl border border-tiffanyStone/70 bg-[#F8FBFF] hover:bg-[#DCEAF7] hover:border-breonneBlue px-3.5 py-2.5 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-spaceAngel tabular-nums">
                        Sesión {session.sessionNumber}
                      </p>
                      <p className="text-xs text-breonneBlue truncate">
                        {session.shortTitle} · {session.tiempo}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-breonneBlue shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-3.5 text-xs sm:text-sm">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-breonneBlue tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-spaceAngel shrink-0" />
                  <span>Duración: {selectedSession.tiempo}</span>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-breonneBlue mb-0.5">
                    Objetivos
                  </p>
                  <p className="text-spaceAngel font-medium leading-relaxed">
                    {selectedSession.objetivos}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-yorkPlum/45">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-breonneBlue mb-0.5">
                    Contenido y sustento teórico
                  </p>
                  <p className="text-breonneBlue leading-relaxed">{selectedSession.contenido}</p>
                </div>

                <div className="pt-2.5 border-t border-yorkPlum/45">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-breonneBlue mb-0.5">
                    Estrategias / Técnicas
                  </p>
                  <p className="text-spaceAngel/95 leading-relaxed">
                    {selectedSession.estrategias}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-yorkPlum/45">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-breonneBlue mb-0.5">
                    Recursos
                  </p>
                  <p className="text-breonneBlue leading-relaxed">{selectedSession.recursos}</p>
                </div>

                <div className="pt-2.5 border-t border-yorkPlum/45">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-breonneBlue mb-0.5">
                    Evaluación
                  </p>
                  <p className="text-spaceAngel/95 leading-relaxed">
                    {selectedSession.evaluacion}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 mt-5 border-t border-yorkPlum/70 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-breonneBlue">
              Volver al frente
            </span>

            <button
              type="button"
              onClick={handleFlipToFront}
              aria-label={`Volver al frente de la tarjeta de ${stage.stageTitle}`}
              title="Volver al frente"
              className="w-10 h-10 rounded-full bg-yorkPlum/55 hover:bg-spaceAngel text-spaceAngel hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function PlanIntervencionSection({
  onBack,
  onContinue,
}: PlanIntervencionSectionProps) {
  return (
    <section
      id="plan"
      className="pagina-animada pt-24 pb-16 px-4 md:px-8 relative z-10"
      aria-labelledby="plan-heading"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-breonneBlue hover:text-spaceAngel transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Documento 1</span>
          </button>
          <span className="text-xs font-semibold text-breonneBlue tabular-nums">
            Página 5 de 7
          </span>
        </div>

        <header className="text-center max-w-3xl mx-auto mb-10">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-breonneBlue uppercase mb-1.5">
            Acción comunitaria · Psicología Social · Sección 41401
          </p>
          <h2
            id="plan-heading"
            className="text-3xl sm:text-4xl text-spaceAngel mb-3"
            style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
          >
            Plan de Intervención
          </h2>
          <p className="text-sm sm:text-base text-breonneBlue leading-relaxed mb-5">
            Toca la flecha en la esquina inferior de cada etapa para voltear la tarjeta, explorar
            su lista de sesiones y consultar el detalle de la que elijas.
          </p>
          <div className="bg-white rounded-2xl border border-tiffanyStone/80 shadow-xs p-5 text-left">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#DCEAF7] border border-tiffanyStone/70 flex items-center justify-center text-spaceAngel shrink-0 mt-0.5">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-breonneBlue mb-1">
                  Objetivo General
                </p>
                <p className="text-sm sm:text-base font-bold text-spaceAngel leading-relaxed">
                  Reconstruir el tejido social comunitario del sector La Tiama a través de
                  estrategias psicosociales.
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Tres tarjetas giratorias por etapa */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {INTERVENTION_STAGES.map((stage) => (
            <StageFlipCard key={stage.id} stage={stage} />
          ))}
        </div>

        <PageNavFooter
          prevLabel="Anterior: Documento 1"
          onPrev={onBack}
          nextLabel="Continuar: Conócenos"
          onNext={onContinue}
        />
      </div>
    </section>
  );
}
