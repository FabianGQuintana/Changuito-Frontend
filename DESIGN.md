---
version: "DESIGN.md"
name: Changuito
description: "Lenguaje visual de Changuito: un comparador de precios cálido y tranquilo sobre lienzo crema (claro) o noche verdosa (oscuro), con vidrio esmerilado para la navegación y las capas flotantes, papel translúcido para el contenido, una sola acción verde por vista, mostaza como chispa y movimiento breve que explica qué cambió."
inspiration: "Estructura inspirada en el análisis de Todoist de getdesign.md (https://getdesign.md/design-md/todoist). La paleta, los componentes y las reglas son propios de Changuito."

> **Nota (rediseño v2).** Este bloque es el spec original de la primera pasada del rediseño y quedó congelado como estaba entonces. Varios valores ya no son los actuales — `crema` y `hundido` cambiaron en la fase 1, y `marca-labio`/`acento-labio`/`shadows.labio` se eliminaron en la fase 2 (ver "Colores" y "Elevación y profundidad" más abajo, que sí se mantienen al día). Se deja así en vez de reescribirlo entero para no inflar cada fase con una migración mecánica de un documento de referencia.

# Tokens base (ya existen en app/globals.css, no cambian de valor)
palette:
  verde: "#085A2E"
  verde-oscuro: "#06401F"
  naranja: "#DD6E3D"
  naranja-texto: "#A9461A"
  crema: "#F0E6DA"
  mostaza: "#E7B466"
  texto: "#243129"
  texto-suave: "#56625A"
  borde: "#DED2C4"
  noche: "#141B16"
  superficie: "#1D2620"
  elevado: "#29342C"
  sombra: "#0D120F"
  noche-borde: "#3A473D"
  noche-texto: "#ECE6DC"
  noche-suave: "#A9B4AB"
  menta: "#74D29C"
  naranja-claro: "#F29B66"

# Tokens semánticos: un solo nombre, dos valores. Reemplazan los pares "x dark:y".
colors:
  lienzo:          { light: "{palette.crema}",            dark: "{palette.noche}" }
  papel:           { light: "#FFFFFF",                    dark: "{palette.superficie}" }
  papel-suave:     { light: "rgba(255,255,255,0.80)",     dark: "rgba(29,38,32,0.82)",   fallback: "{colors.papel}" }
  hundido:         { light: "{palette.crema}",            dark: "{palette.elevado}" }
  linea:           { light: "rgba(86,98,90,0.18)",        dark: "rgba(236,230,220,0.09)", fallback-light: "{palette.borde}", fallback-dark: "{palette.noche-borde}" }
  linea-fuerte:    { light: "{palette.borde}",            dark: "{palette.noche-borde}" }
  tinta:           { light: "{palette.texto}",            dark: "{palette.noche-texto}" }
  tinta-suave:     { light: "{palette.texto-suave}",      dark: "{palette.noche-suave}" }
  marca:           { light: "{palette.verde}",            dark: "{palette.menta}" }
  marca-relleno:   { light: "{palette.verde}",            dark: "{palette.verde}" }
  marca-hover:     { light: "{palette.verde-oscuro}",     dark: "#0A6B37" }
  marca-labio:     { light: "{palette.verde-oscuro}",     dark: "#04301A" }
  sobre-marca:     { light: "#FFFFFF",                    dark: "#FFFFFF" }
  acento:          { light: "{palette.mostaza}",          dark: "{palette.mostaza}" }
  acento-labio:    { light: "#C4914A",                    dark: "#C4914A" }
  sobre-acento:    { light: "{palette.verde-oscuro}",     dark: "{palette.verde-oscuro}" }
  alerta:          { light: "{palette.naranja-texto}",    dark: "{palette.naranja-claro}" }
  alerta-relleno:  { light: "{palette.naranja-texto}",    dark: "{palette.naranja-texto}" }
  aviso:           { light: "{palette.naranja}",          dark: "{palette.naranja}" }
  sobre-aviso:     { light: "#1F1208",                    dark: "#1F1208" }
  tinte-marca:     { light: "#E6EFEA",                    dark: "#293E31" }
  tinte-acento:    { light: "#FAF0E0",                    dark: "#393A2A" }
  tinte-alerta:    { light: "#FAEBE4",                    dark: "#433B2D" }
  foco:            { light: "{palette.verde}",            dark: "{palette.menta}" }

glass:
  vidrio:          { light: "rgba(255,255,255,0.62)", dark: "rgba(29,38,32,0.62)",  blur: 20px, saturate: 1.6, border-light: "rgba(255,255,255,0.60)", border-dark: "rgba(236,230,220,0.08)" }
  vidrio-denso:    { light: "rgba(255,255,255,0.82)", dark: "rgba(29,38,32,0.80)",  blur: 28px, saturate: 1.6, border-light: "rgba(255,255,255,0.70)", border-dark: "rgba(236,230,220,0.10)" }
  vidrio-marca:    { light: "rgba(8,90,46,0.88)",     dark: "rgba(6,64,31,0.72)",   blur: 20px, saturate: 1.4, border-light: "rgba(240,230,218,0.14)", border-dark: "rgba(236,230,220,0.08)" }
  vidrio-tinta:    { light: "rgba(36,49,41,0.86)",    dark: "rgba(13,18,15,0.84)",  blur: 16px, saturate: 1.2 }
  velo-modal:      { light: "rgba(36,49,41,0.30)",    dark: "rgba(0,0,0,0.50)",     blur: 6px }

ambient:
  light:
    - { color: "{palette.verde}",   opacity: 0.06, size: 46vmax, at: "8% 4%" }
    - { color: "{palette.mostaza}", opacity: 0.14, size: 38vmax, at: "92% 18%" }
    - { color: "{palette.naranja}", opacity: 0.05, size: 34vmax, at: "70% 96%" }
  dark:
    - { color: "{palette.menta}",         opacity: 0.10, size: 46vmax, at: "8% 4%" }
    - { color: "{palette.verde}",         opacity: 0.35, size: 40vmax, at: "92% 18%" }
    - { color: "{palette.naranja-claro}", opacity: 0.05, size: 34vmax, at: "70% 96%" }

