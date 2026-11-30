import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * /terminos es la dirección corta y la que se comparte. Redirige a la página
 * canónica para no tener dos copias del mismo texto legal que se desincronicen.
 */
export const Route = createFileRoute("/terminos")({
  beforeLoad: () => {
    throw redirect({ to: "/terminos-y-condiciones", statusCode: 301 });
  },
});
