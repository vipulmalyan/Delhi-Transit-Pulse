package com.vipul.transit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BusDto {

    private String vehicleId;

    private Double latitude;

    private Double longitude;

    private Long timestamp;

    private Long lastMovementTime;

    private VehicleStatus status;
}
