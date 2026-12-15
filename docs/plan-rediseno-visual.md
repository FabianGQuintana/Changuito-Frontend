# Rediseño visual: análisis y plan de trabajo

Objetivo: llevar Changuito al lenguaje de [`DESIGN.md`](../DESIGN.md) (vidrio esmerilado, interfaz más minimalista y movimiento breve) sin perder su identidad (verde, crema, mostaza y Changuito) y con los dos temas, claro y oscuro, al mismo nivel.

Relevamiento hecho sobre `development` (commit `8850e6f`): 73 archivos `.tsx` en `app/` y `components/`.

---

## 1. Análisis del estado actual

### Lo que ya está bien y se conserva
- **Paleta con identidad.** Verde, crema, mostaza y naranja funcionan juntos y los contrastes principales pasan AA en los dos temas (tinta sobre lienzo 11:1 en claro y 14:1 en oscuro).
- **Modo oscuro completo.** Script anti-destello en `lib/theme.ts`, variante `dark` de Tailwind por clase y ajustes del mapa en oscuro.
- **Base de animación con criterio.** `appear`, tarjetas escalonadas, modal con entrada y salida, toast, barras que crecen, y `prefers-reduced-motion` respetado en todo `globals.css`.
- **Accesibilidad.** `<dialog>` nativo para modales, `aria-current`, `sr-only`, áreas táctiles de 44px y 64px.
- **Changuito.** El carrito animado es la firma de la app y se mantiene intacto.

### Problemas encontrados

| # | Hallazgo | Medición | Por qué importa para el rediseño |
|---|---|---|---|
| A1 | **El modo oscuro está escrito clase por clase.** Cada superficie repite el par claro/oscuro. | 750 clases `dark:`; `bg-white` aparece 142 veces y `dark:bg-superficie` 119 | Pasar a vidrio obligaría a tocar cientos de pares. Primero hay que tener tokens semánticos que cambien solos con el tema. |
| A2 | **Solo hay tokens de color y fuente.** No hay escala de radios, sombras, tipografía ni movimiento. | 12 variantes de radio, 17 tamaños de texto arbitrarios (`text-[13px]` ×43, `text-[11px]` ×39), 7 sombras distintas, 21 colores hex sueltos en `.tsx` | Sin escala, cada pantalla decide su estilo y el resultado no se ve minimalista. |
| A3 | **Íconos con color fijo que fallan en oscuro.** | 10 SVG con `stroke="#..."`; el ícono de la tarjeta de lista (`#085A2E`) da **1.55:1** en oscuro y la lupa del buscador (`#56625A`) **2.4:1** | Son errores de accesibilidad que se ven hoy, independientemente del rediseño. |
| A4 | **La navbar no es fija y es opaca.** | `Navbar.tsx` usa `bg-verde` sin `sticky` | El vidrio necesita contenido pasando por debajo; la navbar tiene que ser `sticky`. |
| A5 | **Riesgo técnico en la barra inferior.** `SheetTab` dibuja su velo y su hoja con `position: fixed` *adentro* del `<nav>`. | `MobileTabBar.tsx:138-140`, `AdminMobileBar.tsx` | Si se pone `backdrop-filter` directo en el `<nav>`, los hijos `fixed` pasan a ubicarse respecto del nav y el menú se rompe. El vidrio va en un `::before`. |
| A6 | **Fondo liso.** `body` es crema o noche plano. | `globals.css:34-43` | El vidrio sobre un color liso no se distingue de un blanco translúcido. Hace falta el fondo ambiental. |
| A7 | **Contraste del naranja.** | Blanco sobre `#DD6E3D`: **3.3:1**; mostaza sobre verde: **4.4:1** | Limita dónde se puede usar cada uno (ya documentado en `DESIGN.md`). |
| A8 | **Movimiento sin sistema.** Tres curvas distintas, rebote fuerte (`1.6`) en botones y nada entre páginas. | `btn-pop`, `list-card-icon`, `modal-in`; 15 `animate-pulse` | Las transiciones entre páginas son lo que más va a sumar elegancia, y React 19.3 ya trae `<ViewTransition>` sin configuración. |
| A9 | **Toast duplicado.** | `ListsView.tsx:122-128` copia el marcado de `ui/Toast.tsx` | Detalle chico, pero conviene unificar antes de cambiarle el material. |
| A10 | **Colores ad hoc en el admin.** | `#F3DCD1`, `#4A2616`, `#7A3212`, `#EEE5DA`, `#FBF8F3` en `admin/ui.tsx` | Se reemplazan por `tinte-alerta`, `linea` y `tinte-marca`. |

