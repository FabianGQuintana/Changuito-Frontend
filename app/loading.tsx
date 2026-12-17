import { LogoMark } from "@/components/brand/Logo";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 py-20" role="status">
      <LogoMark size={56} animated />
      <p className="text-sm text-tinta-suave">Cargando…</p>
    </main>
  );
}