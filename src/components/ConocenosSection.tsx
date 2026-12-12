import { useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, RotateCcw } from 'lucide-react';
import { CONOCENOS_GROUPS } from '../data/initialData';
import type { GroupCardData } from '../types';
import { PageNavFooter } from './PageNavFooter';

function PolaroidGroupCard({ group }: { group: GroupCardData }) {
  const [flipped, setFlipped] = useState(false);

  const memberCount = group.members.length;
  const sectorPhotoCount = group.sectorPhotos.length;
  const hasSectorPhotos = sectorPhotoCount > 0;

  return (
    <article className="polaroid-scene w-full sm:w-[calc(50%-0.875rem)] lg:w-[calc(33.333%-1.25rem)] max-w-[380px] flex">
      <div className={`polaroid-card-3d flex-1 ${hasSectorPhotos && flipped ? 'is-flipped' : ''}`}>
        {/* ================= CARA FRONTAL: MARCO POLAROID CON INTEGRANTES ================= */}
        <div
          aria-hidden={hasSectorPhotos && flipped}
          className={`polaroid-face bg-white rounded-xl p-3.5 pb-4 border border-tiffanyStone/80 shadow-md flex flex-col justify-between ${
            hasSectorPhotos && flipped ? 'pointer-events-none' : ''
          }`}
        >
          {/* Cuadro superior con retratos individuales en mini marcos Polaroid */}
          <div className="bg-[#DCEAF7] border border-tiffanyStone/60 rounded-lg p-2.5">
            <div className="flex flex-wrap justify-center gap-2">
              {group.members.map((member) => (
                <div
                  key={member.id}
                  className="w-[calc(33.333%-0.35rem)] bg-white p-1 pb-2.5 rounded-xs border border-tiffanyStone/60 shadow-xs flex flex-col"
                >
                  <div className="aspect-[4/4.4] w-full overflow-hidden bg-bridalWhite">
                    {member.photoUrl && (
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        title={member.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Franja blanca inferior estilo Polaroid: nombres ordenados arriba, Grupo + flecha abajo */}
          <div className="pt-3.5 px-1 flex-1 flex flex-col justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-breonneBlue mb-1.5">
                Integrantes ({memberCount})
              </p>
              <ol className="grid grid-cols-2 gap-x-2.5 gap-y-1">
                {group.members.map((member, idx) => (
                  <li
                    key={member.id}
                    className="text-xs sm:text-[13px] text-spaceAngel font-semibold leading-snug flex items-baseline gap-1 min-w-0"
                  >
                    <span className="text-[10px] font-bold text-breonneBlue/80 tabular-nums shrink-0">
                      {idx + 1}.
                    </span>
                    <span className="truncate" title={member.name}>
                      {member.name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="pt-3 border-t border-yorkPlum/70 flex items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-bold text-spaceAngel leading-tight">
                Grupo {group.groupNumber}:{' '}
                <span className="font-semibold text-breonneBlue">{group.sectorLabel}</span>
              </p>

              {hasSectorPhotos && (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  aria-label={`Voltear tarjeta del Grupo ${group.groupNumber} para ver fotos grupales`}
                  title="Ver fotos grupales en el sector"
                  className="w-9 h-9 rounded-full bg-yorkPlum/60 hover:bg-spaceAngel text-spaceAngel hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ================= CARA TRASERA: FOTOS GRUPALES EN EL SECTOR ================= */}
        {hasSectorPhotos && (
          <div
            aria-hidden={!flipped}
            className={`polaroid-face polaroid-face-back bg-white rounded-xl p-3.5 pb-4 border border-tiffanyStone/80 shadow-md flex flex-col justify-between ${
              !flipped ? 'pointer-events-none' : ''
            }`}
          >
            <div className="space-y-2.5 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <p className="text-xs font-bold text-spaceAngel shrink-0">
                  Grupo {group.groupNumber} · Foto grupal
                </p>
                <span className="text-[11px] font-medium text-breonneBlue truncate text-right">
                  {group.sectorLabel}
                </span>
              </div>

              <div
                className={`bg-[#DCEAF7] border border-tiffanyStone/60 rounded-lg p-2.5 flex-1 grid gap-2 ${
                  sectorPhotoCount === 1
                    ? 'grid-cols-1 place-items-center'
                    : sectorPhotoCount === 2
                      ? 'grid-cols-1'
                      : 'grid-cols-2'
                }`}
              >
                {group.sectorPhotos.map((photo, idx) => {
                  const spanTop = sectorPhotoCount === 3 && idx === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-[4/3]';
                  const singleSize = sectorPhotoCount === 1 ? 'w-full aspect-[4/3]' : spanTop;
                  return (
                    <div
                      key={photo.id}
                      className={`bg-white p-1.5 pb-3 rounded-sm border border-tiffanyStone/60 shadow-xs overflow-hidden ${singleSize}`}
                    >
                      {photo.photoUrl && (
                        <img
                          src={photo.photoUrl}
                          alt={photo.caption}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-xs"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-yorkPlum/70 flex items-center justify-between gap-2 px-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-breonneBlue">
                <Camera className="w-3.5 h-3.5 text-moradoOscuro" />
                <span>Abordaje comunitario</span>
              </span>

              <button
                type="button"
                onClick={() => setFlipped(false)}
                aria-label={`Volver al frente de la tarjeta del Grupo ${group.groupNumber}`}
                title="Volver a integrantes"
                className="w-9 h-9 rounded-full bg-yorkPlum/60 hover:bg-spaceAngel text-spaceAngel hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export function ConocenosSection({
  onBack,
  onContinue,
}: {
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <section
      id="conocenos"
      className="pagina-animada pt-24 pb-16 px-4 md:px-8 relative z-10"
      aria-labelledby="conocenos-heading"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-breonneBlue hover:text-spaceAngel transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Plan de Intervención</span>
          </button>
          <span className="text-xs font-semibold text-breonneBlue tabular-nums">
            Página 6 de 7
          </span>
        </div>

        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-breonneBlue uppercase mb-1.5">
            Sección 41401 · Equipos de trabajo
          </p>
          <h2
            id="conocenos-heading"
            className="text-3xl sm:text-4xl text-spaceAngel mb-2"
            style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
          >
            Conócenos
          </h2>
          <p className="text-sm sm:text-base text-breonneBlue leading-relaxed">
            Cinco grupos estudiantiles que abordaron cinco sectores distintos. En los equipos con
            registro fotográfico grupal, toca la flecha inferior para voltear la tarjeta.
          </p>
        </div>

        <div className="flex flex-wrap justify-center items-stretch gap-7">
          {CONOCENOS_GROUPS.map((group) => (
            <PolaroidGroupCard key={group.id} group={group} />
          ))}
        </div>

        <PageNavFooter
          prevLabel="Anterior: Plan de Intervención"
          onPrev={onBack}
          nextLabel="Continuar: Foro Comunitario"
          onNext={onContinue}
        />
      </div>
    </section>
  );
}