### Riesgos del glassmorphism y cómo se cubren
| Riesgo | Mitigación |
|---|---|
| Rendimiento en celulares de gama baja (`backdrop-filter` es caro) | Vidrio solo en navegación y capas flotantes (5 o 6 elementos por pantalla como máximo); tarjetas y tablas opacas o casi opacas, sin desenfoque. Medir con Lighthouse y CPU ×4. |
| Legibilidad sobre fondos que cambian | Opacidades calculadas: `tinta-suave` queda arriba de 5:1 en los dos temas; la navbar verde va al 88% en claro (4.8:1). |
| Navegadores sin soporte | `@supports not (backdrop-filter: blur(1px))` → superficies opacas. |
| Preferencias del sistema | `prefers-reduced-transparency` y `prefers-contrast: more` → opaco; `prefers-reduced-motion` → solo fundidos. |
| Hijos `fixed` dentro de un contenedor con desenfoque | Vidrio en `::before` (A5). |
| Leaflet | Los paneles van *encima* del contenedor del mapa, nunca adentro de los panes de Leaflet; el filtro del modo oscuro (`invert`) se mantiene solo en las baldosas. |

---

## 2. Plan de trabajo

Cada fase es una rama `feature/*` desde `development` y un PR propio, con Conventional Commits en inglés. Las fases 0 y 1 no cambian cómo se ve la app (o lo cambian muy poco) y destraban todo lo demás; de la 2 en adelante cada PR se puede revisar mirando pantallas.

Tamaño: **S** = medio día, **M** = 1 a 2 días, **L** = 3 o más días.

### Fase 0 · Tokens y capa semántica (M) · `feature/design-tokens`
Sin cambio visual. Es la base de todo lo demás.

1. En `app/globals.css`, definir las variables semánticas en `:root` y en `.dark` y exponerlas en `@theme inline`: `lienzo`, `papel`, `hundido`, `linea`, `linea-fuerte`, `tinta`, `tinta-suave`, `marca`, `marca-relleno`, `marca-hover`, `acento`, `sobre-acento`, `alerta`, `alerta-relleno`, `aviso`, `sobre-aviso`, `tinte-marca`, `tinte-acento`, `tinte-alerta`, `foco`.
2. Agregar la escala de radios (`--radius-chip`, `--radius-control`, `--radius-tarjeta`, `--radius-hoja`, `--radius-hero`), de texto (`--text-meta`, `--text-etiqueta`, `--text-kicker`, `--text-pestana`...), de sombras (`--shadow-papel`, `--shadow-elevar`, `--shadow-vidrio`, `--shadow-flotante`, `--shadow-labio`) y de movimiento (`--dur-*`, `--ease-*`).
3. Migrar los pares más repetidos con reemplazos mecánicos y revisión a mano:
   - `bg-white dark:bg-superficie` → `bg-papel`
   - `border-borde dark:border-noche-borde` → `border-linea-fuerte` (o `border-linea` en tarjetas)
   - `text-texto-suave dark:text-noche-suave` → `text-tinta-suave`
   - `text-verde dark:text-menta` → `text-marca`
   - `bg-crema dark:bg-elevado` → `bg-hundido`
4. Cambiar los 10 SVG con color fijo a `currentColor` (corrige A3).
5. Reemplazar los hex sueltos de `admin/ui.tsx` y de los badges por tokens (A10).

