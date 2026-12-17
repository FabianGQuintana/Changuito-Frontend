# Plan de rediseño v3: sistema de componentes y producto

Tercera vuelta, sobre `plan-rediseno-visual.md` y `plan-rediseno-v2.md` (ambos completos). **No se cambia la identidad:** se mantienen la paleta, el logo, la navbar flotante, la historia de la landing y las animaciones actuales. El objetivo es llevarlo a un nivel más alto:

1. **Estructura.** Hoy cada vista arma sus propias piezas. Pasa a haber una capa de componentes base que todas las vistas comparten.
2. **Producto.** Los componentes nuevos se eligen según lo que el negocio necesita, no por lo vistosos que sean.
3. **Eficiencia.** Cada animación nueva tiene que justificar su peso en kilobytes y en rendimiento.

Fuentes revisadas: animate-ui.com, magicui.design, 21st.dev, cult-ui.com y motion-primitives.com (ver §3).

---

## 1. El negocio, en una línea por punto

- **Qué es.** Un comparador gratuito de precios de supermercados de Corrientes, con datos de SEPA (Precios Claros) y reportes de usuarios.
- **El ciclo de valor.** Armar la lista → comparar → elegir el súper → ir. Todo lo demás (mapa, reseñas, reportes) existe para que ese ciclo sea rápido y confiable.
- **La métrica que importa.** **Cuánto ahorra el usuario.** Es lo que tiene que verse primero, de forma más clara y con más satisfacción en toda la app.
- **El riesgo principal es la confianza.** Un precio viejo o equivocado rompe el producto. La fuente y la fecha de cada precio, y el reporte de errores, tienen que estar siempre a mano.
- **La queja real de los usuarios hoy: los tiempos de carga.** El backend en Render se duerme y tarda en arrancar. El diseño no puede hacer más rápido al servidor, pero sí puede hacer que la espera se entienda y se sienta corta.
- **Usuarios por rol.**
  - El anónimo compara al momento.
  - El registrado guarda listas, reporta y reseña.
  - El admin cuida el catálogo.
  - El mobile es el caso principal: la gente compara en la casa y usa la lista en el súper.

---

## 2. Diagnóstico del front actual

**Lo que está bien y no se toca:**
- Los tokens semánticos.
- La regla de un CTA por vista.
- Las animaciones del personaje.
- La historia de la landing.
- La navbar flotante.
- La accesibilidad (Lighthouse 100).
- Que no se cargue ninguna librería de animación en la landing.

**Lo que limita el siguiente nivel:**

| Área | Hoy | Problema |
|---|---|---|
| Componentes base | Todo está hecho a mano dentro de cada vista: el slider de radio, las pestañas de modo, los acordeones de `RetailCard`, los popovers | Se repiten, cada uno tiene un comportamiento algo distinto, y el teclado y el foco se resuelven en cada caso por separado |
| Toasts | Un `useToast` por vista y un solo mensaje por vez | **Error:** los errores (`showToast(result.error)`) salen con el ícono de check. No hay variantes, no se apilan y no tienen acción ("Deshacer") |
| Transiciones de estado | Al expandir algo, aparece de golpe (`{expanded && …}`); el ranking se reordena sin transición | Los cambios importantes (qué súper ganó, cuánto cambió el total) no se *ven* cambiar |
| Totales | Texto estático que se reemplaza | La cifra del ahorro, que es lo más importante, no tiene ningún protagonismo cuando cambia |
| Espera del backend | Pantalla de error con reintentos | El usuario no sabe si la app falla o si el servidor está arrancando |
| Consistencia | 73 `rounded-lg`/`rounded-xl` sueltos, botones que se arman con clases sueltas (`RetailCard`) | El sistema de radios y botones de la v2 se va diluyendo |
| Tamaño de archivos | `GuestComparatorView` tiene 786 líneas y `ListDetailView` 555 | Sin partirlos, no se pueden sumar componentes compartidos |
| Mobile | Las tablas tienen `min-w-[640px]` con scroll horizontal (detalle de `RetailCard`) y los modales están centrados | En el celular, el patrón natural es la hoja que sube desde abajo |

