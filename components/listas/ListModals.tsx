"use client";

import { useId, useState, type FormEvent } from "react";
import { Field, ModalButtons } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { validatePrice } from "@/lib/format";

export function RenameModal({ open, current, onClose, onSave }: {
  open: boolean; current: string; onClose: () => void; onSave: (name: string) => Promise<string | null>;
}) {
  const ids = useId();
  const [value, setValue] = useState(current);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) { setValue(current); setError(null); setPending(false); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const name = value.trim();
    if (!name) return setError("Ingresá un nombre.");
    if (name.length > 100) return setError("Máximo 100 caracteres.");
    setPending(true);
    const err = await onSave(name);
    setPending(false);
    if (err) setError(err);
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy={`${ids}-titulo`}>
      <h2 id={`${ids}-titulo`} className="font-titulo text-[22px] font-extrabold">Nombre de la lista</h2>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field id={`${ids}-nombre`} label="Nombre" error={error}>
          <input id={`${ids}-nombre`} value={value} maxLength={100} autoFocus
            onChange={(e) => { setValue(e.target.value); setError(null); }}
            aria-invalid={!!error || undefined} aria-describedby={error ? `${ids}-nombre-error` : undefined}
            className="input h-12 rounded-control px-3.5" />
        </Field>
        <ModalButtons onCancel={onClose} submitLabel={pending ? "Guardando…" : "Guardar"} pending={pending} />
      </form>
    </Modal>
  );
}

export function ReferencePriceModal({ open, current, onClose, onSave }: {
  open: boolean; current: number; onClose: () => void; onSave: (price: number) => Promise<string | null>;
}) {
  const ids = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) { setValue(String(current)); setError(null); setPending(false); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const parsed = validatePrice(value, { allowZero: true, requiredMessage: "Ingresá un precio de referencia." });
    if (parsed.error || parsed.value === null) return setError(parsed.error ?? "Ingresá un precio de referencia.");
    setPending(true);
    const err = await onSave(parsed.value);
    setPending(false);
    if (err) setError(err);
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy={`${ids}-titulo`}>
      <h2 id={`${ids}-titulo`} className="font-titulo text-[22px] font-extrabold">Precio de referencia</h2>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field id={`${ids}-precio`} label="Monto en pesos" error={error} hint="Cuánto esperás gastar. Te sirve para comparar.">
          <input id={`${ids}-precio`} value={value} inputMode="decimal" autoFocus placeholder="$ 0"
            onChange={(e) => { setValue(e.target.value); setError(null); }}
            aria-invalid={!!error || undefined} aria-describedby={error ? `${ids}-precio-error` : `${ids}-precio-ayuda`}
            className="input h-12 rounded-control px-3.5" />
        </Field>
        <ModalButtons onCancel={onClose} submitLabel={pending ? "Guardando…" : "Guardar"} pending={pending} />
      </form>
    </Modal>
  );
}
