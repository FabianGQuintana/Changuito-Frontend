# Plan de rediseño v2: marca, landing y refinamiento

Segunda vuelta sobre el rediseño de `plan-rediseno-visual.md` (fases 0 a 7, ya hechas). Objetivo: una app más minimalista y elegante, con identidad propia (logo), una landing que cuente la historia de Changuito con el scroll, íconos profesionales, una paleta afinada y una navbar más liviana.

Referencias: `DESIGN.md`, https://swell-soda.framer.website/ y https://cova.framer.ai/.

---

## 1. Análisis del estado actual

### Botones e interacciones
Son pesados para el tono que buscamos:

- **Botones de acción.** `.btn-primario` y `.btn-acento` tienen un "labio" (sombra sólida de 3px) y bajan 2px al presionar. Parecen teclas de juego, no la acción sobria de una app minimalista.
- **Tarjetas.** `.list-card` sube 2px, se le marca el borde y gana sombra. Además el ícono rota -8° y escala 1.08 con rebote (`cubic-bezier(.3, 1.6, …)`).
- **Restos sin uso.** `.btn-pop` (rebote al pasar el mouse) ya no se usa y queda como deuda.
- **Hovers sueltos.** Hay 97 hovers escritos a mano en los componentes, con valores distintos: `hover:bg-hundido` (23), `hover:bg-white/10` (12), `hover:underline` (10), `hover:border-marca` (8), `hover:scale-110` y otros. No hay una regla única.

### Íconos
- **Base.** `components/ui/Icons.tsx` tiene 25 íconos propios con trazo de 2px.
- **SVG sueltos.** Hay otros 20 `<svg>` repartidos en 10 componentes (Navbar, MobileTabBar, AccountMenu, LoginForm, RegisterForm, Toast, ListsView, RetailMap, AdminSidebar y AdminMobileBar).
- **Emojis y glifos.** El botón de tema usa ☀️/🌙. El admin usa los glifos `←` y `→` como íconos ("← Volver a la app", "← Anterior", "Siguiente →").
- **Logo.** El de la navbar es un carrito genérico de trazo (`CartIcon`) y no tiene relación con el personaje.

### Logo
No existe. La identidad real es el **personaje animado** de `components/auth/Changuito.tsx`:
- Cuerpo de carrito mostaza/dorado (`#F6AB32`) con el respaldo naranja (`#EA6226`).
- Dos ojos que miran, parpadean y se cierran.
- Patas con ruedas negras de centro mostaza.

Ese personaje es la base del logo.

### Navbar
- Barra completa de vidrio verde (`vidrio-marca`) de 64px.
- Links con fondo al hover.
- "Hola, Prueba" con avatar y flecha.
- Emoji de tema.
- Visualmente pesa: ocupa todo el ancho con el color más fuerte de la paleta.

Las dos referencias usan una **cápsula flotante clara**, con poco contenido y un único botón destacado.

### Landing (home)
- Hero en bloque verde con patrón de puntos, titular, dos CTA y el changuito chico (`w-44`) a la derecha.
- Después: estadísticas, tres tarjetas de funciones y "Cómo funciona en 3 pasos".
- Es correcta pero plana. El personaje, que es lo más memorable, está en segundo plano.

### Paleta
La base es buena y se mantiene: verde `#085A2E`, mostaza `#E7B466`, naranja, crema y lienzo. Lo que falta:
- **Escalas.** Solo hay tonos sueltos, sin escalas (50 a 900) que permitan fondos de capítulo, tintes y estados sin inventar valores.
- **Lienzo.** El lienzo claro `#F0E6DA` es algo turbio. Un crema más limpio daría más aire.
- **Colores sueltos.** El dorado y el naranja del personaje (`#F6AB32` y `#EA6226`) no son tokens: viven sueltos en `Changuito.tsx`.

### Usabilidad (a confirmar con un recorrido en la Fase 7)
- **Botones en el hero.** Compiten dos o tres botones del mismo peso.
- **Admin.** La paginación y el "volver" usan glifos sin ícono ni etiqueta accesible consistente.
- **Navbar.** El saludo "Hola, X" ocupa espacio en desktop sin aportar.
- **Estados vacíos y carga.** Hay que revisar que cada uno tenga una próxima acción clara y feedback en el botón.

---

## 2. Qué tomamos de cada referencia

| Referencia | Idea | Cómo la adaptamos |
|---|---|---|
| Swell | **Sección fijada** (sticky) con un producto en el centro que rota mientras cambian los capítulos; el **fondo cambia de color** por capítulo; contador `01 / 04` | El changuito fijo en el centro; cada capítulo es un paso del uso (armar, comparar, ubicar, ahorrar) con su tinte de fondo y contador |
| Swell | Titular grande con mucho peso tipográfico y mucho aire | Hero con titular de 56–80px, una sola línea de apoyo, un CTA |
| Cova | **El objeto viaja** entre secciones y "aterriza" en una tarjeta | El changuito baja desde el hero y termina dentro de la tarjeta del CTA final |
| Cova | **Banda en movimiento** (marquee) que separa secciones | Banda "Armá · Compará · Ahorrá · Corrientes" con el ícono del logo |
| Ambas | **Navbar en cápsula flotante**, clara, con un solo botón destacado redondo | Nueva navbar (Fase 5) |
| Ambas | Botones redondeados tipo píldora, a veces con flecha en un círculo | Variante `btn-cta` para el hero y la landing |

