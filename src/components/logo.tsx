import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/config";
import logo from "../../public/logo.png";

export function Logo({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <Link href="/" className="inline-flex items-center transition-opacity hover:opacity-80" aria-label={`${site.name}, inicio`}>
      <Image src={logo} alt={site.name} priority className={className} sizes="200px" />
    </Link>
  );
}
