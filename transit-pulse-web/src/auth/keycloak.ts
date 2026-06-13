import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
  url: "http://localhost:8081",
  realm: "transit-pulse",
  clientId: "transit-pulse-web",
});

export default keycloak;