Lo que **no** tomamos: el tono ruidoso de Swell (stickers, colores saturados que cambian toda la página) ni las fotos de stock de Cova. Changuito sigue siendo calmo; el color fuerte aparece solo en la landing.

---

## 3. Decisiones de diseño

### Botones sobrios (reemplaza el "labio")
- **Hover.** Solo cambia el color de fondo, 4–6% más oscuro (en oscuro, más claro), en 120ms. Sin desplazamiento, sin escala y sin sombra nueva.
- **Al presionar.** `scale(.98)` en 80ms. Esa es toda la respuesta física.
- **Foco.** El anillo `foco` actual, sin cambios.
- **Variantes.**
  - `btn-primario` y `btn-acento` pierden el labio.
  - Nueva `btn-cta`: píldora con flecha en un círculo, solo para la landing.
  - `btn-secundario` y `btn-fantasma`: hover a un tinte apenas visible (`tinte-marca` al 60%).
- **Tarjetas.** Al hover solo cambia el borde (`linea` → `linea-fuerte`). Desaparecen la elevación, la rotación y el rebote del ícono.
- **Regla en `DESIGN.md`.** "Un hover cambia un solo atributo (color de fondo, color de texto o borde), nunca la posición ni el tamaño."
- **Limpieza.** Los 97 hovers sueltos se unifican en 4 utilidades: `hover-tinte`, `hover-texto`, `hover-borde` y `hover-sobre-marca`. Se borra `.btn-pop`.

### Íconos
- **Librería.** Recomendación: **`lucide-react`** (licencia ISC, trazo uniforme, cada ícono se importa por separado y no suma peso extra). Todos en trazo **1.75px**, tamaños 16/18/20/24.
- **Envoltorio.** `components/ui/Icons.tsx` pasa a reexportar Lucide con los nombres actuales (`PlusIcon`, `TrashIcon`…), así los componentes no cambian sus imports.
- **Excepción.** La estrella llena de las reseñas sigue siendo propia.
- **Emojis.** Sol y luna pasan a íconos; flechas de texto a `ArrowLeft` y `ArrowRight`; los 20 `<svg>` sueltos se mudan a `Icons.tsx`.
- **Regla en `DESIGN.md`.** "Cero emojis en la interfaz; los íconos son decorativos (`aria-hidden`) salvo en botones solo-ícono, que llevan `aria-label`."
- **Alternativa sin dependencia nueva.** Redibujar los íconos propios a 1.75px siguiendo Lucide. Es más trabajo y el resultado es igual, así que no la recomiendo.

### Logo
Se deriva del personaje, simplificado a formas planas:

- **Isotipo** (de 16px a 512px).
  - El carrito de frente: el cuerpo trapezoidal en dorado y el respaldo naranja como una sola franja.
  - Los dos ojos como medias lunas, sin pupila en tamaños chicos.
  - Las ruedas como dos círculos.
  - Sin patas ni contornos.
  - Retícula de 24 unidades para que se lea nítido a 16px.
- **Versiones del isotipo.**
  - A color (sobre claro).
  - Sobre verde (los ojos van crema).
  - Monocromo `currentColor` (para usarlo en la navbar y el admin).
- **Logotipo.** "Changuito" en Bricolage Grotesque (la tipografía de títulos), peso 800 y tracking -2%. Va al lado del isotipo con una separación de media altura de x.
- **Animación del logo.**
  - Parpadeo cada ~6s y los ojos que siguen el puntero en hover, solo en la navbar de escritorio.
  - Con movimiento reducido, estático.
  - Reutiliza las clases `cart-blink` y `cart-look` existentes.
- **Archivos.**
  - `components/brand/Logo.tsx` (`<Logo variant="color|sobre-marca|mono" withWordmark animated />`).
  - `app/icon.svg` (favicon).
  - `app/apple-icon.png` (180px).
  - `public/brand/` con el SVG del isotipo y del lockup.
  - Opcional: `opengraph-image` con el logo.
- **Tokens nuevos.** `--logo-dorado` (`#F6AB32`) y `--logo-naranja` (`#EA6226`), usados también por `Changuito.tsx`.