typography:
  display:   { fontFamily: Plus Jakarta Sans, fontSize: 46px, fontWeight: 800, lineHeight: 1.12, letterSpacing: -0.5px }
  h1:        { fontFamily: Plus Jakarta Sans, fontSize: 32px, fontWeight: 800, lineHeight: 1.2,  letterSpacing: -0.3px }
  h2:        { fontFamily: Plus Jakarta Sans, fontSize: 28px, fontWeight: 800, lineHeight: 1.25, letterSpacing: -0.2px }
  h3:        { fontFamily: Plus Jakarta Sans, fontSize: 19px, fontWeight: 700, lineHeight: 1.3,  letterSpacing: -0.1px }
  titulo-sm: { fontFamily: Plus Jakarta Sans, fontSize: 17px, fontWeight: 700, lineHeight: 1.35, letterSpacing: 0 }
  cifra:     { fontFamily: Plus Jakarta Sans, fontSize: 24px, fontWeight: 800, lineHeight: 1,    letterSpacing: -0.2px, numeric: tabular-nums }
  lead:      { fontFamily: Inter, fontSize: 18px, fontWeight: 400, lineHeight: 1.65, letterSpacing: 0 }
  cuerpo:    { fontFamily: Inter, fontSize: 16px, fontWeight: 400, lineHeight: 1.6,  letterSpacing: 0 }
  cuerpo-sm: { fontFamily: Inter, fontSize: 14px, fontWeight: 500, lineHeight: 1.55, letterSpacing: 0.05px }
  meta:      { fontFamily: Inter, fontSize: 13px, fontWeight: 500, lineHeight: 1.5,  letterSpacing: 0.1px }
  boton:     { fontFamily: Inter, fontSize: 14px, fontWeight: 700, lineHeight: 1.2,  letterSpacing: 0.1px }
  etiqueta:  { fontFamily: Inter, fontSize: 12px, fontWeight: 700, lineHeight: 1.5,  letterSpacing: 0.2px }
  kicker:    { fontFamily: Inter, fontSize: 11px, fontWeight: 700, lineHeight: 1.4,  letterSpacing: 1.3px, transform: uppercase }
  pestana:   { fontFamily: Inter, fontSize: 11px, fontWeight: 600, lineHeight: 1.2,  letterSpacing: 0.1px }

rounded:
  chip: 6px
  control: 10px
  tarjeta: 16px
  hoja: 20px
  hero: 24px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  seccion: 64px

shadows:
  papel:     { light: "0 1px 2px rgba(36,49,41,0.04)",                                         dark: "0 1px 2px rgba(0,0,0,0.30)" }
  elevar:    { light: "0 10px 24px -6px rgba(8,90,46,0.14)",                                   dark: "0 10px 24px -6px rgba(0,0,0,0.45)" }
  vidrio:    { light: "0 8px 32px rgba(36,49,41,0.10), inset 0 1px 0 rgba(255,255,255,0.55)",  dark: "0 8px 32px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.06)" }
  flotante:  { light: "0 24px 64px -12px rgba(36,49,41,0.28)",                                 dark: "0 24px 64px -12px rgba(0,0,0,0.65)" }
  labio:     "0 3px 0 0 {colors.marca-labio}"
  labio-acento: "0 3px 0 0 {colors.acento-labio}"

motion:
  duration:
    micro: 120ms
    corto: 200ms
    salida: 160ms
    medio: 280ms
    largo: 400ms
  easing:
    salir:   "cubic-bezier(.2,.8,.2,1)"
    entrar:  "cubic-bezier(.4,0,1,1)"
    mover:   "cubic-bezier(.65,0,.35,1)"
    resorte: "cubic-bezier(.34,1.4,.64,1)"
  distance:
    aparecer: 12px
    ruta: 48px
  stagger: 40ms
  stagger-max-items: 6

components:
  nav-bar:          { surface: "{glass.vidrio-marca}", textColor: "{palette.crema}", height: 64px, position: sticky, rounded: "0" }
  nav-link-activo:  { backgroundColor: "rgba(240,230,218,0.16)", textColor: "#FFFFFF", rounded: "{rounded.control}", height: 40px }
  tab-bar:          { surface: "{glass.vidrio-denso}", textColor: "{colors.tinta-suave}", activeColor: "{colors.marca}", height: 64px }
  admin-sidebar:    { surface: "{glass.vidrio-tinta}", textColor: "#E9E2D8", activeFill: "{colors.marca-relleno}" }
  footer:           { backgroundColor: transparent, borderTop: "{colors.linea}", textColor: "{colors.tinta-suave}", typography: "{typography.meta}" }
  boton-primario:   { backgroundColor: "{colors.marca-relleno}", textColor: "{colors.sobre-marca}", typography: "{typography.boton}", rounded: "{rounded.control}", height: 44px, shadow: "{shadows.labio}" }
  boton-primario-lg: { backgroundColor: "{colors.marca-relleno}", textColor: "{colors.sobre-marca}", typography: "{typography.boton}", rounded: 12px, height: 52px, shadow: "{shadows.labio}" }
  boton-acento:     { backgroundColor: "{colors.acento}", textColor: "{colors.sobre-acento}", typography: "{typography.boton}", rounded: 12px, height: 52px, shadow: "{shadows.labio-acento}" }
  boton-secundario: { surface: "{glass.vidrio}", textColor: "{colors.tinta}", border: "{colors.linea}", typography: "{typography.boton}", rounded: "{rounded.control}", height: 44px }
  boton-fantasma:   { backgroundColor: transparent, textColor: "{colors.marca}", hoverFill: "{colors.tinte-marca}", rounded: "{rounded.control}", height: 44px }
  boton-peligro:    { backgroundColor: "{colors.alerta-relleno}", textColor: "#FFFFFF", rounded: "{rounded.control}", height: 44px }
  input:            { backgroundColor: "{colors.papel}", border: "{colors.linea-fuerte}", textColor: "{colors.tinta}", rounded: "{rounded.control}", height: 44px, focusRing: "2px {colors.foco}" }
  chip-marca:       { backgroundColor: "{colors.tinte-marca}", textColor: "{colors.marca}", typography: "{typography.etiqueta}", rounded: "{rounded.chip}" }
  chip-acento:      { backgroundColor: "{colors.tinte-acento}", textColor: "#6B4A12", darkTextColor: "{palette.mostaza}", typography: "{typography.etiqueta}", rounded: "{rounded.chip}" }
  chip-alerta:      { backgroundColor: "{colors.tinte-alerta}", textColor: "{colors.alerta}", typography: "{typography.etiqueta}", rounded: "{rounded.chip}" }
  contador:         { backgroundColor: "{colors.aviso}", textColor: "{colors.sobre-aviso}", typography: "{typography.etiqueta}", rounded: "{rounded.full}" }
  tarjeta:          { backgroundColor: "{colors.papel}", border: "{colors.linea}", rounded: "{rounded.tarjeta}", padding: 20px, shadow: "{shadows.papel}", hoverShadow: "{shadows.elevar}" }
  icono-tarjeta:    { backgroundColor: "{colors.tinte-marca}", textColor: "{colors.marca}", rounded: 12px, size: 44px }
  stat:             { backgroundColor: "{colors.papel}", typography: "{typography.cifra}", textColor: "{colors.marca}" }
  hero:             { backgroundColor: "{palette.verde}", textColor: "#FFFFFF", rounded: "{rounded.hero}", overlay: "malla de puntos 12% + brillo radial mostaza 18%" }
  panel-admin:      { backgroundColor: "{colors.papel}", border: "{colors.linea}", rounded: "{rounded.tarjeta}" }
  tabla:            { backgroundColor: opaco, rowDivider: "{colors.linea}", rowHover: "{colors.tinte-marca}", typography: "{typography.cuerpo-sm}" }
  modal:            { surface: "{glass.vidrio-denso}", backdrop: "{glass.velo-modal}", rounded: "{rounded.hoja}", padding: 28px, shadow: "{shadows.flotante}" }
  menu:             { surface: "{glass.vidrio-denso}", rounded: 14px, padding: 6px, shadow: "{shadows.flotante}" }
  hoja-mobile:      { surface: "{glass.vidrio-denso}", rounded: "{rounded.hoja}", shadow: "{shadows.flotante}" }
  toast:            { surface: "{glass.vidrio-tinta}", textColor: "#FFFFFF", iconColor: "{palette.mostaza}", rounded: 12px }
  panel-mapa:       { surface: "{glass.vidrio}", rounded: "{rounded.tarjeta}", shadow: "{shadows.vidrio}" }
  esqueleto:        { backgroundColor: "{colors.hundido}", shimmer: "rgba(255,255,255,0.35) light / rgba(255,255,255,0.05) dark", rounded: "igual al componente que reemplaza" }
