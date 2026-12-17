import type { Metadata } from "next";
import { LogoMark } from "@/components/brand/Logo";
import { AndroidLogo, AppleLogo } from "@/components/brand/PlatformLogos";
import { PageTransition } from "@/components/ui/PageTransition";

export const metadata: Metadata = {
  title: "App para iOS y Android · Changuito",
  description: "Changuito llega pronto a iPhone y Android.",
};

const PLATFORMS = [
  { name: "iOS", Logo: AppleLogo },
  { name: "Android", Logo: AndroidLogo },
];

export default function AppPage() {
  return (
    <PageTransition>
      <main className="mx-auto flex min-h-[calc(100svh-8.5rem)] w-full max-w-[1160px] flex-col items-center px-6 py-10 text-center md:min-h-[calc(100svh-4.5rem)]">
        <div className="appear my-auto flex flex-col items-center py-10">
          <LogoMark size={88} />
          <h1 className="mt-8 font-titulo text-[40px] font-extrabold leading-[1.05] sm:text-6xl lg:text-7xl">
            Changuito,<br className="sm:hidden" /> en tu bolsillo.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-tinta-suave">
            Muy pronto vas a poder comparar precios desde tu celular.
          </p>

          <ul aria-label="Próximamente en" className="mt-12 flex items-stretch justify-center divide-x divide-linea-fuerte">
            {PLATFORMS.map(({ name, Logo }) => (
              <li key={name} className="flex w-36 flex-col items-center gap-3 sm:w-48">
                <Logo size={40} />
                <span className="flex flex-col">
                  <span className="text-kicker font-semibold uppercase tracking-[0.16em] text-tinta-suave">Próximamente</span>
                  <span className="font-titulo text-xl font-extrabold">{name}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="max-w-xl text-[11px] leading-relaxed text-tinta-suave">
          Apple e iOS son marcas de Apple Inc.; Android es una marca de Google LLC. Robot de Android modificado a partir de una obra de Google, licencia CC BY 3.0.
        </p>
      </main>
    </PageTransition>
  );
}