---

## 3. Qué tiene cada librería y qué tomamos

| Librería | Base técnica | Licencia | Fortaleza |
|---|---|---|---|
| **Animate UI** | `motion` + Base UI / Radix | MIT + Commons Clause (se puede usar en una app; no se pueden revender los componentes) | Primitivas accesibles **con animación**: Slider, Tabs, Accordion, Popover, Tooltip, Toggle group, Progress, Counting number, Auto-height |
| **Magic UI** | shadcn registry, en su mayoría `motion` | MIT | Efectos de marketing: Number Ticker, Animated List, Border Beam, Bento, Marquee, Blur Fade |
| **21st.dev** | Catálogo comunitario de más de 12.000 componentes, licencia según el autor | Varía | Patrones de producto: Command/búsqueda, Empty states, Data tables (TanStack), Steppers, Comparisons |
| **Cult UI** | `motion` + shadcn | MIT | Superficies con morph: **Dynamic Island**, Family Drawer, Side Panel, Rolling Number, Halo Segmented, Expandable Card |
| **Motion Primitives** | `motion` | MIT | Piezas chicas y bien hechas: **Sliding Number**, Morphing Dialog, Transition Panel, Disclosure, Border Trail, Toolbar Dynamic, Progressive Blur, In View |

(La web de motion-primitives bloquea las lecturas automáticas, así que su lista se sacó del repo `ibelick/motion-primitives`. De 21st se revisaron las categorías, no los más de 12.000 componentes uno por uno.)

### Decisión técnica: no instalar las librerías enteras

- **Se copian y se adaptan.** Ninguna se instala con su CLI ni con su tema de shadcn, porque traen tokens propios (`--primary`, `--muted`…) que pisarían los nuestros. Cada componente elegido se copia a `components/ui/`, se reescribe con nuestros tokens (`marca`, `papel`, `linea`…) y se anota su origen y licencia en `DESIGN.md`.
- **Dependencias nuevas: dos.**
  - **`motion`** (MIT). Cuatro de las cinco librerías dependen de ella. Da lo que CSS no puede: animaciones de *layout* (el ranking que se reordena), salidas (`AnimatePresence` para los toasts), resortes y gestos (arrastrar la hoja inferior). Se usa con `LazyMotion` + `m` + `domAnimation` (unos 15 KB gz) y **solo en islas de cliente**. La landing sigue en CSS y `requestAnimationFrame`, como ahora.
  - **`@base-ui/react`** (MIT). Es la base de Animate UI. Resuelve el teclado, el foco y el ARIA de Slider, Tabs, Popover, Tooltip, Menu, Combobox y Toggle group, en lugar de reescribirlos.
- **Las transiciones entre páginas van con lo nativo primero.** React 19 ya trae `<ViewTransition>` (se usa en `ListDetailView`). Se usa eso para las transiciones entre páginas y entre elementos compartidos, antes que `motion`.

**Alternativa sin dependencias:** hacer todo con CSS y View Transitions. Es viable para el 70% del plan. Se pierden el ranking animado, la pila de toasts con salida y el gesto de arrastre de la hoja inferior, y hay que mantener el teclado y el ARIA a mano. Por eso no la recomiendo.

---

## 4. Componentes elegidos, por necesidad del negocio

Regla para cada uno: **¿ayuda a ahorrar, a confiar o a esperar mejor?** Si no ayuda en ninguna de las tres, no entra.

### Ahorro (la métrica que importa)

