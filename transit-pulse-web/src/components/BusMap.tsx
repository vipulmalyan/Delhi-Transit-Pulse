import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  Polyline,
} from "react-leaflet";

import { useEffect } from "react";

import MarkerClusterGroup
  from "react-leaflet-cluster";

import type { Bus } from "../types/Bus";

import L from "leaflet";

const selectedIcon =
  new L.Icon({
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
};

function ResetMapView({
  selectedBus,
}: {
  selectedBus: Bus | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedBus === null) {
      

      map.flyTo(
        [28.6139, 77.2090],
        11,
        {
          duration: 2,
        }
        
      );

    }
  }, [selectedBus, map]);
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

export default function BusMap({
  buses,
  selectedBus,
  busTrail,
  shouldFly,
  onFlyComplete,
}: Props) {
  return (
    <MapContainer
      center={[28.6139, 77.209]}
      zoom={11}
      style={{
        height: "80vh",
        width: "100%",
      }}
    >
      <TileLayer
        attribution="OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <ResetMapView
        selectedBus={selectedBus}
      />

      <FlyToBus
        selectedBus={selectedBus}
        shouldFly={shouldFly}
        onFlyComplete={
          onFlyComplete
        }
      />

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
                {
                  selectedBus.vehicleId
                }
              </strong>
            </Popup>
          </Marker>

          {busTrail.length > 1 && (
            <Polyline
              positions={
                busTrail
              }
            />
          )}
        </>
      ) : (
        <MarkerClusterGroup>
          {buses.map(bus => (
            <Marker
              key={
                bus.vehicleId
              }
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