**Listo cuando:** las clases `dark:` bajan de 750 a menos de 150, no quedan hex sueltos en `.tsx` (salvo Changuito y los marcadores del mapa) y las capturas antes/después de las pantallas principales son iguales en los dos temas.

**Resultado (hecha):**
- Clases `dark:` de 750 a 2 (las dos que quedan no tienen equivalente semántico: texto sobre el avatar activo y texto de un chip de estado). Hex sueltos en `.tsx`: solo la estrella de `ui/Icons.tsx` y las ilustraciones de `Changuito.tsx`.
- En esta fase los tokens reemplazan **los mismos valores** que tenían las clases de antes: `papel` es opaco, `linea` y `linea-fuerte` valen igual y los tintes usan los colores actuales (`tinte-alerta` = `#F3DCD1`). Los valores definitivos de `DESIGN.md` (papel translúcido, línea translúcida, tintes nuevos) se adoptan en las fases 1 y 4.
- Tokens agregados que no estaban en `DESIGN.md` porque hacían falta para no cambiar nada: `lienzo-suave`, `resalte`, `cabecera`, `cabecera-suave`, `fila-hover`, `linea-vacio`, `divisor`, `fondo-tinta`, `marca-fuerte`, `tinte-alerta-texto`, `sobre-acento`, `sobre-aviso` y `sobre-tinta`.
- Verificado en el navegador comparando los estilos calculados de cada elemento antes y después (home, comparar, login y registro, en claro y oscuro): en claro, cero diferencias. Las páginas con sesión y el admin no se compararon renderizadas; para ellas se comprobó que las 57 clases semánticas usadas generan CSS y que las 21 variables tienen el valor correcto en los dos temas.
- Cambios visibles intencionales, todos en oscuro: el ícono del ojo en login y registro, la lupa y los íconos de la tarjeta de lista pasan a seguir el tema (antes verde oscuro o gris sobre fondo oscuro, 1.5:1 a 2.4:1), y el spinner de carga ahora muestra su segmento (antes el override `dark:border-noche-borde` lo ocultaba).
- Diferencia de 1/255 sin efecto visible: `#FBF7F2` (hover de fila en `PriceMatrix`) pasó a `#FBF8F3` (`fila-hover`).

**Fase 1 (hecha en `feature/glass-foundation`):**
- Capa `.ambiente` fija detrás de todo (tres manchas radiales, sin animación) y utilidades `vidrio`, `vidrio-denso`, `vidrio-marca` y `vidrio-tinta`. El desenfoque va en `::before` y el canto de luz en `::after`.
- Alternativas opacas para `prefers-reduced-transparency`, `prefers-contrast: more` y navegadores sin `backdrop-filter`.
- Tokens nuevos: `papel-suave` (tarjetas) y las variables `--vidrio-*`. `papel` sigue opaco para menús, modales e inputs.
- Opacidades del ambiente en claro bajadas (verde 6%, mostaza 14%, naranja 5%) porque con el borrador original el contraste de `tinta-suave` caía a 4.3:1; ahora el peor caso es 4.7:1. `DESIGN.md` actualizado.
- Todavía ninguna pantalla usa las utilidades; se aplican en la fase 2. Verificado con una muestra inyectada en claro y oscuro.

**Fase 2 (hecha en `feature/glass-navigation`):**
- Navbar `sticky` en `vidrio-marca`, 64px, con link activo en tinte crema 15%. Barra inferior y hoja del menú de Perfil en `vidrio-denso`. Menú de cuenta de desktop en `vidrio-denso`. Footer sin fondo, solo con `linea`. El panel admin hereda la barra inferior de vidrio.
- Hallazgo: una animación de opacidad con `both` (la clase `appear`) convierte al elemento en raíz del desenfoque y el vidrio deja de desenfocar. Para las superficies de vidrio se usa `entrada-vidrio` (fill `backwards`). Aplica también a la Fase 3 (modales y toasts).
- Pendiente de esta fase, movido a donde corresponde: `AdminSidebar` en `vidrio-tinta` (el fondo del admin es opaco y no hay nada que desenfocar; va en la fase 6) y `view-transition-name: site-header` (va en la fase 5 junto con las transiciones).
- Verificado en claro y oscuro, en desktop y mobile, con un usuario de prueba local: la navbar desenfoca al scrollear, la hoja de Perfil abre y cierra, y Escape cierra el menú de cuenta.

