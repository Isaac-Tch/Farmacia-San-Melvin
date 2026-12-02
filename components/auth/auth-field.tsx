"use client";

import { useState, type InputHTMLAttributes } from "react";

import { Icon, type IconName } from "@/components/ui/icons";

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  icon: IconName;
  label: string;
  revealable?: boolean;
};

export function AuthField({
  icon,
  label,
  revealable = false,
  type = "text",
  ...props
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const inputType = revealable ? (visible ? "text" : "password") : type;

  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <span className="relative block">
        <Icon
          name={icon}
          size={19}
          className="pointer-events-none absolute left-[18px] top-1/2 -translate-y-1/2 text-white/75"
        />
        <input
          {...props}
          type={inputType}
          aria-label={label}
          className="auth-field"
        />
        {revealable ? (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={
              visible ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name={visible ? "eye-off" : "eye"} size={19} />
          </button>
        ) : null}
      </span>
    </label>
  );
}
