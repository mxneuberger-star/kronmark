import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { Kronmark } from "./components/Kronmark";

// Testmodus: nur über einen Link mit ?test, siehe docs/testmodus.md.
const TestMode = lazy(() => import("./components/TestMode"));

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      {new URLSearchParams(location.search).has("test") ? <Suspense><TestMode /></Suspense> : <Kronmark />}
    </StrictMode>,
  );
}
