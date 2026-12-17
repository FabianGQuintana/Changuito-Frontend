"use client";

import { useActionState, useEffect } from "react";
import { updateProfileAction } from "@/app/mi-cuenta/actions";
import type { ProfileField, ProfileState } from "@/lib/definitions";
import { useToast } from "@/components/ui/Toast";
import { Field } from "@/components/ui/Form";
import { useFocusFirstError } from "@/components/ui/useFocusFirstError";

export const inputClass =
  "input h-12 rounded-control px-3.5";

/** Datos personales: nombre, apellido y correo. */
export default function ProfileForm({ initial }: { initial: ProfileState["values"] }) {
  const [state, formAction, isPending] = useActionState<ProfileState, FormData>(updateProfileAction, {
    ok: false,
    errors: {},
    values: initial,
  });
  const formRef = useFocusFirstError(state);
  const showToast = useToast();

  useEffect(() => {
    if (state.ok && state.message) showToast(state.message, "success");
  }, [state, showToast]);

  const invalid = (field: ProfileField, id: string) =>
    state.errors[field] ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};

  return (
    <form ref={formRef} action={formAction} className="mt-5 flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="profileName" label="Nombre" labelSize="text-sm" error={state.errors.name}>
          <input id="profileName" name="name" autoComplete="given-name" required maxLength={50}
            defaultValue={state.values.name} {...invalid("name", "profileName")} className={inputClass} />
        </Field>
        <Field id="profileLastName" label="Apellido" labelSize="text-sm" error={state.errors.lastName}>
          <input id="profileLastName" name="lastName" autoComplete="family-name" required maxLength={50}
            defaultValue={state.values.lastName} {...invalid("lastName", "profileLastName")} className={inputClass} />
        </Field>
      </div>

      <Field id="profileEmail" label="Correo electrónico" labelSize="text-sm" error={state.errors.email}>
        <input id="profileEmail" name="email" type="email" autoComplete="email" required maxLength={100}
          defaultValue={state.values.email} {...invalid("email", "profileEmail")} className={inputClass} />
      </Field>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={isPending}
          className="btn btn-primario btn-lg">
          {isPending ? "Guardando…" : "Guardar cambios"}
        </button>
        {!state.ok && state.message && (
          <p role="alert" className="text-sm font-medium text-alerta">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