**Fase 3 (hecha en `feature/glass-overlays`):**
- `Modal` (y con él `FormDialog`, `ConfirmButton` y los demás) en `vidrio-denso` con radio 20px; el scroll interno quedó en un contenedor para que el vidrio no se desplace. `::backdrop` con `--velo-modal` y desenfoque de 6px (sin desenfoque con `prefers-reduced-transparency`).
- `Toast` en `vidrio-tinta`. `ListsView` dejó su copia del toast y usa `ui/Toast` (hallazgo A9 resuelto).
- Las animaciones de entrada del modal y del toast pasaron de `both` a `backwards`, por el hallazgo de la fase 2.
- Verificado en el navegador: modal de crear lista (claro), de eliminar (oscuro) y toast, con un usuario de prueba local. No probados en pantalla: `FormDialog` del admin y `ReportPriceModal`, que usan el mismo `Modal`.

**Fase 4a (hecha en `feature/ui-primitives`):**
- Primitivas como clases en `@layer components` de `globals.css` (las utilidades de Tailwind las pueden ajustar): `btn` con `btn-primario` (labio de 3px que baja al presionar), `btn-acento`, `btn-secundario`, `btn-fantasma`, `btn-peligro` y `btn-lg`; `input`; `chip-marca`, `chip-acento`, `chip-alerta`; `tarjeta`; `icono-tarjeta`; `esqueleto` con brillo (reemplaza `animate-pulse`, se apaga con `prefers-reduced-motion`).
- Tokens nuevos: `marca-relleno`, `marca-hover`, `marca-labio`, `acento-labio`, `alerta-relleno`, `tinte-marca`, `tinte-acento`. Contrastes medidos: todos los textos de chips y botones quedan entre 5.9:1 y 8.4:1.
- Adoptadas en `admin/ui.tsx` (`btnPrimary`, `btnSecondary`, `inputClass`), `ui/Form.tsx` (`ModalButtons`) y `admin/Skeletons.tsx`. El resto de pantallas las adopta en 4b a 6. `btn-secundario` usa `papel-suave` y no vidrio: así no se suma otro `backdrop-filter` por pantalla.
- Pendiente a propósito: `Badge` y `Pill` del admin siguen igual (fase 6), y `chip-alerta` usa el `tinte-alerta` actual hasta que 4b a 6 adopten el valor nuevo.
- Verificado con una muestra de todas las primitivas en claro y oscuro. No probé el panel admin en pantalla (necesita un usuario administrador).

**Fase 4b (hecha en `feature/redesign-home`):**
- Home: hero con brillo mostaza detrás de Changuito (`hero-brillo`) y radio `hero`; CTAs con `btn-acento btn-lg` (sin el salto de `btn-pop`, que chocaba con el labio); estadísticas y tarjetas de funciones con `tarjeta` e `icono-tarjeta` (sin ícono en las estadísticas en mobile); pasos con `chip-acento`; esqueleto de estadísticas con `esqueleto`.
- Auth: campos con `input`, botón de envío con `btn-primario btn-lg`, slider con radio de 24px y degradé tomado de `marca-relleno` y `marca-labio`.
- `--linea` pasa a su valor translúcido definitivo (tinta suave 18% en claro, crema 9% en oscuro) y lo usa `tarjeta`; con `prefers-reduced-transparency` o `prefers-contrast: more` vuelve a ser opaca. El hover de las tarjetas sube 2px y el borde pasa a `marca` al 40%.
- Verificado en claro y oscuro (home en desktop y mobile, login en desktop). No revisé el registro ni el estado de error de los campos en pantalla.