| Componente | Origen | Dónde | Para qué |
|---|---|---|---|
| **Número deslizante** (`SlidingNumber`) | motion-primitives / Rolling Number de cult | Total de la lista, total por súper, "ahorrás $X" | Cuando el total cambia, los dígitos ruedan. Se *ve* que agregar un producto o cambiar el radio movió el número |
| **Ranking con layout animado** | `motion` `layout` (idea de Animated List de magic) | Resultados del comparador | Al cambiar el radio o el modo, las tarjetas se reacomodan en lugar de saltar |
| **Borde que recorre la tarjeta ganadora** (`BorderTrail`) | motion-primitives / Border Beam de magic | **Solo** la tarjeta del súper más barato | Marca el ganador. Una sola instancia por pantalla |
| **Ticket de ahorro** *(experimento)* | Propio, reusa `story-ticket` de la landing | Arriba del resultado de comparar | El resultado se muestra como el mismo ticket que cuenta la landing: súper ganador, total, ahorro y cantidad de productos con precio. La landing y el producto usan el mismo lenguaje. Más adelante se puede compartir como imagen |
| **Barra de acción fija** (`ToolbarDynamic`) | motion-primitives / Management bar de animate | Detalle de lista y comparador rápido | Abajo, siempre visible: "12 productos · $34.500 · **Comparar**". El CTA del ciclo de valor nunca queda fuera de pantalla |

### Confianza (de dónde sale el precio)

| Componente | Origen | Dónde | Para qué |
|---|---|---|---|
| **Popover/Tooltip de precio** | Animate UI (Base UI) | Cada precio en la matriz y en el detalle | "SEPA · actualizado hace 2 días · Reportar". Sale de la tabla y aparece donde se necesita |
| **Etiqueta de frescura** | Propio | Tarjetas de súper, matriz | Un solo componente con 3 estados (hoy / esta semana / viejo). Hoy cada vista arma su propio texto de fecha |
| **Lista de notificaciones** | Notification list de animate | Mis reportes | El estado de cada reporte (pendiente → aceptado o rechazado), con transición. El usuario ve que reportar sirve |
| **Estados vacíos** | Patrones de 21st, con el Changuito | Todas las vistas | Un `EmptyState` único: el Changuito en una pose, una frase y una acción. Hoy cada vista lo arma distinto |

### Espera (la queja real)

| Componente | Origen | Dónde | Para qué |
|---|---|---|---|
| **Isla Changuito** *(experimento principal)* | Dynamic Island de cult, adaptada a la cápsula de la navbar | Debajo de la navbar flotante, global | Una cápsula que se transforma según el estado: "Despertando el servidor…" (con el `WakeBackend` actual), "Comparando 14 súper…" y "Más barato: Libertad · ahorrás $2.100". Convierte la espera del arranque en frío en algo que se entiende. En mobile reemplaza al toast para los procesos largos |
| **Esqueletos con la forma real** | Ya existe `.esqueleto` | Comparador, listas, mapa | Esqueletos que copian la forma del contenido (tarjeta de súper, fila de producto), no bloques genéricos |
| **Sistema de toasts** | Halo Toast de cult + `AnimatePresence` | Global (un proveedor) | Variantes éxito, error e info (**corrige el error del check en los errores**), pila de hasta 3 y una acción opcional ("Deshacer" al quitar un producto) |

### Estructura e interacción (primitivas)

| Componente | Origen | Reemplaza a |
|---|---|---|
| **Slider** | Animate UI (Base UI) | Los chips de radio de `RadiusFilterBar`: radio continuo 1–15 km con marcas |
| **Tabs con indicador** | Animate UI / Direction Aware Tabs de cult | Modo "Por comercio / Producto por producto", y el admin. Usa el mismo indicador deslizante que la navbar |
| **Control segmentado** | Halo Segmented de cult | Orden "Precio / Nombre" del buscador de productos, filtros del mapa |
| **Disclosure con altura automática** | Auto-height de Animate UI / Disclosure de motion-primitives | La expansión de `RetailCard` y los acordeones (hoy aparecen de golpe) |
| **Hoja inferior** (mobile) / **panel lateral** (desktop) | Family Drawer / Side Panel de cult | En mobile: buscador de productos, filtros, súper elegido en el mapa, reportar precio. En desktop siguen siendo modales o paneles |
| **Morphing dialog** | motion-primitives | Detalle de producto: la tarjeta del buscador se expande a una ficha con el precio en cada súper (más adelante, el historial) |
| **Búsqueda global (⌘K)** | Patrón Command de 21st + Combobox de Base UI | Nuevo. Buscar un producto o un comercio desde cualquier pantalla. Es el camino más corto a "¿cuánto sale esto?" |
| **Cambio de tema con revelado circular** | Theme toggler de animate / magic (View Transitions API) | El `ThemeToggle` actual. Un detalle chico, sin dependencias |
| **Blur progresivo** | motion-primitives / magic | Bordes de las listas con scroll horizontal y debajo de la navbar. Solo CSS |

