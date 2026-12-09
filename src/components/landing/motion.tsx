"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PlateSearch } from "@/components/plate-search";

/** Aparece con un desplazamiento suave cuando entra en pantalla. */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export type StoryStep = {
  eyebrow: string;
  title: [string, string];
  text: string;
  sources: string;
  /** Etiqueta sobre el auto: posición en % del contenedor de la imagen. */
  chip: { label: string; value: string; x: number; y: number };
};

/**
 * Historia con el auto fijo: a la izquierda el auto (sticky) con etiquetas que se encienden;
 * a la derecha, bloques de texto. El bloque visible decide qué etiqueta se resalta.
 */
export function Story({ steps }: { steps: StoryStep[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
      <div className="sticky top-16 z-0 -mx-5 bg-white/90 px-5 py-4 backdrop-blur lg:top-0 lg:mx-0 lg:flex lg:h-dvh lg:items-center lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
        <div className="relative mx-auto w-full max-w-[40rem]">
          <Image
            src="/car.png"
            alt="Auto ilustrativo"
            width={1536}
            height={1024}
            className="h-auto w-full select-none"
            priority={false}
          />
          {steps.map((s, i) => (
            <div
              key={s.chip.label}
              className={`absolute hidden -translate-x-1/2 -translate-y-full transition-all duration-500 sm:block ${
                i === active ? "opacity-100" : "opacity-0 translate-y-[-80%]"
              }`}
              style={{ left: `${s.chip.x}%`, top: `${s.chip.y}%` }}
              aria-hidden={i !== active}
            >
              <div className="rounded-xl border border-line bg-white/95 px-3.5 py-2.5 shadow-[0_18px_40px_-20px_rgb(11_13_18/0.45)] backdrop-blur">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">{s.chip.label}</p>
                <p className="mt-0.5 text-sm font-semibold">{s.chip.value}</p>
              </div>
              <div className="mx-auto h-6 w-px bg-accent/50" />
              <div className="mx-auto h-2 w-2 rounded-full bg-accent ring-4 ring-accent/20" />
            </div>
          ))}
          <div className="mt-2 flex justify-center gap-1.5 lg:hidden">
            {steps.map((s, i) => (
              <span key={s.chip.label} className={`h-1.5 rounded-full transition-all ${i === active ? "w-6 bg-accent" : "w-1.5 bg-line-2"}`} />
            ))}
          </div>
        </div>
      </div>

      <div>
        {steps.map((s, i) => (
          <div
            key={s.eyebrow}
            data-i={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={`flex min-h-[70vh] flex-col justify-center py-10 transition-opacity duration-500 lg:min-h-dvh ${
              i === active ? "opacity-100" : "opacity-35"
            }`}
          >
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-faint">{s.eyebrow}</p>
            <h3 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl">
              {s.title[0]}
              <br />
              <span className="text-accent">{s.title[1]}</span>
            </h3>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{s.text}</p>
            <p className="mt-4 text-sm text-accent">{s.sources}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Barra inferior fija con el buscador, visible después del hero (como un "dock"). */
export function StickyBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const end = document.getElementById("cta-final");
      const pastHero = window.scrollY > window.innerHeight * 0.9;
      const nearEnd = end ? end.getBoundingClientRect().top < window.innerHeight : false;
      setShow(pastHero && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/85 backdrop-blur-xl transition-transform duration-500 ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-3">
        <div className="hidden md:block">
          <p className="text-sm font-semibold">Antes de comprar.</p>
          <p className="text-xs text-muted">
            Conoce su historia.{" "}
            <Link href="/ejemplo" className="text-accent hover:underline">
              Ver un ejemplo
            </Link>
          </p>
        </div>
        <PlateSearch variant="compact" />
      </div>
    </div>
  );
}
