import Image from "next/image";
import Link from "next/link";

import ferreMovilLogo from "@/public/FerreMovilLogoHorizontal.png";

type BrandMarkProps = {
  className?: string;
};

export function BrandMark({ className = "" }: BrandMarkProps) {
  return (
    <Link
      href="/"
      className={`inline-flex min-h-11 shrink-0 items-center rounded-sm ${className}`}
      aria-label="Ferre Móvil, ir al inicio"
    >
      <Image
        src={ferreMovilLogo}
        alt=""
        aria-hidden="true"
        className="h-10 w-auto object-contain sm:h-12"
        sizes="(min-width: 640px) 144px, 120px"
      />
    </Link>
  );
}
