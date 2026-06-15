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
    <form
      className="search-container"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(vehicleId);
      }}
    >

      <input
        type="text"
        aria-label="Vehicle ID"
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
        type="submit"
      >
        Search
      </button>

    </form>
  );
}
