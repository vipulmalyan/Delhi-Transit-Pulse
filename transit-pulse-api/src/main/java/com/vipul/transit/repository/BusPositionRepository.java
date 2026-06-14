package com.vipul.transit.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.vipul.transit.model.BusPositionEntity;

@Repository
public interface BusPositionRepository extends JpaRepository<BusPositionEntity, Long> {
    Optional<BusPositionEntity> findByVehicleId(String vehicleId);
}