Perfect. Don’t do Google SSO yet.

For Phase 1 (Local Development), keep it simple:

React (localhost:5173)
        │
        ▼
Keycloak (localhost:8081)
        │
        ▼
Spring Boot (localhost:8080)

Use local username/password users inside Keycloak first.

Once everything works:

Phase 2
↓
Google Login
Phase 3
↓
Custom Theme
Phase 4
↓
Production Deployment

⸻

Step 1: Run Keycloak Locally

Create:

docker-compose.yml
version: '3.8'
services:
  keycloak:
    image: quay.io/keycloak/keycloak:latest
    container_name: transit-pulse-keycloak
    environment:
      KEYCLOAK_ADMIN: admin
      KEYCLOAK_ADMIN_PASSWORD: admin123
    ports:
      - "8081:8080"
    command:
      - start-dev

Run:

docker compose up -d

Open:

http://localhost:8081

Login:

admin
admin123

Keycloak supports local realms, clients, users, and later Google identity providers.  ￼

⸻

Step 2: Create Realm

Create:

Realm
↓
transit-pulse

Everything goes inside this realm.

⸻

Step 3: Create React Client

Create client:

Client ID:
transit-pulse-web

Settings:

Client Authentication
OFF
Authorization
OFF

Public SPA clients should not store client secrets.  ￼

⸻

Add:

Valid Redirect URI
http://localhost:5173/*
Web Origins
http://localhost:5173

⸻

Step 4: Create Roles

Realm Roles:

USER
ADMIN

Later:

OPERATOR

⸻

Step 5: Create Test User

vipul

Password:

Password@123

Assign role:

USER

⸻

Step 6: Secure Spring Boot

Add dependency:

<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>
        spring-boot-starter-oauth2-resource-server
    </artifactId>
</dependency>

Spring Boot should use native OAuth2 Resource Server support rather than old Keycloak adapters.  ￼

⸻

application.yaml

spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: >
            http://localhost:8081/realms/transit-pulse

⸻

Security Config:

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    @Bean
    SecurityFilterChain securityFilterChain(
            HttpSecurity http)
            throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/api/v1/health")
                        .permitAll()
                        .anyRequest()
                        .authenticated())
                .oauth2ResourceServer(
                        oauth ->
                                oauth.jwt())
                .build();
    }
}

⸻

Step 7: Secure React

Install:

npm install keycloak-js

Keycloak provides a JS adapter for SPA applications.  ￼

Create:

src/auth/keycloak.ts
import Keycloak from "keycloak-js";
const keycloak = new Keycloak({
  url: "http://localhost:8081",
  realm: "transit-pulse",
  clientId: "transit-pulse-web",
});
export default keycloak;

⸻

In main.tsx:

await keycloak.init({
  onLoad: "login-required",
});

This forces login before loading the app.  ￼

⸻

What you’ll get after 1 day

localhost:5173
      ↓
redirect
      ↓
Keycloak Login
      ↓
vipul / Password@123
      ↓
JWT Token
      ↓
React
      ↓
Spring Boot APIs

⸻

After this is stable

Then we’ll do:

Sprint 2

Google Login

Sprint 3

Custom Transit Pulse Theme

Sprint 4

Role Based Access
ADMIN
USER

Sprint 5

Production Deployment

My recommendation: spend 2–3 hours getting local Keycloak working first. Once login + JWT validation works, the rest becomes much easier. The OTD certificate issue can wait while you build the security foundation.