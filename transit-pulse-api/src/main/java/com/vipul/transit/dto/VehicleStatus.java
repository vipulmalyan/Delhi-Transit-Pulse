package com.vipul.transit.dto;

public enum VehicleStatus {
    ACTIVE,
    IDLE,
    LONG_STATIONARY;

    private static final long ACTIVE_WINDOW_SECONDS = 15 * 60;
    private static final long IDLE_WINDOW_SECONDS = 60 * 60;

    public static VehicleStatus fromLastMovementTime(
            long lastMovementTime,
            long currentTime) {
        long stationaryDuration = Math.max(0, currentTime - lastMovementTime);

        if (stationaryDuration <= ACTIVE_WINDOW_SECONDS) {
            return ACTIVE;
        }

        if (stationaryDuration <= IDLE_WINDOW_SECONDS) {
            return IDLE;
        }

        return LONG_STATIONARY;
    }
}