### Descartado a propósito

- **Decorativos sin función:** Cursor, Magnetic, Tilt, Spotlight, Glow, Meteors, Particles, Confetti, Sparkles, Text Scramble.
- **WebGL o canvas continuo:** Globe, Icon Cloud, Warp, Dither, Fluid, Shaders, fondos de grilla animada. Son pesados en celulares de gama media, que es nuestro público.
- **No aplican:** Dock (ya existe la barra inferior), los marcos de dispositivos y los Tweet cards.
- **Efectos de texto en el hero.** Ya tiene animación propia, y sumar más compite con el personaje.

---

## 5. Experimentos (probar y decidir con el resultado a la vista)

1. **Isla Changuito.** Si en mobile tapa contenido o se siente invasiva, queda solo para la espera del backend y la comparación.
2. **Ticket de ahorro.** Se arma como alternativa al resumen actual y se comparan las dos.
3. **Modo compra** *(función nueva, requiere OK)*. En el súper, la lista pasa a una vista para tildar productos, con un tachado animado (Playful todolist de animate), pantalla siempre encendida y la barra fija que muestra "faltan 4". Es el caso de uso en mobile que hoy no existe. No necesita backend nuevo si el tildado vive en `localStorage`.

---

## 6. Rendimiento y accesibilidad: reglas para todo lo nuevo

- **Peso.** `motion` entra solo con `LazyMotion` en componentes de cliente. **Presupuesto: +25 KB gz como máximo por ruta**, medido con el build. La landing no lo carga.
- **Qué se anima.** Solo `transform`, `opacity` y `clip-path`. No se animan `height` ni `top`/`left` (el auto-height usa `motion` con medición, no transición de CSS).
- **Movimiento reducido.** Cada componente tiene su versión sin movimiento (`useReducedMotion` o una media query). El número deslizante cambia directo; la isla, el texto.
- **Teclado y ARIA.** Los dan las primitivas de Base UI. Los componentes propios se prueban con teclado.
- **Métricas de cierre** (medidas en el despliegue de Vercel, no en local):
  - Home mobile: rendimiento ≥ 90, LCP < 2,5 s, CLS < 0,05.
  - INP < 200 ms en comparar y en el detalle de lista.
  - Accesibilidad 100 en todas las vistas que ya lo tenían.
- **Inventario.**
  - 0 toasts con ícono equivocado.
  - 0 `rounded-lg`/`rounded-xl` sueltos (todo va por tokens).
  - Cada componente de `components/ui/` documentado en `DESIGN.md` con su origen y licencia.

---

## 7. Fases

Ramas `feature/<nombre>` desde `development`, una por fase, con commits Conventional en inglés. Cada fase cierra con lint, build, verificación en el navegador (claro, oscuro, mobile y movimiento reducido) y una nota de resultados al final de este archivo.