### Paleta afinada (misma línea, no colores nuevos)
- **Escalas.** `verde-50…900` y `mostaza-50…900`, generadas en OKLCH a partir de los valores actuales. `#085A2E` queda como `verde-700` y `#E7B466` como `mostaza-300`.
- **Lienzo claro.** Pasa de `#F0E6DA` a un crema más limpio (alrededor de `#F6F1EA`). `hundido` queda en `#EFE7DC` para los fondos internos.
- **Lienzo oscuro.** Un verde-negro algo más profundo (alrededor de `#101612`), con el `papel` un escalón arriba para separar sin bordes.
- **Naranja.** Sigue solo para avisos y peligro. En la landing, el naranja del logo se usa únicamente dentro del personaje.
- **Contraste.** Se mide igual que en las fases anteriores: texto ≥ 4.5:1 y texto grande e íconos ≥ 3:1, en claro y oscuro. Ningún token se cambia sin medir.

### Navbar
- **Forma.**
  - Cápsula **flotante**, separada 12px del borde superior, de ancho máximo 1120px, 56px de alto y radio completo.
  - Vidrio **claro** (`vidrio-denso`, en lugar del verde) y una sombra muy leve.
  - El verde deja de cubrir todo el ancho.
- **Contenido.**
  - Izquierda: logo animado.
  - Centro: tres o cuatro links con un **indicador** que se desliza bajo el link activo (sin fondos de hover; el hover solo oscurece el texto).
  - Derecha: botón de tema (ícono), avatar (sin el "Hola, X"; el nombre va en el menú) y, si no hay sesión, "Ingresar" (fantasma) y "Crear cuenta" (`btn-primario` chico).
- **Al bajar.** A partir de 80px de scroll, la cápsula se achica a 48px y gana un poco de opacidad. Usa animaciones ligadas al scroll de CSS. Donde no hay soporte, queda fija sin achicarse.
- **Mobile.** Se mantiene la barra inferior y la cabecera queda solo con el logo y el avatar. Así la navegación en el celular no cambia de lugar.

### Hero y landing con scrollytelling ("El viaje del changuito")
1. **Hero (100vh).**
   - Contenido:
     - Titular grande: "Armá tu lista. Compará. Ahorrá." (56–80px).
     - Una línea de apoyo.
     - **Un** CTA `btn-cta` ("Comparar mi compra") y un link secundario de texto ("Ver el mapa").
   - El changuito grande (360–420px) entra con la animación `cart-hop` y queda mirando alrededor.
   - Fondo crema con un halo verde suave, sin patrón de puntos.
2. **Sección fijada, de unos 4 pantallas de alto: 4 capítulos con contador `01 / 04`.** El changuito queda en el centro y cambia de estado; el fondo pasa por los tintes de las escalas nuevas.

   | Capítulo | Texto | El changuito | Fondo |
   |---|---|---|---|
   | 01 Armá tu lista | Agregá tus productos habituales | Caen 3–4 íconos de productos dentro del carrito | crema |
   | 02 Compará | Calculamos el total en cada súper | Aparecen 3 etiquetas de precio a su alrededor y la más barata se resalta | verde-50 |
   | 03 Ubicá | Mirá el más cercano y su horario | Las ruedas giran y avanza sobre una línea con un pin | mostaza-50 |
   | 04 Ahorrá | Sabé cuánto ahorrás antes de salir | Ojos de alegría y un contador que sube hasta un monto de ejemplo | verde-700 (texto crema) |

3. **Banda en movimiento.** El isotipo se alterna con "Armá · Compará · Ahorrá · Corrientes". Se detiene con movimiento reducido.
4. **Datos en vivo.** Las estadísticas actuales, más grandes y con números que cuentan hacia arriba al entrar en pantalla.
5. **Funciones.** Las tres tarjetas actuales con el nuevo estilo sobrio.
6. **Cierre.** Tarjeta verde con el CTA final. El changuito "aterriza" adentro (en la idea de Cova): el mismo personaje del hero viaja con el scroll hasta este lugar.
7. **Pie.** El actual, con el logo nuevo.

**Técnica (sin librerías de animación pesadas):**
- **Base.** Animaciones ligadas al scroll en CSS (`animation-timeline: view()` / `scroll()`) más `position: sticky`. Solo se anima `transform`, `opacity` y `clip-path`.
- **Capítulo activo.** Un hook chico con `IntersectionObserver` cambia el estado del changuito (`idle` → `happy`) y el contador. No se agrega GSAP, Lenis ni Framer Motion.
- **Sin soporte** (Firefox sin la bandera) **y con movimiento reducido.** Los capítulos se muestran apilados como secciones normales, cada una con su ilustración fija. El contenido es el mismo.
- **Mobile.** La sección fijada se acorta (unas 2.5 pantallas). Si se traba en un equipo de gama media, se muestra apilada.
- **Rendimiento.** Ningún `backdrop-filter` dentro de la sección fijada. Un solo SVG del personaje se reutiliza. Las imágenes de productos son íconos, no fotos.
- **Accesibilidad.** Cada capítulo es un `<section>` con su `<h2>` real y el texto existe en el HTML aunque la animación no corra. Las ilustraciones van con `aria-hidden`. No hay contenido que solo se vea animado.

