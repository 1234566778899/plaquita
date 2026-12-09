import Image from "next/image";
import Link from "next/link";
import { IconArrow, IconCheck, IconDoc } from "@/components/icons";
import { Reveal, StickyBar, Story, type StoryStep } from "@/components/landing/motion";
import { PlateBadge } from "@/components/plate-badge";
import { PlateSearch } from "@/components/plate-search";
import { StatusPill } from "@/components/report-ui";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { formatPrice, site } from "@/lib/config";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="bg-white">
        <Hero />
        <StorySection />
        <Details />
        <ReportPreview />
        <Steps />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <StickyBar />
    </>
  );
}

/* ------------------------------------------------------------------ */

function Headline({ a, b, className = "" }: { a: string; b: string; className?: string }) {
  return (
    <h2 className={`font-display font-semibold leading-[0.98] tracking-[-0.045em] ${className}`}>
      {a}
      <br />
      <span className="text-accent">{b}</span>
    </h2>
  );
}

function Hero() {
  return (
    <section id="consultar" className="relative overflow-hidden scroll-mt-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[38rem] bg-[radial-gradient(60%_60%_at_50%_0%,#eef2fd_0%,rgba(255,255,255,0)_70%)]" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 pt-14 text-center md:pt-20">
        <p className="rise inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-2">
          <span className="h-1.5 w-1.5 rounded-full bg-ok" />
          Consulta por placa · sin descargar nada
        </p>
        <h1 className="rise rise-2 mt-6 font-display text-[3.4rem] font-semibold leading-[0.95] tracking-[-0.05em] sm:text-7xl md:text-[6.2rem]">
          Más datos.
          <br />
          <span className="text-accent">Menos dudas.</span>
        </h1>
        <p className="rise rise-3 mt-6 max-w-xl text-lg leading-relaxed text-muted">
          Te gusta lo que ves. Antes de dar el sí, conoce lo que hay detrás: papeletas, robo, captura, siniestros, SOAT
          y revisión técnica en un solo reporte.
        </p>

        <div className="rise rise-3 relative mt-9 flex w-full flex-col items-center text-left">
          <PlateSearch />
          <p className="mt-1 text-sm text-muted">
            ¿Qué recibes?{" "}
            <Link href="/ejemplo" className="font-medium text-accent hover:underline">
              Mira un reporte de ejemplo →
            </Link>
          </p>
        </div>
        <div className="relative -mt-2 w-full max-w-4xl">
          <Image
            src="/car.png"
            alt="Auto ilustrativo"
            width={1536}
            height={1024}
            priority
            className="mx-auto h-auto w-full max-w-[52rem] select-none"
          />
        </div>

        <p className="mb-10 mt-2 text-xs text-faint">Imagen ilustrativa. La cobertura depende de cada vehículo y fuente.</p>
      </div>
    </section>
  );
}

const storySteps: StoryStep[] = [
  {
    eyebrow: "De dónde viene",
    title: ["Cada vehículo", "tiene una historia."],
    text: "Marca, modelo, año, serie, VIN y motor según SUNARP, con su estado registral. Compáralos con la tarjeta de propiedad y con lo grabado en el auto.",
    sources: "SUNARP · Registro vehicular",
    chip: { label: "SUNARP", value: "Su registro.", x: 30, y: 30 },
  },
  {
    eyebrow: "Qué tiene pendiente",
    title: ["Que las sorpresas", "no lleguen después."],
    text: "Papeletas e infracciones con montos, e impuesto vehicular pendiente. Identifica lo que debe y conversa con el vendedor antes de pagar.",
    sources: "SAT Lima · SUTRAN · Callao",
    chip: { label: "SAT · SUTRAN · Callao", value: "Sus papeletas.", x: 26, y: 66 },
  },
  {
    eyebrow: "Si está limpio",
    title: ["Que no te vendan", "un problema."],
    text: "Revisamos si SUNARP registra una alerta de robo y si el SAT de Lima tiene una orden de captura sobre el vehículo.",
    sources: "SUNARP · SAT Lima",
    chip: { label: "Robo · Captura", value: "Sus alertas.", x: 62, y: 28 },
  },
  {
    eyebrow: "Qué necesitas revisar",
    title: ["Sus documentos,", "al día."],
    text: "SOAT vigente con aseguradora y vencimiento, siniestros de los últimos 5 años y la última revisión técnica con su historial.",
    sources: "SOAT · SBS · Revisión técnica",
    chip: { label: "SOAT · SBS · ITV", value: "Sus documentos.", x: 72, y: 56 },
  },
];

function StorySection() {
  return (
    <section id="por-que" className="relative scroll-mt-16 border-t border-line bg-white">
      <Story steps={storySteps} />
    </section>
  );
}

