"use client";

import { useState, type ReactNode } from "react";
import { Disclosure } from "@/components/ui/Disclosure";
import { EmptyState } from "@/components/ui/EmptyState";
import { Freshness } from "@/components/ui/Freshness";
import { Popover } from "@/components/ui/Popover";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet } from "@/components/ui/Sheet";
import { Slider } from "@/components/ui/Slider";
import { SlidingNumber } from "@/components/ui/SlidingNumber";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { formatPrice } from "@/lib/format";

const SORT = [{ value: "precio", label: "Precio" }, { value: "nombre", label: "Nombre" }] as const;
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

export function Catalog() {
  const showToast = useToast();
  const [radius, setRadius] = useState(10);
  const [tab, setTab] = useState("comercio");
  const [sort, setSort] = useState<(typeof SORT)[number]["value"]>("precio");
  const [total, setTotal] = useState(34500);
  const [sheet, setSheet] = useState(false);
  const [dates] = useState(() => [ago(0), ago(3), ago(30)]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-8">
      <h1 className="font-titulo text-[32px] font-extrabold">Componentes</h1>

      <Block name="Slider">
        <Slider label="Radio de búsqueda" value={radius} onValueChange={setRadius} min={1} max={15}
          format={(v) => `${v} km`} marks={[1, 5, 10, 15]} />
      </Block>

      <Block name="Tabs">
        <Tabs label="Tipo de comparación" value={tab} onValueChange={setTab} items={[
          { value: "comercio", label: "Por comercio", content: <p className="text-sm">Totales por supermercado.</p> },
          { value: "producto", label: "Producto por producto", content: <p className="text-sm">Precio de cada producto.</p> },
        ]} />
      </Block>

      <Block name="Segmented">
        <Segmented label="Ordenar por" options={SORT} value={sort} onValueChange={setSort} />
      </Block>

      <Block name="SlidingNumber">
        <p className="font-titulo text-3xl font-extrabold text-marca"><SlidingNumber value={formatPrice(total)} /></p>
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn btn-secundario btn-sm" onClick={() => setTotal((t) => t + 1375)}>Sumar</button>
          <button type="button" className="btn btn-secundario btn-sm" onClick={() => setTotal((t) => Math.max(0, t - 2980))}>Restar</button>
        </div>
      </Block>

      <Block name="Popover">
        <Popover title="SEPA" trigger={<span className="font-bold tabular-nums underline decoration-dotted underline-offset-4">$ 1.250</span>}>
          Actualizado hace 2 días. Si el precio está mal, se puede reportar.
        </Popover>
      </Block>

      <Block name="Freshness">
        <div className="flex flex-wrap gap-2">
          {dates.map((iso) => <Freshness key={iso} iso={iso} />)}
          <Freshness iso={null} />
        </div>
      </Block>

      <Disclosure summary={<span className="font-titulo font-extrabold">Disclosure: HiperChangomas</span>}>
        <p className="text-sm text-tinta-suave">Detalle de productos, precios unitarios y subtotales.</p>
      </Disclosure>

      <Block name="Sheet">
        <button type="button" className="btn btn-primario" onClick={() => setSheet(true)}>Abrir panel</button>
        <Sheet open={sheet} onOpenChange={setSheet} title="Filtros" description="En celular se cierra arrastrando hacia abajo.">
          <Slider label="Radio" value={radius} onValueChange={setRadius} min={1} max={15} format={(v) => `${v} km`} />
        </Sheet>
      </Block>

      <Block name="Avisos">
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secundario btn-sm" onClick={() => showToast("Lista guardada")}>Éxito</button>
          <button type="button" className="btn btn-secundario btn-sm" onClick={() => showToast("No pudimos guardar", "error")}>Error</button>
        </div>
      </Block>

      <Block name="EmptyState">
        <EmptyState title="Tu changuito está vacío" description="Buscá productos para comparar precios."
          action={<button type="button" className="btn btn-primario">Agregar productos</button>} />
      </Block>
    </main>
  );
}

function Block({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className="tarjeta p-5">
      <h2 className="mb-3 font-titulo text-base font-extrabold">{name}</h2>
      {children}
    </section>
  );
}
