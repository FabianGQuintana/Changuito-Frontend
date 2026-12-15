export default function Loading() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 py-20" role="status">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-linea-fuerte border-t-marca" />
      <p className="text-tinta-suave">Cargando…</p>
    </main>
  );
}