function Details() {
  const rows = [
    { t: "De dónde viene.", d: "Características, año y estado registral del vehículo. No mostramos nombres de propietarios.", s: "SUNARP" },
    { t: "Si fue robado.", d: "Alerta de robo registrada y orden de captura vigente en la provincia de Lima.", s: "SUNARP · SAT Lima" },
    { t: "Qué tiene pendiente.", d: "Papeletas, infracciones e impuesto vehicular que conviene conversar con el vendedor.", s: "SAT Lima · SUTRAN · Callao" },
    { t: "Si tuvo choques.", d: "Siniestros cubiertos por el SOAT en los últimos 5 años, e historial de pólizas.", s: "SBS · SOAT" },
    { t: "Qué necesitas revisar.", d: "SOAT y revisión técnica vigentes. Acompaña los datos con una revisión mecánica.", s: "SOAT · Inspección técnica" },
  ];
  return (
    <section id="reporte" className="scroll-mt-16 border-t border-line bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
        <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
          <Headline a="Mira más allá" b="de lo que ves." className="text-5xl sm:text-6xl md:text-7xl" />
          <p className="max-w-md text-lg leading-relaxed text-muted md:justify-self-end">
            Un auto puede verse impecable y tener deudas, alertas o documentos por revisar antes de comprar.
          </p>
        </Reveal>
        <div className="mt-14 border-t border-line-2">
          {rows.map((r, i) => (
            <Reveal key={r.t} delay={i * 60}>
              <div className="grid gap-3 border-b border-line-2 py-8 md:grid-cols-2 md:gap-10">
                <h3 className="font-display text-2xl font-medium tracking-[-0.02em] md:text-3xl">{r.t}</h3>
                <div>
                  <p className="text-lg leading-relaxed text-ink-2">{r.d}</p>
                  <p className="mt-2 text-sm text-accent">{r.s}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-16 grid gap-6 md:grid-cols-2">
          <p className="font-display text-3xl font-medium leading-tight tracking-[-0.03em] md:text-4xl">
            Que tenga tu estilo.
            <br />
            Que conozcas su historia.
          </p>
          <p className="text-lg leading-relaxed text-muted">
            Para moverte, para trabajar o para tu próximo negocio. Antes de invertir en ese vehículo, revisa sus
            antecedentes y conversa con el vendedor con más información.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function ReportPreview() {
  return (
    <section className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 py-24 md:grid-cols-2 md:py-32">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-faint">El reporte</p>
          <Headline a="Todo en una pantalla." b="Fuente por fuente." className="mt-3 text-5xl sm:text-6xl" />
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Las alertas importantes arriba, en rojo o ámbar. Debajo, el detalle de cada fuente y el PDF para guardarlo o
            compartirlo. Antes de pagar, puedes explorar un reporte de ejemplo.
          </p>
          <Link href="/ejemplo" className="group mt-8 inline-flex items-center gap-2 font-medium text-accent">
            <span className="border-b border-accent/40 pb-0.5 group-hover:border-accent">Explorar el reporte de ejemplo</span>
            <IconArrow className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <Reveal delay={120}>
          <PhoneMockup />
        </Reveal>
      </div>
    </section>
  );
}

/** Celular con un reporte de ejemplo: muestra el producto antes de pagar. */
function PhoneMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[22rem]" aria-label="Ejemplo de reporte en el celular">
      <div className="absolute left-1/2 top-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-3xl" />
      <div className="relative mx-auto w-[18.5rem] rotate-[-2deg] rounded-[2.8rem] bg-ink p-2.5 shadow-[0_40px_80px_-30px_rgb(11_13_18/0.55)]">
        <div className="relative overflow-hidden rounded-[2.2rem] bg-paper">
          <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-ink" />
          <div className="px-4 pb-5 pt-10">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Reporte completo</span>
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[9px] font-semibold text-accent">Ejemplo</span>
            </div>
            <div className="mt-3 flex justify-center">
              <PlateBadge plate="BXR482" size="md" />
            </div>
            <p className="mt-3 text-center font-display text-xl font-semibold tracking-tight">Chevrolet Sail 2018</p>
            <p className="text-center text-xs text-muted">Azul oscuro</p>

            <div className="mt-4 rounded-2xl border border-bad/20 bg-bad-soft/60 p-3">
              <p className="text-xs font-bold text-bad">2 puntos importantes</p>
              <p className="mt-0.5 text-[10px] text-ink-2">1 papeleta · 1 siniestro</p>
            </div>

            <div className="mt-3 space-y-2">
              {[
                { l: "Robo y captura", d: "SUNARP · SAT Lima", v: <StatusPill v={{ tone: "ok", label: "Sin alertas" }} /> },
                { l: "Papeletas", d: "SAT Lima · S/ 462.00", v: <StatusPill v={{ tone: "bad", label: "1" }} /> },
                { l: "SOAT", d: "La Positiva · vence en 12 días", v: <StatusPill v={{ tone: "warn", label: "Por vencer" }} /> },
                { l: "Revisión técnica", d: "Aprobada", v: <StatusPill v={{ tone: "ok", label: "Vigente" }} /> },
              ].map((r) => (
                <div key={r.l} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold">{r.l}</p>
                    <p className="text-[10px] text-faint">{r.d}</p>
                  </div>
                  {r.v}
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-xs font-semibold text-white">
              <IconDoc width={14} height={14} /> Descargar PDF
            </div>
          </div>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-faint">Reporte de ejemplo con datos ficticios.</p>
    </div>
  );
}

function Steps() {
  const steps = [
    { t: "Escribe la placa.", d: "Aquí mismo, en la web. Sin descargar apps ni crear una cuenta." },
    { t: "Paga una sola vez.", d: `${formatPrice()} con Mercado Pago: tarjeta o saldo de tu cuenta. Sin suscripciones.` },
    { t: "Conoce su historia.", d: "El reporte aparece al instante. Descárgalo en PDF o vuelve a abrirlo con el mismo enlace." },
  ];
  return (
    <section id="precio" className="scroll-mt-16 border-t border-line bg-paper">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 md:grid-cols-2 md:py-32">
        <Reveal>
          <Headline a="Tu próxima compra." b="Tu siguiente paso." className="text-5xl sm:text-6xl" />
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-muted">Empieza con la placa. La información cambia la conversación.</p>
          <div className="mt-10 inline-flex items-baseline gap-3 rounded-2xl border border-line bg-white px-6 py-5 shadow-[0_20px_40px_-32px_rgb(11_13_18/0.5)]">
            <span className="font-display text-5xl font-semibold tracking-[-0.04em]">{formatPrice()}</span>
            <span className="text-sm text-muted">
              por placa
              <br />
              pago único
            </span>
          </div>
          <ul className="mt-6 space-y-2 text-sm text-ink-2">
            {["Pago seguro con Mercado Pago", "PDF incluido", "Devolución si no podemos generarlo"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <IconCheck width={16} height={16} className="text-ok" />
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
        <ol>
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 80}>
              <li className="grid grid-cols-[3rem_1fr] border-b border-line-2 py-7 first:pt-0">
                <span className="font-display text-3xl font-medium text-accent">{i + 1}.</span>
                <div>
                  <h3 className="font-display text-xl font-semibold">{s.t}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted">{s.d}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Faq() {
  const qs = [
    {
      q: "¿De dónde viene la información?",
      a: "De registros públicos peruanos (SUNARP, SAT de Lima, SUTRAN, Municipalidad del Callao, SBS, SOAT y revisiones técnicas), consultados a través de proveedores de datos. No inventamos ni modificamos la información.",
    },
    {
      q: "¿Necesito descargar una app o crear una cuenta?",
      a: "No. Todo funciona desde la web, en el celular o la computadora: escribes la placa, pagas y ves el reporte.",
    },
    {
      q: "¿La información está actualizada?",
      a: "Se consulta en el momento en que pides el reporte. Aun así, las fuentes oficiales pueden tardar en registrar cambios recientes; revisa siempre los documentos originales.",
    },
    {
      q: "¿Muestran el nombre del dueño o los gravámenes?",
      a: "No mostramos nombres: son datos personales protegidos por ley. El detalle de gravámenes solo lo da el certificado oficial de SUNARP; mostramos las anotaciones registrales cuando existen.",
    },
    {
      q: "¿El reporte garantiza que el vehículo está en buen estado?",
      a: "No. Reúne antecedentes de registros públicos. Acompáñalo siempre con una revisión mecánica y de documentos.",
    },
    {
      q: "¿Qué pasa si pago y no hay datos?",
      a: "Si el reporte no se puede generar por un problema nuestro o de la fuente, escríbenos con tu número de operación y te devolvemos el dinero.",
    },
    {
      q: "¿Dónde veo los reportes que ya tengo?",
      a: "En el enlace que recibes al pagar: queda activo. Guárdalo en favoritos o descarga el PDF desde el mismo reporte.",
    },
    {
      q: `¿${site.name} es una página del Estado?`,
      a: "No. Somos un servicio independiente que reúne información pública en un formato más fácil de leer.",
    },
  ];
  return (
    <section id="preguntas" className="scroll-mt-16 border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[0.9fr_1.1fr] md:py-32">
        <Reveal>
          <h2 className="font-display text-5xl font-semibold tracking-[-0.045em] sm:text-6xl">Hablemos claro.</h2>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted">Qué incluye tu consulta y qué puedes esperar de ella.</p>
          <Link href="/ejemplo" className="mt-6 inline-flex items-center gap-2 font-medium text-accent hover:underline">
            Ver un reporte de ejemplo <IconArrow />
          </Link>
        </Reveal>
        <div className="border-t border-line">
          {qs.map(({ q, a }) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[1.05rem] font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <span className="text-2xl font-light leading-none text-muted transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-10 leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section id="cta-final" className="relative overflow-hidden border-t border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-5 pb-24 pt-24 text-center md:pt-32">
        <Reveal>
          <Headline a="Antes de comprar." b="Conoce su historia." className="text-5xl sm:text-6xl md:text-7xl" />
        </Reveal>
        <div className="mt-12 flex w-full justify-center text-left">
          <PlateSearch />
        </div>
      </div>
    </section>
  );
}