---

## Visión general

Changuito tiene que sentirse como ir al súper con alguien que ya sabe dónde conviene: tranquilo, cálido y sin ruido. La página descansa sobre un **lienzo** crema (`#F0E6DA`) en modo claro o sobre una **noche** verdosa (`#141B16`) en modo oscuro, nunca sobre blanco puro ni negro puro. Detrás del lienzo flotan tres manchas de color muy difusas (verde, mostaza y un toque de naranja) que le dan al vidrio algo que esmerilar.

La interfaz se divide en dos materiales:

- **Vidrio** para lo que *acompaña* al contenido: navegación, barras, menús, modales, hojas, avisos y paneles sobre el mapa. Es translúcido, desenfoca lo que pasa por debajo y tiene un filo de luz arriba.
- **Papel** para lo que *es* contenido: tarjetas de listas, comparaciones, estadísticas, tablas. Las tarjetas usan `papel-suave` (casi opaco, apenas toma el color del ambiente); todo lo que se superpone o se pega al borde (menús, modales, celdas y cabeceras sticky, inputs, tablas) usa `papel` opaco. Ninguno lleva desenfoque (por rendimiento y por lectura).

Contra esa calma hay una sola cosa fuerte por vista: la **acción verde** (`#085A2E`). La **mostaza** (`#E7B466`) es la chispa: el carrito del logo, el avatar, el CTA sobre el hero verde, el número de un paso. El **naranja** avisa (reportes pendientes, eliminar, precio a revisar) y nunca decora.

El movimiento es corto y explica qué cambió: el contenido nuevo sube 12px y aparece, lo que se va baja y se desvanece más rápido, al navegar hacia adentro la página se desliza a la izquierda y al volver, a la derecha. Changuito, el carrito animado, es el único que se permite jugar.

**Rasgos clave**
- Lienzo cálido con manchas ambientales difusas, iguales en los dos temas pero con otra intensidad.
- Vidrio para la navegación y las capas flotantes, papel para el contenido.
- Una sola acción verde por vista; la mostaza como chispa, el naranja solo para avisar.
- Selección con tintes suaves (verde, mostaza, naranja), no con bordes gruesos.
- Títulos en Plus Jakarta Sans 800 con tracking negativo; textos en Inter, en tinta suave.
- Radios: 6 (chips), 10 (controles), 16 (tarjetas), 20 (modales y hojas), 24 (hero).
- Animaciones de 120 a 400ms, solo `transform`, `opacity` y `filter`, y siempre con alternativa para `prefers-reduced-motion`.

## Colores

La paleta no cambia de línea: sigue siendo verde, mostaza, naranja y crema. Hay una **capa semántica**: cada rol tiene un solo nombre y dos valores, uno por tema, así un componente escribe `bg-papel text-tinta` en lugar de `bg-white dark:bg-superficie text-texto dark:text-noche-texto`. Y hay dos **escalas** (rediseño v2, fase 1), pensadas para fondos de capítulo, tintes y estados sin inventar valores sueltos.

### Escalas (absolutas, no cambian con el tema)
Generadas en OKLCH a partir de los tonos de marca, que quedan fijos en un escalón: `verde-700` es el `#085A2E` de siempre y `mostaza-300` es el `#E7B466` de siempre. `50` es casi blanco con apenas un tinte; `900` es casi negro.

| Escalón | `verde` | `mostaza` |
|---|---|---|
| 50 | `#ECF9EF` | `#FCF4E9` |
| 100 | `#DCEDE0` | `#F1E6D8` |
| 200 | `#C0D8C6` | `#DECFB9` |
| 300 | `#83CB98` | `#E7B466` ← tono de marca |
| 400 | `#64AB7A` | `#BF8E3F` |
| 500 | `#458C5C` | `#A0701A` |
| 600 | `#287143` | `#845600` |
| 700 | `#085A2E` ← tono de marca | `#693C00` |
| 800 | `#004019` | `#4F2800` |
| 900 | `#002A09` | `#361500` |

Uso previsto: `verde-50` y `mostaza-50` como fondo de capítulo en la landing (fase 6); el resto, para estados y gráficos que necesiten más de un tono de la misma familia. No reemplazan a los tokens semánticos (`marca`, `acento`…), que siguen siendo la referencia para componentes.

### Tokens del logo
`logo-dorado` (`#F6AB32`) y `logo-naranja` (`#EA6226`) son los colores del personaje Changuito (el cuerpo del carrito y su respaldo). Antes vivían sueltos como constantes en `Changuito.tsx`; ahora son tokens que comparte con `components/brand/Logo.tsx` (fase 4).

### Logo
**Rediseño v2, fase 4.** `components/brand/Logo.tsx` exporta `LogoMark` (solo el isotipo) y `Logo` (isotipo + wordmark "Changuito" en Plus Jakarta Sans 800). No es un dibujo nuevo: son **los mismos paths exactos** del Changuito del hero (`components/auth/Changuito.tsx`), sin patas ni la máquina de estados (acá siempre está quieto, mirando), pensado para verse chico (20–32px) en la navbar y la barra del admin. `variant="color"` (la de siempre, dorado/naranja/marfil) es la que se usa en la app; `variant="mono"` pinta todo con `currentColor` para contextos de un solo color. `animated` prende el mismo parpadeo (`cart-blink`/`cart-look`) que ya usa el personaje grande.
- `app/icon.svg` (favicon) son los mismos paths, en estático, con los hex sueltos porque un favicon no puede leer variables CSS del tema.
- `app/apple-icon.tsx` genera el ícono de iOS con `next/og`. Como Satori no soporta `clip-path` de SVG, el "pupil" del ojo no está recortado como en el resto: es un círculo más chico puesto a mano para que quede dentro del almendra sin pasarse. Es la única de las tres versiones que no es un calco exacto, por esa limitación técnica.
- Se reemplazaron los dos carritos de línea (outline, genéricos) que había en `Navbar.tsx` y `AdminSidebar.tsx` por este mismo `LogoMark`.

