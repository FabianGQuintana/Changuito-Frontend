import { after, connection } from "next/server";
import { warmCatalog } from "@/lib/catalogo.server";

/**
 * Despierta el backend. En el plan gratuito de Render el servicio se duerme tras ~15 minutos sin tráfico y
 * tarda alrededor de un minuto en volver. Se llama desde la landing apenas alguien entra: mientras lee, el
 * backend arranca, y cuando abre el comparador o el mapa ya responde. Contesta al instante y hace el ping
 * después, así no demora la página.
 */
export async function GET() {
  await connection(); // sin esto Next lo prerenderiza en el build y el ping nunca corre
  const baseUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (baseUrl) {
    after(async () => {
      try {
        await fetch(`${baseUrl}/api/retails/map`, { cache: "no-store", signal: AbortSignal.timeout(90_000) });
        // Ya despierto, se descarga el catálogo y los precios para que el comparador abra rápido
        await warmCatalog();
      } catch {
        // Si no responde, la próxima consulta real reintenta
      }
    });
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
