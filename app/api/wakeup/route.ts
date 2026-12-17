import { after, connection } from "next/server";
import { warmCatalog } from "@/lib/catalogo.server";

export const maxDuration = 60;

const DEADLINE_MS = 55_000;
const RETRY_MS = 3_000;

/**
 * Despierta el backend. En el plan gratuito de Render el servicio se duerme tras ~15 minutos sin tráfico y
 * tarda alrededor de un minuto en volver. Responde 204 cuando el backend contesta (así el navegador sabe
 * cuándo quedó listo) o 503 si no llegó a tiempo. El catálogo se calienta después, sin demorar la respuesta.
 */
export async function GET() {
  await connection(); // sin esto Next lo prerenderiza en el build y el ping nunca corre
  const baseUrl = process.env.API_URL?.replace(/\/+$/, "");
  const ready = baseUrl ? await ping(`${baseUrl}/api/retails/map`) : false;
  // Ya despierto, se descarga el catálogo y los precios para que el comparador abra rápido
  if (ready) after(() => warmCatalog());
  return new Response(null, { status: ready ? 204 : 503, headers: { "Cache-Control": "no-store" } });
}

/** Mientras arranca, Render corta o responde 502/503: se insiste hasta el límite. */
async function ping(url: string): Promise<boolean> {
  const deadline = Date.now() + DEADLINE_MS;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(deadline - Date.now()) });
      await res.body?.cancel();
      if (res.ok) return true;
    } catch {
      // Todavía no responde
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
  }
  return false;
}