**Fase 4c (hecha en `feature/redesign-lists`):**
- `ListsView`, `ListDetailView` y `ProductPicker` usan `btn-*`, `input`, `tarjeta`, `icono-tarjeta`, `chip-acento` (precio de referencia) y `esqueleto`; los esqueletos de `/listas` y `/listas/[id]` también.
- Una sola acción verde por vista: en la lista, "Crear nueva lista" (pasa a secundario cuando no hay listas y el botón verde es el del estado vacío); en las tarjetas, "Abrir lista" es `btn-fantasma` con `tinte-marca`; en el detalle, "Comparar precios". Los chips de categoría activos y el "+" al pasar el mouse usan `tinte-marca` en lugar de verde sólido. La nota "Tip de Changuito" usa `tinte-acento`.
- Verificado con un usuario de prueba local: lista vacía, tarjeta, detalle en claro y oscuro. No se ve el estado con productos (el catálogo local está vacío), por lo que las filas de productos, el stepper y los botones de quitar no se vieron en pantalla.

**Fase 4d (hecha en `feature/redesign-compare`):**
- Comparar (invitado y con lista) usa `btn-*`, `tarjeta`, `chip-*`, `esqueleto` y `tinte-acento` para los avisos. La barra de radio es `sticky` en `vidrio` (con `entrada-vidrio`). El mejor precio de la matriz y de las filas va en `tinte-marca`; la matriz es opaca (`papel`). Los selectores de modo y el radio activo usan `tinte-marca` en vez de verde sólido; "Más económico" es `chip-marca`.
- Verificado solo el estado vacío de `/comparar` (el catálogo local no tiene productos); la matriz, las tarjetas de comercio y los modales de comparar no se vieron con datos.

**Fase 4e (hecha en `feature/redesign-map`):**
- Mapa: el panel de "Supermercados cercanos" pasa a `vidrio` y la tarjeta del comercio seleccionado, que flota sobre el mapa, a `vidrio-denso`; buscador con `input`, distancias con `chip-acento`, esqueletos con `esqueleto`.
- Comercio: `RetailHeader` con `btn-acento`, y `tarjeta` / `btn-primario` en la ficha y en `ReviewsSection`.
- Verificado el mapa en claro (sin comercios cargados, así que la tarjeta flotante y la ficha de comercio no se vieron en pantalla).

**Fase 4f (hecha en `feature/redesign-account`):**
- `mi-cuenta`, `mis-reportes`, `not-found` y los formularios de cuenta usan `tarjeta`, `input`, `btn-primario` y `esqueleto`. Los estados de reporte pasan a `chip-acento` / `chip-marca` / `chip-alerta` (con esto desaparece una de las dos últimas clases `dark:`).
- Token nuevo `sobre-marca`: texto sobre un fondo `marca` (blanco en claro, verde oscuro en oscuro). Elimina la última clase `dark:` de `MobileTabBar`: ya no queda ninguna en el código.
- Verificado `mi-cuenta` y el estado vacío de `mis-reportes` en claro; no se vio la lista de reportes con datos.

