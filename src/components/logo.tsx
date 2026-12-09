import Link from "next/link";
import { BrandMark } from "@/lib/brand";
import { site } from "@/lib/config";

export function Logo({ size = "md" }: { size?: "md" | "sm" }) {
  const sm = size === "sm";
  return (
    <Link href="/" className="inline-flex items-center gap-2 transition-opacity hover:opacity-80" aria-label={`${site.name}, inicio`}>
      <BrandMark size={sm ? 26 : 30} />
      <span className={`font-display font-semibold tracking-[-0.04em] text-ink ${sm ? "text-xl" : "text-[1.4rem]"}`}>{site.name}</span>
    </Link>
  );
}
