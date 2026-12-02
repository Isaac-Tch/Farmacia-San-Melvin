import { getCatalog } from "@/lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const category = searchParams.get("categoria")?.trim() ?? "";
  const limitParam = Number(searchParams.get("limit") ?? 24);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(Math.floor(limitParam), 1), 100)
    : 24;

  const { products, isDemo } = await getCatalog();

  let filtered = products.filter((product) => {
    if (!query) return true;
    return (
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query)
    );
  });

  if (category && category !== "todas") {
    filtered =
      category === "ofertas"
        ? filtered.filter((product) => Boolean(product.oldPrice))
        : filtered.filter((product) => product.categorySlug === category);
  }

  return Response.json(
    {
      products: filtered.slice(0, limit),
      total: filtered.length,
      demo: isDemo,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
