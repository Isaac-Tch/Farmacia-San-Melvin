import { Logo } from "@/components/brand/logo";

type AuthCardProps = {
  children: React.ReactNode;
};

export function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#134e4a_0%,#082f2c_55%,#041b1a_100%)]">
      <div className="pointer-events-none absolute -left-40 -bottom-56 h-[680px] w-[680px] rounded-full border-[120px] border-[#0b7d70]/20" />
      <div className="pointer-events-none absolute -right-40 -top-52 h-[640px] w-[640px] rounded-full border-[110px] border-[#0b7d70]/20" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#0fa596]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 right-[18%] h-64 w-64 rounded-full bg-[#0a7f72]/20 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1200px] flex-col px-5 py-7 sm:px-8 lg:px-10">
        <Logo variant="light" size="large" />

        <div className="flex flex-1 items-center justify-center py-10 sm:py-12">
          <div className="w-full max-w-[620px] rounded-[24px] border border-white/10 bg-white/[0.045] p-6 shadow-[0_40px_100px_-50px_rgba(0,0,0,0.75)] backdrop-blur-[2px] sm:p-10">
            {children}
          </div>
        </div>

        <p className="pb-2 text-center text-[13.5px] leading-4 text-white/40">
          © 2026 Farmacia San Melvin. Todos los derechos reservados.
        </p>
      </div>
    </div>
  );
}
