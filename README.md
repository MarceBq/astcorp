# ASTCORP — Website corporativo

Sitio corporativo y comercial de ASTCORP: empresa de impresión, comunicación
visual, merchandising y soluciones corporativas.

No es una tienda online. El recorrido es:
**conocer ASTCORP → entender los servicios → explorar el catálogo → cotizar.**

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion ·
lucide-react · `next/image` · `next/font`

---

## Puesta en marcha

```bash
npm install
```

```bash
npm run dev
```

`http://localhost:3000`

| Comando             | Qué hace                           |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Servidor de desarrollo             |
| `npm run build`     | Build de producción                |
| `npm run start`     | Sirve el build de producción       |
| `npm run typecheck` | Verificación de tipos sin compilar |

---

## Arquitectura de rutas

```
/                              Home (8 secciones)
/servicios                     Las seis líneas de negocio
/servicios/offset              Servicio + catálogo Offset
/servicios/visual              Servicio + catálogo Visual
/servicios/merch               Servicio + catálogo Merch
/servicios/box-corporativos    Servicio + catálogo Box Corporativos
/nosotros                      Información corporativa
/contacto                      Formulario y medios de contacto
```

**Los productos no tienen ruta propia.** Viven dentro del catálogo de su
servicio; la ficha completa se abre en un diálogo sobre el mismo catálogo, sin
perder el filtro ni la posición de scroll. El botón de cotizar lleva a
`/contacto` con el servicio y el producto precargados:

```
/contacto?servicio=offset&producto=Bolsas%20de%20papel%20personalizadas
```

Así se cotiza cualquier producto sin generar cientos de URLs.

---

## Estructura del proyecto

```
app/
├── page.tsx                       Home
├── servicios/
│   ├── page.tsx                   Índice de servicios
│   └── [service]/page.tsx         Servicio + catálogo
├── nosotros/page.tsx
├── contacto/page.tsx
├── api/contacto/route.ts          Recepción y envío del formulario
├── opengraph-image.jpg            Tarjeta al compartir el enlace (+ .alt.txt)
├── twitter-image.jpg              Ídem para X (+ .alt.txt)
└── sitemap.ts · robots.ts · not-found.tsx · icon.svg

components/
├── layout/     Navbar · MobileMenu · Footer · PageHero
├── home/       Hero · WhyAstcorp · Process · Services · FeaturedProducts ·
│               FinalCTA · ClientsCarousel
│               (+ MissionVision, reutilizado en /nosotros)
├── services/   ServiceHero · ServiceCard · ServiceCTA
├── contact/    ContactForm
├── analytics/  Analytics (píxeles y eventos)
└── ui/         Container · Section · SectionHeading · Button · Card ·
                IconCard · Reveal · CountUp · Media · FramedImage ·
                HighlightText · SectionTransition · Marquee · Breadcrumbs ·
                Logo · Icons · CTABand

data/
├── services.ts    Las 6 líneas de negocio y sus subcategorías
├── products.ts    Catálogo (47 productos, 20 con foto)
├── company.ts     Datos oficiales, misión, visión, valores, historia
├── clients.ts     Logos del carrusel de marcas
├── config.ts      Interruptores de contenido (modo "solo con imagen")
├── why.ts         Sección "¿Por qué ASTCORP?"
├── process.ts     Sección "Cómo trabajamos"
├── navigation.ts  Menús (derivados de services.ts)
├── hero.ts        Las 4 imágenes del pase de portada
└── types.ts       Tipos compartidos

lib/
├── analytics.ts   trackEvent / trackPageView
├── motion.ts      Vocabulario de animación
└── utils.ts       cn()
```

`data/services.ts` es el eje: agregar o editar un servicio actualiza al mismo
tiempo la ruta, el menú, las cards del home, el footer y el sitemap.

---

## Home — secciones

| #   | Sección              | Componente         |
| --- | -------------------- | ------------------ |
| 01  | Hero con pase de 4 imágenes | `Hero`      |
| 02  | ¿Por qué ASTCORP?    | `WhyAstcorp`       |
| 03  | Proceso              | `Process`          |
| 04  | Servicios            | `Services`         |
| 05  | Productos destacados | `FeaturedProducts` |
| 06  | CTA final            | `FinalCTA`         |
| 07  | Carrusel de clientes | `ClientsCarousel`  |

