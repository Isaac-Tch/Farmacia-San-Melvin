export default function StorefrontLoading() {
  return (
    <div aria-busy="true" aria-label="Cargando contenido de la tienda">
      <section className="shell py-5">
        <div className="skeleton h-[330px] rounded-[30px] sm:h-[390px]" />
      </section>

      <section className="border-y border-line/60">
        <div className="shell grid grid-cols-2 gap-4 py-7 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <div className="skeleton h-10 w-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <div className="skeleton h-2.5 w-3/4 rounded-full" />
                <div className="skeleton h-2 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="shell py-9">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="skeleton h-2 w-24 rounded-full" />
            <div className="skeleton h-7 w-52 rounded-lg" />
          </div>
          <div className="skeleton h-8 w-24 rounded-full" />
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="rounded-2xl border border-line/60 p-2.5">
              <div className="skeleton aspect-square rounded-xl" />
              <div className="skeleton mx-auto mt-2.5 h-2 w-4/5 rounded-full" />
            </div>
          ))}
        </div>
      </section>

      <section className="bg-cream/70 py-10">
        <div className="shell">
          <div className="space-y-2 text-center">
            <div className="skeleton mx-auto h-2 w-24 rounded-full" />
            <div className="skeleton mx-auto h-7 w-64 rounded-lg" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-[22px] border border-line/60 bg-white p-3"
              >
                <div className="skeleton aspect-square rounded-2xl" />
                <div className="mt-3 space-y-2 px-0.5">
                  <div className="skeleton h-2 w-1/3 rounded-full" />
                  <div className="skeleton h-3 w-full rounded-full" />
                  <div className="skeleton h-3 w-2/3 rounded-full" />
                  <div className="skeleton mt-2 h-8 w-full rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="shell py-8">
        <div className="skeleton h-48 rounded-[28px]" />
      </div>
    </div>
  );
}
