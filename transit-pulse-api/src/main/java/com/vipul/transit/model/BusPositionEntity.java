package com.vipul.transit.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "bus_positions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BusPositionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String vehicleId;

    private Double latitude;

    private Double longitude;

    private Long timestamp;

    private Long lastMovementTime;

    private Double movementLatitude;

    private Double movementLongitude;
}
