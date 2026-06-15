package com.vipul.transit.service;

final class MovementDetector {

    static final double MOVEMENT_THRESHOLD_METERS = 10.0;

    private static final double EARTH_RADIUS_METERS = 6_371_000.0;

    private MovementDetector() {
    }

    static boolean hasMoved(
            double previousLatitude,
            double previousLongitude,
            double currentLatitude,
            double currentLongitude) {
        return distanceInMeters(
                previousLatitude,
                previousLongitude,
                currentLatitude,
                currentLongitude) >= MOVEMENT_THRESHOLD_METERS;
    }

    static double distanceInMeters(
            double previousLatitude,
            double previousLongitude,
            double currentLatitude,
            double currentLongitude) {
        double latitudeDelta =
                Math.toRadians(currentLatitude - previousLatitude);
        double longitudeDelta =
                Math.toRadians(currentLongitude - previousLongitude);

        double previousLatitudeRadians =
                Math.toRadians(previousLatitude);
        double currentLatitudeRadians =
                Math.toRadians(currentLatitude);

        double haversine =
                Math.sin(latitudeDelta / 2) * Math.sin(latitudeDelta / 2)
                        + Math.cos(previousLatitudeRadians)
                        * Math.cos(currentLatitudeRadians)
                        * Math.sin(longitudeDelta / 2)
                        * Math.sin(longitudeDelta / 2);

        double normalizedHaversine =
                Math.min(1.0, Math.max(0.0, haversine));
        double angularDistance =
                2 * Math.atan2(
                        Math.sqrt(normalizedHaversine),
                        Math.sqrt(1 - normalizedHaversine));

        return EARTH_RADIUS_METERS * angularDistance;
    }
}