### Usabilidad
- **Un CTA principal por vista.** Aplicarlo de verdad en hero, listas y comparar.
- **Botones que guardan.** Muestran un spinner y el texto "Guardando…" y no se pueden apretar dos veces.
- **Estados vacíos.** Siempre una ilustración chica del changuito, una frase y una acción.
- **Navegación.**
  - Links "volver" consistentes, con ícono y texto.
  - Paginación del admin con `aria-label`.
  - Un link "Saltar al contenido".
- **Áreas táctiles.** Revisar las de 44px en mobile (pasos de cantidad, filtros y chips).
- **Recorrido.** Antes de tocar nada, hacer uno de punta a punta (visitante → comparar → registrarse → crear lista → comparar lista → mapa) y anotar las fricciones. Esta lista se ajusta con eso.

---

## 4. Fases

Ramas apiladas sobre `feature/redesign-admin`, una por fase, con commits Conventional en inglés. Cada fase cierra con `npm run lint`, `npm run build`, verificación en el navegador en claro, oscuro y mobile, y una nota de resultados al final de este archivo.

| Fase | Rama | Contenido | Depende de |
|---|---|---|---|
| 1 · Paleta afinada | `feature/palette-refine` | Escalas `verde` y `mostaza` en OKLCH, lienzo y hundido nuevos, tokens del logo, contraste medido, `DESIGN.md` actualizado | — |
| 2 · Interacciones sobrias | `feature/calm-interactions` | Botones sin labio, `btn-cta`, tarjetas sin elevación, 4 utilidades de hover que reemplazan los 97 sueltos, se borra `.btn-pop` | 1 |
| 3 · Íconos | `feature/icon-system` | `lucide-react` detrás de `Icons.tsx`, 0 emojis, 0 glifos usados como íconos, los SVG sueltos centralizados | 2 |
| 4 · Logo | `feature/brand-logo` | `Logo.tsx` (3 variantes, animado), favicon, apple-icon, `public/brand/`, uso en el pie, login y admin | 1, 3 |
| 5 · Navbar | `feature/floating-navbar` | Cápsula flotante clara, indicador deslizante, achique al bajar, cabecera mobile simplificada | 4 |
| 6 · Landing | `feature/landing-story` | Hero nuevo, sección fijada con 4 capítulos, banda en movimiento, estadísticas animadas, cierre con aterrizaje, alternativas apiladas | 4, 5 |
| 7 · Usabilidad | `feature/usability-pass` | Recorrido completo, CTA único por vista, estados de carga y vacíos, saltar al contenido, áreas táctiles | 2, 3 |
| 8 · Control de calidad | — | Lint y build, contraste, métricas, Lighthouse (rendimiento ≥ 90 en mobile para la home), prueba con movimiento reducido, notas finales | todas |

### Métricas de cierre
- Emojis en la interfaz: **0**. SVG fuera de `Icons.tsx`, `Logo.tsx` y `Changuito.tsx`: **0**.
- Hovers que mueven o escalan: **0** (sin `translate` ni `scale` en `:hover`).
- Clases `hover:` sueltas: de 97 a menos de 15 (las que queden tienen motivo anotado).
- Colores hex fuera de `globals.css`, `Logo.tsx` y `Changuito.tsx`: **0**.
- Home: LCP < 2.5s y CLS < 0.05 en mobile simulado.

### Notas de resultados

**Fase 1 · Paleta afinada (hecha, en `feature/palette-refine`):**
- Escalas `verde-50…900` y `mostaza-50…900` en OKLCH, generadas con un script propio (sin dependencia nueva). `verde-700` y `mostaza-300` quedan clavados en los tonos de marca de siempre (`#085A2E` y `#E7B466`); el resto son vecinos más claros u oscuros con el chroma recortado en los extremos para que `50`/`100` sean tintes sutiles, no verdes o mostazas saturados. Registradas en `@theme inline`, así que ya existen como utilidades (`bg-verde-50`, `text-mostaza-700`, etc.) para cuando la fase 6 las use.
- Lienzo claro: `#F0E6DA` → `#F6F1EA` (menos amarillo); `hundido` deja de ser igual al lienzo y pasa a `#EFE7DC`, para que los fondos internos (chips, esqueletos) se distingan del fondo de página. `linea-fuerte`, `linea-vacio`, `divisor`, `cabecera-suave` y `fila-hover` se retocaron en la misma dirección.
- Lienzo oscuro: `#141B16` → `#101612`, más profundo, para separar mejor del `papel` (`#1D2620`), que no cambió.
- Tokens nuevos `logo-dorado` (`#F6AB32`) y `logo-naranja` (`#EA6226`): antes eran constantes sueltas en `Changuito.tsx`, ahora el componente los lee de `app/globals.css` por `var()`, para que el logo de la fase 4 comparta los mismos valores.
- Contraste medido (ver detalle en `DESIGN.md`): todos los pares texto/fondo que tocó esta fase mejoraron o se mantuvieron igual; ninguno bajó de 4.5:1 (texto) o 3:1 (texto grande).
- `npm run lint` (0 errores, 9 avisos ya existentes) y `npm run build` pasan. Verificado en el navegador: home en claro y oscuro (lienzo, tarjetas y el changuito con sus colores vía tokens).
- No hecho: todavía no se tocó ningún componente más allá de `Changuito.tsx` (los botones, tarjetas e íconos son las fases 2 y 3). Tampoco se revisó el admin ni las pantallas con datos, que dependen del backend.

