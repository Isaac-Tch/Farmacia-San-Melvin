import { Icon } from "@/components/ui/icons";

export default function AdminLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando panel administrativo"
      className="space-y-4 sm:space-y-5"
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="space-y-2.5">
          <div className="skeleton h-2 w-24 rounded-full" />
          <div className="skeleton h-8 w-64 rounded-lg" />
          <div className="skeleton h-2.5 w-80 max-w-full rounded-full" />
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="skeleton h-9 w-36 rounded-xl" />
          <div className="skeleton h-9 w-36 rounded-xl" />
          <div className="skeleton h-9 w-32 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-line bg-white p-4"
          >
            <div className="flex items-start justify-between">
              <div className="skeleton h-8 w-8 rounded-xl" />
              <div className="skeleton h-4 w-12 rounded-full" />
            </div>
            <div className="skeleton mt-3 h-2 w-2/3 rounded-full" />
            <div className="skeleton mt-2 h-5 w-1/2 rounded-md" />
            <div className="mt-3 flex items-end justify-between border-t border-line/60 pt-2.5">
              <div className="skeleton h-2 w-24 rounded-full" />
              <div className="skeleton h-6 w-16 rounded-md" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.65fr_1fr]">
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="skeleton h-3 w-40 rounded-full" />
              <div className="skeleton h-2 w-56 rounded-full" />
            </div>
            <div className="skeleton h-7 w-40 rounded-full" />
          </div>
          <div className="skeleton mt-4 h-7 w-32 rounded-md" />
          <div className="skeleton mt-4 h-[210px] rounded-xl" />
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="skeleton h-3 w-36 rounded-full" />
          <div className="mt-4 flex items-center gap-5">
            <div className="skeleton h-[122px] w-[122px] shrink-0 rounded-full" />
            <div className="flex-1 space-y-3">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="skeleton h-2.5 rounded-full" />
              ))}
            </div>
          </div>
          <div className="skeleton mt-5 h-12 rounded-xl" />
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.65fr_1fr]">
        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="skeleton h-3 w-40 rounded-full" />
          <div className="mt-4 space-y-2.5">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="skeleton h-10 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="skeleton h-3 w-36 rounded-full" />
          <div className="mt-4 space-y-3">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <div className="skeleton h-9 w-9 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <div className="skeleton h-2.5 w-4/5 rounded-full" />
                  <div className="skeleton h-2 w-1/2 rounded-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="skeleton mt-4 h-9 rounded-xl" />
        </div>
      </div>

      <p className="flex items-center justify-center gap-2 py-2 text-[11.5px] font-semibold text-muted">
        <Icon name="clock" size={11} className="text-brand" />
        Cargando tu panel…
      </p>
    </div>
  );
}