**Fase 5 (hecha en `feature/motion-system`):**
- Duraciones de `appear`, `list-card`, `row-in`, `bar-grow` y `toast` pasadas a los tokens (todas hasta 400ms); el retraso escalonado de las tarjetas es de 40ms con tope en 6 elementos.
- Navegación entre páginas con `<ViewTransition>`: `PageTransition` envuelve el `<main>` de home, listas, detalle, comparar de lista, comparar público, mapa y comercio. Los links `Abrir lista` y `Comparar precios` llevan `transitionTypes={["nav-forward"]}` y los de volver (`← Mis listas`, `Volver a la lista`) `["nav-back"]`. La navbar tiene `view-transition-name: site-header` y no se mueve.
- Revelado de Suspense con `RevealSuspense` (esqueleto sale hacia abajo, contenido entra hacia arriba con `blur(3px)`) en las mismas páginas.
- Morph: el título de la tarjeta de lista se convierte en el título del detalle (`name="lista-<id>"`, `share="morph"`).
- Cambio de tema con revelado circular desde el botón (`document.startViewTransition`). Si el navegador no llega a pintar, el cambio se aplica igual a los 1,2 s; sin soporte o con movimiento reducido, es instantáneo. `apply` lee el tema del DOM, no del estado, para no desincronizarse con clics rápidos.
- `::view-transition { pointer-events: none }` y reglas de movimiento reducido: solo fundidos.
- No hecho: morph de tarjeta de comercio a cabecera (no hay comercios en la base local para probarlo) y fundido cruzado al cambiar el radio o los filtros de comparar y del admin. Quedan como mejora futura.
- Verificado: el cambio de tema (con clics espaciados), la navegación lista a detalle y la vuelta. La animación en sí no se pudo ver: este navegador integrado no pinta cuadros durante las transiciones, así que la fluidez y el morph hay que mirarlos en Chrome.

**Fase 6 (hecha en `feature/redesign-admin`):**
- Sidebar y cabecera mobile en `vidrio-tinta` (la cabecera mobile es `sticky`); el fondo del panel ya no es opaco, así que se ve el ambiente. Paneles, tablas y KPI siguen en `papel` opaco.
- Primitivas en `admin/ui.tsx` (`btnRowEdit`, `btnRowOk`, `btnRowDanger`, `Badge` con `chip-*`, `Panel`), `Toolbar` (`input`, filtro activo con `tinte-marca`), `Pagination`, `ConfirmButton`, `error.tsx` y `Skeletons`.
- No hecho: fundido cruzado al filtrar y paginar (mejora futura).
- Verificado con el usuario de prueba promovido temporalmente a Admin en la base local (ya vuelto a su rol): dashboard en oscuro, categorías en claro y el modal de nueva categoría. No se vieron tablas con datos, `ResolveButtons` ni `ScheduleFields`.

**Fase 7 · Control de calidad (hecha, parcial):**
- Métricas finales: clases `dark:` 750 → 0 (meta < 150); hex sueltos en `.tsx` 21 → 1 (la estrella de `Icons.tsx`; `Changuito.tsx` queda aparte); tamaños de texto arbitrarios: `13px`, `12px` y `11px` pasaron a los tokens `text-meta`, `text-etiqueta` y `text-kicker`; los de títulos (15 a 46px) siguen arbitrarios, así que la meta de 0 no se alcanzó; `animate-pulse` solo queda en el esqueleto de los botones del hero (sobre verde). Máximo de superficies con `backdrop-filter` en una pantalla: 5 (navbar, barra inferior, filtro de comparar, panel del mapa y tarjeta flotante del mapa), dentro del tope de 6.
- Contraste: pasada automática sobre texto del contenido en el mapa, claro y oscuro, sin hallazgos propios (la atribución de Leaflet queda en 3.6:1: es de la librería). Corregido el texto de los avatares mostaza (verde sobre mostaza daba 4.4:1; ahora verde oscuro, 6.3:1). La navbar se midió antes (4.8:1 o más).
- `npm run lint` (0 errores, 9 avisos que ya existían) y `npm run build` pasan.
- No hecho: Lighthouse y CPU ×4, Firefox, Safari e iOS, y forzar en el sistema las preferencias de menos transparencia, más contraste y menos movimiento (las reglas existen y se comprobaron en el CSS, no activadas). Tampoco se vieron con datos reales las pantallas que dependen de un catálogo cargado.

### Fase 1 · Vidrio y fondo ambiental (S) · `feature/glass-foundation`
1. Capa ambiental en `layout.tsx` (un `div` `fixed`, `-z-10`, `pointer-events-none`) con los tres degradados de `DESIGN.md`, uno por tema; a mitad de intensidad en `/admin`.
2. Utilidades en `globals.css`: `.vidrio`, `.vidrio-denso`, `.vidrio-marca`, `.vidrio-tinta`. Cada una con su `::before` para el desenfoque, el borde de luz y la sombra.
3. Alternativas: `@supports not (backdrop-filter...)`, `prefers-reduced-transparency`, `prefers-contrast: more`.
4. `papel` pasa a ser translúcido (80–82%) con su alternativa opaca.

