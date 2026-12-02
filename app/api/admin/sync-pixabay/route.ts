import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

const SEARCH_TERMS_BY_CATEGORY: Record<number, string> = {
  1: "paracetamol pills medicine",
  2: "ibuprofen capsules pharmacy",
  3: "antibiotic pills medicine",
  4: "flu cold medicine",
  5: "allergy pills medicine",
  6: "vitamin c supplement",
  7: "stomach medicine capsules",
  8: "skincare cream bottle",
  9: "first aid kit medical",
  10: "blood pressure pills",
  11: "diabetes glucose meter",
  12: "cough syrup bottle",
  13: "eye drops bottle",
  14: "mouthwash dental care",
  15: "medicine bottle liquid",
  16: "liquid soap bottle",
  17: "vitamins supplement bottle",
  18: "medical bandage support",
  19: "medical supplies pharmacy",
  20: "digital thermometer",
  21: "herbal capsules supplement",
  22: "protein powder nutrition",
  23: "shampoo bottle care",
  24: "electrolyte water bottle",
  25: "calcium vitamin tablets",
};

type PixabayHit = {
  id: number;
  tags: string;
  webformatURL: string;
};

export async function GET(request: Request) {
  const pixabayKey = process.env.PIXABAY_API_KEY;
  if (!pixabayKey) {
    return NextResponse.json(
      { message: "Falta configurar PIXABAY_API_KEY en .env.local." },
      { status: 500 },
    );
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || "pharmacy medicine";

  const res = await fetch(
    `https://pixabay.com/api/?key=${encodeURIComponent(pixabayKey)}&q=${encodeURIComponent(query)}&image_type=photo&per_page=6&safesearch=true`,
  );

  if (!res.ok) {
    return NextResponse.json(
      { message: "No se pudo consultar Pixabay." },
      { status: 502 },
    );
  }

  const json = (await res.json()) as { hits?: PixabayHit[] };

  return NextResponse.json({
    photos: (json.hits ?? []).map((hit) => ({
      id: hit.id,
      alt: hit.tags,
      url: hit.webformatURL,
    })),
  });
}

export async function POST() {
  const pixabayKey = process.env.PIXABAY_API_KEY;
  if (!pixabayKey) {
    return NextResponse.json(
      { message: "Falta configurar PIXABAY_API_KEY en .env.local." },
      { status: 500 },
    );
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "Falta SUPABASE_SERVICE_ROLE_KEY en .env.local." },
      { status: 500 },
    );
  }

  const { data: productos, error } = await admin
    .from("producto")
    .select("id_producto, id_categoria")
    .order("id_producto", { ascending: true });

  if (error || !productos) {
    return NextResponse.json({ message: error?.message }, { status: 500 });
  }

  let actualizados = 0;

  for (const prod of productos) {
    const query =
      SEARCH_TERMS_BY_CATEGORY[prod.id_categoria] ?? "pharmacy medicine";

    const res = await fetch(
      `https://pixabay.com/api/?key=${encodeURIComponent(pixabayKey)}&q=${encodeURIComponent(query)}&image_type=photo&per_page=3&safesearch=true`,
    );

    if (!res.ok) continue;
    const json = (await res.json()) as { hits?: PixabayHit[] };
    const imageUrl = json.hits?.[0]?.webformatURL;

    if (imageUrl) {
      const { error: updateError } = await admin
        .from("producto")
        .update({ imagen_url: imageUrl })
        .eq("id_producto", prod.id_producto);

      if (!updateError) actualizados++;
    }
  }

  return NextResponse.json({
    message: `Se actualizaron ${actualizados} de ${productos.length} productos con imágenes reales de Pixabay.`,
  });
}
