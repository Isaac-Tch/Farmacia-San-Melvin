import Image from "next/image";
import Link from "next/link";

type LogoSize = "compact" | "default" | "large";

type LogoProps = {
  href?: string;
  variant?: "default" | "light";
  compact?: boolean;
  size?: LogoSize;
  className?: string;
};

const sizeStyles: Record<
  LogoSize,
  { mark: string; label: string; name: string; gap: string }
> = {
  compact: {
    mark: "h-9 w-9",
    label: "text-[10.5px] tracking-[0.26em]",
    name: "text-[22px] tracking-[-0.035em]",
    gap: "gap-2",
  },
  default: {
    mark: "h-11 w-11",
    label: "text-[11.5px] tracking-[0.3em]",
    name: "text-[27px] tracking-[-0.04em]",
    gap: "gap-2.5",
  },
  large: {
    mark: "h-[62px] w-[62px]",
    label: "text-[13.5px] tracking-[0.3em]",
    name: "text-[36px] tracking-[-0.045em]",
    gap: "gap-3",
  },
};

function LogoMark({
  className = "",
  sizes = "44px",
}: {
  className?: string;
  sizes?: string;
}) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <Image
        src="/brand/san-melvin-mascot.png"
        alt=""
        fill
        sizes={sizes}
        priority
        className="object-contain drop-shadow-[0_7px_12px_rgba(3,46,43,0.22)]"
      />
    </span>
  );
}

export function Logo({
  href = "/",
  variant = "default",
  compact = false,
  size,
  className = "",
}: LogoProps) {
  const light = variant === "light";
  const resolvedSize: LogoSize = size ?? (compact ? "compact" : "default");
  const styles = sizeStyles[resolvedSize];

  return (
    <Link
      href={href}
      className={`group inline-flex items-center ${styles.gap} ${className}`}
      aria-label="Farmacia San Melvin — Inicio"
    >
      <LogoMark
        className={styles.mark}
        sizes={
          resolvedSize === "large"
            ? "62px"
            : resolvedSize === "compact"
              ? "36px"
              : "44px"
        }
      />
      <span className="flex flex-col">
        <span
          className={`font-sans font-extrabold uppercase leading-none ${styles.label} ${
            light ? "text-[#2ee6c8]" : "text-brand"
          }`}
        >
          Farmacia
        </span>
        <span
          className={`mt-1 font-sans font-extrabold leading-[0.95] ${styles.name} ${
            light ? "text-white" : "text-navy"
          }`}
        >
          San Melvin<span className="text-coral">.</span>
        </span>
      </span>
    </Link>
  );
}

export function LogoMarkOnly({ className = "" }: { className?: string }) {
  return <LogoMark className={className} />;
}
