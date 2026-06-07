package com.vipul.transit.service;

import java.net.URL;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.google.transit.realtime.GtfsRealtime;
import com.vipul.transit.dto.BusDto;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class TransitService {

    @Value("${otd.api.key}")
    private String apiKey;

    @Value("${otd.api.vehicle-position-url}")
    private String vehiclePositionUrl;

    public List<BusDto> getLiveBuses() {

        List<BusDto> buses = new ArrayList<>();

        try {

            String url =
                    vehiclePositionUrl +
                            "?key=" +
                            apiKey;

            GtfsRealtime.FeedMessage feed =
                    GtfsRealtime.FeedMessage.parseFrom(
                            new URL(url).openStream());

            log.info("Received {} vehicles", feed.getEntityCount());

            feed.getEntityList()
                    .stream()
                    .filter(GtfsRealtime.FeedEntity::hasVehicle)
                    .forEach(entity -> {

                        var vehicle = entity.getVehicle();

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
                                                (double) vehicle.getPosition().getLatitude())
                                        .longitude(
                                                (double) vehicle.getPosition().getLongitude())
                                        .timestamp(vehicle.getTimestamp())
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