**Listo cuando:** las utilidades se ven bien en una página de prueba en Chrome, Firefox y Safari, y la alternativa opaca funciona forzando `@supports`.

### Fase 2 · Navegación (M) · `feature/glass-navigation`
Archivos: `Navbar.tsx`, `MobileTabBar.tsx`, `AdminSidebar.tsx`, `AdminMobileBar.tsx`, `AdminHeader.tsx`, `Footer.tsx`, `AccountMenu.tsx`, `ThemeToggle.tsx`.

1. Navbar `sticky top-0` en `vidrio-marca`, 64px, link activo con tinte crema al 16%. Agregar `view-transition-name: site-header`. Actualizar el fallback de `Suspense` en `layout.tsx` (`h-[68px] bg-verde`).
2. Barra inferior en `vidrio-denso` vía `::before` (A5); marca de pestaña activa que se desliza.
3. Sidebar del admin en `vidrio-tinta`.
4. Footer sin fondo, solo con `linea`.
5. Menú de cuenta y hoja de mobile en `vidrio-denso`.

**Listo cuando:** el contenido se ve desenfocado al pasar por debajo de la navbar y de la barra inferior, el menú de la barra inferior abre y cierra bien en mobile y la navegación con teclado no cambia.

### Fase 3 · Capas flotantes (S) · `feature/glass-overlays`
Archivos: `ui/Modal.tsx`, `admin/FormDialog.tsx`, `ui/Toast.tsx`, `admin/AdminToast.tsx`, `listas/ListsView.tsx`, `comparar/ReportPriceModal.tsx`.

1. Modal y `FormDialog` en `vidrio-denso`, radio 20px, `::backdrop` con `velo-modal` y desenfoque animado.
2. Toast en `vidrio-tinta`; `ListsView` pasa a usar `ui/Toast` (A9).
3. Tiempos de entrada y salida con los tokens (`medio` y `salida`).

### Fase 4 · Contenido minimalista (L) · una rama por grupo de pantallas
Componentes base primero, después las pantallas:

- **4a. Primitivas (M) · `feature/ui-primitives`:** botones (`primario` con labio, `acento`, `secundario`, `fantasma`, `peligro`), `input`, `buscador`, `chip-*`, `tarjeta`, `icono-tarjeta`, `esqueleto` con brillo. Hoy son cadenas de clases repetidas; quedan como componentes o como constantes en `components/ui/`, siguiendo el patrón que ya usa `admin/ui.tsx`.
- **4b. Home y auth (S) · `feature/redesign-home`:** hero con brillo mostaza y radio de 24px, estadísticas con `cifra`, tarjetas de funciones con menos bordes, pasos con `chip-acento`. En auth, el slider de `AuthSlider.module.css` pasa a tokens.
- **4c. Listas (M) · `feature/redesign-lists`:** `ListsView`, `ListDetailView`, `ProductPicker`. Una sola acción verde por vista; precio de referencia en `chip-acento`; selección con tintes.
- **4d. Comparar (M) · `feature/redesign-compare`:** `CompareView`, `GuestComparatorView`, `PriceMatrix`, `RadiusFilterBar`, `RetailCard`, `ComparisonResults`. Barra de filtros `sticky` en `vidrio`; matriz de precios opaca con el mejor precio en `tinte-marca`.
- **4e. Mapa y comercio (S) · `feature/redesign-map`:** paneles del mapa en `vidrio` (la mejor vitrina del efecto), `RetailHeader`, `ReviewsSection`.
- **4f. Cuenta y reportes (S) · `feature/redesign-account`:** `mi-cuenta`, `mis-reportes`, formularios.

