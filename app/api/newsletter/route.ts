export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim().toLowerCase() ?? "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { message: "Ingresa un correo electrónico válido." },
        { status: 400 },
      );
    }

    return Response.json({
      message: "¡Listo! Revisa tu correo para confirmar tu suscripción.",
    });
  } catch {
    return Response.json(
      { message: "No pudimos procesar tu solicitud. Intenta de nuevo." },
      { status: 400 },
    );
  }
}