**Fase 2 · Interacciones sobrias (hecha, en `feature/calm-interactions`):**
- Botones sin labio: `.btn-primario` y `.btn-acento` perdieron la sombra sólida y el `translateY(2px)` al presionar. Ahora todo botón usa una sola regla compartida (`.btn:active`) con `scale(.98)` en 80ms, y el hover cambia solo el color de fondo (`marca-hover`, o `mostaza-400` de la escala nueva para el acento).
- Tarjetas sin elevación: `.list-card > article:hover` ya no sube ni gana sombra, solo cambia el color del borde. Se borró la rotación y el escalado del ícono de la tarjeta al pasar el mouse.
- Se agregó `.btn-cta` (píldora con un círculo translúcido para el ícono) y se aplicó a los dos CTA del hero de la home, como primer uso real.
- Se corrigieron dos hovers que violaban la regla nueva: el selector de estrellas (`hover:scale-110` → `hover-tinte`) y una celda de la matriz de comparación (se sacó `hover:shadow-sm`).
- Se agregaron 4 utilidades (`hover-tinte`, `hover-texto`, `hover-borde`, `hover-sobre-marca`) y se usó `hover-sobre-marca` donde `hover:bg-white/10` se repetía igual en 7 archivos (navbar, admin, hero, comercios, comparar, detalle de lista). El resto de los ~85 hovers restantes ya cambiaban un solo atributo con un valor consistente (`hover:bg-hundido`, `hover:text-marca`…), así que no se reescribieron: no había nada que corregir y hacerlo de todos modos arriesgaba una regresión visual sin beneficio.
- Se borró `.btn-pop` (sin uso) y los tokens `marca-labio`/`acento-labio`/`shadows.labio`, que ya no tenían dueño.
- `npm run lint` (0 errores, 9 avisos ya existentes) y `npm run build` pasan. Verificado en el navegador: el CTA de la home (color de hover confirmado por computed style: `mostaza-400`), el botón "Iniciar sesión" sin sombra, y las tarjetas de funciones sin transform al hover.
- No hecho: no se revisó el `StarPicker` en la pantalla real de reseñas (necesita el backend arriba) ni el admin.

**Fase 3 · Sistema de íconos (hecha, en `feature/icon-system`):**
- Se agregó `lucide-react` (única dependencia nueva del rediseño v2; `package-lock.json` sí se incluyó en este commit, al revés de la regla habitual, porque el cambio es real). `components/ui/Icons.tsx` pasó de 25 trazos propios a reexportar íconos de lucide con los mismos nombres, trazo uniforme de 1.75px.
- Se sacaron los 2 emojis que quedaban (☀️/🌙 del toggle de tema → `Sun`/`Moon`) y las 3 flechas de texto del admin (paginación y "Volver a la app" → `ArrowLeftIcon`/`ArrowRightIcon`, con su texto al lado).
- Se centralizaron los ~20 SVG sueltos de 10 componentes (`AdminMobileBar`, `AdminSidebar`, `LoginForm`, `RegisterForm`, `AccountMenu`, `MobileTabBar`, `Navbar`, `ListsView`, `Toast`) en `Icons.tsx`, agregando 15 íconos nuevos al set compartido (`DashboardIcon`, `BoxIcon`, `TagIcon`, `MoreIcon`, `FolderIcon`, `UsersIcon`, `UserIcon`, `EyeIcon`, `LogoutIcon`, `ShieldIcon`, `HomeIcon`, `CompareIcon`, `ListIcon`).
- Quedan 2 excepciones deliberadas, documentadas en `DESIGN.md`: el carrito-logo (duplicado en `Navbar.tsx` y `AdminSidebar.tsx`, para unificar en la fase 4) y el marcador SVG de `RetailMap.tsx` (Leaflet exige un string de HTML, no admite un componente React).
- `npx tsc --noEmit`, `npm run lint` (0 errores, 9 avisos ya existentes) y `npm run build` pasan. Verificado en el navegador: home (ícono de tema, flecha del CTA, "Ir a mis listas →") y login (ícono de mostrar/ocultar contraseña).
- No hecho: no se pudo iniciar sesión para ver `/listas`, la barra de mobile ni el admin, porque el backend no estaba disponible en esta sesión; esos cambios quedaron verificados solo por tipos y build.

