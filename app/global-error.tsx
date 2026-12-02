"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#fbf9f4",
          color: "#0b2f4a",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          padding: "24px",
        }}
      >
        <main
          style={{
            width: "100%",
            maxWidth: "480px",
            background: "#ffffff",
            border: "1px solid #e3e8e4",
            borderRadius: "24px",
            padding: "40px 28px",
            textAlign: "center",
            boxShadow: "0 30px 80px -55px rgba(11,47,74,.55)",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              margin: "0 auto",
              display: "grid",
              placeItems: "center",
              borderRadius: "18px",
              background: "#fff0f3",
              color: "#ee5f7a",
              fontSize: "26px",
              fontWeight: 800,
            }}
          >
            !
          </div>
          <p
            style={{
              margin: "20px 0 0",
              fontSize: "10px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              fontWeight: 800,
              color: "#0f766e",
            }}
          >
            Farmacia San Melvin
          </p>
          <h1
            style={{
              margin: "10px 0 0",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "30px",
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              fontWeight: 600,
            }}
          >
            Algo salió mal.
          </h1>
          <p
            style={{
              margin: "12px auto 0",
              maxWidth: "330px",
              fontSize: "13px",
              lineHeight: 1.65,
              color: "#6d7e83",
            }}
          >
            No pudimos cargar la aplicación. Vuelve a intentarlo en unos
            segundos; tu información está a salvo.
          </p>
          <div
            style={{
              marginTop: "24px",
              display: "flex",
              gap: "8px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                minHeight: "42px",
                padding: "0 20px",
                border: 0,
                borderRadius: "12px",
                background: "#0f766e",
                color: "#ffffff",
                fontSize: "13px",
                fontWeight: 750,
                cursor: "pointer",
              }}
            >
              Reintentar
            </button>
            <Link
              href="/"
              style={{
                minHeight: "42px",
                display: "inline-flex",
                alignItems: "center",
                padding: "0 20px",
                borderRadius: "12px",
                border: "1px solid #e3e8e4",
                background: "#ffffff",
                color: "#0b2f4a",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Ir al inicio
            </Link>
          </div>
          {error.digest ? (
            <p
              style={{
                marginTop: "18px",
                fontSize: "10px",
                color: "#9aa7a9",
              }}
            >
              Referencia: {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