| Fase | Rama | Contenido | Depende de |
|---|---|---|---|
| 0 · Fundaciones | `feature/ui-foundations` | Sumar `motion` y `@base-ui/react`. Tokens de movimiento (resortes) en `DESIGN.md`. Sistema de toasts global (corrige el error del ícono). Limpieza de los 73 radios sueltos. Partir `GuestComparatorView` y `ListDetailView` en piezas, sin cambiar lo que se ve | — |
| 1 · Primitivas | `feature/ui-primitives` | Slider, Tabs, Segmented, Popover/Tooltip, Disclosure, hoja inferior/panel lateral, `SlidingNumber`, `EmptyState`, etiqueta de frescura. **Catálogo vivo en `/diseno`** (solo en desarrollo, `noindex`) con cada componente en claro y oscuro | 0 |
| 2 · Isla Changuito | `feature/status-island` | La cápsula de estado conectada a `WakeBackend` y a la comparación (experimento 1) | 1 |
| 3 · Comparador | `feature/compare-v3` | Ranking con layout animado, el ganador con borde, el ticket de ahorro (experimento 2), el slider de radio, la barra de acción fija, popovers de fuente, el detalle con disclosure y la vista de detalle en tarjetas en mobile | 1, 2 |
| 4 · Listas | `feature/lists-v3` | Barra fija con el total deslizante, el buscador en una hoja inferior en mobile, el morphing dialog de producto y "Deshacer" al quitar | 1 |
| 5 · Mapa y comercios | `feature/map-v3` | Panel o hoja del súper elegido, filtros segmentados, estados vacíos | 1 |
| 6 · Búsqueda global | `feature/command-search` | ⌘K / botón de buscar en la navbar y en la barra mobile | 1 |
| 7 · Cuenta, reportes y auth | `feature/account-v3` | Lista de notificaciones de reportes, cambio de tema con revelado, repaso de formularios con las primitivas | 1 |
| 8 · Admin | `feature/admin-v3` | Tablas con orden y filtros (patrón TanStack de 21st), Tabs y toasts nuevos | 1 |
| 9 · Modo compra *(si se aprueba)* | `feature/shopping-mode` | Experimento 3 | 4 |
| 10 · Control de calidad | — | Presupuesto de KB por ruta, Lighthouse en Vercel, recorrido completo con teclado y con movimiento reducido, notas finales | todas |

Las fases 3 a 8 son independientes entre sí una vez cerrada la 1, así que se pueden repartir en el equipo o correr en paralelo.

---

## 8. Riesgos

- **`motion` en React 19.3 / Next 16.5.** Hay que confirmar la compatibilidad en la fase 0 antes de construir encima. Si falla, la salida es la alternativa nativa (§3) para lo que se pueda.
- **Base UI y nuestros estilos.** Es headless, así que el estilo es todo nuestro. El riesgo es el tiempo de adaptarlo, no un choque visual.
- **Que se note "más animado" en lugar de "más sólido".** Mitigación: la regla de §4 (ahorrar, confiar o esperar mejor) y como máximo **un** efecto de énfasis por pantalla (el borde del ganador).
- **Partir los archivos grandes.** Es un refactor sin cambio visual, que se hace en la fase 0 para que lo demás entre limpio. Se verifica comparando capturas antes y después.
- **Licencia de Animate UI (Commons Clause).** Permite usarla en la app; no permite vender los componentes como tales. No nos afecta, pero queda anotado en `DESIGN.md`.

### Notas de resultados

*(se completan al cerrar cada fase)*

**Fase 0 · Fundaciones (hecha, en `feature/ui-foundations`):**
- La rama sale de `main` y no de `development`, que está atrasada respecto de `main`.
- Sumados `motion` 15.0.3 y `@base-ui/react` 1.9.0 (MIT, compatibles con React 19). Base UI todavía no se usa: entra en la fase 1.
- Avisos: un `ToastProvider` global reemplaza los toasts por vista y el `AdminToastProvider`. Los errores ya no salen con el ícono de check.
- Radios: no quedan `rounded-lg`, `rounded-xl` ni `rounded-[10px]` (pasan a `rounded-control`, ±2 px).
- Partidos los dos archivos grandes: `ListDetailView` 555 → 382 líneas y `GuestComparatorView` 786 → 433. La sección de productos y la tarjeta de resumen ahora son compartidas; con eso, el botón "quitar" del comparador rápido toma la forma del que ya tenía el detalle de lista.
- Corregido un error de lint que venía de `app/error.tsx`.
- `motion` se descarga recién con el primer aviso (no está en el HTML de `/`, `/comparar` ni `/mapa`). Ese chunk pesa **35 KB gzip**, por encima del presupuesto de 25 KB: hay que revisarlo en la fase 1.
- Lint (0 errores, 8 avisos previos) y build pasan. Verificado en el navegador: comparador rápido (lista y comparación, mobile), avisos apilados y de error, y el detalle de lista con una página de prueba temporal.
- **No verificado:** detalle de lista con sesión real, panel admin, listas, reseñas y modales de guardar/renombrar. No había backend local con sesión.
- **Visto de paso, sin tocar:** muchos productos figuran con precio `$0` en la API de producción, y eso ensucia el "mejor total" y el ahorro.

