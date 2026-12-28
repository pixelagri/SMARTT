import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import { sectionIds } from "./hooks/use-section-navigation"
import { loadContent } from "./lib/load-content"
import { ThemeProvider } from "./lib/theme"
import "./styles/index.css"

const render = () =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </StrictMode>,
  )

// A shared link such as #programme opens the reading page directly.
if ((sectionIds as readonly string[]).includes(location.hash.slice(1)))
  void loadContent().then(render, () =>
    // The text version carries the same information if the page cannot load.
    location.replace(
      `/ecole/${new URLSearchParams(location.search).get("lang") === "en" ? "en" : "fr"}.html`,
    ),
  )
else render()
