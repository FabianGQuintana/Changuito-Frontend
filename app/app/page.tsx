import type { Metadata } from "next";
import { LogoMark } from "@/components/brand/Logo";
import { AndroidLogo, AppleLogo } from "@/components/brand/PlatformLogos";
import { BasketIcon, MapPinIcon, TrendDownIcon } from "@/components/ui/Icons";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "App para iOS y Android · Changuito",
  description: "Changuito llega pronto a iPhone y Android.",
};

const PLATFORMS = [
  { name: "iOS", Logo: AppleLogo },
  { name: "Android", Logo: AndroidLogo },
];

const PREVIEW = [
  { label: "Tu lista de compras", Icon: BasketIcon },
  { label: "Dónde conviene comprar", Icon: TrendDownIcon },
  { label: "Comercios cerca tuyo", Icon: MapPinIcon },
];

export default function AppPage() {
  return (
    <PageTransition>
      <main className="mx-auto flex min-h-[calc(100svh-8.5rem)] w-full max-w-[1040px] flex-col px-6 py-10 md:min-h-[calc(100svh-4.5rem)]">
        <div className="appear my-auto grid items-center gap-14 py-6 lg:grid-cols-[1fr_auto] lg:gap-20">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <h1 className="font-titulo text-[40px] font-extrabold leading-[1.05] sm:text-6xl lg:text-7xl">
              Changuito,<br /> en tu bolsillo.
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-tinta-suave">
              Muy pronto vas a poder comparar precios desde tu celular.
            </p>

            <ul aria-label="Próximamente en" className="mt-12 flex items-stretch divide-x divide-linea-fuerte">
              {PLATFORMS.map(({ name, Logo }) => (
                <li key={name} className="flex w-36 flex-col items-center gap-3 sm:w-44 lg:items-start lg:pl-8 lg:first:pl-0">
                  <Logo size={40} />
                  <span className="flex flex-col">
                    <span className="text-kicker font-semibold uppercase tracking-[0.16em] text-tinta-suave">Próximamente</span>
                    <span className="font-titulo text-xl font-extrabold">{name}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Maqueta del teléfono: es un adelanto ilustrativo, no capturas de la app */}
          <div aria-hidden="true" className="mx-auto w-full max-w-[270px] lg:w-[270px]">
            <div className="rounded-[46px] border border-linea-fuerte bg-tinta p-2.5 shadow-[0_40px_70px_-35px_rgb(36_49_41/.55)]">
              <div className="flex aspect-[9/18.5] flex-col overflow-hidden rounded-[37px] bg-papel">
                <div className="mx-auto mt-3 h-6 w-24 rounded-full bg-tinta" />
                <div className="my-auto flex flex-col gap-8 px-4 pb-4">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <LogoMark size={76} />
                    <span className="font-titulo text-2xl font-extrabold">Changuito</span>
                  </div>
                  <div className="flex flex-col divide-y divide-linea">
                    {PREVIEW.map(({ label, Icon }) => (
                      <div key={label} className="flex items-center gap-3 px-1 py-3.5">
                        <Icon size={18} className="shrink-0 text-marca" />
                        <span className="text-xs font-semibold">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mx-auto max-w-xl text-center text-[11px] leading-relaxed text-tinta-suave">
          Apple e iOS son marcas de Apple Inc.; Android es una marca de Google LLC. Robot de Android modificado a partir de una obra de Google, licencia CC BY 3.0.
        </p>
      </main>
    </PageTransition>
  );
}
