type ContactBody = {
  name?: string;
  email?: string;
  phone?: string;
  topic?: string;
  message?: string;
};

export async function POST(request: Request) {
  let body: ContactBody;

  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return Response.json(
      { message: "No pudimos leer tu mensaje." },
      { status: 400 },
    );
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const message = body.message?.trim() ?? "";

  if (name.length < 2 || message.length < 10) {
    return Response.json(
      { message: "Completa tu nombre y un mensaje de al menos 10 caracteres." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { message: "Ingresa un correo electrónico válido." },
      { status: 400 },
    );
  }

  return Response.json({
    message:
      "¡Mensaje recibido! Nuestro equipo te responderá en un máximo de 24 horas hábiles.",
  });
}
