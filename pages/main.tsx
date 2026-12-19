import { createRoot } from "react-dom/client";
import "./pages.css";
import { Kronmark } from "../src/components/Kronmark";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<Kronmark />);
}
