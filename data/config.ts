/**
 * Ajustes de la versión publicada.
 *
 * Son interruptores de contenido, no de diseño: cambian qué se muestra, nunca
 * cómo se ve. Viven aquí para que no haya condiciones repartidas por los
 * componentes.
 */
export const siteConfig = {
  /**
   * Oculta todo lo que todavía no tiene material gráfico cargado: los
   * productos sin `images` en data/products.ts y los clientes sin `logo` en
   * data/clients.ts.
   *
   * Activo para la campaña de TikTok: el tráfico llega frío, no conoce la
   * marca y una celda con el ícono de "imagen pendiente" resta credibilidad
   * más de lo que suma tener el catálogo completo.
   *
   * Cuando el cliente entregue las fotografías que faltan, poner `false` y
   * todo el catálogo vuelve a mostrarse sin tocar ningún componente.
   */
  soloConImagen: true,
} as const;
