"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type FocusEvent } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "@/app/(auth)/login/actions";
import { initialLoginState, type LoginField } from "@/lib/definitions";
import type { ChanguitoState } from "./Changuito";
import { EyeIcon } from "@/components/ui/Icons";
import { Field } from "@/components/ui/Form";
import { useFocusFirstError } from "@/components/ui/useFocusFirstError";

const inputClass =
  "input h-12 rounded-control px-3.5";

// Tiempo para que se vea la celebración de Changuito antes de cambiar de pantalla
const CELEBRATION_MS = 1100;

export default function LoginForm({ onMascotChange }: { onMascotChange?: (state: ChanguitoState) => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(loginAction, initialLoginState);
  const formRef = useFocusFirstError(state);

  const mascotState: ChanguitoState = state.ok
    ? "happy"
    : passwordFocused
      ? "private"
      : "idle";

  useEffect(() => {
    onMascotChange?.(mascotState);
  }, [mascotState, onMascotChange]);

  function handlePasswordBlur(e: FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget)) setPasswordFocused(false);
  }

  useEffect(() => {
    if (!state.ok || !state.redirectTo) return;
    const timer = setTimeout(() => router.replace(state.redirectTo!), CELEBRATION_MS);
    return () => clearTimeout(timer);
  }, [state, router]);

  const invalid = (field: LoginField, id: string) =>
    state.errors[field] ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};

  return (
    <form ref={formRef} className="flex flex-col gap-4" action={formAction}>
      <Field id="email" label="Correo electrónico" labelSize="text-sm" error={state.errors.email}>
        <input id="email" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com"
          required defaultValue={state.values.email} {...invalid("email", "email")} className={inputClass} />
      </Field>

      <Field id="password" label="Contraseña" labelSize="text-sm" error={state.errors.password}>
        <div className="relative" onFocus={() => setPasswordFocused(true)} onBlur={handlePasswordBlur}>
          <input ref={passwordRef} id="password" name="password" type={showPassword ? "text" : "password"}
            autoComplete="current-password" placeholder="Tu contraseña" required {...invalid("password", "password")}
            className={`${inputClass} pr-12`} />
          <button type="button"
            onClick={() => {
              setShowPassword(!showPassword);
              passwordRef.current?.focus(); 
            }}
            onMouseDown={(e) => e.preventDefault()}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-control hover:bg-hundido">
            <EyeIcon size={20} className="text-marca" />
          </button>
        </div>
      </Field>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" name="remember" defaultChecked={state.values.remember} className="h-4 w-4 accent-marca" />
          Recordar sesión
        </label>
        <Link href="#" className="font-semibold text-marca hover:underline">¿Olvidaste tu contraseña?</Link>
      </div>

      {state.message && (
        <p role="alert" className="text-sm font-medium text-alerta">{state.message}</p>
      )}

      <button type="submit" disabled={isPending || state.ok}
        onMouseDown={(e) => e.preventDefault()}
        className="btn btn-primario btn-lg">
        {isPending ? "Ingresando…" : state.ok ? "¡Bienvenido!" : "Iniciar sesión"}
      </button>
    </form>
  );
}
