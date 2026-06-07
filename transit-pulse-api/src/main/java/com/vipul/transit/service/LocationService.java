package com.vipul.transit.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.fasterxml.jackson.databind.JsonNode;
import com.vipul.transit.dto.LocationDto;

@Service
public class LocationService {

    private final WebClient webClient =
            WebClient.builder()
                    .baseUrl("https://nominatim.openstreetmap.org")
                    .defaultHeader(
                            "User-Agent",
                            "DelhiTransitPulse")
                    .build();

    public List<LocationDto> search(
            String query) {

        List<LocationDto> results =
                new ArrayList<>();

        try {

            String response =
                    webClient.get()
                                .uri(uriBuilder ->
                                uriBuilder
                                        .path("/search")
                                        .queryParam("q", query)
                                        .queryParam("format", "json")
                                        .queryParam("limit", 10)

                                        // Delhi NCR bounding box
                                        .queryParam(
                                        "viewbox",
                                        "76.75,28.95,77.65,28.35"
                                        )

                                        .queryParam(
                                        "bounded",
                                        "1"
                                        )

                                        .build()
                                )
                            .retrieve()
                            .bodyToMono(String.class)
                            .block();

            JsonNode root =
                    new com.fasterxml.jackson.databind.ObjectMapper()
                            .readTree(response);

            for (JsonNode node : root) {

                results.add(
                        LocationDto.builder()
                                .displayName(
                                        node.get("display_name")
                                                .asText())
                                .latitude(
                                        node.get("lat")
                                                .asDouble())
                                .longitude(
                                        node.get("lon")
                                                .asDouble())
                                .build());
            }

        } catch (Exception ex) {
            ex.printStackTrace();
        }

        return results;
    }
}