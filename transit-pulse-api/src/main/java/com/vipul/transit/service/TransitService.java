package com.vipul.transit.service;

import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.google.transit.realtime.GtfsRealtime;
import com.vipul.transit.dto.BusDto;
import com.vipul.transit.dto.VehicleStatus;
import com.vipul.transit.model.BusPositionEntity;
import com.vipul.transit.repository.BusPositionRepository;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class TransitService {

        private final BusPositionRepository repository;  
        private final ConcurrentMap<String, BusPositionEntity> busPositionCache = new ConcurrentHashMap<>();  

        @Value("${otd.api.key}")
        private String apiKey;

        @Value("${otd.api.vehicle-position-url}")
        private String vehiclePositionUrl;

        /**
         * In-memory cache
         */
        private volatile List<BusDto> cachedBuses = new ArrayList<>();

        private static final int MIN_VALID_BUS_COUNT = 500;

        @PostConstruct
        public void init() {
                repository.findAll()
                        .forEach(bus ->
                                busPositionCache.put(
                                        bus.getVehicleId(),
                                        bus));  

                log.info(
                        "Loaded {} buses from DB cache",
                        busPositionCache.size());

                refreshFeed();
        }

        public BusDto getBusByVehicleId(String vehicleId) {
                long currentTime = currentEpochSeconds();

                return cachedBuses
                        .stream()
                        .filter(bus ->
                                bus.getVehicleId()
                                .equalsIgnoreCase(vehicleId))
                        .map(bus -> withCurrentStatus(bus, currentTime))
                        .findFirst()
                        .orElse(null);
        }

    /**
     * Used by controller
     */
    public List<BusDto> getLiveBuses() {
        long currentTime = currentEpochSeconds();

        return cachedBuses.stream()
                .map(bus -> withCurrentStatus(bus, currentTime))
                .toList();
    }

    /**
     * Scheduler refreshes feed every 15 seconds
     */
        @Scheduled(fixedRateString = "${transit.refresh.interval-ms}")
        public void refreshFeed() {

        try {

                List<BusDto> buses =
                        fetchLiveBusesFromOtd();

                if (buses.isEmpty()) {

                log.warn(
                        "Received empty feed. Keeping previous cache with {} buses",
                        cachedBuses.size());

                return;
                }

                if (cachedBuses.isEmpty()) {

                        saveBusPositions(buses);
                        cachedBuses = List.copyOf(buses);

                        log.info(
                                "Initial cache loaded with {} buses",
                                buses.size());

                        } else if (buses.size() > MIN_VALID_BUS_COUNT) {

                        saveBusPositions(buses);
                        cachedBuses = List.copyOf(buses);

                        log.info(
                                "Cache refreshed. Total buses: {}",
                                buses.size());

                        } else {

                        log.warn(
                                "Suspicious feed size {}. Keeping previous cache with {} buses",
                                buses.size(),
                                cachedBuses.size());
                        }

        } catch (Exception ex) {

                log.error(
                        "Failed refreshing feed",
                        ex);
        }
        }

        private void saveBusPositions(
                List<BusDto> buses) {
                        List<BusPositionEntity> entities =
                                new ArrayList<>();
                        for (BusDto bus : buses) {
                                BusPositionEntity entity =
                                        busPositionCache.computeIfAbsent(
                                                bus.getVehicleId(),
                                                vehicleId ->
                                                        BusPositionEntity.builder()
                                                                .vehicleId(vehicleId)
                                                                .build());

                                boolean hasMovementAnchor =
                                        entity.getMovementLatitude() != null
                                                && entity.getMovementLongitude() != null;
                                boolean hasMoved =
                                        hasMovementAnchor
                                                && MovementDetector.hasMoved(
                                                        entity.getMovementLatitude(),
                                                        entity.getMovementLongitude(),
                                                        bus.getLatitude(),
                                                        bus.getLongitude());

                                if (!hasMovementAnchor || hasMoved) {
                                        entity.setMovementLatitude(bus.getLatitude());
                                        entity.setMovementLongitude(bus.getLongitude());
                                        entity.setLastMovementTime(bus.getTimestamp());
                                }

                                entity.setLatitude(
                                        bus.getLatitude());
                                entity.setLongitude(
                                        bus.getLongitude());
                                entity.setTimestamp(
                                        bus.getTimestamp());

                                bus.setLastMovementTime(
                                        entity.getLastMovementTime());
                                bus.setStatus(
                                        VehicleStatus.fromLastMovementTime(
                                                entity.getLastMovementTime(),
                                                currentEpochSeconds()));

                                entities.add(entity);
                        }
                repository.saveAll(entities);
        }

        private BusDto withCurrentStatus(
                BusDto bus,
                long currentTime) {
                Long lastMovementTime = bus.getLastMovementTime();

                if (lastMovementTime == null) {
                        lastMovementTime = bus.getTimestamp();
                }

                return BusDto.builder()
                        .vehicleId(bus.getVehicleId())
                        .latitude(bus.getLatitude())
                        .longitude(bus.getLongitude())
                        .timestamp(bus.getTimestamp())
                        .lastMovementTime(lastMovementTime)
                        .status(VehicleStatus.fromLastMovementTime(
                                lastMovementTime,
                                currentTime))
                        .build();
        }

        private long currentEpochSeconds() {
                return System.currentTimeMillis() / 1000;
        }

    /**
     * Fetch live buses from Delhi OTD
     */
    private List<BusDto> fetchLiveBusesFromOtd() {

        List<BusDto> buses = new ArrayList<>();

        try {

            String url =
                    vehiclePositionUrl +
                            "?key=" +
                            apiKey;

            GtfsRealtime.FeedMessage feed =
                    GtfsRealtime.FeedMessage.parseFrom(
                            new URL(url).openStream());

            log.info(
                    "Received {} vehicles from GTFS feed",
                    feed.getEntityCount());

            feed.getEntityList()
                    .stream()
                    .filter(GtfsRealtime.FeedEntity::hasVehicle)
                    .forEach(entity -> {

                        var vehicle =
                                entity.getVehicle();

                        if (!vehicle.hasPosition()) {
                            return;
                        }

                        BusDto dto =
                                BusDto.builder()
                                        .vehicleId(
                                                vehicle.hasVehicle()
                                                        ? vehicle.getVehicle().getId()
                                                        : "UNKNOWN")
                                        .latitude(
                                                (double) vehicle.getPosition()
                                                        .getLatitude())
                                        .longitude(
                                                (double) vehicle.getPosition()
                                                        .getLongitude())
                                        .timestamp(
                                                vehicle.getTimestamp())
                                        .build();

                        buses.add(dto);
                    });

        } catch (Exception ex) {

            log.error(
                    "Failed to fetch GTFS feed",
                    ex);
        }

        return buses;
    }
}
