type PasswordResetEmail = {
  to: string;
  name?: string;
  resetUrl: string;
  expiresInMinutes: number;
};

type EmailResult = {
  delivered: boolean;
  id?: string;
  error?: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
  expiresInMinutes,
}: PasswordResetEmail): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.EMAIL_FROM ?? "Farmacia San Melvin <onboarding@resend.dev>";
  const safeName = escapeHtml(name?.split(" ")[0] || "cliente");
  const safeUrl = escapeHtml(resetUrl);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const logoUrl = appUrl ? `${appUrl.replace(/\/$/, "")}/brand/san-melvin-mascot.png` : "";

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[email] RESEND_API_KEY no está configurada. Enlace de recuperación (solo servidor):",
        resetUrl,
      );
    }
    return { delivered: false, error: "El envío de correo no está configurado." };
  }

  const html = `
    <!doctype html>
    <html lang="es">
      <body style="margin:0;background:#f3f7f6;font-family:Arial,Helvetica,sans-serif;color:#0b2f4a;">
        <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
          <div style="border-radius:20px;overflow:hidden;background:#032f2c;">
            <div style="padding:26px 30px;text-align:center;">
              ${
                logoUrl
                  ? `<img src="${logoUrl}" width="76" height="84" alt="Farmacia San Melvin" style="display:block;margin:0 auto 10px;" />`
                  : ""
              }
              <p style="margin:0;font-size:11px;letter-spacing:3px;color:#2ee6c8;font-weight:700;">FARMACIA</p>
              <p style="margin:3px 0 0;font-size:26px;font-weight:800;color:#ffffff;">San Melvin<span style="color:#ee5f7a;">.</span></p>
            </div>
            <div style="background:#ffffff;padding:34px 30px;">
              <h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;color:#0b2f4a;">Hola, ${safeName}</h1>
              <p style="margin:0 0 18px;font-size:14px;line-height:1.65;color:#5d7075;">
                Recibimos una solicitud para restablecer la contraseña de tu cuenta en Farmacia San Melvin.
                Si fuiste tú, usa el botón de abajo para crear una nueva contraseña.
              </p>
              <p style="margin:0 0 24px;text-align:center;">
                <a href="${safeUrl}" style="display:inline-block;padding:15px 28px;border-radius:10px;background:#10e3c5;color:#043531;font-size:15px;font-weight:800;text-decoration:none;">
                  Crear nueva contraseña
                </a>
              </p>
              <p style="margin:0 0 12px;font-size:12px;line-height:1.6;color:#6d7e83;">
                Este enlace es único y vence en ${expiresInMinutes} minutos. Por seguridad, dejará de funcionar
                en cuanto cambies tu contraseña.
              </p>
              <p style="margin:0;font-size:12px;line-height:1.6;color:#6d7e83;">
                Si no solicitaste este cambio, puedes ignorar este mensaje: tu contraseña actual seguirá funcionando.
              </p>
            </div>
            <div style="padding:18px 30px;text-align:center;font-size:10px;color:rgba(255,255,255,.45);">
              © 2026 Farmacia San Melvin · Tienda 100% en línea · El Salvador
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  const text = [
    `Hola, ${name?.split(" ")[0] || "cliente"}:`,
    "",
    "Recibimos una solicitud para restablecer tu contraseña en Farmacia San Melvin.",
    `Abre este enlace para crear una nueva contraseña (vence en ${expiresInMinutes} minutos):`,
    resetUrl,
    "",
    "Si no solicitaste este cambio, ignora este mensaje.",
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Restablece tu contraseña · Farmacia San Melvin",
        html,
        text,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("[email] Resend error:", response.status, detail);
      if (response.status === 403 && detail.includes("testing emails")) {
        console.warn(
          "[email] EMAIL_FROM usa onboarding@resend.dev. Resend solo entrega al propietario de la cuenta hasta verificar un dominio en resend.com/domains.",
        );
      }
      return { delivered: false, error: "No se pudo enviar el correo." };
    }

    const data = (await response.json().catch(() => ({}))) as { id?: string };
    console.info(
      `[email] Resend aceptó el correo${data.id ? ` ${data.id}` : ""} para ${to}.`,
    );

    return { delivered: true, id: data.id };
  } catch (error) {
    console.error("[email] Error de red al enviar el correo:", error);
    return { delivered: false, error: "No se pudo enviar el correo." };
  }
}
