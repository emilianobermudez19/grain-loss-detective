import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ANALYTICS_IDS, hasAnyAnalytics } from "@/lib/analytics";
import { useT } from "@/lib/i18n";

const KEY = "grain-cookies";
const RESET_EVENT = "grain:cookies-reset";

/** Forgets the visitor's cookie choice and shows the banner again. */
export function resetCookieConsent() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(RESET_EVENT));
}
type Consent = "si" | "no" | null;

function inject(id: string, src: string, inline?: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.async = true;
  if (src) s.src = src;
  if (inline) s.text = inline;
  document.head.appendChild(s);
}

function loadAll() {
  const { ga4, gtm, clarity, metaPixel } = ANALYTICS_IDS;
  if (ga4) {
    inject("ga4-src", `https://www.googletagmanager.com/gtag/js?id=${ga4}`);
    inject("ga4-init", "", `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga4}');`);
  }
  if (gtm) {
    inject("gtm-init", "", `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`);
  }
  if (clarity) {
    inject("clarity-init", "", `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarity}");`);
  }
  if (metaPixel) {
    inject("meta-pixel", "", `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');`);
  }
}

/** Cookie banner + analytics loader. Renders nothing until an analytics ID is configured. */
export function Analytics() {
  const t = useT();
  const [consent, setConsent] = useState<Consent>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let saved: Consent = null;
    try {
      const v = localStorage.getItem(KEY);
      if (v === "si" || v === "no") saved = v;
    } catch {
      /* ignore */
    }
    setConsent(saved);
    setReady(true);
    if (saved === "si") loadAll();
    const onReset = () => setConsent(null);
    window.addEventListener(RESET_EVENT, onReset);
    return () => window.removeEventListener(RESET_EVENT, onReset);
  }, []);

  if (!ready || !hasAnyAnalytics() || consent) return null;

  const decide = (v: "si" | "no") => {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* ignore */
    }
    setConsent(v);
    if (v === "si") loadAll();
  };

  return (
    <div role="dialog" aria-label={t({ es: "Cookies", en: "Cookies" })} className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-xl border border-border bg-card p-4 text-sm shadow-xl sm:bottom-5">
      <p>
        {t({
          es: "Usamos cookies de medición para saber cómo se usa la página y mejorarla. ",
          en: "We use analytics cookies to understand how the site is used and improve it. ",
        })}
        <Link to="/politica-de-cookies" className="text-primary underline">{t({ es: "Política de cookies", en: "Cookie policy" })}</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => decide("si")} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">{t({ es: "Aceptar", en: "Accept" })}</button>
        <button onClick={() => decide("no")} className="rounded-md border border-border px-4 py-2">{t({ es: "Rechazar", en: "Decline" })}</button>
      </div>
    </div>
  );
}
