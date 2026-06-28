import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Home from "./Home";
import Features from "./Features";
import LiveMap from "./LiveMap";
import AiAssistant from "./AiAssistant";
import AboutPage from "./AboutPage";

import keycloak from "../auth/keycloak";
import { getCurrentUser } from "../api/transitApi";
import type { User } from "../types/User";

type TabType = "home" | "features" | "map" | "assistant" | "about";

const navItems = [
  { id: "home", label: "Home" },
  { id: "features", label: "Features" },
  { id: "map", label: "Live Map" },
  { id: "assistant", label: "AI Assistant" },
  { id: "about", label: "About" },
] as const;

const transitionMessages = [
  "INITIALIZING TELEMETRY MODULES...",
  "SYNCING LIVE FLEET INTELLIGENCE...",
  "CONNECTING INTEL SENSOR GRID...",
  "CALCULATING GEOSPATIAL VECTOR SECTORS...",
  "BOOTING QUANTUM ROUTE CORRIDORS...",
];

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("theme");
    return saved === "light" ? "light" : "dark";
  });
  
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [hudText, setHudText] = useState("INITIALIZING QUANTUM TELEMETRY...");

  const firstName = useMemo(() => {
    if (!user || !user.name) return "";
    return user.name.split(" ")[0];
  }, [user]);

  // Load User Info
  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch (error) {
        console.warn("Failed to load user from API. Applying fallback operator profile.", error);
        setUser({
          keycloakId: "dev-operator",
          email: "vipul@delhitransit.gov.in",
          name: "Vipul Malyan",
          provider: "google",
          firstLogin: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        });
      }
    };
    void loadUser();
  }, []);

  // Sync theme selection to document element attributes
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleNavigation = (tab: TabType) => {
    if (tab === activeTab) return;
    
    // Choose transition HUD message
    const msg = transitionMessages[Math.floor(Math.random() * transitionMessages.length)];
    setHudText(msg);
    setIsTransitioning(true);

    // Switch page mid-way
    setTimeout(() => {
      setActiveTab(tab);
    }, 450);

    // End transition
    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  return (
    <div className="app-shell">
      {/* Cinematic Transition Overlay */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            className="transition-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="transition-panel-top"
              initial={{ y: "-100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.div
              className="transition-hud"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
            >
              <div className="hud-ring" />
              <span className="hud-text">{hudText}</span>
            </motion.div>
            <motion.div
              className="transition-panel-bottom"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Sticky Glass Navbar */}
      <nav className="navbar">
        <div className="navbar-brand" onClick={() => handleNavigation("home")}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 4px var(--accent-cyan))" }}>
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
          Delhi Transit Pulse
        </div>

        {/* Center Navigation Links */}
        <div className="navbar-center">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <div key={item.id} className="navbar-link-container">
                <button
                  type="button"
                  className={`navbar-link ${isActive ? "active" : ""}`}
                  onClick={() => handleNavigation(item.id)}
                >
                  {item.label}
                </button>
                {isActive && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    style={{
                      position: "absolute",
                      bottom: "-4px",
                      left: "16%",
                      right: "16%",
                      height: "2.5px",
                      background: "var(--accent-cyan)",
                      boxShadow: "0 0 10px var(--accent-cyan)",
                      borderRadius: "99px",
                      zIndex: 2,
                    }}
                    transition={{ type: "spring", stiffness: 350, damping: 28 }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="navbar-actions">
          {user && (
            <span className="operator-display">
              Welcome, {firstName}
            </span>
          )}

          {/* Theme Switcher Button */}
          <motion.button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label="Toggle Operating Theme"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === "dark" ? (
                <motion.svg
                  key="moon"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </motion.svg>
              ) : (
                <motion.svg
                  key="sun"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </motion.svg>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Logout Button */}
          <button
            type="button"
            className="nav-button-logout"
            onClick={() => keycloak.logout()}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Operations Frame */}
      <main style={{ flex: 1, minHeight: 0, position: "relative" }}>
        {activeTab === "home" && <Home onNavigate={handleNavigation} />}
        {activeTab === "features" && <Features />}
        {activeTab === "map" && <LiveMap theme={theme} />}
        {activeTab === "assistant" && <AiAssistant />}
        {activeTab === "about" && <AboutPage />}
      </main>

      {/* Glass Footer */}
      <footer className="dashboard-footer">
        <span>© Delhi Transit Pulse™ v2.0.0</span>
        <span>
          Developed by{" "}
          <a
            href="https://www.linkedin.com/in/vipulmalyan/"
            target="_blank"
            rel="noreferrer"
          >
            Vipul Malyan
          </a>
        </span>
      </footer>
    </div>
  );
}
