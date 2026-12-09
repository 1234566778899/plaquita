import { IconAlert, IconCar, IconCheck, IconDoc, IconLock, IconSearch, IconShield, IconWrench } from "@/components/icons";
import { PlateBadge } from "@/components/plate-badge";
import { PlateSearch } from "@/components/plate-search";
import { StatusPill } from "@/components/report-ui";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { formatPrice, site } from "@/lib/config";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Includes />
        <HowItWorks />
        <Checklist />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}

function Hero() {
  return (
    <section id="consultar" className="paper-grain relative overflow-hidden scroll-mt-16">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 md:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="rise inline-flex items-center gap-2 rounded-full border border-line-2 bg-card px-3 py-1 text-xs font-medium text-ink-2">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" />
            Consulta vehicular por placa · Perú
          </p>
          <h1 className="rise rise-2 mt-6 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            Revisa la placa{" "}
            <span className="relative whitespace-nowrap">
              <span className="absolute inset-x-[-0.15em] bottom-[0.08em] top-[0.55em] -z-0 -rotate-1 rounded-sm bg-signal" />
              <span className="relative">antes</span>
            </span>{" "}
            de cerrar el trato.
          </h1>
          <p className="rise rise-3 mt-6 max-w-lg text-lg leading-relaxed text-ink-2">
            Datos del vehículo, SOAT y revisión técnica en un solo reporte claro. Para que el auto que te ofrecen sea el
            que dice ser.
          </p>
          <div className="rise rise-3 mt-9">
            <PlateSearch autoFocus />
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {["Resultado en segundos", "Pago seguro con Mercado Pago", "Sin crear cuenta"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <IconCheck width={16} height={16} className="text-ok" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <SampleReport />
      </div>
    </section>
  );
}

function SampleReport() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:mx-0" aria-label="Ejemplo de reporte">
      <div className="absolute -inset-x-4 top-8 bottom-[-1rem] -z-0 rotate-3 rounded-3xl border border-line bg-paper-2" />
      <div className="relative rounded-2xl border border-line bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">Reporte de ejemplo</p>
            <p className="mt-1 font-display text-2xl font-bold">Toyota Yaris</p>
            <p className="text-sm text-muted">Gris plata</p>
          </div>
          <PlateBadge plate="BXR482" size="sm" />
        </div>
        <dl className="mt-6 space-y-0 text-sm">
          {[
            ["SOAT", <StatusPill key="s" v={{ tone: "ok", label: "Vigente" }} />, "Rimac · vence en 4 meses"],
            ["Revisión técnica", <StatusPill key="r" v={{ tone: "warn", label: "Por vencer" }} />, "Vence en 18 días"],
            ["N° de serie / VIN", <span key="v" className="font-mono text-xs">9BRBD48E•••••3127</span>, "Compáralo con el chasis"],
          ].map(([label, value, hint]) => (
            <div key={label as string} className="flex items-center justify-between gap-4 border-t border-dashed border-line py-3.5">
              <dt>
                <span className="font-medium">{label}</span>
                <span className="block text-xs text-faint">{hint}</span>
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-2 flex items-center gap-2 rounded-lg bg-warn-soft px-3 py-2.5 text-xs font-medium text-warn">
          <IconAlert width={16} height={16} />
          Pide al vendedor pasar la revisión técnica antes de la compra.
        </div>
      </div>
    </div>
  );
}

function SectionHead({ id, eyebrow, title, intro }: { id?: string; eyebrow: string; title: string; intro?: string }) {
  return (
    <div id={id} className="max-w-2xl scroll-mt-24">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-signal-deep">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-[2.6rem] sm:leading-[1.08]">
        {title}
      </h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>}
    </div>
  );
}

function Includes() {
  const items = [
    {
      icon: <IconCar />,
      title: "Identidad del vehículo",
      text: "Marca, modelo, color, número de serie, VIN y motor según el registro. Compáralos con la tarjeta de propiedad y con lo grabado en el auto.",
      tag: "Detecta clonaciones",
    },
    {
      icon: <IconShield />,
      title: "SOAT",
      text: "Si tiene SOAT vigente, con qué aseguradora, número de póliza y fecha exacta de vencimiento.",
      tag: "Evita multas",
    },
    {
      icon: <IconWrench />,
      title: "Revisión técnica",
      text: "Último certificado, resultado de la inspección, vigencia y el historial de revisiones anteriores.",
      tag: "Estado mecánico",
    },
  ];
  return (
    <section className="border-y border-line bg-card/60">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <SectionHead
          id="incluye"
          eyebrow="Qué incluye"
          title="Lo que necesitas saber, sin recorrer cinco páginas del Estado."
          intro="Consultamos fuentes públicas por ti y lo ordenamos en un reporte que se entiende de un vistazo."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {items.map((it) => (
            <article key={it.title} className="flex flex-col rounded-2xl border border-line bg-card p-6 shadow-[var(--shadow-card)]">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink text-paper">{it.icon}</span>
              <h3 className="mt-5 font-display text-xl font-bold">{it.title}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-muted">{it.text}</p>
              <p className="mt-5 inline-flex w-fit rounded-full bg-paper-2 px-3 py-1 text-xs font-semibold text-ink-2">{it.tag}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-dashed border-line-2 p-5 text-sm text-muted">
          <span className="font-semibold text-ink">Por ahora no incluye</span> papeletas, gravámenes ni datos del
          propietario. Preferimos decírtelo antes de que pagues.
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: <IconSearch />, title: "Escribe la placa", text: "Te mostramos gratis la marca, el modelo y el color para que confirmes que es el vehículo correcto." },
    { icon: <IconLock />, title: "Desbloquea el reporte", text: `Pagas ${formatPrice()} con tarjeta, Yape o el medio que prefieras dentro de Mercado Pago.` },
    { icon: <IconDoc />, title: "Revisa y guarda", text: "El reporte completo aparece al instante. Guárdalo en PDF o vuelve a abrirlo con el mismo enlace." },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-24">
      <SectionHead id="como-funciona" eyebrow="Cómo funciona" title="Tres pasos. Menos de un minuto." />
      <ol className="mt-12 grid gap-8 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="relative">
            <div className="flex items-center gap-3">
              <span className="font-plate text-5xl font-bold leading-none text-line-2">0{i + 1}</span>
              <span className="h-px flex-1 bg-line" />
              <span className="text-ink-2">{s.icon}</span>
            </div>
            <h3 className="mt-5 font-display text-xl font-bold">{s.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Checklist() {
  const tips = [
    "El VIN del reporte coincide con el grabado en el parabrisas, el chasis y la tarjeta de propiedad.",
    "El color registrado es el mismo que ves. Si no, pregunta si hubo cambio de color inscrito.",
    "El número de motor coincide con el del bloque del motor.",
    "El SOAT está vigente y la revisión técnica aprobada, o el vendedor se compromete a renovarlos.",
    "Nunca adelantes dinero antes de ver el vehículo y sus documentos originales.",
  ];
  return (
    <section className="bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[0.9fr_1.1fr] md:py-24">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-signal">Guía rápida</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-[2.6rem] sm:leading-[1.08]">
            Antes de comprar un auto usado, comprueba esto.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-paper/70">
            El reporte te da los datos oficiales. Esta lista te ayuda a compararlos con lo que tienes al frente.
          </p>
        </div>
        <ul className="divide-y divide-paper/10 border-y border-paper/10">
          {tips.map((t) => (
            <li key={t} className="flex gap-4 py-4">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border border-paper/25">
                <IconCheck width={14} height={14} className="text-signal" />
              </span>
              <span className="leading-relaxed text-paper/90">{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-24">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <SectionHead
          id="precio"
          eyebrow="Precio"
          title="Un solo pago. Sin suscripciones."
          intro="Pagas solo por la placa que te interesa. La vista previa siempre es gratis, así confirmas el vehículo antes de pagar."
        />
        <div className="rounded-3xl border-2 border-ink bg-card p-8 shadow-[var(--shadow-card)]">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-xl font-bold">Reporte completo</p>
            <p className="rounded-full bg-signal px-3 py-1 text-xs font-bold">Precio de lanzamiento</p>
          </div>
          <p className="mt-5 flex items-baseline gap-2">
            <span className="font-display text-6xl font-extrabold tracking-tight">{formatPrice()}</span>
            <span className="text-muted">por placa</span>
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "Identidad completa: serie, VIN y motor",
              "Estado del SOAT y vencimiento",
              "Revisión técnica e historial",
              "Descarga en PDF y enlace para volver a verlo",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <IconCheck width={17} height={17} className="text-ok" />
                {t}
              </li>
            ))}
          </ul>
          <a
            href="#consultar"
            className="mt-8 flex h-13 items-center justify-center rounded-xl bg-ink font-display font-bold text-paper transition hover:bg-ink-2"
          >
            Consultar una placa
          </a>
          <p className="mt-3 text-center text-xs text-muted">Tarjeta, Yape y más medios vía Mercado Pago</p>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const qs = [
    {
      q: "¿De dónde sale la información?",
      a: "De registros públicos peruanos (registro vehicular, SOAT y revisiones técnicas) consultados a través de un proveedor de datos. No inventamos ni modificamos la información.",
    },
    {
      q: "¿La información está actualizada?",
      a: "Se consulta en el momento en que pides el reporte. Aun así, las fuentes oficiales pueden tardar en registrar cambios recientes, por eso siempre recomendamos revisar los documentos originales.",
    },
    {
      q: "¿Qué pasa si pago y no hay datos?",
      a: "Si el reporte no se puede generar por un problema nuestro o de la fuente, escríbenos con tu número de operación y te devolvemos el dinero.",
    },
    {
      q: "¿Puedo volver a ver mi reporte?",
      a: "Sí. El enlace de tu reporte queda activo: guárdalo en favoritos o descárgalo en PDF desde el mismo reporte.",
    },
    {
      q: "¿Muestran el nombre del dueño?",
      a: "No. Nos enfocamos en el estado del vehículo. Los datos de las personas están protegidos por la Ley de Protección de Datos Personales.",
    },
    {
      q: `¿${site.name} es una página del Estado?`,
      a: "No. Somos un servicio independiente que reúne información pública en un formato más fácil de leer.",
    },
  ];
  return (
    <section className="border-t border-line bg-card/60">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:py-24">
        <SectionHead id="preguntas" eyebrow="Preguntas frecuentes" title="Lo que todos preguntan." />
        <div className="divide-y divide-line border-y border-line">
          {qs.map(({ q, a }) => (
            <details key={q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line-2 text-lg leading-none transition group-open:rotate-45 group-open:bg-ink group-open:text-paper">
                  +
                </span>
              </summary>
              <p className="pb-5 pr-10 leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="paper-grain">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-5 py-20 text-center md:py-24">
        <h2 className="max-w-2xl font-display text-3xl font-extrabold tracking-[-0.02em] sm:text-5xl">
          ¿Te ofrecieron un auto? Revísalo ahora.
        </h2>
        <div className="mt-9 flex w-full justify-center text-left">
          <PlateSearch />
        </div>
      </div>
    </section>
  );
}
