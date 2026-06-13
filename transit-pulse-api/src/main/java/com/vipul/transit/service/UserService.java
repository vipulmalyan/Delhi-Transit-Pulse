package com.vipul.transit.service;

import java.time.LocalDateTime;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import com.vipul.transit.dto.UserDto;
import com.vipul.transit.model.UserEntity;
import com.vipul.transit.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository repository;

    public UserDto syncUser(Jwt jwt) {

        String keycloakId =
                jwt.getSubject();

        UserEntity user =
                repository.findByKeycloakId(
                                keycloakId)
                        .orElseGet(() -> {

                            UserEntity newUser =
                                    UserEntity.builder()
                                            .keycloakId(
                                                    keycloakId)
                                            .email(
                                                    jwt.getClaimAsString(
                                                            "email"))
                                            .name(
                                                    jwt.getClaimAsString(
                                                            "name"))
                                            .provider(
                                                    "GOOGLE")
                                            .firstLogin(
                                                    LocalDateTime.now())
                                            .lastLogin(
                                                    LocalDateTime.now())
                                            .build();

                            return repository.save(
                                    newUser);
                        });

        user.setLastLogin(
                LocalDateTime.now());

        repository.save(user);

        return UserDto.builder()
                .keycloakId(
                        user.getKeycloakId())
                .email(
                        user.getEmail())
                .name(
                        user.getName())
                .provider(
                        user.getProvider())
                .firstLogin(
                        user.getFirstLogin())
                .lastLogin(
                        user.getLastLogin())
                .build();
    }
}