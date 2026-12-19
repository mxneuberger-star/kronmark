import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { Kronmark } from "./components/Kronmark";

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <Kronmark />
    </StrictMode>,
  );
}