### Carrusel de clientes

Cinta continua en CSS puro (sin JavaScript), que se pausa al pasar el cursor y
se vuelve desplazable a mano si el usuario tiene activado el movimiento
reducido. Se adapta a cualquier cantidad de logos y **la sección entera
desaparece** si no hay ninguno con logo cargado, que es el estado actual.

---

## Sistema de diseño

Tokens en `app/globals.css`, dentro del bloque `@theme` (Tailwind 4,
configuración en CSS).

| Rol             | Token                                                              |
| --------------- | ------------------------------------------------------------------ |
| Acento          | `brand-lime` `#AEF84F` + `-strong` `-soft` `-pale`                  |
| Base oscura     | `night` `#101117` · `night-2` `#1B1D26` · `night-3` `#2B2E3B`       |
| Apoyo           | `brand-blue` `#5151ED` + `-soft` `-pale` `-deep` `-ink`             |
| Apoyo CMYK      | `cyan` `#00B4E4` · `magenta` `#EC008C`                              |
| Superficies     | `surface` `#FFF` · `surface-2` `#EEF1FB` · `surface-3` `#E2E7F7`    |
| Títulos         | `heading` `#101117`                                                 |
| Texto           | `ink` `#1C1F3B` · `ink-2` `#4B5175` · `ink-3` `#616890`             |
| Bordes          | `line` `#DBDFF0` · `line-strong` `#BFC6E2`                          |
| Sombras sólidas | `shadow-hard` · `shadow-hard-sm` · `shadow-hard-lime` · `-blue`     |

### Regla crítica del lime

`#AEF84F` contrasta **1.3:1 contra blanco**, así que **nunca se usa como color
de texto sobre fondo claro**. Sobre claro va siempre como bloque, subrayado o
relleno, con texto oscuro encima. Como texto solo aparece sobre `night`
(14.7:1). Está verificado: no hay una sola instancia de texto lime sobre fondo
claro en el sitio.

### Utilidades propias

`halftone` · `halftone-dark` · `halftone-lime` (tramas de semitono según el
fondo) · `grid-lines` · `hatch` · `text-stroke-ink` / `-lime` / `-white`
(tipografía calada) · `eyebrow` · `stat-figure` · `mask-fade-x`.

Piezas gráficas reutilizables: `CmykRule` y `CropMarks`
(`components/ui/PrintMarks.tsx`), `OffsetFrame` (`components/ui/Media.tsx`) y
`Highlight` / `AccentTitle` para los resaltados de titular.

### Contrastes verificados (WCAG AA)

| Combinación                 | Ratio    |
| --------------------------- | -------- |
| `heading` sobre blanco      | 18.8 : 1 |
| `night` sobre `brand-lime`  | 14.7 : 1 |
| `brand-lime` sobre `night`  | 14.7 : 1 |
| `ink-2` sobre `surface-2`   | 6.8 : 1  |
| `ink-3` sobre `surface-2`   | 4.8 : 1  |
| `night` sobre `cyan`        | 7.8 : 1  |
| blanco sobre `magenta`      | 4.3 : 1  |

Tipografía: **Archivo** variable (400–900) para títulos, **Inter** para texto,
**Instrument Serif** para los bloques editoriales (misión, visión). El
contraste de pesos (400 frente a 900) es parte de la identidad.

Movimiento: vocabulario en `lib/motion.ts`, envoltorios en
`components/ui/Reveal.tsx`. `prefers-reduced-motion` se respeta en dos capas
(componentes con `useReducedMotion` y anulación global en CSS).

Imágenes: `components/ui/Media.tsx` es el único punto de entrada. Si no hay
imagen, renderiza un placeholder de marca en lugar de una imagen rota.

---

## Cómo agregar contenido

### Un producto

```ts
// data/products.ts
{
  slug: "cinta-personalizada",     // identificador interno, no genera ruta
  name: "Cinta personalizada",
  service: "merch",                // debe existir en services.ts
  subcategory: "oficina",          // debe existir en ese servicio
  summary: "Resumen de una línea para la tarjeta.",
  description: "Texto de la ficha.",
  images: ["/images/products/cinta.webp"],
  features: ["Anchos disponibles", "Impresión a full color"],
  tags: ["oficina", "packaging"],
  featured: false,                 // true lo sube al home
}
```

