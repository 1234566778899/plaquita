import Link from "next/link";
import { site, whatsappLink } from "@/lib/config";
import { Logo } from "./logo";

export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        {!minimal && (
          <nav className="hidden items-center gap-7 text-sm text-muted md:flex" aria-label="Principal">
            <Link href="/#por-que" className="transition-colors hover:text-ink">Por qué consultar</Link>
            <Link href="/#reporte" className="transition-colors hover:text-ink">El reporte</Link>
            <Link href="/#precio" className="transition-colors hover:text-ink">Precio</Link>
            <Link href="/#preguntas" className="transition-colors hover:text-ink">Preguntas</Link>
            <Link href="/ejemplo" className="transition-colors hover:text-ink">Ver ejemplo</Link>
          </nav>
        )}
        <Link
          href="/#consultar"
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1c48c4]"
        >
          Consultar placa
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const wa = whatsappLink(`Hola, tengo una consulta sobre ${site.name}`);
  return (
    <footer className="no-print mt-auto border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo className="h-7 w-auto" />
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Reúne información pública de vehículos en un solo reporte, fácil de leer, para que compres con más
            tranquilidad.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-medium">Legal</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li><Link className="hover:text-ink" href="/terminos">Términos y condiciones</Link></li>
            <li><Link className="hover:text-ink" href="/privacidad">Política de privacidad</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-medium">Ayuda</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li><Link className="hover:text-ink" href="/#preguntas">Preguntas frecuentes</Link></li>
            {wa && <li><a className="hover:text-ink" href={wa} target="_blank" rel="noopener">WhatsApp</a></li>}
            {site.supportEmail && (
              <li><a className="hover:text-ink" href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a></li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs leading-relaxed text-faint">
          {site.name} es un servicio independiente. No está afiliado a SUNARP, al MTC, a la SBS, al SAT, a SUTRAN ni a
          ninguna aseguradora. La información proviene de registros públicos consultados a través de proveedores de datos y
          puede tener retrasos o errores de la fuente original. Verifica siempre los documentos originales antes de
          comprar.
          {(site.legalName || site.ruc) && (
            <span className="mt-2 block">
              {site.legalName || site.name}
              {site.ruc && ` · RUC ${site.ruc}`} · Lima, Perú
            </span>
          )}
        </p>
      </div>
    </footer>
  );
}
