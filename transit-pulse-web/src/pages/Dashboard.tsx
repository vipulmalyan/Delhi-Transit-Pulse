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

  const avgLat =
    visibleBuses.length > 0
      ? visibleBuses.reduce(
          (sum, bus) =>
            sum + bus.latitude,
          0
        ) / visibleBuses.length
      : 0;

  if (loading) {
    return (
      <h1>
        Loading buses...
      </h1>
    );
  }

  return (
    <div className="dashboard">
      <header>

        <h1>
          Delhi Transit Pulse
        </h1>

        {user && (
          <div>
            Welcome {user.name}!
          </div>
        )}

      </header>

      <div
        style={{
          display: "flex",
          gap: "10px",
          alignItems: "center",
          marginBottom: "20px",
        }}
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
            onClick={
              handleShowAllBuses
            }
          >
            Show All Buses
          </button>
        )}

        <button
          onClick={() => keycloak.logout()}
        >
          Logout
        </button>
      </div>

      <div className="stats-row">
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
          title="Average Latitude"
          value={avgLat.toFixed(4)}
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
      </div>

      <fieldset className="vehicle-filters">
        <legend>Map Filters</legend>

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
            {vehicleStatusLabels[status]}
          </label>
        ))}
      </fieldset>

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
    </div>
  );
}
