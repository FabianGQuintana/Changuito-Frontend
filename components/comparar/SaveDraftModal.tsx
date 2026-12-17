"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { saveDraftAsListAction } from "@/app/comparar/actions";
import { Changuito } from "@/components/auth/Changuito";
import { useUser } from "@/components/providers/UserProvider";
import { Field, ModalButtons } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { validatePrice } from "@/lib/format";
import type { ShoppingListItem } from "@/lib/listas";

export function SaveDraftModal({
  open,
  defaultPrice,
  items,
  onClose,
  onSaved,
}: {
  open: boolean;
  defaultPrice: number;
  items: ShoppingListItem[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const user = useUser();
  const router = useRouter();
  const ids = useId();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setName("");
      setPrice(defaultPrice > 0 ? String(Math.round(defaultPrice)) : "0");
      setError(null);
      setPending(false);
    }
  }

  if (!user) {
    return (
      <Modal open={open} onClose={onClose} labelledBy={`${ids}-guest-titulo`}>
        <Changuito state="idle" className="mx-auto h-auto w-24" />
        <h2 id={`${ids}-guest-titulo`} className="font-titulo text-[22px] font-extrabold">
          Guardá tu lista en Changuito
        </h2>
        <p className="text-sm leading-relaxed text-tinta-suave">
          Creá una cuenta gratis o iniciá sesión para guardar tus listas, armar categorías personalizadas, publicar reseñas y reportar precios.
          Tu lista actual queda guardada en este navegador para que no la pierdas.
        </p>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-control border border-linea-fuerte bg-papel px-4 text-sm font-semibold hover:bg-hundido"
          >
            Seguir sin cuenta
          </button>
          <Link
            href="/login"
            className="flex h-11 items-center rounded-control border border-marca/30 bg-papel px-4 text-sm font-semibold text-marca hover:bg-hundido"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="btn btn-primario"
          >
            Crear cuenta gratis
          </Link>
        </div>
      </Modal>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;

    const nameList = name.trim();
    const parsed = validatePrice(price, { allowZero: true, requiredMessage: "Ingresá un precio de referencia válido." });
    if (!nameList) return setError("Ingresá un nombre para tu lista.");
    if (nameList.length > 100) return setError("Máximo 100 caracteres.");
    if (parsed.error || parsed.value === null) return setError(parsed.error ?? "Ingresá un precio de referencia válido.");

    setPending(true);
    const result = await saveDraftAsListAction(
      nameList,
      parsed.value,
      items.map((i) => ({ productId: i.productId, amount: i.amount })),
    );
    setPending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onSaved();
    onClose();
    router.push(`/listas/${result.data.id}`);
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy={`${ids}-save-titulo`}>
      <Changuito state="happy" className="mx-auto h-auto w-24" />
      <h2 id={`${ids}-save-titulo`} className="font-titulo text-[22px] font-extrabold">
        Guardar en Mis listas
      </h2>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field id={`${ids}-nombre`} label="Nombre de la lista" error={error}>
          <input
            id={`${ids}-nombre`}
            value={name}
            maxLength={100}
            autoFocus
            placeholder="Ej.: Compras de la semana"
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            className="h-12 w-full rounded-control border border-linea-fuerte px-3.5 outline-foco focus:outline-2"
          />
        </Field>
        <Field id={`${ids}-precio`} label="Precio de referencia" hint="Cuánto esperás gastar. Te sirve para comparar.">
          <input
            id={`${ids}-precio`}
            value={price}
            inputMode="decimal"
            placeholder="$ 0"
            onChange={(e) => {
              setPrice(e.target.value);
              setError(null);
            }}
            className="h-12 w-full rounded-control border border-linea-fuerte px-3.5 outline-foco focus:outline-2"
          />
        </Field>
        <ModalButtons onCancel={onClose} submitLabel={pending ? "Guardando…" : "Guardar lista"} pending={pending} />
      </form>
    </Modal>
  );
}
