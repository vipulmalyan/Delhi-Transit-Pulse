package com.vipul.transit.dto;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserDto {

    private String keycloakId;

    private String email;

    private String name;

    private String provider;

    private LocalDateTime firstLogin;

    private LocalDateTime lastLogin;

}