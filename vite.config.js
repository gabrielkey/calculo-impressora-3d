import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Caminhos relativos: o build funciona na raiz de um domínio (Netlify)
  // e também numa subpasta (GitHub Pages: usuario.github.io/repositorio/).
  base: "./",
  plugins: [tailwindcss()],
});
