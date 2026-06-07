import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
} from "react-leaflet";

import type { Bus } from "../types/Bus";
import MarkerClusterGroup from "react-leaflet-cluster";


type Props = {
  buses: Bus[];
};

export default function BusMap({
  buses,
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

      <MarkerClusterGroup>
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

              <br />

              Lat: {bus.latitude}

              <br />

              Lng: {bus.longitude}
            </Popup>
          </Marker>
        ))}
      </MarkerClusterGroup>

    </MapContainer>
  );
}