### Marca y acento
| Rol | Claro | Oscuro | Uso |
|---|---|---|---|
| `marca` | `#085A2E` verde | `#74D29C` menta | Links, íconos activos, cifras, foco, pestaña activa |
| `marca-relleno` | `#085A2E` | `#085A2E` | Fondo del botón primario (texto blanco 8.4:1) |
| `marca-hover` | `#06401F` | `#0A6B37` | Hover del botón primario |
| `acento` | `#E7B466` mostaza | `#E7B466` | CTA sobre el hero, avatar, logo, número de paso |
| `sobre-acento` | `#06401F` | `#06401F` | Texto sobre mostaza (6.3:1) |
| `alerta` | `#A9461A` | `#F29B66` | Texto de error, eliminar, precio a revisar |
| `aviso` | `#DD6E3D` | `#DD6E3D` | Contador de pendientes, con texto `#1F1208` |

### Superficies
| Rol | Claro | Oscuro | Uso |
|---|---|---|---|
| `lienzo` | `#F6F1EA` | `#101612` | Fondo de toda la app |
| `papel` | `#FFFFFF` | `#1D2620` | Inputs, tablas, menús, celdas sticky |
| `papel-suave` | blanco 80% | `#1D2620` 82% | Tarjetas y paneles de contenido |
| `hundido` | `#EFE7DC` | `#29342C` | Fondos internos: chips de ícono, esqueletos, hover de filas |
| `tinte-marca` | `#E6EFEA` | `#293E31` | Selección, ícono de tarjeta, hover de fantasma |
| `tinte-acento` | `#FAF0E0` | `#393A2A` | Precio de referencia, "sugerido" |
| `tinte-alerta` | `#FAEBE4` | `#433B2D` | Reportes, errores suaves |
| `linea` | tinta suave 18% | crema 9% | Bordes de tarjeta y divisores (se adapta sobre vidrio) |
| `linea-fuerte` | `#E2D7C9` | `#3A473D` | Bordes de inputs y controles |

### Texto
| Rol | Claro | Oscuro | Contraste sobre lienzo |
|---|---|---|---|
| `tinta` | `#243129` | `#ECE6DC` | 11.0:1 / 14.1:1 |
| `tinta-suave` | `#56625A` | `#A9B4AB` | 5.2:1 / 7.3:1 |

### Reglas de contraste (medidas)
- El naranja `#DD6E3D` con texto blanco da **3.3:1**: no sirve para texto chico. Para botones de peligro se usa `alerta-relleno` (`#A9461A`, 5.9:1).
- La mostaza sobre verde da **4.4:1**: solo para texto de 18px o más, o en negrita de 14px o más.
- Sobre el lienzo con las manchas ambientales, `tinta-suave` se mantiene en 4.7:1 o más en claro (peor caso medido, bajo la mancha verde) y en 6.6:1 o más en oscuro. Por eso las manchas claras son tan suaves; con las opacidades del primer borrador (verde 12%) bajaba a 4.3:1.
- La navbar de vidrio verde necesita **88%** de opacidad en claro para que los links crema queden en 4.8:1 o más sobre una tarjeta blanca; en oscuro alcanza con 72%.
- **Rediseño v2, fase 1 (lienzo nuevo).** `tinta` sobre el lienzo claro nuevo (`#F6F1EA`) da 12.1:1 y `tinta-suave` 5.7:1 (antes 11.0:1 y 5.2:1); sobre el lienzo oscuro nuevo (`#101612`) dan 14.8:1 y 8.6:1 (antes 14.1:1 y 7.3:1). El verde de marca sobre el lienzo claro nuevo queda en 7.4:1. Todos mejoran o se mantienen: el cambio de tono no perjudicó ningún texto.

## Vidrio (glassmorphism)

### Recetas
| Token | Claro | Oscuro | Desenfoque | Dónde |
|---|---|---|---|---|
| `vidrio` | blanco 62% | `#1D2620` 62% | 20px, saturación 1.6 | Botón secundario, paneles del mapa, barra de filtros fija |
| `vidrio-denso` | blanco 82% | `#1D2620` 80% | 28px | Modales, menús, hoja de mobile, barra inferior |
| `vidrio-marca` | verde 88% | verde oscuro 72% | 20px, saturación 1.4 | Navbar |
| `vidrio-tinta` | tinta 86% | sombra 84% | 16px | Toast, sidebar del admin |
| `velo-modal` | tinta 30% | negro 50% | 6px | Fondo detrás de un modal |

Cada vidrio lleva tres capas: el relleno translúcido, un borde de 1px más claro que el relleno y un brillo interno arriba (`inset 0 1px 0`), que hace de canto de luz.

### Reglas
1. **El vidrio necesita algo detrás.** Sobre un lienzo liso no se ve; por eso existe el fondo ambiental. No se apila vidrio sobre vidrio (un menú denso sobre la navbar está bien porque el menú es denso).
2. **Vidrio para la interfaz, papel para el contenido.** Las tarjetas no se desenfocan: con decenas en pantalla el `backdrop-filter` se vuelve caro en celulares de gama baja.
3. **`backdrop-filter` va en un pseudo-elemento** (`::before`) cuando el contenedor tiene hijos `position: fixed`. Un `backdrop-filter` en el padre hace que los hijos fijos se ubiquen respecto del padre y no de la ventana: le pasaría a la hoja del menú de la barra inferior.
4. **Alternativas obligatorias:**
   - `@supports not (backdrop-filter: blur(1px))` → superficies opacas (`#FFFFFF` / `#1D2620`).
   - `@media (prefers-reduced-transparency: reduce)` → superficies opacas.
   - `@media (prefers-contrast: more)` → opaco y `linea-fuerte` en todos los bordes.
5. **El mapa es la mejor vitrina:** los paneles sobre Leaflet usan `vidrio` porque debajo hay una imagen real.

## Fondo ambiental

Una capa `fixed` detrás de todo (`z-index: -1`, `pointer-events: none`) con tres degradados radiales muy difusos:

- **Claro:** verde 6% arriba a la izquierda, mostaza 14% arriba a la derecha, naranja 5% abajo.
- **Oscuro:** menta 10% arriba a la izquierda, verde 35% arriba a la derecha, naranja claro 5% abajo.

