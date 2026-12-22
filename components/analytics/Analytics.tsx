"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { pixels, trackEvent, trackPageView } from "@/lib/analytics";

/**
 * Carga de los scripts de medición.
 *
 * Cada bloque aparece solo si su variable de entorno está definida, así que
 * en desarrollo —y en producción hasta que el cliente entregue sus IDs— no se
 * descarga nada y el sitio queda limpio.
 *
 * Todos usan `afterInteractive`: se cargan después de la hidratación para no
 * competir con el contenido. Para una campaña importa que la página aparezca
 * rápido; unas décimas de retraso en el pixel no pierden conversiones, una
 * página lenta sí.
 */
export function Analytics() {
  return (
    <>
      {pixels.ga4 && (
        <>
          <Script
            id="ga4-src"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${pixels.ga4}`}
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              if (!window.__ga4Listo) {
                window.__ga4Listo = true;
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${pixels.ga4}', { send_page_view: true });
              }
            `}
          </Script>
        </>
      )}

      {pixels.tiktok && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              /* La guarda no es decorativa: el fragmento oficial de TikTok
                 redefine sus métodos sobre un array. Si vuelve a ejecutarse
                 cuando el SDK real ya reemplazó \`ttq\` por su objeto, los
                 métodos pasan a llamar a .push sobre algo que no es un array
                 y toda la medición se cae con un TypeError. */
              if (w.TiktokAnalyticsObject) return;
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
              ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];
              ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
              for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
              ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};
              ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;
              ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};
              var s=d.createElement("script");s.type="text/javascript",s.async=!0,s.src=r+"?sdkid="+e+"&lib="+t;
              var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(s,a)};
              ttq.load('${pixels.tiktok}');
              ttq.page();
            }(window, document, 'ttq');
          `}
        </Script>
      )}

      {pixels.meta && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];
            t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window,document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixels.meta}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      <PageViews />
      <ContactClicks />
    </>
  );
}

/**
 * Vistas de página en navegación interna.
 *
 * Se omite la primera: los tres scripts ya la registran al inicializarse, y
 * volver a enviarla duplicaría la sesión de entrada, que es justo la métrica
 * con la que se juzga una campaña.
 */
function PageViews() {
  const pathname = usePathname();
  const primera = useRef(true);

  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    trackPageView(pathname);
  }, [pathname]);

  return null;
}

/**
 * Clics en los canales de contacto.
 *
 * Un solo escucha delegado en el documento en lugar de un `onClick` en cada
 * botón: el teléfono, el correo y WhatsApp aparecen en el navbar, el footer,
 * el cierre del home, cada página de servicio y la de contacto. Centralizarlo
 * evita que un enlace nuevo quede sin medir por olvido, y mantiene los
 * componentes de presentación como componentes de servidor.
 *
 * En Perú buena parte de los leads llega por llamada o WhatsApp y nunca pasa
 * por el formulario. Sin esto, la campaña parecería convertir mucho menos de
 * lo que realmente convierte.
 */
function ContactClicks() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const link = target?.closest("a");
      const href = link?.getAttribute("href");
      if (!href) return;

      if (href.startsWith("tel:")) {
        trackEvent("contacto_telefono");
      } else if (href.startsWith("mailto:")) {
        trackEvent("contacto_email");
      } else if (href.includes("wa.me") || href.includes("api.whatsapp.com")) {
        trackEvent("contacto_whatsapp");
      } else if (href === "/contacto" || href.startsWith("/contacto?")) {
        trackEvent("cotizacion_iniciada");
      }
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
