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
    <div className="location-search">
      <input
        type="text"
        aria-label="Location"
        placeholder="Search Location..."
        value={query}
        onChange={(e) =>
          setQuery(
            e.target.value
          )
        }
      />

      {
        query.trim().length >= 3 &&
        locations.length > 0 && (

          <div className="location-results">

            {
              locations.map(
                (
                  location,
                  index
                ) => (

                  <div
                    key={index}
                    className="location-result"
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