**Fase 1 · Primitivas (hecha, en `feature/ui-primitives`, apilada sobre `feature/ui-foundations`):**
- Nueve componentes en `components/ui/` (tabla en `DESIGN.md`) y catálogo en `/diseno`, solo en desarrollo.
- Cambios frente al plan: ninguna primitiva necesitó `motion`. `Sheet` usa el Drawer de Base UI (con arrastre incluido), `SlidingNumber` es CSS propio, el tooltip quedó dentro de `Popover` y `Disclosure` anima la altura con CSS.
- El chunk de los avisos sigue en 35 KB gzip. Se revisa en la fase 3, cuando el ranking animado use `motion` y se pueda medir el peso compartido.
- Lint (0 errores, 8 avisos previos) y build pasan. Verificado en el navegador: escritorio y 375 px, claro y oscuro (no cada componente en ambos), teclado en el slider y `Escape` en popover y hoja.
- **No verificado:** arrastre táctil real (se probó con mouse desde la manija), movimiento reducido y lector de pantalla.
- Todavía ninguna vista las usa: entran desde la fase 3.

**Fase 2 · Isla Changuito (hecha, en `feature/status-island`, apilada sobre `feature/ui-primitives`):**
- Avisa el arranque del servidor (si tarda más de 2,5 s), la comparación en curso (si tarda más de 0,9 s) y el comercio más barato con el ahorro.
- Se hizo con CSS, sin `motion`.
- `/api/wakeup` ahora responde cuando el backend contesta (204) o a los 55 s (503), en vez de responder al instante.
- El aviso del comercio más barato solo está en el comparador sin sesión. `/comparar/[id]` y las listas quedan para las fases 3 y 4.
- Verificado en desarrollo con un proxy que demoraba 7 s el backend. **No verificado:** arranque real de Render, movimiento reducido y lector de pantalla.

**Fase 3 · Comparador (hecha, en `feature/compare-v3`, apilada sobre `feature/status-island`):**
- Radio con slider de 1 a 15 km y botón "Toda la provincia" (desaparecen los chips de 5, 10 y 25 km).
- Ticket de ahorro, borde en el ganador, reordenamiento animado, pestañas, popover de fuente en cada precio, detalle desplegable (tarjetas en celular) y barra de acción fija en el comparador rápido.
- El ranking se anima sin `motion`: su animación de layout superaba el presupuesto de peso.
- Los precios en `$0` ya no entran en el total ni en el ranking. El buscador de productos sigue mostrando "desde $ 0".
- El ticket reemplaza al bloque verde. Para compararlos, el anterior está en `main`.
- La barra fija del detalle de lista queda para la fase 4.
- Verificado en el navegador: comparador rápido (escritorio claro y 375 px oscuro) y lista guardada con una página de prueba temporal. **No verificado:** lista guardada con sesión real, reporte desde el popover con sesión, movimiento reducido y lector de pantalla.

**Fase 4 · Listas (hecha, en `feature/lists-v3`, apilada sobre `feature/compare-v3`):**
- "Deshacer" al quitar, barra fija con total en el detalle de lista, buscador en hoja por debajo de `lg` y ficha de producto. Vale para las listas guardadas y para el comparador rápido.
- La ficha pide `POST /api/comparisons` con un solo producto: muestra toda la provincia, sin filtro de radio. El historial de precios no entra (no hay datos en el backend).
- Verificado en el navegador a 375 px con el comparador rápido (hoja, ficha, deshacer) y el detalle de lista con una página de prueba temporal. **No verificado:** quitar y deshacer en una lista guardada con sesión real, "Mis categorías" dentro de la hoja, movimiento reducido y lector de pantalla.

