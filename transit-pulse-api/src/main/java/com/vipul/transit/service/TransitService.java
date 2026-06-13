package com.vipul.transit.service;

import java.net.URL;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.google.transit.realtime.GtfsRealtime;
import com.vipul.transit.dto.BusDto;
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

    @Value("${otd.api.key}")
    private String apiKey;

    @Value("${otd.api.vehicle-position-url}")
    private String vehiclePositionUrl;

    /**
     * In-memory cache
     */
    private volatile List<BusDto> cachedBuses = new ArrayList<>();

    private static final int MIN_VALID_BUS_COUNT = 500;

    /**
     * Called when application starts
     */
    @PostConstruct
    public void init() {

        log.info("Loading initial GTFS feed...");

        refreshFeed();

        log.info(
                "Initial cache loaded with {} buses",
                cachedBuses.size());
    }

        public BusDto getBusByVehicleId(String vehicleId) {
                return cachedBuses
                        .stream()
                        .filter(bus ->
                                bus.getVehicleId()
                                .equalsIgnoreCase(vehicleId))
                        .findFirst()
                        .orElse(null);
        }

    /**
     * Used by controller
     */
    public List<BusDto> getLiveBuses() {
        return cachedBuses;
    }

    /**
     * Scheduler refreshes feed every 15 seconds
     */
        @Scheduled(fixedRate = 15000)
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

                        cachedBuses = buses;

                        saveBusPositions(buses);

                        log.info(
                                "Initial cache loaded with {} buses",
                                buses.size());

                        } else if (buses.size() > MIN_VALID_BUS_COUNT) {

                        cachedBuses = buses;
                        
                        saveBusPositions(buses);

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

        private void saveBusPositions(List<BusDto> buses) {
                try {
                        List<BusPositionEntity> entities =
                                buses.stream()
                                        .map(bus ->
                                                BusPositionEntity.builder()
                                                        .vehicleId(bus.getVehicleId())
                                                        .latitude(bus.getLatitude())
                                                        .longitude(bus.getLongitude())
                                                        .timestamp(bus.getTimestamp())
                                                        .build())
                                        .toList();
                                repository.saveAll(entities);
                        } catch (Exception ex) {
                                log.error(
                                        "Failed to persist bus positions",
                                        ex);
                }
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