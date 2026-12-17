import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { AndroidLogo, AppleLogo } from "@/components/brand/PlatformLogos";
import { ArrowRightIcon, BasketIcon, CheckIcon, MapPinIcon, TrendDownIcon } from "@/components/ui/Icons";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "App para iOS y Android · Changuito",
  description: "Changuito llega pronto a iPhone y Android. Mientras tanto, compará precios desde la web.",
};

const PLATFORMS = [
  { name: "iOS", detail: "iPhone", Logo: AppleLogo },
  { name: "Android", detail: "Celulares y tablets", Logo: AndroidLogo },
];

const PREVIEW = [
  { label: "Tu lista de compras", Icon: BasketIcon },
  { label: "Dónde conviene comprar", Icon: TrendDownIcon },
  { label: "Comercios cerca tuyo", Icon: MapPinIcon },
];

export default function AppPage() {
  return (
    <PageTransition>
      <main className="mx-auto grid w-full max-w-[1160px] items-center gap-12 px-6 pb-16 pt-10 sm:px-10 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.15fr_0.85fr] lg:py-12">
        <section aria-labelledby="app-titulo" className="appear flex flex-col items-start gap-6">
          <p className="rounded-full border border-linea bg-papel px-3 py-1 text-[13px] font-semibold text-marca">Pronto, app disponible</p>
          <h1 id="app-titulo" className="font-titulo text-[40px] font-extrabold leading-[1.05] sm:text-6xl lg:text-7xl">
            Changuito,<br />en tu bolsillo.
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-tinta-suave">
            Estamos preparando la app para que armes tu lista y compares precios desde la góndola.
          </p>

          <ul aria-label="Plataformas" className="grid w-full max-w-lg gap-3 sm:grid-cols-2">
            {PLATFORMS.map(({ name, detail, Logo }) => (
              <li key={name} className="flex items-center gap-4 rounded-tarjeta border border-linea-fuerte bg-papel p-4">
                <span className="grid size-13 shrink-0 place-items-center rounded-control bg-tinta text-papel">
                  <Logo size={28} />
                </span>
                <span className="flex flex-col">
                  <span className="text-kicker font-bold uppercase tracking-[0.12em] text-tinta-suave">Próximamente en</span>
                  <span className="font-titulo text-2xl font-extrabold leading-tight">{name}</span>
                  <span className="text-xs text-tinta-suave">{detail}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-start gap-2">
            <Link href="/comparar" className="btn btn-primario btn-lg">
              Usar la versión web <ArrowRightIcon />
            </Link>
            <p className="flex items-center gap-1.5 text-sm text-tinta-suave">
              <CheckIcon size={15} className="text-marca" /> Ya funciona en el navegador de tu celular.
            </p>
          </div>
        </section>

        {/* Maqueta del teléfono: es un adelanto ilustrativo, no capturas de la app */}
        <div aria-hidden="true" className="appear mx-auto w-full max-w-[290px]">
          <div className="rounded-[46px] border border-linea-fuerte bg-tinta p-2.5 shadow-[0_40px_70px_-35px_rgb(36_49_41/.55)]">
            <div className="flex aspect-[9/18.5] flex-col overflow-hidden rounded-[37px] bg-papel">
              <div className="mx-auto mt-3 h-6 w-24 rounded-full bg-tinta" />
              <div className="flex flex-col items-center gap-2 px-5 pb-5 pt-8 text-center">
                <LogoMark size={72} />
                <span className="font-titulo text-2xl font-extrabold">Changuito</span>
                <span className="text-xs text-tinta-suave">Armá tu lista. Compará. Ahorrá.</span>
              </div>
              <div className="flex flex-col gap-2.5 px-4">
                {PREVIEW.map(({ label, Icon }) => (
                  <div key={label} className="flex items-center gap-3 rounded-control border border-linea bg-hundido/50 p-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tinte-marca text-marca"><Icon size={16} /></span>
                    <span className="text-xs font-semibold">{label}</span>
                  </div>
                ))}
              </div>
              <span className="mx-4 mb-5 mt-auto rounded-full bg-marca-relleno py-3 text-center text-xs font-bold text-white">Muy pronto</span>
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-tinta-suave lg:col-span-2">
          Apple e iOS son marcas de Apple Inc.; Android es una marca de Google LLC. El robot de Android se modificó a partir de una obra creada y compartida por Google, bajo licencia Creative Commons Atribución 3.0.
        </p>
      </main>
    </PageTransition>
  );
}
