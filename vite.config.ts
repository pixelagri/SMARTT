import { fileURLToPath, URL } from "node:url"
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

/** On a shared section link, fetch the reading page alongside the main script, not after it. */
function preloadReadingPage(): Plugin {
  return {
    name: "preload-reading-page",
    transformIndexHtml: {
      order: "post",
      handler(_html, { bundle }) {
        const files = Object.keys(bundle ?? {}).filter((name) => /\/event-content-/.test(name))
        if (!files.length) return
        return [
          {
            tag: "script",
            injectTo: "head",
            children: `if (location.hash.length > 1 && location.hash !== "#accueil")
  for (const file of ${JSON.stringify(files)})
    document.head.append(Object.assign(document.createElement("link"), file.endsWith(".css")
      ? { rel: "preload", as: "style", href: "/" + file, crossOrigin: "" }
      : { rel: "modulepreload", href: "/" + file }))`,
          },
        ]
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadReadingPage()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