Es estática: no se anima (sería movimiento constante en toda la app) y no sigue al scroll. En `/admin` baja a la mitad de intensidad.

## Tipografía

**Plus Jakarta Sans** (700, 800) para títulos, cifras y la marca. **Inter** (400, 500, 600, 700) para todo lo demás. No se suman familias.

| Token | Tamaño | Peso | Interlineado | Tracking | Uso |
|---|---|---|---|---|---|
| `display` | 46px (36 en mobile) | 800 | 1.12 | -0.5px | Título del hero |
| `h1` | 32px (28 en mobile) | 800 | 1.2 | -0.3px | Título de página ("Mis listas de compras") |
| `h2` | 28px (24 en mobile) | 800 | 1.25 | -0.2px | Secciones de página |
| `h3` | 19px | 700 | 1.3 | -0.1px | Nombre de lista, de comercio, de plan |
| `titulo-sm` | 17px | 700 | 1.35 | 0 | Títulos de tarjeta y de modal chico |
| `cifra` | 24px | 800 | 1 | -0.2px | Totales, ahorro, estadísticas (`tabular-nums`) |
| `lead` | 18px | 400 | 1.65 | 0 | Bajada del hero |
| `cuerpo` | 16px | 400 | 1.6 | 0 | Párrafos |
| `cuerpo-sm` | 14px | 500 | 1.55 | 0.05px | Descripciones, tablas, botones chicos |
| `meta` | 13px | 500 | 1.5 | 0.1px | "3 artículos · Modificada hace 2 días" |
| `boton` | 14px | 700 | 1.2 | 0.1px | Etiquetas de botón |
| `etiqueta` | 12px | 700 | 1.5 | 0.2px | Chips y badges |
| `kicker` | 11px | 700 | 1.4 | 1.3px, mayúsculas | Línea sobre títulos de sección |
| `pestana` | 11px | 600 | 1.2 | 0.1px | Etiquetas de la barra inferior |

**Principios:** los títulos se cierran (tracking negativo), los textos chicos se abren un poco. El cuerpo va en `tinta-suave`; lo que se puede tocar o es un título sube a `tinta` o `marca`. Estos tokens reemplazan los 17 tamaños sueltos de hoy (`text-[13px]`, `text-[11px]`, `text-[19px]`...).

## Layout

### Espaciado
Base de 4px: 4, 8, 12, 16, 24, 32, 48 y 64 entre secciones grandes. Dentro de un componente, de 4 a 16; entre tarjetas, 16; entre bloques de página, 32 en mobile y 48 en desktop.

### Contenedor
- App: `max-w-[1160px]` con 24px de margen lateral.
- Lectura (cuenta, reportes): 720px.
- Admin: sidebar de 240px y contenido fluido.

### Minimalismo
- Un borde **o** una sombra, nunca los dos fuertes a la vez. Las tarjetas llevan `linea` (suave) y `sombra.papel` (casi invisible); la sombra crece solo al hover.
- Menos contenedores anidados: si una sección ya está sobre papel, su contenido no lleva otra tarjeta.
- Íconos de tarjeta en `tinte-marca`, no en crema sobre blanco.
- Un solo color de acción por vista.

### Responsive
| Nombre | Ancho | Comportamiento |
|---|---|---|
| Desktop | ≥1024px | Grillas de 3, navbar completa |
| Tablet | 768–1023px | Grillas de 2, navbar completa |
| Mobile | <768px | Una columna, navbar solo con logo y tema, barra inferior de vidrio |

Las áreas táctiles miden 44px como mínimo (64px en la barra inferior).

## Elevación y profundidad

| Nivel | Tratamiento | Uso |
|---|---|---|
| Plano | Tinte, sin sombra | Chips, selección, esqueletos |
| Papel | `papel-suave` o `papel` + `linea` + `sombra.papel` | Tarjetas, paneles, inputs |
| Vidrio | `vidrio*` + `sombra.vidrio` | Navbar, barra inferior, paneles del mapa |
| Flotante | `vidrio-denso` + `sombra.flotante` | Modales, menús, hojas, toast |

**Rediseño v2, fase 2:** se quitaron los niveles "Elevado" y "Labio". Una tarjeta ya no sube ni gana sombra al pasar el mouse (solo cambia el color del borde) y un botón ya no tiene una sombra sólida debajo que se achica al presionar. Ver la regla de interacción, más abajo.

## Formas

| Token | Valor | Uso |
|---|---|---|
| `chip` | 6px | Badges, etiquetas |
| `control` | 10px | Botones, inputs, links de la navbar |
| 12px | — | Botones grandes, ícono de tarjeta, toast |
| `tarjeta` | 16px | Tarjetas, paneles, paneles del mapa |
| `hoja` | 20px | Modales y hojas de mobile |
| `hero` | 24px | Hero y bloques destacados |
| `full` | 9999px | Avatares, contadores, pills, toggle de tema |

## Íconos

**Rediseño v2, fase 3.** `components/ui/Icons.tsx` reexporta `lucide-react` bajo los mismos nombres de siempre (`PlusIcon`, `TrashIcon`…), así ningún import cambió. Trazo uniforme de **1.75px** (antes variaba entre 2 y 2.4 según el componente), tamaños 15 a 28px según el lugar. Siguen heredando el color con `currentColor` y llevan `aria-hidden="true"` salvo que el llamador lo pise.

- **Excepción:** la estrella llena de las reseñas (`StarIcon`) sigue siendo un trazo propio, porque es una ilustración (la silueta rellena), no un ícono de interfaz.
- **Cero emojis.** El botón de tema usaba ☀️/🌙; ahora son `Sun`/`Moon` de lucide.
- **Cero flechas de texto.** "← Anterior", "Siguiente →" y "← Volver a la app" del admin eran glifos sueltos; ahora son `ArrowLeftIcon`/`ArrowRightIcon` reales, con el mismo texto accesible al lado.
- **Centralizados.** Los ~20 SVG que vivían sueltos en 10 componentes (barra de mobile, menú de cuenta, toggle de contraseña del login/registro, toast, tarjetas de lista, barra del admin) pasaron a `Icons.tsx`.
- **Excepciones que quedan fuera de `Icons.tsx` a propósito:** el ícono del carrito de la navbar y del admin (es el logotipo, no un ícono genérico — se resuelve en la fase 4) y el SVG del marcador del mapa en `RetailMap.tsx` (Leaflet pide un string de HTML para `divIcon`, no admite un componente de React).

## Movimiento

### Tokens
| Duración | Valor | Uso |
|---|---|---|
| `micro` | 120ms | Presionar, toggles, check |
| `corto` | 200ms | Hover, cambio de color |
| `salida` | 160ms | Lo que se va (siempre más rápido que lo que llega) |
| `medio` | 280ms | Modales, menús, hojas, toasts al entrar |
| `largo` | 400ms | Navegación entre páginas, cambios de layout |

