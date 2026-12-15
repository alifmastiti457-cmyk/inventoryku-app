import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import "./index.css";

const rootElement = document.querySelector("#root");
if (!rootElement) {
  throw new Error("Elemen #root tidak ditemukan.");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
