import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Icon, type IconName } from "@/components/ui/icons";

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    icon: "instagram" as IconName,
    className:
      "bg-[linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)]",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/",
    icon: "tiktok" as IconName,
    className: "bg-black",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    icon: "facebook" as IconName,
    className: "bg-[#1877f2]",
  },
];

const features: { icon: IconName; label: string }[] = [
  { icon: "shield", label: "Compra segura" },
  { icon: "truck", label: "Envíos a todo el país" },
  { icon: "headset", label: "Atención personalizada" },
];

type AuthSplitProps = {
  video: string;
  poster: string;
  videoLabel: string;
  children: React.ReactNode;
};

export function AuthSplit({
  video,
  poster,
  videoLabel,
  children,
}: AuthSplitProps) {
  const resolvedVideo =
    video === "/videos/auth-login.mp4" ? "/videos/auth-login1.mp4" : video;

  return (
    <div className="min-h-screen bg-[#041b1a] lg:grid lg:grid-cols-[1.16fr_1fr]">
      <aside className="relative hidden min-h-screen overflow-hidden lg:block">
        <video
          key={resolvedVideo}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={poster}
          aria-label={videoLabel}
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={resolvedVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,27,26,0.72)_0%,rgba(4,27,26,0.28)_42%,rgba(4,27,26,0.88)_100%)]" />
        <div className="absolute inset-0 bg-[#041b1a]/20" />
        <div className="absolute right-[-16%] top-[-32%] h-140 w-140 rounded-full bg-[#19a093]/10 blur-3xl" />
        <div className="absolute -left-24 bottom-[18%] h-72 w-72 rounded-full bg-[#0b8f82]/25 blur-3xl" />

        <div className="relative z-10 flex min-h-screen flex-col p-10 xl:p-14">
          <Logo variant="light" size="large" href="/" />

          <div className="my-auto max-w-150 py-12">
            <h1 className="font-sans text-[clamp(2.9rem,4.5vw,4.35rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-white">
              Cuídate bien
              <br />
              empieza por
              <br />
              <span className="text-[#2ee6c8]">sentirte</span>
              <br />
              escuchado<span className="text-coral">.</span>
            </h1>
            <p className="mt-6 text-[clamp(1rem,1.25vw,1.35rem)] font-medium text-white/60">
              Tu salud, nuestra prioridad.
            </p>
          </div>

          <div className="grid max-w-152.5 grid-cols-3 divide-x divide-white/10 rounded-2xl bg-white/9 px-2 py-5 backdrop-blur-md">
            {features.map((feature) => (
              <div
                key={feature.label}
                className="flex flex-col items-center gap-2.5 px-3 text-center"
              >
                <Icon
                  name={feature.icon}
                  size={30}
                  className="text-[#2ee6c8]"
                  strokeWidth={1.5}
                />
                <span className="max-w-27.5 text-[15px] font-semibold leading-4 text-white/90">
                  {feature.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <main className="relative flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top_left,#134e4a_0%,#082f2c_55%,#041b1a_100%)] px-5 py-5 sm:px-9 sm:py-7 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between lg:hidden">
          <Logo variant="light" size="compact" href="/" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-[14px] font-semibold text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            Ir a la tienda
            <Icon name="arrow-up-right" size={12} />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10 sm:py-12">
          <div className="w-full max-w-107.5">{children}</div>
        </div>

        <footer className="flex flex-col items-center gap-4 pt-6">
          <p className="text-center text-[14px] leading-4 text-white/40">
            © 2026 Farmacia San Melvin. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className={`auth-social ${social.className}`}
              >
                <Icon name={social.icon} size={18} />
              </a>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}

