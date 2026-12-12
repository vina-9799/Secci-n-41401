import { ArrowLeft } from 'lucide-react';
import { LaTiamaCroquis } from './LaTiamaCroquis';
import { PageNavFooter } from './PageNavFooter';

interface InformacionSectionProps {
  onBack: () => void;
  onContinue: () => void;
}

const TERRITORY_PILLARS = [
  {
    number: '01.',
    kicker: 'Mirada territorial',
    title: 'Leer el espacio donde la vida ocurre',
    body: 'En Psicología Social, un barrio no es solo un mapa de calles o una suma de viviendas: es un entramado de vínculos, significados compartidos, tensiones cotidianas y formas de habitar lo común. Cuando abordamos el Sector I de La Tiama, el ejercicio consiste en observar cómo se articulan las prácticas diarias de las personas con las condiciones del entorno y con las redes que sostienen o fragmentan la vida en colectivo.',
  },
  {
    number: '02.',
    kicker: 'El sentido del diagnóstico participativo',
    title: 'Escuchar antes de intervenir',
    body: 'Comprender una comunidad exige suspender las lecturas apresuradas y abrir paso al diálogo con quienes la habitan. El diagnóstico situacional no funciona como una fotografía estática ni un juicio externo, sino como un punto de partida para reconocer qué dinámicas fortalecen la participación, qué malestares circulan en silencio y qué capacidades ya existen dentro del propio territorio para movilizar cambios.',
  },
  {
    number: '03.',
    kicker: 'Vínculos, memoria y agencia comunitaria',
    title: 'Entre la costumbre y la posibilidad',
    body: 'Toda comunidad carga con una historia que sigue operando en el presente, a veces como orgullo compartido y otras como desgaste acumulado frente a las carencias. Pensar este trabajo desde la Psicología Social implica atender tanto a los lazos que se activan cuando hace falta apoyo mutuo como a las distancias que se abren en la rutina, reconociendo en los vecinos, en sus distintas generaciones y roles, sujetos activos capaces de disputar sentido y construir acuerdos.',
  },
];

export function InformacionSection({ onBack, onContinue }: InformacionSectionProps) {
  return (
    <section
      id="informacion"
      className="pagina-animada pt-24 pb-16 px-4 md:px-8 relative z-10"
      aria-labelledby="informacion-heading"
    >
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-breonneBlue hover:text-spaceAngel transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Portada</span>
          </button>
          <span className="text-xs font-semibold text-breonneBlue tabular-nums">
            Página 3 de 7
          </span>
        </div>

        <header className="text-center max-w-3xl mx-auto mb-10">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-breonneBlue uppercase mb-1.5">
            La Tiama: sector I · Mirada psicosocial y territorio
          </p>
          <h2
            id="informacion-heading"
            className="text-3xl sm:text-4xl text-spaceAngel mb-2"
            style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
          >
            Información General
          </h2>
          <p className="text-sm sm:text-base text-breonneBlue leading-relaxed">
            Qué implica mirar un territorio desde la Psicología Social y cómo se organiza la vida
            cotidiana en el Sector I de La Tiama.
          </p>
        </header>

        {/* Apertura editorial: Lo que no cabe en un expediente */}
        <article className="bg-white rounded-2xl border border-tiffanyStone/80 shadow-md p-6 sm:p-10 mb-8">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs uppercase tracking-widest font-semibold text-breonneBlue mb-2">
              Texto de entrada · Lectura situada
            </p>
            <h3
              className="text-2xl sm:text-3xl text-spaceAngel font-semibold mb-5 pb-4 border-b border-yorkPlum/80"
              style={{ fontFamily: 'var(--font-editorial-italic)', textWrap: 'balance' }}
            >
              Lo que no cabe en un expediente
            </h3>
            <p className="text-base sm:text-lg text-spaceAngel/95 leading-relaxed first-letter:text-5xl first-letter:font-bold first-letter:text-spaceAngel first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
              A veces entendemos un lugar por sus mapas y otras veces por las pausas: por quién se
              queda a conversar en la acera, qué se recuerda en voz alta y qué se deja pasar porque
              ya parece costumbre. Este espacio no busca resumir un documento ni dictar sentencia
              sobre nadie; es una puerta de entrada para mirar cómo se cruzan la memoria, la calle
              y las ganas de hacer las cosas distinto en el Sector I de La Tiama.
            </p>
          </div>
        </article>

        {/* Croquis interactivo del Sector I */}
        <div className="mb-10">
          <LaTiamaCroquis />
        </div>

        {/* Qué implica mirar un territorio desde la Psicología Social */}
        <article className="bg-white rounded-2xl border border-tiffanyStone/80 shadow-md p-6 sm:p-10">
          <div className="max-w-3xl mx-auto">
            <header className="pb-6 mb-8 border-b border-yorkPlum/70">
              <p className="text-xs uppercase tracking-widest font-semibold text-breonneBlue mb-2">
                Fundamentación · Psicología Social
              </p>
              <h3
                className="text-2xl sm:text-3xl font-bold text-spaceAngel"
                style={{ textWrap: 'balance' }}
              >
                Qué implica mirar un territorio desde la Psicología Social
              </h3>
            </header>

            <div className="space-y-8">
              {TERRITORY_PILLARS.map((item) => (
                <section
                  key={item.number}
                  className="pb-8 border-b border-yorkPlum/60 last:border-b-0"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-breonneBlue mb-1">
                    {item.number} {item.kicker}
                  </p>
                  <h4 className="text-lg sm:text-xl font-bold text-spaceAngel mb-2.5">
                    {item.title}
                  </h4>
                  <p className="text-sm sm:text-base text-breonneBlue leading-relaxed">
                    {item.body}
                  </p>
                </section>
              ))}

              {/* 4. Del análisis a la acción situada */}
              <section className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-breonneBlue mb-1">
                  04. Del análisis a la acción situada
                </p>
                <h4 className="text-lg sm:text-xl font-bold text-spaceAngel mb-5">
                  Por qué importa articular diagnóstico e intervención
                </h4>

                <blockquote className="my-6 py-6 border-y border-tiffanyStone/70 text-center px-2 sm:px-6">
                  <p
                    className="text-xl sm:text-2xl italic text-spaceAngel leading-snug mb-3"
                    style={{ fontFamily: 'var(--font-editorial-italic)' }}
                  >
                    «El conocimiento es navegar en un océano de incertidumbres a través de
                    archipiélagos de certezas.»
                  </p>
                  <footer className="text-xs sm:text-sm font-medium text-breonneBlue">
                    — Edgar Morin: <em>Los siete saberes necesarios para la educación del futuro</em>{' '}
                    (1999)
                  </footer>
                </blockquote>

                <p className="text-sm sm:text-base text-breonneBlue leading-relaxed">
                  Observar y comprender no basta si el conocimiento queda aislado en un papel.
                  Cuando se trabaja en una comunidad real, las certezas de partida siempre son
                  parciales y lo que ocurre en la calle obliga a moverse con criterio. Por eso el
                  paso hacia una propuesta de intervención importa: busca llevar lo escuchado en el
                  campo hacia acciones concretas, acordes al ritmo de quienes viven allí y
                  orientadas a que los propios habitantes ganen voz y capacidad de decisión.
                </p>
              </section>
            </div>
          </div>
        </article>

        <PageNavFooter
          prevLabel="Anterior: Portada"
          onPrev={onBack}
          nextLabel="Continuar: Documento 1"
          onNext={onContinue}
        />
      </div>
    </section>
  );
}
