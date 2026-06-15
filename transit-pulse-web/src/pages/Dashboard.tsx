import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, AnimatePresence } from "framer-motion";

import BusMap from "../components/BusMap";
import StatsCard from "../components/StatsCard";
import SearchBus from "../components/SearchBus";
import SearchLocation from "../components/SearchLocation";
import keycloak from "../auth/keycloak";
import type { Location } from "../types/location.ts";
import type { User } from "../types/User";
import {
  getLiveBuses,
  getBusByVehicleId,
  getCurrentUser,
} from "../api/transitApi";
import type {
  Bus,
  VehicleStatus,
} from "../types/Bus";

const vehicleStatusLabels: Record<VehicleStatus, string> = {
  ACTIVE: "Active Vehicles",
  IDLE: "Idle Vehicles",
  LONG_STATIONARY: "Long Stationary Vehicles",
};

export default function Dashboard() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [user, setUser] = useState<User | null>(null);  
  const [loading, setLoading] = useState(true);
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const selectedBusId = useRef<string | null>(null);
  const [busTrail, setBusTrail] = useState<[number, number][]>([]);
  const [shouldFly, setShouldFly] = useState(false);
  const [lastRefresh, setLastRefresh] = useState("");
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [visibleStatuses, setVisibleStatuses] = useState<Set<VehicleStatus>>(
    new Set(["ACTIVE"])
  );
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    selectedBusId.current = null;
    setSelectedBus(null);
    setBusTrail([]);
    setShouldFly(false);
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch (error) {
        console.error(error);
      }
    };

    const loadBuses = async () => {
      try {
        const data = await getLiveBuses();
        setBuses(data);

        if (selectedBusId.current) {
          const updatedBus = data.find(
            bus => bus.vehicleId === selectedBusId.current
          );

          if (updatedBus) {
            setSelectedBus(updatedBus);
            setBusTrail(prev => {
              const next: [number, number] = [
                updatedBus.latitude,
                updatedBus.longitude,
              ];
              return [...prev, next].slice(-20);
            });
          }
        }

        setLastRefresh(new Date().toLocaleTimeString());
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
    void loadBuses();

    const interval = setInterval(loadBuses, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isAboutOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAboutOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAboutOpen]);

  const handleSearch = async (vehicleId: string) => {
    if (!vehicleId.trim()) {
      return;
    }

    try {
      const bus = await getBusByVehicleId(vehicleId.trim());
      setSelectedLocation(null);
      selectedBusId.current = bus.vehicleId;
      setSelectedBus(bus);
      setBusTrail([[bus.latitude, bus.longitude]]);
      setShouldFly(true);
    } catch (error) {
      console.error(error);
      alert(`Bus ${vehicleId} not found`);
    }
  };

  const handleShowAllBuses = () => {
    selectedBusId.current = null;
    setSelectedBus(null);
    setBusTrail([]);
  };

  const vehicleCounts = useMemo(() => {
    const counts: Record<VehicleStatus, number> = {
      ACTIVE: 0,
      IDLE: 0,
      LONG_STATIONARY: 0,
    };

    buses.forEach((bus) => {
      counts[bus.status] += 1;
    });

    return counts;
  }, [buses]);

  const visibleBuses = useMemo(
    () => buses.filter((bus) => visibleStatuses.has(bus.status)),
    [buses, visibleStatuses]
  );

  const toggleStatus = (status: VehicleStatus) => {
    setVisibleStatuses((currentStatuses) => {
      const nextStatuses = new Set(currentStatuses);
      if (nextStatuses.has(status)) {
        nextStatuses.delete(status);
      } else {
        nextStatuses.add(status);
      }
      return nextStatuses;
    });
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-indicator" />
        <p>Loading live fleet data...</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Premium Sticky Glass Navbar */}
      <motion.nav 
        className="navbar"
        initial={{ y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="navbar-brand">
          <img
            src="/favicon.png"
            alt=""
            className="navbar-logo"
          />
          <span>Delhi Transit Pulse</span>
        </div>

        {/* Right Section: Compact Navigation pills & Logout button */}
        <div className="navbar-actions">
          {user && (
            <span style={{ color: "rgba(255, 255, 255, 0.45)", fontSize: "0.8rem", marginRight: "12px", fontWeight: 600 }} className="operator-display">
              <span style={{ color: "#22d3ee" }}>Hi {user.name.toUpperCase()} !</span>
            </span>
          )}
          <button
            type="button"
            className="navbar-link active"
            onClick={handleShowAllBuses}
          >
            Dashboard
          </button>
          <button
            type="button"
            className="navbar-link"
            onClick={() => setIsAboutOpen(true)}
          >
            About
          </button>
          <button
            type="button"
            className="nav-button-logout"
            onClick={() => keycloak.logout()}
          >
            Logout
          </button>
        </div>
      </motion.nav>

      <main className="dashboard">
        {/* Futuristic Command-Center Hero Welcome Section */}
        <motion.section 
          className="dashboard-heading"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="dashboard-heading-top">
            <div>
              <h1>Delhi Transit Pulse</h1>
            </div>
            <div className="live-status">
              <span className="live-status-dot" />
              Live fleet monitoring
            </div>
          </div>
          <p className="hero-subtext">
            Real-time fleet intelligence, vehicle monitoring, and transit analytics powered by GTFS-Realtime data.
          </p>
        </motion.section>

        {/* Statistics Grid */}
        <section
          className="stats-row"
          aria-label="Fleet statistics"
        >
          <StatsCard
            title="Active Vehicles"
            value={vehicleCounts.ACTIVE}
            variant="cyan"
          />

          <StatsCard
            title="Idle Vehicles"
            value={vehicleCounts.IDLE}
            variant="amber"
          />

          <StatsCard
            title="Long Stationary Vehicles"
            value={vehicleCounts.LONG_STATIONARY}
            variant="red"
          />

          <StatsCard
            title="Last Refresh"
            value={lastRefresh}
            variant="blue"
          />

          {selectedBus ? (
            <StatsCard
              title="Selected Bus"
              value={selectedBus.vehicleId}
              variant="purple"
            />
          ) : (
            <StatsCard
              title="Monitoring Status"
              value="All Vehicles"
              variant="neutral"
            />
          )}
        </section>

        {/* Consolidated Search controls + Filters Glass Container */}
        <motion.div
          className="controls-container"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="controls-row-top">
            <SearchBus onSearch={handleSearch} />
            <SearchLocation onLocationSelect={handleLocationSelect} />
            {selectedBus && (
              <button
                type="button"
                className="secondary-button"
                onClick={handleShowAllBuses}
              >
                Show All Buses
              </button>
            )}
          </div>

          <div className="filters-row" role="group" aria-label="Map Filters">
            <span className="filters-label">Filters</span>
            <div className="filter-pills-list">
              {(Object.keys(vehicleStatusLabels) as VehicleStatus[]).map((status) => {
                const isSelected = visibleStatuses.has(status);
                return (
                  <motion.button
                    key={status}
                    type="button"
                    className={`filter-pill ${isSelected ? "selected" : ""}`}
                    onClick={() => toggleStatus(status)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                  >
                    {status.replace("_", " ")}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Map Centerpiece Card */}
        <motion.section
          className="map-card"
          aria-label="Delhi bus map"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <BusMap
            buses={visibleBuses}
            selectedBus={selectedBus}
            busTrail={busTrail}
            shouldFly={shouldFly}
            onFlyComplete={() => setShouldFly(false)}
            selectedLocation={selectedLocation}
          />
        </motion.section>
      </main>

      {/* Glass Footer */}
      <motion.footer 
        className="dashboard-footer"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <span>© Delhi Transit Pulse™</span>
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
      </motion.footer>

      {/* Animated About Modal */}
      <AnimatePresence>
        {isAboutOpen && (
          <div
            className="modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setIsAboutOpen(false);
              }
            }}
          >
            <motion.section
              className="about-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="about-title"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <button
                type="button"
                className="modal-close"
                aria-label="Close About dialog"
                onClick={() => setIsAboutOpen(false)}
              >
                &times;
              </button>

              <div className="modal-header-image">
                <img
                  src="/assets/about.jpg"
                  alt="Delhi Transit Pulse"
                  className="about-image"
                />
              </div>

              <div className="about-content">
                <p className="eyebrow">Real-time transit intelligence</p>
                <h2 id="about-title">Delhi Transit Pulse</h2>
                <p>
                  Real-time Delhi transit monitoring platform powered by GTFS-Realtime vehicle feeds.
                </p>

                <div className="developer-section">
                  <h3>Developer: Vipul Malyan</h3>
                  <p>
                    Software Engineer focused on scalable backend systems, Spring Boot, cloud-native architectures, AI-powered applications, and transit intelligence platforms.
                  </p>
                </div>
              </div>
            </motion.section>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
