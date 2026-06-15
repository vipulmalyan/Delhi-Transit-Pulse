package com.vipul.transit.dto;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class VehicleStatusTest {

    private static final long NOW = 10_000;

    @Test
    void classifiesVehicleActiveWithinFifteenMinutes() {
        assertThat(VehicleStatus.fromLastMovementTime(NOW - 15 * 60, NOW))
                .isEqualTo(VehicleStatus.ACTIVE);
    }

    @Test
    void classifiesVehicleIdleBetweenFifteenAndSixtyMinutes() {
        assertThat(VehicleStatus.fromLastMovementTime(NOW - 15 * 60 - 1, NOW))
                .isEqualTo(VehicleStatus.IDLE);
        assertThat(VehicleStatus.fromLastMovementTime(NOW - 60 * 60, NOW))
                .isEqualTo(VehicleStatus.IDLE);
    }

    @Test
    void classifiesVehicleLongStationaryAfterSixtyMinutes() {
        assertThat(VehicleStatus.fromLastMovementTime(NOW - 60 * 60 - 1, NOW))
                .isEqualTo(VehicleStatus.LONG_STATIONARY);
    }
}
