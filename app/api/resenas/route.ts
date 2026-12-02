import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

type ReviewBody = {
  productId?: number;
  rating?: number;
  comment?: string;
};

export async function POST(request: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { message: "Inicia sesión para publicar una reseña." },
      { status: 401 },
    );
  }

  let body: ReviewBody;

  try {
    body = (await request.json()) as ReviewBody;
  } catch {
    return NextResponse.json({ message: "Solicitud inválida." }, { status: 400 });
  }

  const productId = Number(body.productId);
  const rating = Math.floor(Number(body.rating));
  const comment = body.comment?.trim() ?? "";

  if (!Number.isFinite(productId) || productId <= 0) {
    return NextResponse.json(
      { message: "El producto no es válido." },
      { status: 400 },
    );
  }

  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { message: "Selecciona una calificación de 1 a 5 estrellas." },
      { status: 400 },
    );
  }

  if (comment.length < 10 || comment.length > 800) {
    return NextResponse.json(
      { message: "Tu comentario debe tener entre 10 y 800 caracteres." },
      { status: 400 },
    );
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "Las reseñas no están disponibles en este momento." },
      { status: 503 },
    );
  }

  try {
    const { data: product } = await admin
      .from("producto")
      .select("id_producto")
      .eq("id_producto", productId)
      .maybeSingle();

    if (!product) {
      return NextResponse.json(
        { message: "El producto ya no está disponible." },
        { status: 404 },
      );
    }

    const { data: review, error } = await admin
      .from("resena")
      .insert({
        id_producto: productId,
        id_usuario: session.id,
        calificacion: rating,
        comentario: comment,
        estado: true,
      })
      .select("id_resena")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { message: "Ya publicaste una reseña para este producto." },
          { status: 409 },
        );
      }

      if (error.code === "PGRST205" || error.code === "42P01") {
        console.error(
          "[resenas] La tabla resena no existe. Ejecuta supabase/migrations/20261202_resenas.sql.",
        );
        return NextResponse.json(
          {
            message:
              "Las reseñas todavía no están habilitadas en la tienda. Intenta más tarde.",
          },
          { status: 503 },
        );
      }

      console.error("[resenas]", error);
      return NextResponse.json(
        { message: "No pudimos guardar tu reseña. Intenta nuevamente." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      message: "¡Gracias! Tu reseña ya está publicada.",
      id: Number(review.id_resena),
    });
  } catch (error) {
    console.error("[resenas]", error);
    return NextResponse.json(
      { message: "No pudimos guardar tu reseña. Intenta nuevamente." },
      { status: 500 },
    );
  }
}
