import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

import BusMap from "../components/BusMap";
import StatsCard from "../components/StatsCard";
import SearchBus from "../components/SearchBus";
import SearchLocation from "../components/SearchLocation";
import type { Location } from "../types/location.ts";
import { getLiveBuses, getBusByVehicleId } from "../api/transitApi";
import type { Bus, VehicleStatus } from "../types/Bus";

const vehicleStatusLabels: Record<VehicleStatus, string> = {
  ACTIVE: "Active Vehicles",
  IDLE: "Idle Vehicles",
  LONG_STATIONARY: "Long Stationary Vehicles",
};

const generateMockBuses = (): Bus[] => {
  const routes = ["400", "502", "505", "522", "Exp-3", "TMS", "727", "810"];
  const buses: Bus[] = [];
  const baseLat = 28.6139;
  const baseLng = 77.2090;
  const timeSec = Date.now() / 10000;

  for (let i = 1; i <= 25; i++) {
    const route = routes[i % routes.length];
    const status: VehicleStatus = i % 6 === 0 ? "LONG_STATIONARY" : (i % 4 === 0 ? "IDLE" : "ACTIVE");
    
    const angle = (i * 2 * Math.PI) / 25;
    const distance = 0.015 + (i % 4) * 0.012;
    const drift = status === "ACTIVE" ? Math.sin(timeSec + i) * 0.0006 : 0;
    
    const lat = baseLat + Math.sin(angle) * distance * 0.65 + drift;
    const lng = baseLng + Math.cos(angle) * distance + drift * 1.5;

    buses.push({
      vehicleId: `DL-1PD-${1000 + i * 137} (${route})`,
      latitude: lat,
      longitude: lng,
      timestamp: Date.now(),
      lastMovementTime: status === "ACTIVE" ? Date.now() : Date.now() - (i * 180000),
      status: status,
    });
  }
  return buses;
};

type Props = {
  theme?: "dark" | "light";
};

export default function LiveMap({ theme = "dark" }: Props) {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const selectedBusId = useRef<string | null>(null);
  const [busTrail, setBusTrail] = useState<[number, number][]>([]);
  const [shouldFly, setShouldFly] = useState(false);
  const [lastRefresh, setLastRefresh] = useState("");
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
        console.warn("Failed to load buses from API. Initiating simulated telemetry stream.", error);
        const mockBuses = generateMockBuses();
        setBuses(mockBuses);
        
        if (selectedBusId.current) {
          const updatedBus = mockBuses.find(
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
      } finally {
        setLoading(false);
      }
    };

    void loadBuses();

    const interval = setInterval(loadBuses, 5000);
    return () => clearInterval(interval);
  }, []);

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
      <div className="page-container live-map-page">
        {/* Shimmering Telemetry Skeletons */}
        <div className="stats-row" style={{ marginBottom: "10px" }}>
          {[1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className="stat-card skeleton-shimmer"
              style={{ height: "62px", opacity: 0.5 }}
            />
          ))}
        </div>

        {/* Shimmering Control Skeletons */}
        <div className="controls-container skeleton-shimmer" style={{ height: "92px", opacity: 0.4, marginBottom: "10px" }} />

        {/* Map Shimmering radar-scan overlay */}
        <div className="map-card" style={{ flex: 1 }}>
          <div className="map-skeleton">
            <div className="radar-sweep" />
            <motion.p
              initial={{ opacity: 0.5 }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              style={{ fontSize: "0.85rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}
            >
              Syncing Live Fleet Telemetry...
            </motion.p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container live-map-page">
      {/* Live status line info */}
      <div className="live-map-header">
        <div className="live-map-header-left">
          <h1 className="live-map-title">Delhi Transit NOC Workspace</h1>
          <p className="live-map-subtitle">Real-time telemetry mapping powered by GTFS-Realtime feeds.</p>
        </div>
        <div className="live-status">
          <span className="live-status-dot" />
          {buses.length}+ Live Vehicles Registered
        </div>
      </div>

      {/* Statistics Row */}
      <section className="stats-row" aria-label="Fleet statistics">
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
          title="Long Stationary"
          value={vehicleCounts.LONG_STATIONARY}
          variant="red"
        />
        <StatsCard
          title="Last Sync Rate"
          value={lastRefresh}
          variant="blue"
        />
        {selectedBus ? (
          <StatsCard
            title="Selected Vector"
            value={selectedBus.vehicleId}
            variant="purple"
          />
        ) : (
          <StatsCard
            title="Operations Scope"
            value="All Fleet"
            variant="neutral"
          />
        )}
      </section>

      {/* Control Panel Grid */}
      <motion.div
        className="controls-container"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
              Reset Vector Selections
            </button>
          )}
        </div>

        <div className="filters-row" role="group" aria-label="Map Filters">
          <span className="filters-label">Sensor Layers</span>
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

      {/* Centerpiece Map */}
      <motion.section
        className="map-card"
        aria-label="Delhi bus map"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
        <BusMap
          buses={visibleBuses}
          selectedBus={selectedBus}
          busTrail={busTrail}
          shouldFly={shouldFly}
          onFlyComplete={() => setShouldFly(false)}
          selectedLocation={selectedLocation}
          theme={theme}
        />
      </motion.section>
    </div>
  );
}