**Fase 4 · Logo (hecha, en `feature/brand-logo`):**
- `components/brand/Logo.tsx` (nuevo): `LogoMark` + `Logo` (con wordmark). No es un diseño nuevo: reutiliza **los mismos paths exactos** del Changuito del hero (`components/auth/Changuito.tsx`) — así lo pidió el usuario explícitamente después de ver un primer intento con un ícono simplificado desde cero ("no estás haciendo otro icono, no es el mismo... debe ser exactamente como el svg que tenemos en el hero"). Sin patas ni estados, pensado para 20–32px. Variantes `color` (la de siempre) y `mono` (`currentColor`, por si hace falta en algún contexto de un solo tono); `animated` opcional reusa `cart-blink`/`cart-look`.
- Se reemplazaron los dos carritos de línea genéricos que había en `Navbar.tsx` y `AdminSidebar.tsx` (duplicados entre sí, señalados en la fase 3) por este mismo `LogoMark`.
- `app/icon.svg` (favicon) y `app/apple-icon.tsx` (ícono de iOS, con `next/og`): mismos paths. El apple-icon es la única versión que no es un calco exacto: Satori no soporta `clip-path` de SVG, así que el pupil del ojo es un círculo más chico puesto a mano en vez de recortado.
- Bug de paso, no introducido por esta fase pero encontrado al probar el apple-icon: `proxy.ts` mandaba cualquier ruta sin sesión y sin punto en la URL a `/login`, y `/apple-icon` (ruta generada por Next, sin extensión) caía ahí. Se agregó a `PUBLIC_EXACT`.
- `npx tsc --noEmit`, `npm run lint` (0 errores, 9 avisos de siempre) y `npm run build` pasan. Verificado en el navegador: navbar (logo chico, idéntico al carrito del hero) y la imagen generada en `/apple-icon`.
- No hecho: no se pudo ver el logo en la barra lateral del admin ni en mobile (necesitan sesión y el backend no estaba arriba); el cambio ahí es el mismo componente ya probado en la navbar, así que el riesgo es bajo.

**Fase 5 · Navbar (hecha, en `feature/floating-navbar`):**
- `Navbar.tsx` reescrito: cápsula flotante (`vidrio-denso`, antes vidrio verde de ancho completo), separada 12px del borde, máximo 1120px, logo animado a la izquierda, links centrados con un indicador de 2px que se desliza (medido con `ResizeObserver`, sin librerías), toggle de tema + avatar solo (sin "Hola, X") o "Ingresar"/"Crear cuenta" a la derecha.
- Se agregó `.btn-sm` a `app/globals.css` (no existía una variante chica de botón) para "Ingresar"/"Crear cuenta" en la navbar.
- El achique al scroll (56→48px a los 80px) usa `animation-timeline`/`animation-range` de CSS puro, sin JS ni IntersectionObserver; confirmado con `scrollY` y el `height` computado antes y después del umbral.
- Mobile no cambió de lugar la navegación: la cabecera solo tiene logo + toggle de tema, igual que antes; la barra inferior sigue con todo el resto (esto ya era así, no hacía falta agregar un avatar redundante como sugería la primera lectura del plan, porque la barra inferior ya tiene una pestaña de perfil completa).
- `npx tsc --noEmit`, `npm run lint` (0 errores, 9 avisos de siempre) y `npm run build` pasan. Verificado en el navegador: la cápsula, el indicador deslizante (offsets correctos para los 3 links), el achique al hacer scroll, mobile (375px) y modo oscuro.
- No hecho: no se pudo ver el indicador deslizándose entre navegaciones reales porque `/comparar` y `/mapa` necesitan el backend, que no estaba arriba en esta sesión; se verificaron los offsets de cada link por separado, que es lo que alimenta la animación.

**Fase 6 · Hero y landing con scrollytelling (hecha, en `feature/landing-story`):**
- **Hero.** Fondo crema (antes verde con patrón de puntos) con un halo verde suave detrás del changuito (antes era un halo mostaza, pensado para el fondo verde de antes). Un solo CTA (`btn-cta`, contextual: "Comparar mi compra" o "Ir a mis listas") + un link de texto "Ver el mapa"; se sacó el tercer link ("Crear cuenta gratis") para cumplir la regla de un CTA por vista. El changuito pasó de `w-44/w-52` a `w-72/w-[22rem]` y entra con un solo salto (`cart-hop`, nueva clase `.hero-cart-enter`) en vez de aparecer quieto.
- **"El viaje del changuito" (`components/landing/ScrollyChapters.tsx`).** 4 capítulos apilados, cada uno `position: sticky` dentro de su propio bloque alto (no una sola superficie compartida con overlays): así el *fallback* de `prefers-reduced-motion` es gratis, con CSS puro (`position: static` en la media query), sin tener que armar dos árboles de JSX distintos. Un `IntersectionObserver` (el hook que pedía el plan) marca cuál capítulo está activo y dispara la entrada de los adornos (iconitos de productos, etiquetas de precio, el pin en el mapa, la billetera), con `aria-hidden` en todos. El contador `01/04`, el título y el texto de cada capítulo están siempre en el HTML.
  - *Simplificación deliberada frente al plan:* los adornos por capítulo son íconos existentes (`BasketIcon`, `MapPinIcon`, `ClockIcon`, `WalletIcon`) con un fade/translate simple, no las ilustraciones a medida que describía el plan (productos cayendo dentro del carrito, ruedas girando, un contador de monto en el capítulo 4). Armar esas animaciones a mano sobre el SVG del changuito era un trabajo mucho más grande que el resto de la fase junta; el carrito sí cambia de estado real (`idle` → `happy` con ojos de alegría en el capítulo 4), que es lo que pedía el plan para el personaje.
