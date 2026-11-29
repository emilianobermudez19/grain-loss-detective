// Config estándar de TanStack Start + Vite, sin dependencias de ningún
// generador externo. Plugins:
//   - tailwindcss: estilos Tailwind v4
//   - tsConfigPaths: alias "@" -> ./src (ver tsconfig.json)
//   - tanstackStart: SSR + server functions; la entrada del servidor es
//     src/server.ts (wrapper de errores sobre el entry de TanStack Start)
//   - viteReact: React Fast Refresh
//   - nitro: build del servidor; el preset se autodetecta (en Vercel usa
//     el preset de Vercel; se puede fijar con NITRO_PRESET)
// Nunca pongas ssr.external ni resolve.external: el runtime del servidor
// no resuelve módulos externos, el build fallaría.
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    tsConfigPaths(),
    tanstackStart({
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
    }),
    viteReact(),
    nitro(),
  ],
});
