"use client";

import { useState, type FormEvent } from "react";

import { Icon } from "@/components/ui/icons";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "No pudimos completar tu registro.");
      }

      setStatus("success");
      setMessage(data.message ?? "¡Ya eres parte de nuestra comunidad!");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Ocurrió un error. Intenta nuevamente.",
      );
    }
  };

  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Correo electrónico</span>
          <Icon
            name="mail"
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status !== "idle") {
                setStatus("idle");
                setMessage("");
              }
            }}
            placeholder="tu@correo.com"
            className="field h-12 rounded-xl border-transparent pl-10 shadow-sm"
          />
        </label>
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn btn-primary h-12 shrink-0 rounded-xl px-5"
        >
          {status === "loading" ? "Enviando..." : "Recibir novedades"}
          {status === "loading" ? null : <Icon name="arrow-right" size={15} />}
        </button>
      </div>
      {message ? (
        <p
          className={`mt-2.5 flex items-center gap-1.5 text-xs font-semibold ${
            status === "success" ? "text-brand" : "text-coral"
          }`}
          role="status"
        >
          <Icon
            name={status === "success" ? "check-circle" : "alert"}
            size={14}
          />
          {message}
        </p>
      ) : (
        <p className="mt-2.5 text-[13.5px] leading-5 text-muted">
          Consejos de salud y novedades de la farmacia. Sin spam, prometido.
        </p>
      )}
    </form>
  );
}