| Curva | Valor | Uso |
|---|---|---|
| `salir` | `cubic-bezier(.2,.8,.2,1)` | Entradas (desacelera) |
| `entrar` | `cubic-bezier(.4,0,1,1)` | Salidas (acelera) |
| `mover` | `cubic-bezier(.65,0,.35,1)` | Desplazamientos y morph |
| `resorte` | `cubic-bezier(.34,1.4,.64,1)` | Solo íconos y Changuito (rebote leve, menos que el `1.6` de hoy) |

### Catálogo
| Patrón | Qué comunica | Cómo |
|---|---|---|
| Aparecer | "Esto llegó" | `opacity 0→1`, `translateY(12px)→0`, 280ms `salir` |
| Escalonado | "Es una colección" | Aparecer con 40ms entre ítems, solo los primeros 6 |
| Revelado de Suspense | "Cargó" | El esqueleto baja y se va (160ms), el contenido sube y aparece con `blur(3px)→0` (`<ViewTransition>`) |
| Navegación adelante/atrás | "Entré / volví" | Slide de 48px con fundido, 400ms; la navbar queda fija (`view-transition-name`) |
| Morph | "Es lo mismo, más grande" | Tarjeta de lista → título del detalle; tarjeta de comercio → cabecera del comercio |
| Fundido cruzado | "Mismo lugar, otro contenido" | Filtros de comparar, radio de búsqueda, pestañas del admin |
| Hover de tarjeta | "Se puede tocar" | Solo el borde pasa a `marca` al 40%, 200ms (rediseño v2: sin elevación ni sombra) |
| Presionar | "Lo toqué" | `scale(.98)`, 80ms (rediseño v2: ya no hay labio que se achique) |
| Modal | "Una capa arriba" | Velo con `blur 0→6px`; hoja con `scale(.97)→1` + aparecer, 280ms; salida en 160ms |
| Hoja de mobile | "Viene de abajo" | `translateY(100%)→0`, 280ms `salir` |
| Toast | "Pasó algo" | Sube 16px y aparece; se va bajando 8px |
| Esqueleto | "Está cargando" | Brillo que cruza en 1.6s (reemplaza `animate-pulse`) |
| Cambio de tema | Detalle de firma | Revelado circular desde el botón con `document.startViewTransition`, 400ms |

### Reglas
1. Solo se animan `transform`, `opacity` y `filter`. Nunca `width`, `height`, `top` ni `box-shadow` en bucle (la sombra cambia con transición, no con animación).
2. Lo que se va sale antes y más rápido que lo que llega.
3. Nada se mueve más de 12px al aparecer ni más de 48px al navegar.
4. No hay animaciones infinitas salvo Changuito y el brillo del esqueleto.
5. Con `prefers-reduced-motion: reduce` se quita el desplazamiento y quedan solo los fundidos.
6. `::view-transition { pointer-events: none }` para que los clics no se pierdan durante la animación.
7. **Regla de interacción (rediseño v2, fase 2).** Un hover cambia **un solo atributo**: el color de fondo, el del texto o el del borde. Nunca la posición ni el tamaño: nada de `translateY`, `scale` ni sombra que crece al pasar el mouse. Al presionar, el único movimiento es `scale(.98)` en 80ms. Las 4 utilidades `hover-tinte`, `hover-texto`, `hover-borde` y `hover-sobre-marca` (`app/globals.css`) cubren los casos repetidos; el resto de los hovers de un componente (por ejemplo `hover:text-alerta`) ya cumplían la regla y se dejaron como estaban, para no arriesgar una reescritura mecánica de 97 clases por un cambio que no aportaba nada visualmente.

## Componentes

### Landing ("El viaje del changuito")
**Rediseño v2, fase 6 (segunda pasada).** Orden: hero → historia → banda → números → bento → cierre.

**Hero.** Lienzo crema con un halo verde por token (`--halo-hero`, muy tenue en oscuro para no encandilar). Título grande con "Ahorrá." en `marca`, un CTA `btn-primario btn-cta` (contextual: "Comparar mi compra" o "Ir a mis listas") + "Ver el mapa" como `btn-fantasma`, y una fila de confianza (Gratis · Sin registrarte · Precios SEPA). Alrededor del changuito flotan 3 etiquetas (`.hero-chip`) que dicen qué hace la app, sin cifras inventadas.

**"El viaje del changuito" (`components/landing/StoryScroll.tsx`).** Una sola escena fija (`sticky`, `h-svh`) dentro de un bloque de 460vh. Arriba, el texto del capítulo (número, título, bajada y 2–3 datos en pastillas) y su maqueta; abajo, una ruta punteada con 4 paradas (Tu lista · Precios · Mapa · Ahorro) por la que **rueda el changuito** (`RollingCart.tsx`, mismo dibujo que `Changuito.tsx` + marcas en las llantas). Viaja en el primer 30% de cada capítulo y frena en su parada mientras se arma la maqueta: la rueda gira lo que recorre (ángulo = distancia / radio), se inclina según la velocidad, los ojos miran hacia donde va, en el capítulo 1 caen productos al canasto y en el 4 pone ojos de alegría. Maquetas (`StoryCards.tsx`): lista que se tilda con barra de presupuesto, ranking de 4 comercios con barras que crecen, "Más barato" y "Faltan 2", mapa con la ruta que se dibuja, y un ticket que se imprime con el ahorro que cuenta hasta $ 4.380 y un sello "Listo". Llevan la leyenda "Comercios y precios de ejemplo".
Un solo bucle de `requestAnimationFrame` escribe variables CSS (`--cp0…3`, `--llenado`, `--avance`, `data-capitulo`, `data-feliz`); las clases `story-*` las traducen con `clamp()` en opacidad, escala o recorte, sin re-renders ni librerías. Con `prefers-reduced-motion` se renderiza otra versión: los 4 capítulos apilados, con sus maquetas completas y quietas.

**Banda** (`Marquee.tsx`), **números** (estadísticas del backend en una franja editorial con `CountUp`; si el backend no responde, la sección no aparece en vez de mostrar ceros), **bento** (`FeatureBento.tsx`: comparación en grande, mapa, listas, "Probalo sin registrarte" en verde y "¿De dónde salen los precios?" en `tinte-acento`, cada bloque con una mini ilustración) y **cierre** (tarjeta verde donde el changuito aterriza con `animation-timeline: view()`).

