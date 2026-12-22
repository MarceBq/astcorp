/**
 * MEDICIÓN
 *
 * Una sola función para todo el sitio: `trackEvent`. Los componentes nombran
 * lo que pasó en lenguaje de negocio y este módulo lo traduce al vocabulario
 * de cada plataforma, que no coincide entre ellas.
 *
 * Todo es opcional. Si una variable de entorno no está definida, su script no
 * se carga y las llamadas a esa plataforma simplemente no ocurren: el sitio
 * funciona igual sin ninguna configurada.
 *
 * Variables (ver .env.example):
 *   NEXT_PUBLIC_TIKTOK_PIXEL_ID   Pixel de TikTok Ads
 *   NEXT_PUBLIC_GA_ID             Google Analytics 4
 *   NEXT_PUBLIC_META_PIXEL_ID     Pixel de Meta (Instagram / Facebook)
 */

export const pixels = {
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || null,
  ga4: process.env.NEXT_PUBLIC_GA_ID || null,
  meta: process.env.NEXT_PUBLIC_META_PIXEL_ID || null,
};

/**
 * Acciones que vale la pena medir.
 *
 * Son pocas a propósito: cada una representa una intención comercial real,
 * no una interacción cualquiera. TikTok optimiza la entrega del anuncio hacia
 * el evento que se le indique, así que un catálogo inflado de eventos
 * triviales degrada la campaña en lugar de mejorarla.
 */
export type TrackedEvent =
  /** Se envió el formulario de cotización con éxito. La conversión principal. */
  | "cotizacion_enviada"
  /** Clic en el teléfono. En móvil abre el marcador: es una conversión. */
  | "contacto_telefono"
  /** Clic en WhatsApp. */
  | "contacto_whatsapp"
  /** Clic en el correo. */
  | "contacto_email"
  /** Clic en un botón que lleva al formulario. Intención, todavía no conversión. */
  | "cotizacion_iniciada";

/**
 * Nombre del evento en cada plataforma.
 *
 * TikTok y Meta solo optimizan sobre su lista de eventos estándar; un nombre
 * libre se registra pero no sirve para optimizar la campaña. GA4 sí admite
 * nombres propios, salvo `generate_lead`, que es el recomendado para un lead.
 */
const eventNames: Record<
  TrackedEvent,
  { tiktok: string; ga4: string; meta: string }
> = {
  cotizacion_enviada: {
    tiktok: "SubmitForm",
    ga4: "generate_lead",
    meta: "Lead",
  },
  cotizacion_iniciada: {
    tiktok: "ClickButton",
    ga4: "begin_checkout",
    meta: "InitiateCheckout",
  },
  contacto_telefono: { tiktok: "Contact", ga4: "contact", meta: "Contact" },
  contacto_whatsapp: { tiktok: "Contact", ga4: "contact", meta: "Contact" },
  contacto_email: { tiktok: "Contact", ga4: "contact", meta: "Contact" },
};

type Params = Record<string, string | number | boolean | undefined>;

interface MeasurementWindow extends Window {
  ttq?: { track: (event: string, params?: Params) => void; page: () => void };
  gtag?: (command: string, target: string, params?: Params) => void;
  fbq?: (command: string, event: string, params?: Params) => void;
}

function measurementWindow(): MeasurementWindow | null {
  return typeof window === "undefined" ? null : (window as MeasurementWindow);
}

/**
 * Registra una acción en todas las plataformas configuradas.
 *
 * Nunca lanza: un bloqueador de anuncios deja `ttq` o `fbq` sin definir, y eso
 * no debe romper el clic del usuario. Es una llamada sin efecto en la UI, así
 * que se puede invocar directamente desde un `onClick` sin esperar nada.
 */
export function trackEvent(event: TrackedEvent, params?: Params): void {
  const w = measurementWindow();
  if (!w) return;

  const names = eventNames[event];

  try {
    w.ttq?.track(names.tiktok, params);
  } catch {
    /* Pixel bloqueado o aún sin cargar. */
  }

  try {
    w.gtag?.("event", names.ga4, params);
  } catch {
    /* Ídem. */
  }

  try {
    w.fbq?.("track", names.meta, params);
  } catch {
    /* Ídem. */
  }
}

/**
 * Notifica un cambio de página.
 *
 * El sitio navega sin recargar, así que los scripts solo cuentan la primera
 * vista por su cuenta. Sin esto, una campaña que aterriza en el home y lleva
 * al formulario reportaría una sola página vista por sesión.
 */
export function trackPageView(path: string): void {
  const w = measurementWindow();
  if (!w) return;

  try {
    w.ttq?.page();
  } catch {
    /* Pixel bloqueado. */
  }

  try {
    w.gtag?.("event", "page_view", { page_path: path });
  } catch {
    /* Ídem. */
  }

  try {
    w.fbq?.("track", "PageView");
  } catch {
    /* Ídem. */
  }
}
