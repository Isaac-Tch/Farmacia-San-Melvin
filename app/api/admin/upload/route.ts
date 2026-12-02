import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "Falta configurar SUPABASE_SERVICE_ROLE_KEY en .env.local." },
      { status: 500 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "No se recibió ningún archivo válido." },
        { status: 400 },
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { message: "Formato no permitido. Usa JPG, PNG, WEBP o AVIF." },
        { status: 400 },
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { message: "La imagen no debe superar los 5 MB." },
        { status: 400 },
      );
    }

    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await admin.storage
      .from("productos")
      .upload(fileName, Buffer.from(arrayBuffer), {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { message: `Error al subir imagen: ${uploadError.message}` },
        { status: 500 },
      );
    }

    const { data: publicData } = admin.storage
      .from("productos")
      .getPublicUrl(fileName);

    return NextResponse.json({
      url: publicData.publicUrl,
      message: "Imagen subida correctamente.",
    });
  } catch {
    return NextResponse.json(
      { message: "Error inesperado al procesar la imagen." },
      { status: 500 },
    );
  }
}