### Navegación
**`nav-bar`** (rediseño v2, fase 5): cápsula **flotante**, separada 12px del borde superior (`sticky top-3`), ancho máximo 1120px, radio completo, en `vidrio-denso` **claro** (antes era vidrio verde de ancho completo). Logo chico animado + "Changuito" a la izquierda; al centro, 3–4 links con un indicador de 2px que se desliza bajo el activo (se mide con `ResizeObserver`, nada de librerías); a la derecha, el toggle de tema y el avatar solo (sin "Hola, X": el nombre va en el menú) o "Ingresar"/"Crear cuenta" si no hay sesión. Al pasar los primeros 80px de scroll se achica de 56 a 48px y gana una sombra leve, con una animación ligada al scroll (`animation-timeline`, sin JS); donde el navegador no lo soporta, queda fija a 56px. Sigue teniendo `view-transition-name: site-header`. En mobile la cabecera queda solo con el logo y el toggle de tema: la navegación sigue en la barra inferior, sin cambiar de lugar.

**`tab-bar`**: la barra inferior de mobile, en `vidrio-denso` aplicado en `::before`. Pestaña activa en `marca`, con una línea de 2px arriba que se desliza entre pestañas.

**`admin-sidebar`**: `vidrio-tinta` sobre el lienzo. Ítem activo en `marca-relleno`, contador de reportes en `aviso`.

**`footer`**: sin fondo propio, solo una `linea` arriba y texto `meta` en `tinta-suave`.

### Botones
**Rediseño v2, segunda pasada de la fase 6 (referencia: Superlist).** Todos los botones son **píldoras** (sin radios sueltos en las pantallas), peso 600, 44px (`btn-lg` 52px, `btn-sm` 36px). Los rellenos llevan un degradé vertical apenas perceptible (más claro arriba) y `--btn-relieve`: un canto de luz de 1px arriba + dos sombras mínimas. Hover: el degradé sube un escalón. Presionar: `scale(.98)` y el relieve se hunde (sombra interna). Los valores de cada tema viven en `--btn-primario`, `--btn-acento`, `--btn-peligro` (y sus `-hover`).

**`boton-primario`**: la acción principal de la vista. Verde con texto blanco en los dos temas (en oscuro, un verde un poco más vivo). Uno solo por vista.

**`boton-acento`**: mostaza, para el CTA sobre fondos verdes (la tarjeta de cierre).

**`boton-cta`** — la firma de Changuito: el botón termina en **una rueda del changuito** (círculo tinta con un buje mostaza punteado) con la flecha adentro; al hover la rueda da media vuelta, como si el botón rodara. Se combina con primario o acento; uno por sección como máximo.

**`boton-secundario`**: `papel` con un filo de 1px en `linea-fuerte` (como sombra interna, no como borde); hover a `hundido`.

**`boton-fantasma`**: texto `marca` sin fondo; hover a `tinte-marca`.

**`boton-peligro`**: degradé de `alerta` con texto blanco. Solo dentro de un modal de confirmación.

### Formularios
**`input`**: `papel` con `linea-fuerte`, 10px, 44px de alto. Foco con anillo de 2px en `foco` y separación de 2px. El error cambia el borde a `alerta` y muestra el mensaje en `meta` + `alerta`.

**`buscador`**: un `input` con lupa a la izquierda; el ícono usa `currentColor` en `tinta-suave` (hoy está fijo en `#56625A`: 2.4:1 en oscuro).

### Contenido
**`tarjeta`**: tarjetas de listas, de funciones y de comercios. `papel`, `linea`, 16px, 20px de padding. Al hover se eleva 2px y el borde pasa a `marca` al 40%.

**`icono-tarjeta`**: 44px, 12px de radio, `tinte-marca` con ícono en `marca` (hoy el ícono de la tarjeta de lista es `#085A2E` fijo: 1.55:1 sobre el fondo oscuro).

**`stat`**: cifra en `cifra` + `marca`, rótulo en `meta`. Sobre `papel`, sin chip de ícono en mobile.

**`chip-*`**: estados y valores. Marca (activo, publicado), acento (referencia, sugerido), alerta (pendiente, rechazado). Reemplazan los colores sueltos de hoy (`#F3DCD1`, `#3A2A08`, `#7A3212`...).

**`hero`**: el bloque verde de la home. Mantiene el verde, la malla de puntos y a Changuito; suma un brillo radial mostaza muy suave detrás del carrito y baja el radio a 24px.

### Admin
**`panel-admin`**: `papel` + `linea`, sin desenfoque.

**`tabla`**: siempre opaca (densidad y rendimiento). Divisores en `linea`, hover de fila en `tinte-marca`. Las acciones de fila usan `boton-secundario` chico (36px) y `chip-*` para estados.

### Capas flotantes
**`modal`**: `<dialog>` en `vidrio-denso`, 20px, 28px de padding, `sombra.flotante`. El `::backdrop` usa `velo-modal` con desenfoque de 6px.

**`menu`**: el menú de cuenta. `vidrio-denso`, 14px, 6px de padding; los ítems tienen 40px de alto con hover en `tinte-marca`.

**`hoja-mobile`**: el menú que se abre desde la barra inferior. `vidrio-denso`, 20px, sube desde abajo.

**`toast`**: `vidrio-tinta`, texto blanco, check mostaza. Siempre a través de `components/ui/Toast.tsx` (hoy `ListsView` tiene su propia copia).

**`panel-mapa`**: lista de comercios y filtros sobre el mapa, en `vidrio`.

**`esqueleto`**: `hundido` con un brillo que cruza; el radio copia el del componente que reemplaza.

### Firma
**Changuito**: el carrito animado se queda como está y se usa con medida: en auth, en el hero, en estados vacíos y en confirmaciones. Es el único elemento con rebote.

## Hacer y no hacer

### Hacer
- Usar siempre tokens semánticos (`bg-papel`, `text-tinta`, `border-linea`) en lugar de pares `x dark:y`.
- Una sola acción verde por vista. En el hover, un solo atributo cambia (fondo, texto o borde); al presionar, solo `scale(.98)`.
- Vidrio para navegación y capas flotantes; papel para el contenido.
- Mostrar la selección con tintes (`tinte-marca`, `tinte-acento`, `tinte-alerta`).
- Íconos SVG con `currentColor` para que respeten el tema.
- Probar cada pantalla en claro, oscuro, sin `backdrop-filter` y con movimiento reducido.

### No hacer
- No usar blanco puro ni negro puro como fondo de página.
- No poner texto blanco chico sobre el naranja `#DD6E3D`.
- No apilar vidrio sobre vidrio ni desenfocar tarjetas de contenido.
- No poner `backdrop-filter` directo en un contenedor con hijos `position: fixed`.
- No escribir colores hex sueltos en los componentes.
- No animar propiedades de layout ni hacer animaciones infinitas fuera de Changuito.
- No sumar un segundo color saturado para acciones: la mostaza y el naranja no son botones primarios.
- No mover ni escalar nada en un hover (rediseño v2); eso se guarda para el estado de presión, y ahí solo es `scale(.98)`.

