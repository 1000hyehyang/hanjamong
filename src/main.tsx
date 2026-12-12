import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./index.css";

if (import.meta.env.MODE !== "native") {
  void import("virtual:pwa-register").then(({ registerSW }) => registerSW({ immediate: true }));
} else {
  void import("@capacitor/app").then(({ App: nativeApp }) =>
    nativeApp.addListener("backButton", ({ canGoBack }) => {
      if (canGoBack) window.history.back();
      else void nativeApp.minimizeApp();
    }),
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