Aparece en el catálogo de Merch, dentro del filtro "Oficina", con su contador
actualizado y su ficha cotizable. Sin tocar un componente.

### Un servicio

Agregar el objeto a `data/services.ts`. Genera la ruta, la página completa, la
entrada del menú, la card del home y del índice, el enlace del footer y el
sitemap.

---

## Modo "solo con imagen" — `data/config.ts`

```ts
export const siteConfig = { soloConImagen: true };
```

Con el interruptor en `true`, la interfaz **oculta todo lo que no tiene
fotografía cargada**: los productos sin `images` en `data/products.ts` y los
clientes sin `logo` en `data/clients.ts`. Se activó para la campaña de TikTok,
donde el tráfico llega frío y una celda con "imagen pendiente" resta
credibilidad.

Qué implica hoy:

| Línea                   | Productos cargados | Con foto | Catálogo visible |
| ----------------------- | ------------------ | -------- | ---------------- |
| Offset                  | 9                  | 5        | sí               |
| Visual                  | 11                 | 4        | sí               |
| Merch                   | 23                 | 11       | sí               |
| Box Corporativos        | 4                  | 0        | **no**           |
| Branding                | 0                  | 0        | **no**           |
| Proyectos Inmobiliarios | 0                  | 0        | **no**           |

Las tres líneas sin catálogo **siguen teniendo su página**, con portada,
descripción y botón de cotización: lo único que no se renderiza es la sección
"Catálogo", para no dejar un encabezado sin nada debajo.

Al cargar las fotografías que faltan basta poner el interruptor en `false`
—o dejarlo en `true`, que es equivalente cuando ya no queda nada sin imagen—.
Ningún componente necesita cambios: los textos de las fichas siguen escritos
en `data/products.ts`, solo están ocultos.

---

## Medición y redes — `lib/analytics.ts`

Todo se activa con variables de entorno. Sin ellas no se carga ningún script.
Copiar [`.env.example`](.env.example) a `.env.local` y cargar los mismos
valores en el panel del hosting.

| Variable                      | Para qué                       |
| ----------------------------- | ------------------------------ |
| `NEXT_PUBLIC_TIKTOK_PIXEL_ID` | Pixel de TikTok Ads            |
| `NEXT_PUBLIC_GA_ID`           | Google Analytics 4             |
| `NEXT_PUBLIC_META_PIXEL_ID`   | Pixel de Meta (IG / Facebook)  |

Los componentes no llaman a ninguna plataforma directamente: nombran la acción
en lenguaje de negocio y `trackEvent` la traduce al vocabulario de cada una.

| Acción en el sitio          | TikTok        | GA4              | Meta                 |
| --------------------------- | ------------- | ---------------- | -------------------- |
| Formulario enviado con éxito | `SubmitForm`  | `generate_lead`  | `Lead`               |
| Clic en "Solicitar cotización" | `ClickButton` | `begin_checkout` | `InitiateCheckout` |
| Clic en teléfono, correo o WhatsApp | `Contact` | `contact`     | `Contact`            |

Los clics de contacto se detectan con **un solo escucha delegado** en
`components/analytics/Analytics.tsx`, no con un `onClick` por botón: así un
enlace nuevo no queda sin medir por olvido. En Perú buena parte de los leads
llega por llamada o WhatsApp y nunca pasa por el formulario; sin esto la
campaña parecería convertir mucho menos de lo que convierte.

**Conversión que debe optimizar TikTok:** `SubmitForm`.

---

## Tareas pendientes para el cliente

Todo lo pendiente está marcado con comentarios en `/data`.

### 1. Entrega de los formularios — `app/api/contacto/route.ts`

**Bloqueante antes de lanzar la campaña.** El handler ya envía el lead por
correo vía Resend, pero necesita credenciales:

```
RESEND_API_KEY=re_...
LEAD_TO_EMAIL=ventas@astcorpo.com
LEAD_FROM_EMAIL=ASTCORP Web <web@astcorpo.com>
```

Sin ellas, en producción responde `503` y el visitante ve el aviso con el
teléfono. Es deliberado: durante una campaña pagada, un lead que desaparece en
silencio es dinero perdido sin rastro. El remitente debe pertenecer a un
dominio verificado en Resend.

