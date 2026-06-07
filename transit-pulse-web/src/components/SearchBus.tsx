import { useState } from "react";

type Props = {
  onSearch: (
    vehicleId: string
  ) => void;
};

export default function SearchBus({
  onSearch,
}: Props) {

  const [vehicleId, setVehicleId] =
    useState("");

  return (
    <div className="search-container">

      <input
            type="text"
            placeholder="Search Vehicle ID..."
            value={vehicleId}
            onChange={(e) => {
                const value = e.target.value;

                setVehicleId(value);

                if (!value.trim()) {
                onSearch("");
                }
            }}
        />

      <button
        onClick={() =>
          onSearch(vehicleId)
        }
      >
        Search
      </button>

    </div>
  );
}