package com.vipul.transit.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LocationDto {

    private String displayName;

    private Double latitude;

    private Double longitude;
}