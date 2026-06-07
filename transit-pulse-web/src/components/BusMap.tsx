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
};

function FlyToBus({
  selectedBus,
}: {
  selectedBus: Bus | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!selectedBus) return;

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
  }, [selectedBus, map]);

  return null;
}

export default function BusMap({
  buses,
  selectedBus,
  busTrail,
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

      <FlyToBus
        selectedBus={selectedBus}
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

              <br />

              Lat:
              {" "}
              {
                selectedBus.latitude
              }

              <br />

              Lng:
              {" "}
              {
                selectedBus.longitude
              }

              <br />

              Updated:
              {" "}
              {new Date(
                selectedBus.timestamp *
                  1000
              ).toLocaleTimeString()}
            </Popup>
          </Marker>

          {busTrail.length >
            1 && (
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
                  {
                    bus.vehicleId
                  }
                </strong>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      )}
    </MapContainer>
  );
}