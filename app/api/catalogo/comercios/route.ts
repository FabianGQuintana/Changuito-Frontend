import { connection, NextResponse } from "next/server";
import { getRetailsForMap } from "@/lib/comercios.server";

/** Nombres de los comercios para la búsqueda global. */
export async function GET() {
  await connection();
  try {
    const retails = await getRetailsForMap();
    // En el mapa un comercio puede repetirse (un marcador por dirección): acá va una vez.
    const byId = new Map(retails.map((r) => [r.id, { id: r.id, name: r.name, chain: r.chain ?? "", zone: r.zone }]));
    return NextResponse.json({ items: [...byId.values()] });
  } catch {
    return NextResponse.json({ items: [] }, { status: 502 });
  }
}
