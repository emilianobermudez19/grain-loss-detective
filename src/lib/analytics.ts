/**
 * Analytics, ready to connect. Fill any of these in `.env` (they are public IDs, not secrets):
 *   VITE_GA4_ID       Google Analytics 4 measurement ID (G-XXXXXXX)
 *   VITE_GTM_ID       Google Tag Manager container (GTM-XXXXXX)
 *   VITE_CLARITY_ID   Microsoft Clarity project ID (heatmaps and session recordings)
 *   VITE_META_PIXEL_ID Meta Pixel ID
 * Each script loads only if its ID is set AND the visitor accepted cookies.
 */
export const ANALYTICS_IDS = {
  ga4: (import.meta.env["VITE_GA4_ID"] as string | undefined) ?? "",
  gtm: (import.meta.env["VITE_GTM_ID"] as string | undefined) ?? "",
  clarity: (import.meta.env["VITE_CLARITY_ID"] as string | undefined) ?? "",
  metaPixel: (import.meta.env["VITE_META_PIXEL_ID"] as string | undefined) ?? "",
};

export const hasAnyAnalytics = () => Object.values(ANALYTICS_IDS).some(Boolean);

export type GrainEvent =
  | "seleccion_barra"
  | "uso_calculadora"
  | "pedido_carta"
  | "inicio_diagnostico"
  | "ticket_generado"
  | "envio_diagnostico"
  | "clic_whatsapp"
  | "clic_agenda"
  | "cambio_idioma";

type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };

/** Pushes an event to the dataLayer (GTM) and to gtag (GA4) when present. Safe to call anywhere. */
export function track(event: GrainEvent, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...params });
  if (typeof w.gtag === "function") w.gtag("event", event, params);
}