**Listo cuando:** cada pantalla tiene una sola acción primaria, usa solo tokens y se revisó en claro y en oscuro a 375px y a 1280px.

### Fase 5 · Movimiento (M) · `feature/motion-system`
1. Pasar las animaciones de `globals.css` a los tokens; el rebote fuerte (`1.6`) queda solo para íconos y Changuito.
2. **Navegación entre páginas** con `<ViewTransition>` en cada `page.tsx` (no en el layout) y `transitionTypes={['nav-forward']}` / `['nav-back']` en los `Link`: listas → detalle → comparar hacia adelante; "volver" hacia atrás. Navbar anclada.
3. **Revelados de Suspense:** los esqueletos de home, listas, comparar y admin salen hacia abajo y el contenido entra hacia arriba.
4. **Morph:** tarjeta de lista → título del detalle; tarjeta de comercio → cabecera del comercio (`share="morph"` + `default="none"`).
5. **Fundido cruzado:** cambios de radio y de filtros en comparar, filtros y páginas del admin.
6. **Cambio de tema** con revelado circular (`document.startViewTransition`) en `ThemeToggle`.
7. `::view-transition { pointer-events: none }` y la regla de movimiento reducido para las transiciones.

Nota: los botones Atrás y Adelante del navegador no disparan estas animaciones (React las saltea en `popstate`); es lo esperado.

**Listo cuando:** ninguna animación dura más de 400ms, con movimiento reducido solo quedan fundidos y no se pierden clics durante las transiciones.

### Fase 6 · Panel de administración (M) · `feature/redesign-admin`
Sobrio: vidrio solo en la sidebar y la cabecera; paneles en `papel` y tablas opacas. `Toolbar`, `Pagination`, `ResolveButtons`, `ConfirmButton`, `ScheduleFields`, `ProductSearchField` pasan a las primitivas de la fase 4a. Fundido cruzado al filtrar y al paginar.

### Fase 7 · Control de calidad (S) · durante cada PR y al final
- Capturas de cada pantalla en claro y oscuro, a 375px y a 1280px.
- Contraste: revisar con axe o Lighthouse; ningún texto por debajo de 4.5:1 (3:1 si es grande).
- Rendimiento: Lighthouse en mobile con CPU ×4; el *scroll* de `/listas` y `/comparar` tiene que mantenerse sin tirones con la navbar y la barra inferior desenfocando.
- Navegadores: Chrome, Firefox y Safari (iOS incluido). Forzar el caso sin `backdrop-filter`.
- Preferencias: movimiento reducido, transparencia reducida y más contraste activados en el sistema.
- `npm run lint` y `npm run build` sin errores.

---

## 3. Orden y dependencias

```
Fase 0 (tokens) ─► Fase 1 (vidrio) ─┬─► Fase 2 (navegación) ─► Fase 3 (capas)
                                    └─► Fase 4a (primitivas) ─► 4b … 4f (pantallas) ─► Fase 6 (admin)
                                                                          Fase 5 (movimiento) ◄─┘
Fase 7 (QA) acompaña cada PR
```

- La fase 0 va sola y primero: toca casi todos los archivos y cualquier trabajo en paralelo generaría conflictos.
- Con la fase 1 lista, la 2 y la 4a pueden avanzar en paralelo (tocan archivos distintos).
- La 5 conviene después de la 4, para animar el diseño final y no uno intermedio.

## 4. Resultado esperado

| Métrica | Hoy | Meta |
|---|---|---|
| Clases `dark:` | 750 | < 150 |
| Colores hex en `.tsx` | 21 distintos | 0 (salvo Changuito y marcadores del mapa) |
| Variantes de radio | 12 | 6 |
| Tamaños de texto arbitrarios | 17 | 0 |
| Íconos que fallan contraste en oscuro | al menos 2 | 0 |
| Transiciones entre páginas | ninguna | adelante, atrás, morph y revelados |
| Elementos con `backdrop-filter` por pantalla | 0 | 6 como máximo |
