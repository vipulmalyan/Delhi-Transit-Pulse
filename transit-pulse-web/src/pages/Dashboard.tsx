import { useEffect, useState } from "react";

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

import type { Bus } from "../types/Bus";


export default function Dashboard() {
  const [buses, setBuses] =
    useState<Bus[]>([]);

  const [user, setUser] =
    useState<User | null>(null);  

  const [loading, setLoading] =
    useState(true);

  const [selectedBus, setSelectedBus] =
    useState<Bus | null>(null);

  const [busTrail, setBusTrail] =
    useState<[number, number][]>([]);

  const [shouldFly, setShouldFly] =
    useState(false);

  const [lastRefresh, setLastRefresh] =
    useState("");

  const [selectedLocation,
    setSelectedLocation] =
    useState<Location | null>(
      null
  );

  const loadUser = async () => {
    try {
      const data =
        await getCurrentUser();
      setUser(data);
    } catch (error) {
      console.error(error);

    }
  };

  const handleLocationSelect = (
    location: Location
  ) => {

    setSelectedLocation(location);

    setSelectedBus(null);

    setBusTrail([]);

    setShouldFly(false);
  };

  useEffect(() => {

    loadUser();

    loadBuses();

    const interval =
      setInterval(loadBuses, 15000);

    return () =>
      clearInterval(interval);

  }, []);

  const loadBuses = async () => {
    try {
      const data =
        await getLiveBuses();

      setBuses(data);

      if (selectedBus) {
        const updatedBus =
          data.find(
            bus =>
              bus.vehicleId ===
              selectedBus.vehicleId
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
        console.log("SHOW ALL CLICKED");
      setSelectedBus(null);
      setBusTrail([]);
    };

  const activeVehicles =
    buses.length;

  const avgLat =
    buses.length > 0
      ? buses.reduce(
          (sum, bus) =>
            sum + bus.latitude,
          0
        ) / buses.length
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
          title="Live Vehicles"
          value={activeVehicles}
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

      <BusMap
        buses={buses}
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