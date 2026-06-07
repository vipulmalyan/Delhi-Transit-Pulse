package com.vipul.transit.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vipul.transit.dto.ApiResponse;
import com.vipul.transit.dto.LocationDto;
import com.vipul.transit.service.LocationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/location")
@RequiredArgsConstructor
public class LocationController {

    private final LocationService locationService;

    @GetMapping("/search")
    public ApiResponse<List<LocationDto>> search(
            @RequestParam String q) {

        return ApiResponse.<List<LocationDto>>builder()
                .success(true)
                .message("Locations found")
                .data(locationService.search(q))
                .build();
    }
}
