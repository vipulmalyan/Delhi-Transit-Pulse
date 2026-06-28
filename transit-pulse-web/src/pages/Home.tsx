import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Props = {
  onNavigate: (tab: "home" | "features" | "map" | "assistant" | "about") => void;
};

export default function Home({ onNavigate }: Props) {
  const [source, setSource] = useState("Connaught Place");
  const [destination, setDestination] = useState("Indira Gandhi International Airport");
  const [isSearched, setIsSearched] = useState(false);

  const handleSwap = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (source.trim() && destination.trim()) {
      setIsSearched(true);
    }
  };

  return (
    <div className="page-container home-page">
      {/* Hero Section */}
      <section
        className="hero-section"
        style={{ backgroundImage: "url('/assets/login.png')" }}
      >
        <div className="hero-overlay" />
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="hero-subtitle">NOC Operations & Intelligence</p>
          <h1 className="hero-title">Delhi Transit Pulse</h1>
          <p className="hero-description">
            Monitor fleet operations, analyze vehicle movement, search routes, visualize city-wide transit activity, and explore live public transport intelligence.
          </p>
          <div className="hero-buttons">
            <button
              onClick={() => onNavigate("map")}
              className="btn-primary"
            >
              Explore Live Map
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                <line x1="9" y1="3" x2="9" y2="18" />
                <line x1="15" y1="6" x2="15" y2="21" />
              </svg>
            </button>
            <button
              onClick={() => onNavigate("assistant")}
              className="btn-secondary"
            >
              AI Assistant
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </button>
          </div>
        </motion.div>
      </section>

      {/* Search Route Widget Section */}
      <section className="search-widget-section">
        <motion.div
          className="search-widget-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="search-widget-title">Autonomous Route Intelligence</h2>

          <form onSubmit={handleSearch}>
            <div className="search-widget-inputs">
              <div className="search-input-group">
                <label htmlFor="source-input">Source Terminal</label>
                <input
                  id="source-input"
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="Enter starting point..."
                  required
                />
              </div>

              <button
                type="button"
                className="swap-btn"
                onClick={handleSwap}
                aria-label="Swap source and destination terminals"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="17 1 21 5 17 9" />
                  <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                  <polyline points="7 23 3 19 7 15" />
                  <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                </svg>
              </button>

              <div className="search-input-group">
                <label htmlFor="dest-input">Destination Terminal</label>
                <input
                  id="dest-input"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Enter destination..."
                  required
                />
              </div>
            </div>

            <div className="search-widget-action" style={{ marginTop: "20px" }}>
              <button type="submit" className="btn-search-route">
                Analyze Optimal Route
              </button>
            </div>
          </form>

          {/* Futuristic Transit Result Card */}
          <AnimatePresence>
            {isSearched && (
              <motion.div
                className="route-result-card"
                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                animate={{ opacity: 1, height: "auto", scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
              >
                <div className="route-result-header">
                  <span className="route-title">
                    Route Vector: {source} → {destination}
                  </span>
                  <div className="route-status-pill">
                    <span className="route-status-dot" />
                    Optimal • Active
                  </div>
                </div>

                <div className="route-metrics-grid">
                  <div className="route-metric-box">
                    <span className="route-metric-label">Est. Travel Duration</span>
                    <span className="route-metric-value" style={{ color: "var(--accent-cyan)" }}>
                      38 Mins
                    </span>
                  </div>

                  <div className="route-metric-box">
                    <span className="route-metric-label">Route Distance</span>
                    <span className="route-metric-value" style={{ color: "var(--accent-blue)" }}>
                      14.2 km
                    </span>
                  </div>

                  <div className="route-metric-box">
                    <span className="route-metric-label">Terminal Interchanges</span>
                    <span className="route-metric-value">
                      0 (Direct Route 419)
                    </span>
                  </div>

                  <div className="route-metric-box">
                    <span className="route-metric-label">Est. Fare Cost</span>
                    <span className="route-metric-value" style={{ color: "var(--accent-purple)" }}>
                      ₹25.00
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}
