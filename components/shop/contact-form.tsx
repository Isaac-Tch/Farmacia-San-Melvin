"use client";

import { useState, type FormEvent } from "react";

import { Icon } from "@/components/ui/icons";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          topic: formData.get("topic"),
          message: formData.get("message"),
        }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? "No pudimos enviar tu mensaje.");
      }

      setStatus("success");
      setMessage(
        data.message ??
          "¡Mensaje recibido! Un miembro de nuestro equipo te responderá muy pronto.",
      );
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Error al enviar el mensaje. Inténtalo de nuevo.",
      );
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1.5 block text-[12px] font-extrabold text-navy">
          Tu nombre
        </span>
        <input
          required
          name="name"
          placeholder="Ej. Andrea Molina"
          className="field h-11 text-[14px]"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-[12px] font-extrabold text-navy">
          Correo electrónico
        </span>
        <input
          required
          type="email"
          name="email"
          placeholder="tu@correo.com"
          className="field h-11 text-[14px]"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-[12px] font-extrabold text-navy">
          Teléfono
        </span>
        <input
          name="phone"
          placeholder="+503 7000 0000"
          className="field h-11 text-[14px]"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-[12px] font-extrabold text-navy">
          ¿En qué podemos ayudarte?
        </span>
        <select name="topic" className="field h-11 text-[14px]">
          <option>Consulta sobre un producto</option>
          <option>Estado de un pedido</option>
          <option>Asesoría farmacéutica</option>
          <option>Facturación y pagos</option>
          <option>Otro</option>
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-1.5 block text-[12px] font-extrabold text-navy">
          Mensaje
        </span>
        <textarea
          required
          name="message"
          rows={4}
          placeholder="Cuéntanos un poco más..."
          className="field resize-none text-[14px]"
        />
      </label>

      {message ? (
        <div
          className={`flex items-start gap-2 rounded-xl p-3 text-[12.5px] leading-4 sm:col-span-2 ${
            status === "success"
              ? "bg-mint/70 text-brand-deep"
              : "bg-coral-soft text-coral"
          }`}
          role="status"
        >
          <Icon
            name={status === "success" ? "check-circle" : "alert"}
            size={13}
            className="mt-0.5 shrink-0"
          />
          {message}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-[11.5px] leading-4 text-muted">
          <Icon name="shield" size={11} className="shrink-0 text-brand" />
          Tus datos están protegidos. Respondemos en horario de atención.
        </p>
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn btn-primary h-11 shrink-0 px-5"
        >
          {status === "loading" ? "Enviando..." : "Enviar mensaje"}
          {status === "loading" ? null : <Icon name="arrow-right" size={14} />}
        </button>
      </div>
    </form>
  );
}
