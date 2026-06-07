import { useEffect, useState } from "react";

import BusMap from "../components/BusMap";
import StatsCard from "../components/StatsCard";

import { getLiveBuses } from "../api/transitApi";
import type { Bus } from "../types/Bus";

export default function Dashboard() {
  const [buses, setBuses] =
    useState<Bus[]>([]);

  const [loading, setLoading] =
    useState(true);

  const activeVehicles = buses.length;

  const avgLat =

    buses.length > 0

      ? buses.reduce(

          (sum, bus) => sum + bus.latitude,

          0

        ) / buses.length

      : 0;  

  const [lastRefresh, setLastRefresh] =
    useState("");

  useEffect(() => {
    loadBuses();

    const interval =
      setInterval(loadBuses, 15000);

    return () => clearInterval(interval);
  }, []);

  const loadBuses = async () => {
    try {
      const data =
        await getLiveBuses();

      setBuses(data);

      setLastRefresh(
        new Date().toLocaleTimeString()
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h1>Loading buses...</h1>;
  }

  return (
    <div className="dashboard">
      <header>
        <h1>Delhi Transit Pulse</h1>
      </header>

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

      </div>

      <BusMap buses={buses} />
    </div>
  );
}