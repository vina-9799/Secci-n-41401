import { PageNavFooter } from './PageNavFooter';

interface HistoriaMirandaSectionProps {
  onBack: () => void;
  onContinue: () => void;
}

const HISTORIA_FRANCISCO_DE_MIRANDA = `Alguna vez esta tierra no tuvo dueños. No había patrón ni amo. Solo era una tierra que servía de tránsito y abrigo para los indígenas de la región, refugio de una vida salvaje que hoy se presenta casi extinta. 

La llegada de los españoles trajo consigo la violencia, no solo en trato con con los hombres y las mujeres que ya habitaban estos parajes, sino, además;  con la tierra misma. Ocuparon, deforestaron y se apropiaron de cuanto alguna vez fue libre.

 Lo dieron en heredad y validaron eso con documentos que no tienen más valor que el que ellos mismo le otorgaron.  

Fue así, como de generación en generación las tierras que conocemos como hacienda Santa Lucía se convirtió en el símbolo de propiedad más grande de la Familia Martinez. 

Los terrenos donde hoy se encuentra la comunidad formaron parte  de las extensiones de esa. Ante el crecimiento de la ciudad, el señor Amorfiel Martínez, fruto de solicitudes, se dio parte de esos terrenos para un grupo de trabajadores de la hacienda.

En el zona que hoy ocupa la comunidad existía un proyecto destinado originalmente a la construcción de un centro comercial. Sin embargo, tras la reestructuración de las villas, el proyecto se abandonó y el terreno quedó completamente desatendido durante aproximadamente 30 años, convirtiéndose en un espacio donde se arrojaba basura y objetos robados.

Ante la grave situación de abandono por ese espacio, comenzó a gestarse un profundo pensamiento de transformación social. En este escenario de necesidad y abandono surgió la valiente iniciativa del señor Melón, quien junto a otros vecinos impulsó la idea de tomar esas tierras abandonadas y aprovecharlas al máximo. Para mantener el orden, evitar la especulación y proteger el proceso de realización de los planes, se realizaron reuniones a escondidas con el fin de escoger adecuadamente a las personas. Se exigieron requisitos estrictos como cartas de residencia y cartas de buena conducta para garantizar que los terrenos fueran realmente para quienes lo necesitaban, evitando que personas con recursos económicos acapararan parcelas para lucrarse. Algunas mujeres jugaron un papel fundamental porque fueron de las primeras en apoyar la iniciativa del señor Melón, además que, construyeron sus  casas con sus propias manos. 

Hace exactamente 22 años, la comunidad se fundó formalmente mediante esta toma organizada. Una vez definido el grupo, los vecinos comenzaron a limpiar el terreno, a recoger la basura y a medir personalmente cada parcela, una labor coordinada de cerca por vecinos fundadores como el señor Melon.
Al iniciar la ocupación, se enfrentaron a la intervención de la Guardia Nacional y a presiones políticas que los obligaron a salir temporalmente a esperar del lado de afuera. Tras negociaciones, muchos desistieron, pero quienes resistieron lograron mantenerse en el sitio. En este punto, el señor Melon  reconoce que  cometió un error al presionar demasiado a personas porque a muchos el interés se observaba en momentos de presión del resto, muy poco se les veía accionar.
Desde el inicio del asentamiento, el sector fue bautizado como Francisco de Miranda para evitar  que quedara como una simple invasión. . Durante los cuatro años siguientes de su gestión, Valente otorgó títulos a nivel personal a cada familia que habitaba en la Francisco de Miranda, dotando a sus residentes de mejores documentos legales de propiedad.

 Adicionalmente, para respaldar el proceso, una comisión integrada por el propio señor Melon su hermano Daniel y otras personas viajó a Caracas para sostener reuniones y buscar apoyo directamente con el ministro general Murtado (en el contexto del gobierno nacional de Hugo Chávez), logrando consolidar el estatus de los terrenos.

Durante los primeros años, la comunidad carecía por completo de servicios básicos: no había electricidad formal, agua ni calles consolidadas, por lo que los habitantes improvisaban y debían lidiar con condiciones de extrema precariedad, incluyendo hacer necesidades en bolsas debido a la falta de cloacas. Para resolver el problema de saneamiento, señor Melon quién tenía conocimientos y  gracias a su experiencia como sindicalista metiendo tuberías en urbanizaciones, se dedicó a investigar el recorrido de las cloacas de la vía Santa Lucía. Con el tiempo, este sistema artesanal ha requerido constante mantenimiento debido al colapso por lluvias y sedimentos. En cuanto a la electricidad, el servicio se estructuró históricamente de forma improvisada mediante conexiones y cables extendidos desde las villas de Santa Lucía (con casos muy aislados de cableado trifásico propio), enfrentando problemáticas de mantenimiento y riesgo eléctrico que se han mantenido a lo largo de las décadas.

A lo largo de sus 22 años de historia, la comunidad ha atravesado dinámicas sociales complejas, manteniendo actividades tradicionales impulsadas por los vecinos y líderes locales, tales como las festividades de la Cruz de Mayo, celebraciones del Día del Niño y los tradicionales torneos de fútbol d (como el clásico de solteros contra casados que lleva décadas realizándose para conmemorar aniversarios y fechas decembrinas). Asimismo, se crearon espacios deportivos como el campo de fútbol de la mano de iniciativas locales y escuelas formativas sin fines de lucro como la escuela El Goajiro. No obstante, los habitantes también han señalado históricamente la apatía de algunos sectores frente a proyectos colectivos, la división generada por la politización de los consejos comunales y los desafíos derivados de la falta de recolección de aseo urbano por períodos prolongados.`;

export function HistoriaMirandaSection({
  onBack,
  onContinue,
}: HistoriaMirandaSectionProps) {
  return (
    <section
      id="historia-miranda"
      className="pagina-animada pt-24 pb-16 px-4 md:px-8 relative z-10"
      aria-labelledby="historia-miranda-heading"
    >
      <div className="max-w-4xl mx-auto">

        <header className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-breonneBlue uppercase mb-1.5">
            La Tiama: sector I · Memoria comunitaria
          </p>
          <h2
            id="historia-miranda-heading"
            className="text-3xl sm:text-4xl text-spaceAngel mb-2"
            style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
          >
            Historia de la Francisco de Miranda
          </h2>
          <p className="text-sm sm:text-base text-breonneBlue leading-relaxed">
            Reseña histórica y memoria de la comunidad Francisco de Miranda.
          </p>
        </header>

        <article className="bg-white rounded-2xl border border-tiffanyStone/80 shadow-md p-6 sm:p-10">
          <div className="max-w-3xl mx-auto space-y-5 text-sm sm:text-base text-spaceAngel/95 leading-relaxed">
            {HISTORIA_FRANCISCO_DE_MIRANDA.split('\n\n').map((paragraph, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </article>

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
