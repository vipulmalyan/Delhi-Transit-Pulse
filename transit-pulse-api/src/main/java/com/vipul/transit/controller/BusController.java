package com.vipul.transit.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vipul.transit.dto.BusDto;
import com.vipul.transit.service.TransitService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/buses")
@RequiredArgsConstructor
public class BusController {

    private final TransitService transitService;

    @GetMapping
    public List<BusDto> getLiveBuses() {

        return transitService.getLiveBuses();
    }
}