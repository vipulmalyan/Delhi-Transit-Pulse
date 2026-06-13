This is actually a great time to work on Keycloak while OTD is broken.

For Transit Pulse, I’d design authentication like a real production system rather than a demo.

Target Architecture

                 Google
                    │
                    ▼
               Keycloak
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
   React Frontend         Spring Boot API
        │                       │
        └──── JWT Access Token ─┘

Users never log into Spring Boot directly.

Users login via:

Continue with Google

Keycloak validates Google login and issues JWT tokens to your React app.  ￼

⸻

Local Environment

For local development:

Docker
 ├─ Keycloak
 └─ PostgreSQL

Run:

docker run \
-p 8081:8080 \
quay.io/keycloak/keycloak:latest \
start-dev

Then:

Realm:
transit-pulse
Client:
transit-pulse-web
Redirect:
http://localhost:5173/*

⸻

Production (GA)

For production:

Cloud VM
 ├─ Nginx
 ├─ Keycloak
 ├─ PostgreSQL
 ├─ Spring Boot
 └─ React

Example:

app.transitpulse.in
api.transitpulse.in
auth.transitpulse.in

Where:

auth.transitpulse.in

hosts Keycloak.

This is how many enterprise applications are structured.

⸻

Google Login

Keycloak already supports Google Identity Provider integration. Users can sign in using their Google accounts and Keycloak brokers that authentication for your application.  ￼

User flow:

User clicks Login
       ↓
Keycloak
       ↓
Google
       ↓
Keycloak
       ↓
React

No password storage required.

⸻

Authorization

I would define roles immediately.

ROLE_USER
ROLE_OPERATOR
ROLE_ADMIN

Examples:

USER

Can:

* Search buses
* View live map
* Use AI assistant

OPERATOR

Can:

* View analytics
* Download reports
* View vehicle health

ADMIN

Can:

* Manage users
* Manage API keys
* View system dashboards

Spring Boot can read roles directly from JWT.

⸻

Your 3D Login Screen

This is the part I think will make the project stand out.

Most people do:

React
↓
Redirect to default Keycloak page

boring.

Instead:

Option 1 (Recommended)

Create a completely custom Keycloak theme.

Keycloak
 └─ Custom Theme
      ├─ Transit Pulse branding
      ├─ Dark UI
      ├─ Glassmorphism
      ├─ Google button
      └─ Custom logo

Keycloak officially supports custom themes and login page customization.  ￼

⸻

Option 2 (What I’d do)

Keep your React 3D login page.

3D React Login
       ↓
Sign In With Google
       ↓
Redirect to Keycloak
       ↓
Google
       ↓
Back to React

This gives complete control over visuals.

You can build:

* Three.js
* React Three Fiber
* GSAP
* Animated buses
* Delhi skyline
* Floating route lines

and still use Keycloak securely.

⸻

Future Enterprise Features

Later you can add:

MFA / OTP
Passkeys
Face ID
Email verification
Forgot password
Session management

without writing auth code yourself because Keycloak already provides them.  ￼

⸻

For your portfolio, this stack would look very strong:

Frontend
- React
- TypeScript
- Leaflet
- React Three Fiber
Backend
- Spring Boot
- PostgreSQL
- Redis
- WebSocket
Security
- Keycloak
- Google SSO
- JWT
- RBAC
Data
- GTFS Realtime
AI
- FastAPI
- RAG
- Gemini/OpenAI

That’s the kind of architecture that looks closer to a real SaaS product than a typical portfolio project.