## Sistema v3 (rediseño v3)

### Dependencias

| Paquete | Licencia | Para qué | Regla |
|---|---|---|---|
| `motion` | MIT | Salidas, layout animado y resortes | Solo en islas de cliente, con `LazyMotion` + `m`, cargadas con `next/dynamic`. La landing no lo descarga |
| `@base-ui/react` | MIT | Teclado, foco y ARIA de las primitivas (desde la fase 1) | Sin estilos de la librería: se visten con nuestros tokens |

### Resortes

| Nombre | Valor | Uso |
|---|---|---|
| Aviso | `stiffness: 420, damping: 32` | Entradas cortas: toasts, hojas, popovers |

Todo lo animado con `motion` va dentro de `<MotionConfig reducedMotion="user">`.

### Avisos

`useToast()` devuelve `showToast(mensaje, variante?)`. Variantes: `success` (por defecto, 3,2 s) y `error` (5,2 s, ícono de alerta y `role="alert"`). Hay como máximo 3 apilados. Un solo `ToastProvider` en el layout raíz; ninguna vista renderiza su propio aviso.

### Radios

Botones, campos y paneles internos usan `rounded-control`. No usar `rounded-lg` ni `rounded-xl`.

### Primitivas (`components/ui/`)

Se ven todas juntas en `/diseno` (solo en desarrollo).

| Componente | Base | Para qué |
|---|---|---|
| `Slider` | Base UI Slider | Valor continuo (radio de búsqueda) |
| `Tabs` | Base UI Tabs | Cambiar de contenido, con indicador deslizante |
| `Segmented` | Base UI Toggle group | Elegir un orden o filtro entre pocas opciones |
| `Popover` | Base UI Popover | Detalle de un dato: abre al tocar o al pasar el mouse. Reemplaza al tooltip |
| `Disclosure` | Base UI Collapsible | Bloque desplegable. Es la única excepción a "no animar propiedades de layout": anima la altura |
| `Sheet` | Base UI Drawer | Hoja inferior arrastrable en celular, panel lateral en escritorio |
| `SlidingNumber` | Propio, CSS | Totales y ahorro que ruedan al cambiar |
| `EmptyState` | Propio | Changuito, una frase y una acción |
| `Freshness` | Propio | Fecha de un precio: último día, esta semana o más vieja |

Base UI es MIT. Las primitivas no traen código copiado de otras librerías.

### Isla Changuito (`components/ui/StatusIsland.tsx`)

Cápsula bajo la barra que cuenta qué está haciendo la app. Se usa con `useStatusIsland()`: hay una fuente por tipo de aviso y, si coinciden, gana el arranque del servidor.

- No reemplaza a los avisos (`Toast`): la isla es para procesos y resultados pasajeros; el toast, para confirmar o rechazar una acción.
- Todo proceso se anuncia con demora (`delayMs`): si termina antes, no aparece nada.
- Anima ancho y alto al cambiar de mensaje. Es, junto con `Disclosure`, una excepción a no animar propiedades de layout.

### Comparador

- `SavingsTicket`: el resultado es un ticket, el mismo lenguaje que la landing. Reemplaza al bloque verde.
- `.borde-ganador`: borde que gira en la primera tarjeta más barata. Una sola por pantalla; quieto con movimiento reducido.
- `useReorderAnimation`: las tarjetas se deslizan cuando cambia el orden (Web Animations API, solo `transform`).
- `PricePopover`: todo precio comparado dice su fuente y su fecha, y desde ahí se reporta.
- `ActionBar`: total y "Comparar" fijos abajo, solo cuando el botón principal salió de pantalla.
- Un precio en `$0` o menor cuenta como "sin precio" en la comparación.

### Listas

- Quitar un producto no pide confirmación: el aviso ofrece "Deshacer" durante 7 s. `useToast()` acepta un tercer argumento `{ label, onClick }`.
- `PickerSlot`: el buscador es una columna desde `lg` y una hoja antes.
- `ProductDetail`: tocar un producto del buscador abre su precio en cada comercio. La miniatura se transforma en la de la ficha con View Transitions.

### Mapa y comercios

- Comercio elegido: tarjeta sobre el mapa desde `lg`; antes, una `Sheet` con los horarios.
- Apertura: `Segmented` "Todos / Abiertos ahora". Las cadenas siguen como chips porque son demasiadas para un control segmentado.
- El mapa va en un contenedor `isolate`, para que las capas de Leaflet no tapen hojas ni avisos.
- `useMediaQuery(query, valorEnServidor)` en `components/ui/useIsDesktop.ts`.

### Búsqueda global (`components/busqueda/`)

`Ctrl+K` / `⌘K` o el botón de la barra. Base UI Dialog + Autocomplete en línea. Productos (desde el servidor) abren `ProductDetail`; comercios van a su página. No está en login, registro ni admin. Se descarga recién la primera vez que se abre.

### Reportes y formularios

- Mis reportes: filtro `Segmented` y cada reporte como `Disclosure` (estado a la vista, detalle al abrir).
- Formularios: `Field` de `components/ui/Form.tsx` y `useFocusFirstError` para llevar el foco al primer campo inválido. El éxito se avisa con toast; el error queda junto al botón.

### Tablas del admin

Orden por columna en la URL (`?sort=…&dir=desc`): ascendente → descendente → orden original. `sortItems` en `lib/admin.ts`; la columna se marca ordenable con `{ label, sort }` en `DataTable`. Se ordena en el servidor, antes de paginar. No se sumó TanStack Table.

### Carga diferida

Lo que aparece recién al interactuar se descarga en ese momento: `Sheet` (panel en `SheetPanel.tsx`), la búsqueda global, los toasts y los resultados del comparador rápido. Presupuesto: +25 KB gz por ruta.

### Cobertura

La app habla de supermercados en general, no de una ciudad. La zona con precios cargados vive en `COVERAGE` (`lib/comercios.ts`): su nombre aparece en la etiqueta "Hoy en …" del Hero y en "Distancias desde el centro de …", y su centro es el punto de partida sin ubicación del usuario. Si el usuario está a más de 50 km del comercio más cercano, el mapa avisa que todavía no hay comercios cerca. Sumar zonas depende del backend (filtro `Import:Sepa:Provinces`) y de cargar precios por zona en vez de todos juntos.

### Íconos

Solo `lucide-react`, a través de `components/ui/Icons.tsx` (o `CategoryIcon` para los rubros). Nada de emojis ni íconos dibujados a mano; los SVG propios quedan para el logo, la mascota, las ilustraciones de la landing y los logos de plataformas (`components/brand/PlatformLogos.tsx`, solo en `/app`). Las insignias oficiales de las tiendas se usan recién cuando la app esté publicada.