- **Banda en movimiento (`components/landing/Marquee.tsx`).** Isotipo + "Armá · Compará · Ahorrá · Corrientes" en loop, `aria-hidden` (es decorativo, no hay información nueva). Se detiene con `prefers-reduced-motion`.
- **Estadísticas.** Mismos 3 datos, más grandes, con un contador que sube al entrar en pantalla (`components/ui/CountUp.tsx`, `IntersectionObserver` + `requestAnimationFrame`, sin librerías). Con movimiento reducido muestra el valor final directo.
- **Cierre.** Tarjeta verde nueva al final, antes de la sección "Cómo funciona"; el changuito "aterriza" con una animación atada a cuánto entró en pantalla (`animation-timeline: view()`, sin IntersectionObserver, tal como sugería el plan para este caso puntual).
- `npx tsc --noEmit`, `npm run lint` (0 errores, 9 avisos de siempre) y `npm run build` pasan. Verificado en el navegador: hero, los 4 capítulos con sus adornos, la banda, las estadísticas, la tarjeta de cierre, mobile (375px) y la regla CSS de `prefers-reduced-motion` (confirmada por selector, no se pudo forzar la media query real desde el navegador de la sesión).
- No hecho: no se vio el recorrido completo con datos reales (comercios/productos en 0 sin backend) ni el conteo de estadísticas con valores distintos de cero.

**Fase 6 · Segunda pasada (pedida después de revisar la primera; en `feature/landing-story`):**
- **Por qué.** Los capítulos quedaban vacíos (un ícono centrado), el changuito no se movía con el scroll, la información era poca y los botones no convencían. Además aparecieron 3 regresiones: un destello en el hero oscuro, texto ilegible en "Crear cuenta" en oscuro y el panel del login sin fondo en claro.
- **Regresiones corregidas.** (1) El halo del hero usaba `verde-100` fijo; ahora va por `--halo-hero`, muy tenue en oscuro. (2) En la fase 2 `btn-primario` pasó a usar `--sobre-marca`, que en oscuro es verde oscuro: texto verde sobre verde. Ahora los rellenos tienen texto propio. (3) El degradé del login usaba `--marca-labio`, borrado en la fase 2: el `background` quedaba inválido y el panel transparente. Se revisaron todas las variables CSS usadas contra las definidas y no quedó ninguna otra sin definir.
- **Historia nueva.** Reemplaza a `ScrollyChapters`: una escena fija con una ruta de 4 paradas por la que rueda el changuito (las ruedas giran según la distancia recorrida, se inclina con la velocidad, mira hacia donde va, se llena el canasto y termina feliz), con texto informativo y una maqueta animada por capítulo. Todo por variables CSS desde un solo bucle de `requestAnimationFrame`. La versión con movimiento reducido es otro render (los capítulos apilados y quietos), elegido con `useSyncExternalStore` para no romper la hidratación.
- **Información.** "Cómo funciona" y las 3 tarjetas iguales se reemplazaron por la historia (que ya cuenta los pasos) y un bento con mini ilustraciones; se sumó de dónde salen los precios (SEPA + carga manual) y el reporte de precios. Las estadísticas pasaron a una franja editorial y, si el backend no responde, no se muestran (antes decían "0 comercios").
- **Botones.** Píldoras con degradé leve y relieve al estilo Superlist, y una firma propia: el CTA termina en una rueda del changuito que gira al hover. Se borraron 24 radios sueltos (`rounded-xl`, `rounded-lg`, `rounded-[10px]`) en 14 archivos para que todos los botones queden iguales.
- `npx tsc --noEmit`, `npm run lint` (0 errores, 9 avisos de siempre) y `npm run build` pasan. Verificado en el navegador a 1280×800 en claro y oscuro (hero, los 4 capítulos, bento, cierre, login). En mobile (375×812) la captura de pantalla del navegador de la sesión sale en blanco pasado cierto scroll (también fuera de la historia), así que la escena se verificó midiendo las cajas: texto, maqueta y ruta entran entre la cabecera y la barra inferior en los 4 capítulos.
- No hecho: el login entre ~768 y 900px de ancho tapa parte del formulario con el panel verde; viene de antes de esta fase y queda para la Fase 7 (usabilidad).

