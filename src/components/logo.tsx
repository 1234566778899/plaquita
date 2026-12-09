import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/config";
import mark from "../../public/brand-mark.png";

export function Logo({ size = "md" }: { size?: "md" | "sm" }) {
  const sm = size === "sm";
  const px = sm ? 30 : 34;
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label={`${site.name}, inicio`}>
      <Image
        src={mark}
        alt=""
        width={px}
        height={px}
        priority
        className="drop-shadow-[0_6px_12px_rgb(36_87_230/0.35)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
      />
      <span className={`font-display font-bold tracking-[-0.045em] text-ink ${sm ? "text-xl" : "text-[1.5rem]"}`}>
        Plaqu<span className="text-accent">ita</span>
      </span>
    </Link>
  );
}