**Fase 5 · Mapa y comercios (hecha, en `feature/map-v3`, apilada sobre `feature/lists-v3`):**
- Hoja del comercio elegido en pantallas angostas, filtro de apertura segmentado y estados vacíos con el Changuito en el mapa y en las reseñas.
- Verificado en el navegador: 375 px claro (hoja, filtro, sin resultados) y escritorio oscuro (tarjeta, reseñas vacías). **No verificado:** tocar un marcador del mapa (se eligió desde la lista), arrastre táctil, movimiento reducido y lector de pantalla.

**Fase 6 · Búsqueda global (hecha, en `feature/command-search`, apilada sobre `feature/map-v3`):**
- `Ctrl+K` / `⌘K` y botón en la barra superior. En celular se usa ese mismo botón: no se sumó una sexta pestaña a la barra de abajo.
- Nuevo endpoint `GET /api/catalogo/comercios` (público).
- Agregar desde la búsqueda va a la lista rápida, no a una lista guardada.
- Los resultados de productos salen ordenados por precio (búsqueda existente del catálogo), no por relevancia: "leche" puede mostrar primero un alfajor de dulce de leche.
- Verificado en el navegador: atajo, flechas y Enter, ficha, agregar, ir a un comercio, 375 px. **No verificado:** `⌘K` en Mac, sesión iniciada, movimiento reducido y lector de pantalla.

**Fase 7 · Cuenta, reportes y auth (hecha, en `feature/account-v3`, apilada sobre `feature/command-search`):**
- Lista de reportes como notificaciones con filtro por estado; formularios de ingreso, registro y perfil sobre `Field`.
- El cambio de tema con revelado circular ya existía (`ThemeToggle`): no hubo que hacerlo.
- Verificado en el navegador a 375 px: reportes y perfil con una página de prueba temporal, error y foco en registro. **No verificado:** con sesión real (reportes reales, guardar perfil y su aviso), ingreso con credenciales erróneas.
- Pendiente aparte: "¿Olvidaste tu contraseña?" sigue apuntando a `#`; no hay recuperación de contraseña.

**Fase 8 · Admin (hecha, en `feature/admin-v3`, apilada sobre `feature/account-v3`):**
- Tablas con orden por columna, sin dependencias nuevas; la paginación conserva el orden. Los toasts globales ya habían llegado al admin en la fase 0.
- Los filtros siguen como chips: un control deslizante encimaba las etiquetas largas en celular.
- No se ordenan "Precios" (productos), "Descripción", "Sucursal y dirección" ni "Horario hoy".
- Verificado en el navegador con una tabla de prueba temporal (orden, paginado, filtro, 375 px). **No verificado:** las páginas reales del panel, que piden sesión de administrador.

**Fase 10 · Control de calidad (en `feature/qa-v3`, apilada sobre `feature/admin-v3`):**

JavaScript inicial por ruta, gzip, medido sobre `next start` (scripts del HTML):

| Ruta | `main` | v3 antes de QA | v3 final |
|---|---|---|---|
| `/` | 194,4 KB | 197,6 KB | 197,6 KB |
| `/comparar` | 208,5 KB | 289,2 KB | 210,5 KB |
| `/mapa` | 194,6 KB | 239,9 KB | 210,6 KB |
| `/login`, `/register` | 191,6 KB | 195,0 KB | 195,0 KB |

- `/comparar` y `/mapa` se pasaban del presupuesto (+81 y +45 KB): se difirieron la hoja y los resultados.
- axe-core sin infracciones en `/`, `/comparar` (lista, búsqueda, hoja y resultados), `/mapa` (con hoja), `/login`, `/register` y un comercio. Se corrigieron el nombre accesible de las filas del buscador y el orden de encabezados de los resultados. También "1 artículos".
- **Pendiente:** Lighthouse, LCP, CLS e INP en Vercel; recorrido completo con teclado (solo se comprobó el foco visible y Escape); movimiento reducido en el navegador (solo se revisaron las reglas CSS); lector de pantalla; vistas con sesión y panel de administración.