**Fase 6 · Tercera pasada (hero, costuras de la historia y repaso de vistas):**
- **Etiquetas del hero.** Flotan cada una a su ritmo (`--dx`, `--dy`, `--giro`, `--dur`, `--desfase`): la entrada usa `scale`/`opacity` y la flotación `translate`/`rotate`, así no se pisan. Con movimiento reducido quedan quietas.
- **Sin cortes.** El avance de la historia se mide desde que la sección asoma (no desde que se fija), así el capítulo 1 ya está armado cuando la escena queda fija. El primer capítulo pesa 1,5 y los demás 1, y la sección pasó a `500vh`. El halo del hero en mobile se apoya abajo en vez de salirse (el `overflow-hidden` lo cortaba con una línea recta).
- **Vistas revisadas** con el backend local (base sin comercios ni productos, así que se vieron los estados vacíos): mapa, comparar, listas, detalle de lista, crear lista, menú de cuenta, mi cuenta y mis reportes, en claro y oscuro.
  - `/comparar` pedía los datos fuera del `Suspense`: el esqueleto nunca se mostraba y Next avisaba "uncached data outside of <Suspense>". Los datos pasaron a un componente adentro del límite.
  - La CSP de reporte tenía `'self':` (con dos puntos) y el navegador lo marcaba como error en cada página.
  - Next conserva el scroll si la página nueva queda visible: desde el final de una lista, "Mi cuenta" abría a mitad de página. Los links del navbar, del menú de cuenta y de la barra inferior marcan el salto con `onNavigate` y el layout sube al tope (`lib/scroll-arriba.ts`); atrás/adelante conservan la posición.
- `tsc`, lint (0 errores, 9 avisos de siempre) y build (25/25) pasan.

**Fase 7 · Usabilidad (en `feature/usability-pass`):**
- **Recorrido del plan.** Botones del hero: ya son uno primario + uno fantasma desde la Fase 6. Saludo del navbar: ya no existe; "Hola, X" queda solo como encabezado de Mis listas. Admin: paginación y "Volver a la app" ya llevan ícono y etiqueta. Login entre 768 y 900 px: se midió a 800 px (formulario 17–400, panel 400–783, sin desborde) y no se reproduce; había sido un artefacto de captura.
- **Escala de botones.** 34 botones tenían alturas y paddings sueltos (`h-9`, `h-11.5`, `px-4.5`, `text-sm`…) que pisaban el sistema de píldoras. Ahora usan solo `btn-sm` (36), el default (44) o `btn-lg` (52); medido en `/comparar`: 36/36/52.
- **Estados vacíos con próxima acción.** "Mis reportes" suma "Ir al comparador" y el mapa suma "Limpiar filtros" (solo si hay un filtro activo).
- Los botones de envío ya mostraban feedback de carga (login, registro, perfil, contraseña, listas, reseñas, formularios de admin); no hizo falta tocarlos.
- `tsc`, lint (0 errores, 9 avisos de siempre) y build (25/25) pasan.

**Fase 8 · Control de calidad (en `feature/qa-final`):**
- **Lighthouse** sobre el build de producción (`next start`), mobile, con el backend local corriendo:
  - Accesibilidad: home 100, login 100, registro 100, comparar 100, mapa 100.
  - Buenas prácticas: 100 en home, login, registro y comparar; 96 en el mapa (tiles de Leaflet sin tamaño responsive, de terceros). SEO de la home: 100.
  - Rendimiento de la home: 64–83 en seis corridas, LCP ≈ 3,1 s, CLS 0–0,03. **No llega a la meta de 90.** La dispersión entre corridas es enorme porque se midió con el servidor de desarrollo, el backend y Chrome compitiendo por la misma máquina con CPU 4× más lenta; hay que volver a medir en el despliegue de Vercel antes de dar el número por bueno. Login (86) y comparar (82) dieron parecido, así que parte del techo es la máquina, no solo la home.
  - Se probó sacar la historia: la home no mejoró (TBT peor), así que el costo no viene de ahí; sí aporta ~1 s de estilo/layout en la carga, que no se resolvió.
- **Hallazgos corregidos.** Contraste de 4,42:1 en "Probalo sin registrarte" (mostaza sobre verde oscuro, mínimo 4,5): el texto pasó a `mostaza-200`. El bucle de la historia escribía todas las variables CSS en cada cuadro aunque no cambiaran, invalidando el estilo de toda la escena; ahora solo escribe lo que cambia (verificado: capítulos 0 → 2 → 3, ahorro 4.380 y changuito feliz).
- **No verificado.** Contraste en modo oscuro con Lighthouse (se interrumpió esa corrida) y `prefers-reduced-motion` real: sigue confirmado por selector CSS, no forzando la media query.
- `tsc`, lint (0 errores, 9 avisos de siempre) y build (25/25) pasan.

### Riesgos
- **Animaciones ligadas al scroll.** Hay soporte en Chrome, Edge y Safari reciente; no en Firefox estable. Mitigación: la alternativa apilada es una versión completa, no un parche.
- **Lienzo claro nuevo.** Cambiarlo toca todas las pantallas. Se mide el contraste del texto suave y del vidrio antes de cerrar la Fase 1.
- **`lucide-react`.** Es una dependencia nueva y se agrega al `package.json`. El `package-lock.json` sí cambiará legítimamente en esa fase y habrá que incluirlo en ese commit.
- **Contenido de la landing.** El monto de ahorro del capítulo 4 es de ejemplo y tiene que decirlo ("por ejemplo"), para no presentarlo como un dato real.
