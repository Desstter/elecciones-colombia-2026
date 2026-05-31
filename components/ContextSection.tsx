/** Sección de contexto (texto indexable para SEO). */
export default function ContextSection() {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-lg font-bold">¿Cómo leer estos resultados?</h2>

      <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted">
        <div>
          <h3 className="font-semibold text-white">¿Qué es el preconteo?</h3>
          <p>
            Es la transmisión y consolidación rápida de los votos el mismo día de las
            elecciones. La Registraduría publica boletines cada pocos minutos para que la
            ciudadanía siga la tendencia. <strong>Es información preliminar</strong>: sirve
            para conocer hacia dónde van los resultados, pero no es el dato definitivo.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">¿En qué se diferencia del escrutinio?</h3>
          <p>
            El escrutinio es el conteo <strong>oficial</strong>, realizado por las comisiones
            escrutadoras a partir de las actas E-14 firmadas por los jurados de votación. Es
            el resultado con <strong>validez jurídica</strong> y puede tardar días en
            consolidarse.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">¿Por qué pueden cambiar las cifras?</h3>
          <p>
            Durante el preconteo entran mesas de distintas regiones a ritmos diferentes, así
            que los porcentajes se mueven hasta que el avance se acerca al 100%. Además, el
            escrutinio puede corregir inconsistencias detectadas en el conteo rápido. Por eso
            conviene leer los primeros boletines con prudencia.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">¿De dónde salen los datos?</h3>
          <p>
            De los canales públicos de divulgación de la Registraduría Nacional del Estado
            Civil. Este sitio solo los reorganiza para visualizarlos de forma clara; no es un
            sitio oficial y no reemplaza la información de la entidad.
          </p>
        </div>
      </div>
    </section>
  );
}
