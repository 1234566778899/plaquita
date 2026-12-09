import Link from "next/link";
import { IconAlert, IconCar, IconCheck, IconClock, IconDoc, IconLock, IconSearch, IconShield, IconWrench } from "@/components/icons";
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
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-12 md:pt-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="rise inline-flex items-center gap-2 rounded-full border border-line-2 bg-card px-3 py-1 text-xs font-medium text-ink-2">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" />
            Datos de registros públicos del Perú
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
            Papeletas, orden de captura, alerta de robo, siniestros, SOAT y revisión técnica en un solo reporte claro, con PDF incluido. Para que el auto que te
            ofrecen sea el que dice ser.
          </p>
          <div className="rise rise-3 mt-9">
            <PlateSearch autoFocus />
          </div>
          <p className="mt-1 text-sm text-muted">
            ¿Quieres ver qué recibes?{" "}
            <Link href="/ejemplo" className="font-medium text-ink underline underline-offset-4 hover:text-signal-deep">
              Mira un reporte de ejemplo
            </Link>
          </p>
        </div>
        <PhoneMockup />
      </div>
      <TrustStrip />
    </section>
  );
}

function TrustStrip() {
  const items = [
    { icon: <IconShield width={20} height={20} />, t: "Pago seguro", d: "Procesado por Mercado Pago" },
    { icon: <IconClock width={20} height={20} />, t: "En segundos", d: "Resultado al instante" },
    { icon: <IconDoc width={20} height={20} />, t: "PDF incluido", d: "Descárgalo y compártelo" },
    { icon: <IconCheck width={20} height={20} />, t: "Devolución", d: "Si no podemos generarlo" },
  ];
  return (
    <div className="border-y border-line bg-card/70">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-5 md:grid-cols-4">
        {items.map((i) => (
          <li key={i.t} className="flex items-center gap-3 py-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-paper">{i.icon}</span>
            <span>
              <span className="block font-display font-bold leading-tight">{i.t}</span>
              <span className="block text-xs text-muted">{i.d}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Celular con un reporte de ejemplo: muestra el producto antes de pagar. */
function PhoneMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[22rem] lg:mr-0" aria-label="Ejemplo de reporte en el celular">
      <div className="absolute left-1/2 top-1/2 -z-0 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/35 blur-3xl" />

      <div className="relative mx-auto w-[18.5rem] rounded-[2.8rem] bg-ink p-2.5 shadow-[0_40px_80px_-30px_rgb(17_21_25/0.6)]">
        <div className="relative overflow-hidden rounded-[2.2rem] bg-paper">
          <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-ink" />
          <div className="px-4 pb-5 pt-10">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Reporte completo</span>
              <span className="rounded-full bg-signal/40 px-2 py-0.5 text-[9px] font-semibold text-signal-deep">Ejemplo</span>
            </div>
            <div className="mt-3 flex justify-center">
              <PlateBadge plate="BXR482" size="md" />
            </div>
            <p className="mt-3 text-center font-display text-xl font-extrabold">Chevrolet Sail</p>
            <p className="text-center text-xs text-muted">Azul oscuro</p>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-ok/25 bg-ok-soft/70 p-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ok text-white">
                <IconCheck width={18} height={18} />
              </span>
              <div>
                <p className="text-xs font-bold text-ok">Sin alertas graves</p>
                <p className="text-[10px] text-ink-2">1 punto a revisar</p>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {[
                { l: "SOAT", d: "La Positiva · vence en 12 días", v: <StatusPill v={{ tone: "warn", label: "Por vencer" }} /> },
                { l: "Revisión técnica", d: "Aprobada · vence en 5 meses", v: <StatusPill v={{ tone: "ok", label: "Vigente" }} /> },
                { l: "VIN", d: "Coincide con la serie", v: <span className="font-mono text-[10px]">9BR•••R482</span> },
              ].map((r) => (
                <div key={r.l} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold">{r.l}</p>
                    <p className="text-[10px] text-faint">{r.d}</p>
                  </div>
                  {r.v}
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-ink py-2.5 text-xs font-semibold text-paper">
              <IconDoc width={14} height={14} /> Descargar PDF
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -left-20 top-[13.5rem] hidden rotate-[-4deg] rounded-xl border border-line bg-card px-3 py-2 text-xs font-semibold shadow-[var(--shadow-card)] sm:block">
        <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-ok" /> Revisión técnica al día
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
      title: "Identidad y registro",
      text: "Marca, modelo, año, color, serie, VIN y motor, más el estado registral en SUNARP. Compáralos con la tarjeta de propiedad y con el auto.",
      tag: "Detecta clonaciones",
    },
    {
      icon: <IconLock />,
      title: "Robo y orden de captura",
      text: "Si SUNARP tiene una alerta de robo y si el SAT de Lima registra una orden de captura sobre el vehículo.",
      tag: "Evita comprar un problema",
    },
    {
      icon: <IconDoc />,
      title: "Papeletas y deudas",
      text: "Papeletas del SAT de Lima, SUTRAN y Callao, con montos, más impuesto vehicular pendiente en el SAT.",
      tag: "Deudas que se heredan",
    },
    {
      icon: <IconShield />,
      title: "SOAT y siniestros",
      text: "SOAT vigente con aseguradora y vencimiento, historial de pólizas y siniestros de los últimos 5 años según la SBS.",
      tag: "Historial de choques",
    },
    {
      icon: <IconWrench />,
      title: "Revisión técnica",
      text: "Último certificado, resultado de la inspección, vigencia y el historial de revisiones anteriores.",
      tag: "Estado mecánico",
    },
    {
      icon: <IconAlert />,
      title: "Alertas claras",
      text: "Todo lo importante resumido arriba, en rojo o ámbar, para que no se te pase nada antes de pagar por el auto.",
      tag: "En un vistazo",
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
          <span className="font-semibold text-ink">No incluye</span> nombres de propietarios (son datos personales) ni el
          detalle de gravámenes, que solo da el certificado oficial de SUNARP. Preferimos decírtelo antes de que pagues.
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: <IconSearch />, title: "Escribe la placa", text: "Ingresa la placa del vehículo que te interesa. No necesitas crear una cuenta." },
    { icon: <IconLock />, title: "Desbloquea el reporte", text: `Pagas ${formatPrice()} de forma segura con Mercado Pago: tarjeta o saldo de tu cuenta.` },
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
          intro="Pagas solo por la placa que te interesa. Antes de comprar puedes ver un reporte de ejemplo, para que sepas exactamente qué recibes."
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
          <p className="mt-3 text-center text-xs text-muted">
            Pago seguro con Mercado Pago ·{" "}
            <Link href="/ejemplo" className="underline underline-offset-2 hover:text-ink">
              ver ejemplo
            </Link>
          </p>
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