### 2. Fotografías que faltan — `data/products.ts`

27 de los 47 productos no tienen foto y hoy no se muestran (ver *Modo solo con
imagen*). Prioridad: **Box Corporativos**, que es la única línea con fichas
escritas y ninguna imagen. Formatos en
[`public/images/README.md`](public/images/README.md).

### 3. Derechos de las imágenes actuales

Las fotos de catálogo y las portadas de servicio salieron de los dos PDF que
entregó el cliente. Varias muestran **logotipos de terceros** y el brochure
completo viene rotulado como *MOONgraf — Soluciones Gráficas*, no como
ASTCORP. Antes de publicar hay que confirmar con el cliente si ASTCORP tiene
los derechos sobre ese material y qué marcas de cliente puede exhibir. El
riesgo sube en una campaña pagada, que tiene más alcance y revisión.

Las cuatro imágenes del hero y la de Nosotros sí son material propio y limpio.

### 4. Logos de clientes — `data/clients.ts`

Los 10 registros son placeholders sin logo, así que el carrusel no se renderiza.
Para publicar marcas reales hacen falta **dos cosas**: la autorización escrita
de cada empresa y el archivo en `public/images/clients/` (SVG de preferencia;
si es PNG, 400 px de ancho y fondo transparente).

```ts
{ name: "Nombre de la marca", logo: "/images/clients/marca.svg" }
```

### 5. Redes sociales — `data/company.ts`

Las cuatro están en `null`, así que el bloque "Redes sociales" del footer no
aparece. **Para una campaña de TikTok conviene al menos cargar la cuenta de
TikTok:** quien llega desde un anuncio suele querer seguir la marca.

```ts
social: { tiktok: "https://www.tiktok.com/@astcorp", instagram: null, ... },
```

Al cargarlas aparecen en el footer y se suman al `sameAs` de los datos
estructurados, que es lo que permite a los buscadores reconocer la web y las
cuentas como una misma entidad.

### 6. Años de operación — `data/company.ts`

`yearsInOperation: 10` no se deriva de `foundedISO`. Desde la constitución de
2019 van 7 años, así que la cifra alude a una trayectoria anterior al registro.
Conviene confirmarla: Nosotros y el footer muestran la fecha de fundación y un
visitante puede contrastar ambos datos.

### 7. Teléfono — `data/company.ts`

El sitio usa **941 636 233**. Los PDF del cliente muestran además
**902 227 8008**, y versiones anteriores del proyecto usaban 982 926 333.
Confirmar cuál es el vigente.

### 8. Dominio — `data/company.ts`

`url` está en `https://astcorp.pe`. Alimenta canonical, Open Graph, la imagen
de previsualización, `sitemap.xml` y `robots.txt`. **Si el dominio real es
otro, los enlaces compartidos en redes apuntarán a un sitio que no existe.**

---

## SEO y previsualización en redes

Metadata dinámica por servicio, canonical por página, `sitemap.xml` y
`robots.txt` generados desde `/data`, datos estructurados `Organization` con
`sameAs`, URLs en español, headings semánticos y `alt` en todas las imágenes.

La tarjeta que se ve al compartir el enlace (WhatsApp, TikTok, Instagram,
Facebook, X) vive en `app/opengraph-image.jpg` y `app/twitter-image.jpg`,
1200 × 630. Next las publica sola por convención de archivo; el texto
alternativo está en los `.alt.txt` que las acompañan. Para regenerarlas hay que
rehacer la composición: son imágenes estáticas, no se generan en cada build.

## Accesibilidad

Enlace "Saltar al contenido", un solo `h1` por página, foco visible con
`:focus-visible`, `aria-expanded` en los menús desplegables, menú móvil como
diálogo con bloqueo de scroll y cierre con Escape, `alt` descriptivo en todas
las imágenes, `prefers-reduced-motion` respetado (el pase del hero se detiene
en la primera imagen) y navegación completa por teclado.

Contraste verificado componiendo las capas reales del hero sobre un canvas: el
titular queda en 3.81:1 como mínimo (supera el 3:1 que pide AA en texto grande)
y la línea de servicios en 4.95:1 (supera el 4.5:1 de texto normal), medidos
sobre la más clara de las cuatro imágenes.
