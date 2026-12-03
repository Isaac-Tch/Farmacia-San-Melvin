"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Icon } from "@/components/ui/icons";

type ReviewFormProps = {
  productId: number;
  productName: string;
  isLoggedIn: boolean;
};

type ReviewResponse = {
  message?: string;
};

export function ReviewForm({
  productId,
  productName,
  isLoggedIn,
}: ReviewFormProps) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!isLoggedIn) {
    return (
      <div className="rounded-2xl border border-line bg-white p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
            <Icon name="user" size={17} />
          </span>
          <div>
            <h3 className="text-[14px] font-extrabold text-navy">
              ¿Compraste {productName}?
            </h3>
            <p className="mt-1 text-[13px] leading-5 text-muted">
              Inicia sesión con tu cuenta para compartir tu experiencia. Solo
              publicamos opiniones de clientes registrados.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-[13px] font-extrabold text-white transition hover:bg-brand-dark"
              >
                Iniciar sesión
                <Icon name="arrow-right" size={12} />
              </Link>
              <Link
                href="/registro"
                className="inline-flex h-9 items-center rounded-lg border border-line px-3.5 text-[13px] font-bold text-navy transition hover:border-brand hover:text-brand"
              >
                Crear cuenta
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (comment.trim().length < 10) {
      setError("Escribe al menos 10 caracteres sobre tu experiencia.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/resenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          comment: comment.trim(),
        }),
      });
      const data = (await response.json()) as ReviewResponse;

      if (!response.ok) {
        throw new Error(data.message ?? "No pudimos guardar tu reseña.");
      }

      setSuccess(data.message ?? "¡Gracias! Tu reseña ya está publicada.");
      setComment("");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No pudimos guardar tu reseña. Intenta nuevamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  const activeRating = hovered || rating;

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-line bg-white p-5"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
          <Icon name="star" size={17} />
        </span>
        <div>
          <h3 className="text-[14px] font-extrabold text-navy">
            Comparte tu experiencia
          </h3>
          <p className="mt-1 text-[12.5px] leading-4 text-muted">
            Tu opinión aparecerá con el nombre de tu cuenta registrada.
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
          {Array.from({ length: 5 }, (_, index) => {
            const value = index + 1;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                onMouseEnter={() => setHovered(value)}
                aria-label={`${value} ${value === 1 ? "estrella" : "estrellas"}`}
                aria-pressed={rating === value}
                className="grid h-8 w-8 place-items-center rounded-lg text-gold transition hover:bg-amber-50"
              >
                <Icon name="star" size={22} filled={value <= activeRating} />
              </button>
            );
          })}
        </div>
        <span className="text-[13px] font-bold text-navy/60">
          {activeRating} de 5
        </span>
      </div>

      <label className="mt-3 block">
        <span className="sr-only">Tu comentario</span>
        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          maxLength={800}
          required
          placeholder="Cuéntanos cómo te fue con el producto, la entrega y la atención…"
          className="w-full resize-none rounded-xl border border-line bg-[#fbfdfc] px-3.5 py-3 text-[14px] leading-5 text-navy outline-none transition placeholder:text-muted/60 focus:border-brand/40 focus:bg-white focus:ring-4 focus:ring-brand/5"
        />
      </label>
      <div className="mt-1 flex items-center justify-between text-[11.5px] text-muted">
        <span>Mínimo 10 caracteres.</span>
        <span>{comment.length}/800</span>
      </div>

      {error ? (
        <p
          className="mt-3 flex items-start gap-2 rounded-lg bg-coral-soft px-3 py-2 text-[12.5px] leading-4 text-coral"
          role="alert"
        >
          <Icon name="alert" size={12} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : null}

      {success ? (
        <p
          className="mt-3 flex items-start gap-2 rounded-lg bg-mint px-3 py-2 text-[12.5px] leading-4 text-brand-deep"
          role="status"
        >
          <Icon name="check-circle" size={12} className="mt-0.5 shrink-0" />
          {success}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="mt-3 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-brand px-4 text-[13.5px] font-extrabold text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {loading ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Publicando…
          </>
        ) : (
          <>
            Publicar reseña
            <Icon name="arrow-right" size={13} />
          </>
        )}
      </button>
    </form>
  );
}
