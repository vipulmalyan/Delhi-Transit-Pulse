import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./index.css";

import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

import keycloak from "./auth/keycloak";

keycloak
  .init({
    onLoad: "login-required",
  })
  .then(() => {
    createRoot(
      document.getElementById("root")!
    ).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });