import {
  useEffect,
  useState,
} from "react";

import {
  searchLocation,
} from "../api/transitApi";

import type { Location }
  from "../types/location.ts";

type Props = {
  onLocationSelect: (
    location: Location
  ) => void;
};

export default function SearchLocation({
  onLocationSelect,
}: Props) {

  const [query, setQuery] =
    useState("");

  const [locations, setLocations] =
    useState<Location[]>([]);

  useEffect(() => {

    if (
      query.trim().length < 3
    ) {
      setLocations([]);
      return;
    }

    const timeout =
      setTimeout(async () => {

        try {

          const results =
            await searchLocation(
              query
            );

          setLocations(
            results
          );

        } catch (error) {
          console.error(error);
        }

      }, 400);

    return () =>
      clearTimeout(timeout);

  }, [query]);

  return (
    <div
      style={{
        position:
          "relative",
      }}
    >
      <input
        type="text"
        placeholder="Search Location..."
        value={query}
        onChange={(e) =>
          setQuery(
            e.target.value
          )
        }
      />

      {
        locations.length > 0 && (

          <div
            style={{
              position:
                "absolute",
              top: "40px",
              left: 0,
              width:
                "400px",
              background:
                "white",
              border:
                "1px solid #ddd",
              zIndex: 9999,
            }}
          >

            {
              locations.map(
                (
                  location,
                  index
                ) => (

                  <div
                    key={index}
                    style={{
                      padding:
                        "10px",
                      cursor:
                        "pointer",
                      borderBottom:
                        "1px solid #eee",
                    }}
                    onClick={() => {

                      onLocationSelect(
                        location
                      );

                      setQuery(
                        location.displayName
                      );

                      setLocations(
                        []
                      );
                    }}
                  >
                    {
                      location.displayName
                    }
                  </div>

                )
              )
            }

          </div>

        )
      }
    </div>
  );
}