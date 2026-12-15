import { LogoMark } from "@/components/brand/Logo";

const WORDS = ["Armá", "Compará", "Ahorrá", "Corrientes"];

/** Banda en movimiento con el isotipo y las palabras clave; decorativa, fuera del árbol de accesibilidad. */
export function Marquee() {
  const group = (key: string) => (
    <div key={key} className="flex shrink-0 items-center gap-10 pr-10">
      {WORDS.map((word) => (
        <span key={word} className="flex items-center gap-10 font-titulo text-xl font-extrabold text-tinta-suave sm:text-2xl">
          {word}
          <LogoMark size={20} variant="mono" className="text-linea-fuerte" />
        </span>
      ))}
    </div>
  );

  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-linea py-5">
      <div className="marquee-track flex w-max">
        {group("a")}
        {group("b")}
      </div>
    </div>
  );
}
