"use client";

import { useActionState, useEffect, useRef, useState, type FocusEvent } from "react";
import { registerAction } from "@/app/(auth)/register/actions";
import { initialRegisterState, type RegisterField } from "@/lib/definitions";
import type { ChanguitoState } from "./Changuito";
import { EyeIcon } from "@/components/ui/Icons";
import { Field } from "@/components/ui/Form";
import { useFocusFirstError } from "@/components/ui/useFocusFirstError";

const inputClass =
  "input h-12 rounded-control px-3.5";

// Tiempo para que se vea la celebración de Changuito antes de cambiar de pantalla
const CELEBRATION_MS = 1100;

export default function RegisterForm({ onMascotChange }: { onMascotChange?: (state: ChanguitoState) => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [state, formAction, isPending] = useActionState(registerAction, initialRegisterState);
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
    const timer = setTimeout(() => window.location.replace(state.redirectTo!), CELEBRATION_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const invalid = (field: RegisterField, id: string) =>
    state.errors[field] ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};

  return (
    <form ref={formRef} className="flex flex-col gap-4" action={formAction}>
      {/* Límites iguales a los del backend (UserConfiguration): nombre y apellido 50, email 100 */}
      <div className="grid grid-cols-2 gap-3">
        <Field id="registerName" label="Nombre" labelSize="text-sm" error={state.errors.name}>
          <input id="registerName" name="name" autoComplete="given-name" placeholder="Tu nombre"
            required maxLength={50} defaultValue={state.values.name} {...invalid("name", "registerName")} className={inputClass} />
        </Field>
        <Field id="registerLastName" label="Apellido" labelSize="text-sm" error={state.errors.lastName}>
          <input id="registerLastName" name="lastName" autoComplete="family-name" placeholder="Tu apellido"
            required maxLength={50} defaultValue={state.values.lastName} {...invalid("lastName", "registerLastName")} className={inputClass} />
        </Field>
      </div>

      <Field id="registerEmail" label="Correo electrónico" labelSize="text-sm" error={state.errors.email}>
        <input id="registerEmail" name="email" type="email" autoComplete="email"
          placeholder="nombre@correo.com" required maxLength={100} defaultValue={state.values.email}
          {...invalid("email", "registerEmail")} className={inputClass} />
      </Field>

      <Field id="registerPassword" label="Contraseña" labelSize="text-sm" error={state.errors.password} hint="Mínimo 8 caracteres, con mayúscula, minúscula y número.">
        <div className="relative" onFocus={() => setPasswordFocused(true)} onBlur={handlePasswordBlur}>
          <input ref={passwordRef} id="registerPassword" name="password" type={showPassword ? "text" : "password"}
            autoComplete="new-password" placeholder="Creá una contraseña" required minLength={8} aria-describedby="registerPassword-ayuda" {...invalid("password", "registerPassword")}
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

      {state.message && (
        <p role="alert" className={`text-sm font-medium ${state.ok ? "text-marca" : "text-alerta"}`}>
          {state.message}
        </p>
      )}

      <button type="submit" disabled={isPending || state.ok}
        onMouseDown={(e) => e.preventDefault()}
        className="btn btn-primario btn-lg">
        {isPending ? "Creando cuenta…" : state.ok ? "¡Cuenta creada!" : "Registrarse"}
      </button>
    </form>
  );
}
