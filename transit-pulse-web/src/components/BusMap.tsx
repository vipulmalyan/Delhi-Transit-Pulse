import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  Polyline,
} from "react-leaflet";

import { useEffect } from "react";

import MarkerClusterGroup from "react-leaflet-cluster";

import type { Bus } from "../types/Bus";
import type { Location } from "../types/location.ts";

import L from "leaflet";

const selectedIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

type Props = {
  buses: Bus[];
  selectedBus: Bus | null;
  busTrail: [number, number][];
  shouldFly: boolean;
  onFlyComplete: () => void;
  selectedLocation: Location | null;
};

function FlyToLocation({
  selectedLocation,
}: {
  selectedLocation: Location | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!selectedLocation) {
      return;
    }

    map.flyTo(
      [
        selectedLocation.latitude,
        selectedLocation.longitude,
      ],
      15,
      {
        duration: 2,
      }
    );
  }, [selectedLocation, map]);

  return null;
}

function ResetMapView({
  selectedBus,
  selectedLocation,
}: {
  selectedBus: Bus | null;
  selectedLocation: Location | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (
      selectedBus === null &&
      selectedLocation === null
    ) {
      map.flyTo(
        [28.6139, 77.2090],
        11,
        {
          duration: 2,
        }
      );
    }
  }, [
    selectedBus,
    selectedLocation,
    map,
  ]);

  return null;
}

function FlyToBus({
  selectedBus,
  shouldFly,
  onFlyComplete,
}: {
  selectedBus: Bus | null;
  shouldFly: boolean;
  onFlyComplete: () => void;
}) {
  const map = useMap();

  useEffect(() => {
    if (
      !selectedBus ||
      !shouldFly
    ) {
      return;
    }

    map.flyTo(
      [
        selectedBus.latitude,
        selectedBus.longitude,
      ],
      16,
      {
        duration: 2,
      }
    );

    onFlyComplete();
  }, [
    selectedBus,
    shouldFly,
    map,
    onFlyComplete,
  ]);

  return null;
}

function ResizeMap() {
  const map = useMap();

  useEffect(() => {
    const container =
      map.getContainer();

    const resizeObserver =
      new ResizeObserver(() => {
        map.invalidateSize({
          animate: false,
        });
      });

    resizeObserver.observe(container);
    map.invalidateSize({
      animate: false,
    });

    return () =>
      resizeObserver.disconnect();
  }, [map]);

  return null;
}

const useTransportMap = true;

export default function BusMap({
  buses,
  selectedBus,
  busTrail,
  shouldFly,
  onFlyComplete,
  selectedLocation,
}: Props) {
  return (
    <MapContainer
      center={[28.6139, 77.209]}
      zoom={11}
      className="bus-map"
    >
      {/* <TileLayer
        attribution="OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      /> */}
      {/* <TileLayer
        attribution='&copy; OpenStreetMap contributors &copy; Thunderforest'
        url={`https://tile.thunderforest.com/transport/{z}/{x}/{y}.png?apikey=${import.meta.env.VITE_THUNDERFOREST_API_KEY}`}
      /> */}
      {/* <TileLayer
        attribution='&copy; OpenStreetMap contributors &copy; Thunderforest'
        url={`https://tile.thunderforest.com/transport-dark/{z}/{x}/{y}.png?apikey=${import.meta.env.VITE_THUNDERFOREST_API_KEY}`}
      /> */}
      <TileLayer
        attribution={
          useTransportMap
            ? "© OpenStreetMap contributors © Thunderforest"
            : "© OpenStreetMap contributors"
        }
        url={
          useTransportMap
            ? `https://tile.thunderforest.com/transport-dark/{z}/{x}/{y}.png?apikey=${import.meta.env.VITE_THUNDERFOREST_API_KEY}`
            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        }
      />

      <ResetMapView
        selectedBus={selectedBus}
        selectedLocation={selectedLocation}
      />

      <ResizeMap />

      <FlyToBus
        selectedBus={selectedBus}
        shouldFly={shouldFly}
        onFlyComplete={onFlyComplete}
      />

      <FlyToLocation
        selectedLocation={selectedLocation}
      />

      {selectedLocation && (
        <Marker
          position={[
            selectedLocation.latitude,
            selectedLocation.longitude,
          ]}
        >
          <Popup>
            {selectedLocation.displayName}
          </Popup>
        </Marker>
      )}

      {selectedBus ? (
        <>
          <Marker
            position={[
              selectedBus.latitude,
              selectedBus.longitude,
            ]}
            icon={selectedIcon}
          >
            <Popup>
              <strong>
                {selectedBus.vehicleId}
              </strong>
            </Popup>
          </Marker>

          {busTrail.length > 1 && (
            <Polyline
              positions={busTrail}
            />
          )}
        </>
      ) : (
        <MarkerClusterGroup
          showCoverageOnHover={false}
        >
          {buses.map((bus) => (
            <Marker
              key={bus.vehicleId}
              position={[
                bus.latitude,
                bus.longitude,
              ]}
            >
              <Popup>
                <strong>
                  {bus.vehicleId}
                </strong>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      )}
    </MapContainer>
  );
}
