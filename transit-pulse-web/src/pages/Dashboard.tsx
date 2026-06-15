import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import BusMap from "../components/BusMap";
import StatsCard from "../components/StatsCard";
import SearchBus from "../components/SearchBus";
import SearchLocation
  from "../components/SearchLocation";
import keycloak from "../auth/keycloak";
import type { Location }
  from "../types/location.ts";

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

const vehicleStatusLabels:
  Record<VehicleStatus, string> = {
    ACTIVE: "Active Vehicles",
    IDLE: "Idle Vehicles",
    LONG_STATIONARY:
      "Long Stationary Vehicles",
  };


export default function Dashboard() {
  const [buses, setBuses] =
    useState<Bus[]>([]);

  const [user, setUser] =
    useState<User | null>(null);  

  const [loading, setLoading] =
    useState(true);

  const [selectedBus, setSelectedBus] =
    useState<Bus | null>(null);

  const selectedBusId =
    useRef<string | null>(null);

  const [busTrail, setBusTrail] =
    useState<[number, number][]>([]);

  const [shouldFly, setShouldFly] =
    useState(false);

  const [lastRefresh, setLastRefresh] =
    useState("");

  const [isAboutOpen, setIsAboutOpen] =
    useState(false);

  const [
    visibleStatuses,
    setVisibleStatuses,
  ] = useState<Set<VehicleStatus>>(
    new Set(["ACTIVE"])
  );

  const [selectedLocation,
    setSelectedLocation] =
    useState<Location | null>(
      null
  );

  const handleLocationSelect = (
    location: Location
  ) => {

    setSelectedLocation(location);

    selectedBusId.current = null;
    setSelectedBus(null);

    setBusTrail([]);

    setShouldFly(false);
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data =
          await getCurrentUser();
        setUser(data);
      } catch (error) {
        console.error(error);
      }
    };

    const loadBuses = async () => {
      try {
        const data =
          await getLiveBuses();

        setBuses(data);

        if (selectedBusId.current) {
          const updatedBus =
            data.find(
              bus =>
                bus.vehicleId ===
                selectedBusId.current
            );

          if (updatedBus) {
            setSelectedBus(updatedBus);

            setBusTrail(prev => {
              const next: [number, number] = [
                updatedBus.latitude,
                updatedBus.longitude,
              ];

              return [
                ...prev,
                next,
              ].slice(-20);
            });
          }
        }

        setLastRefresh(
          new Date().toLocaleTimeString()
        );
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
    void loadBuses();

    const interval =
      setInterval(loadBuses, 5000);

    return () =>
      clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isAboutOpen) {
      return;
    }

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setIsAboutOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
  }, [isAboutOpen]);

  const handleSearch = async (
    vehicleId: string
  ) => {
    if (!vehicleId.trim()) {
      return;
    }

    try {
      const bus =
        await getBusByVehicleId(
          vehicleId.trim()
        );
      setSelectedLocation(null);
      selectedBusId.current =
        bus.vehicleId;
      setSelectedBus(bus);

      setBusTrail([
        [
          bus.latitude,
          bus.longitude,
        ],
      ]);

      setShouldFly(true);

    } catch (error) {
      console.error(error);

      alert(
        `Bus ${vehicleId} not found`
      );
    }
  };

  const handleShowAllBuses =
    () => {
      selectedBusId.current = null;
      setSelectedBus(null);
      setBusTrail([]);
    };

  const vehicleCounts =
    useMemo(() => {
      const counts: Record<
        VehicleStatus,
        number
      > = {
        ACTIVE: 0,
        IDLE: 0,
        LONG_STATIONARY: 0,
      };

      buses.forEach((bus) => {
        counts[bus.status] += 1;
      });

      return counts;
    }, [buses]);

  const visibleBuses =
    useMemo(
      () =>
        buses.filter((bus) =>
          visibleStatuses.has(
            bus.status
          )
        ),
      [buses, visibleStatuses]
    );

  const toggleStatus = (
    status: VehicleStatus
  ) => {
    setVisibleStatuses(
      (currentStatuses) => {
        const nextStatuses =
          new Set(currentStatuses);

        if (
          nextStatuses.has(status)
        ) {
          nextStatuses.delete(status);
        } else {
          nextStatuses.add(status);
        }

        return nextStatuses;
      }
    );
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
      <nav className="navbar">
        <div className="navbar-brand">
          <img
            src="/favicon.png"
            alt=""
            className="navbar-logo"
          />
          <span>Delhi Transit Pulse</span>
        </div>

        <div className="navbar-actions">
          <button
            type="button"
            className="nav-button"
            onClick={() =>
              setIsAboutOpen(true)
            }
          >
            About
          </button>
          <button
            type="button"
            className="nav-button nav-button-primary"
            onClick={() => keycloak.logout()}
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="dashboard">
        <section className="dashboard-heading">
          <div>
            <p className="eyebrow">
              Operations dashboard
            </p>
            <h1>
              {user
                ? `Welcome ${user.name}!`
                : "Welcome!"}
            </h1>
          </div>
          <div className="live-status">
            <span className="live-status-dot" />
            Live fleet monitoring
          </div>
        </section>

        <section
          className="search-controls"
          aria-label="Fleet search controls"
        >
          <SearchBus
            onSearch={handleSearch}
          />

          <SearchLocation
            onLocationSelect={
              handleLocationSelect
            }
          />

          {selectedBus && (
            <button
              type="button"
              className="secondary-button"
              onClick={
                handleShowAllBuses
              }
            >
              Show All Buses
            </button>
          )}
        </section>

        <section
          className="stats-row"
          aria-label="Fleet statistics"
        >
          <StatsCard
            title="Active Vehicles"
            value={vehicleCounts.ACTIVE}
          />

          <StatsCard
            title="Idle Vehicles"
            value={vehicleCounts.IDLE}
          />

          <StatsCard
            title="Long Stationary Vehicles"
            value={
              vehicleCounts.LONG_STATIONARY
            }
          />

          <StatsCard
            title="Last Refresh"
            value={lastRefresh}
          />

          {selectedBus && (
            <StatsCard
              title="Selected Bus"
              value={
                selectedBus.vehicleId
              }
            />
          )}
        </section>

        <fieldset className="vehicle-filters">
          <legend>Map Filters</legend>

          <div className="filter-options">
            {(
              Object.keys(
                vehicleStatusLabels
              ) as VehicleStatus[]
            ).map((status) => (
              <label key={status}>
                <input
                  type="checkbox"
                  checked={visibleStatuses.has(
                    status
                  )}
                  onChange={() =>
                    toggleStatus(status)
                  }
                />
                <span>
                  {vehicleStatusLabels[status]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <section
          className="map-card"
          aria-label="Delhi bus map"
        >
          <BusMap
            buses={visibleBuses}
            selectedBus={selectedBus}
            busTrail={busTrail}
            shouldFly={shouldFly}
            onFlyComplete={() =>
              setShouldFly(false)
            }
            selectedLocation={
              selectedLocation
            }
          />
        </section>
      </main>

      <footer className="dashboard-footer">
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
      </footer>

      {isAboutOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setIsAboutOpen(false);
            }
          }}
        >
          <section
            className="about-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-title"
          >
            <button
              type="button"
              className="modal-close"
              aria-label="Close About dialog"
              onClick={() =>
                setIsAboutOpen(false)
              }
            >
              &times;
            </button>

            <img
              src="/assets/about.jpg"
              alt="Delhi Transit Pulse"
              className="about-image"
            />

            <div className="about-content">
              <p className="eyebrow">
                Real-time transit intelligence
              </p>
              <h2 id="about-title">
                About Delhi Transit Pulse
              </h2>
              <p>
                Delhi Transit Pulse is a
                real-time transit monitoring
                platform built to visualize and
                track live Delhi buses using
                GTFS-Realtime data. The platform
                helps identify active, idle, and
                long stationary vehicles while
                providing live map visualization,
                search capabilities, operational
                insights, and fleet monitoring.
              </p>

              <div className="developer-section">
                <h3>About the Developer</h3>
                <p>
                  Vipul Malyan is a Software
                  Engineer passionate about
                  building scalable backend
                  systems, cloud-native
                  applications, transit
                  intelligence solutions,
                  AI-powered platforms, and
                  modern web applications.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
